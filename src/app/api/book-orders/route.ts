import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { sendWhatsApp } from '../../../lib/whatsapp';
import { notifyAdminNewBookOrder } from '../../../lib/email';
import { setStudentSessionCookie } from '../../../lib/authCookie';
import {
    ensureCheckoutUser,
    inferBookDigitalPack,
    linkBookOrderToAccount,
    type ProductId,
} from '../../../lib/entitlements';

export async function GET() {
    try {
        const orders = await prisma.bookOrder.findMany({
            include: { book: true },
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const data = await req.json();
        const email = String(data.email || '').trim().toLowerCase();
        const password = String(data.password || '').trim();

        if (email) {
            const ensure = await ensureCheckoutUser({
                email,
                password: password || undefined,
                name: data.customerName,
            });
            if (!ensure.ok) {
                return NextResponse.json({ error: ensure.error }, { status: 401 });
            }
        }

        // Resolve valid Book record (supports built-in fallback slugs like phonics-4-books / 3000-words)
        let resolvedBookId = String(data.bookId || '').trim();
        let resolvedBookTitle = String(data.bookTitle || '').trim();
        const bookRow =
            (resolvedBookId
                ? await prisma.book.findUnique({ where: { id: resolvedBookId } }).catch(() => null)
                : null) ||
            (data.bookSlug
                ? await prisma.book.findUnique({ where: { slug: String(data.bookSlug) } }).catch(() => null)
                : null);

        let effectiveBookId = bookRow?.id || '';
        if (!effectiveBookId) {
            const fallbackSlug = String(data.bookSlug || 'phonics-4-books');
            const defaultTitle =
                resolvedBookTitle ||
                (fallbackSlug.includes('phonics')
                    ? 'LearnCare 4-Book Illustrated Phonics Set (Hardcopy + Free Digital Pack)'
                    : 'শিখতেই হবে ৩০০০ শব্দ (Hardcopy + Oxford Audio App)');
            const createdBook = await prisma.book.upsert({
                where: { slug: fallbackSlug },
                update: {},
                create: {
                    title: defaultTitle,
                    slug: fallbackSlug,
                    description: 'Printed Edition with Free Online Digital Pack Access',
                    price: Number(data.totalAmount || 1700),
                    features: ['Printed Hardcopy Book', 'Free Digital Interactive Pack'],
                    isAvailable: true,
                },
            });
            effectiveBookId = createdBook.id;
            resolvedBookTitle = createdBook.title;
        }

        const order = await prisma.bookOrder.create({
            data: {
                bookId: effectiveBookId,
                customerName: data.customerName,
                phone: data.phone,
                address: data.address,
                quantity: data.quantity || 1,
                totalAmount: Number(data.totalAmount || 0),
            },
            include: { book: true }
        });

        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://learncarebd.com';
        const bookTitle = order.book?.title || resolvedBookTitle || ('Book ID: ' + effectiveBookId);
        const digitalPack: ProductId | null =
            (data.digitalProductId as ProductId | undefined) ||
            inferBookDigitalPack(order.book?.slug || bookTitle);

        if (email) {
            await linkBookOrderToAccount({
                orderId: order.id,
                email,
                bookTitle,
                digitalProductId: digitalPack,
            });
        }

        // 1. Send WhatsApp Notification
        await sendWhatsApp(
`📚 নতুন বই Order!

👤 ক্রেতা: ${data.customerName}
📞 ফোন: ${data.phone}${email ? `\n📧 Email: ${email}` : ''}
🏠 ঠিকানা: ${data.address}
📖 বই: ${bookTitle} (x${data.quantity || 1})
💰 মোট: ৳${data.totalAmount}

অর্ডার দেখুন: ${appUrl}/ai-26/store/orders`
        );

        // 2. Send Email Notification
        await notifyAdminNewBookOrder({
            customerName: data.customerName,
            phone: data.phone,
            address: data.address,
            bookTitle,
            quantity: data.quantity || 1,
            totalAmount: data.totalAmount,
        });

        const res = NextResponse.json({
            ...order,
            linkedEmail: email || null,
            digitalProductId: digitalPack,
        });
        if (email) setStudentSessionCookie(res, email);
        return res;
    } catch (error) {
        console.error('Error creating order:', error);
        return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }
}
