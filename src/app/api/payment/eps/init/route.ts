import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { setStudentSessionCookie } from '../../../../../lib/authCookie';
import { ensureCheckoutUser, type ProductId } from '../../../../../lib/entitlements';
import {
    generateMerchantTransactionId,
    getEpsConfig,
    initializeEpsPayment,
} from '../../../../../lib/epsGateway';

export const runtime = 'nodejs';

const TYPE_EPS_TX = 'EPS_TX_META';

type InitBody = {
    kind?: 'subscription' | 'book_order' | 'course_admission';
    plan?: ProductId | string;
    amount?: number;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
    password?: string;
    address?: string;
    profession?: string;
    bookId?: string;
    bookSlug?: string;
    bookTitle?: string;
    productName?: string;
};

export async function POST(request: NextRequest) {
    try {
        const cfg = getEpsConfig();
        if (!cfg) {
            return NextResponse.json(
                {
                    error: 'EPS Payment Gateway এখনো এনভায়রনমেন্ট কী-তে কনফিগার করা হয়নি। অনুগ্রহ করে bKash/Nagad ব্যবহার করুন অথবা অ্যাডমিনকে EPS Live Credentials সেট করতে বলুন।',
                    epsNotConfigured: true,
                },
                { status: 503 }
            );
        }

        const body = (await request.json()) as InitBody;
        const kind = body.kind || 'subscription';
        const plan = String(body.plan || 'spoken');
        const amount = Number(body.amount || 0);
        const customerName = String(body.customerName || '').trim() || 'LearnCare Student';
        const customerEmail = String(body.customerEmail || '').trim().toLowerCase();
        const customerPhone = String(body.customerPhone || '').trim() || '01700000000';
        const password = String(body.password || '').trim() || '123456';
        const address = String(body.address || 'Dhaka, Bangladesh').trim();

        if (!customerEmail || !amount || amount <= 0) {
            return NextResponse.json({ error: 'ইমেইল ও সঠিক পরিমাণ টাকা আবশ্যক।' }, { status: 400 });
        }

        const ensureRes = await ensureCheckoutUser({
            email: customerEmail,
            password,
            name: customerName,
        });
        if (!ensureRes.ok) {
            return NextResponse.json({ error: ensureRes.error }, { status: 401 });
        }

        const merchantTransactionId = generateMerchantTransactionId();
        const customerOrderId = `ORD-${merchantTransactionId.slice(-10)}`;

        // Determine callback base URL from configured app URL or request origin
        const reqOrigin = `${request.nextUrl.protocol}//${request.nextUrl.host}`;
        const appUrl = (process.env.NEXT_PUBLIC_APP_URL || reqOrigin || 'https://learncarebd.com').replace(/\/$/, '');

        const productName =
            body.productName?.trim() ||
            body.bookTitle?.trim() ||
            `LearnCare Academy - ${plan}`;

        const metaPayload = {
            kind,
            plan,
            amount,
            customerName,
            customerEmail,
            customerPhone,
            address,
            profession: body.profession || '',
            bookId: body.bookId || '',
            bookSlug: body.bookSlug || '',
            bookTitle: body.bookTitle || '',
            productName,
            status: 'INITIATED',
            createdAt: new Date().toISOString(),
        };

        // Store pending metadata & pending PaymentRequest in DB
        await prisma.customPost.create({
            data: {
                type: TYPE_EPS_TX,
                title: merchantTransactionId,
                category: kind,
                price: amount,
                content: JSON.stringify(metaPayload),
            },
        });

        await prisma.paymentRequest.create({
            data: {
                email: customerEmail,
                transactionId: merchantTransactionId,
                amount,
                plan,
                status: 'PENDING',
            },
        });

        const ipAddress =
            request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '103.12.45.69';

        const initRes = await initializeEpsPayment(cfg, {
            merchantTransactionId,
            customerOrderId,
            amount,
            successUrl: `${appUrl}/api/payment/eps/callback?status=success`,
            failUrl: `${appUrl}/api/payment/eps/callback?status=fail`,
            cancelUrl: `${appUrl}/api/payment/eps/callback?status=cancel`,
            customerName,
            customerEmail,
            customerPhone,
            customerAddress: address,
            productName,
            productCategory: kind === 'book_order' ? 'Books' : 'Education Course',
            ipAddress,
        });

        const res = NextResponse.json({
            success: true,
            redirectUrl: initRes.redirectUrl,
            merchantTransactionId,
            epsTransactionId: initRes.transactionId,
        });
        setStudentSessionCookie(res, customerEmail);
        return res;
    } catch (error: any) {
        console.error('EPS Init Error:', error);
        return NextResponse.json(
            { error: error?.message || 'EPS পেমেন্ট গেটওয়ে শুরু করা যায়নি।' },
            { status: 500 }
        );
    }
}
