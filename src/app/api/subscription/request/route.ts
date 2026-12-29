import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { createLocalPaymentRequest, findLocalPaymentByTransaction } from '../../../../lib/localStore';
import { sendWhatsApp } from '../../../../lib/whatsapp';
import { notifyAdminNewOrder } from '../../../../lib/email';
import { getSubscriptionDurationDays } from '../../../../lib/phonicsBooksMeta';
import { setStudentSessionCookie } from '../../../../lib/authCookie';
import { ensureCheckoutUser, grantEntitlement, type ProductId } from '../../../../lib/entitlements';

const PLAN_LABELS: Record<string, string> = {
    phonics: 'Phonics 4-Books Combo (৳199 One-Time | নিয়মিত ৳999)',
    how_to_read: 'How to Read English Digital Pack (৳149 One-Time | বই ৳450)',
    oxford_3000: 'Oxford 3000™ Audio Word Pack (৳149 One-Time)',
    ipa_phonetics: 'IPA 44 Sounds & British Phonetics Master (৳199 Lifetime | প্রিন্ট বই ৳550)',
    american_pronunciation: 'American Pronunciation Practice Mastery (110 Modules | ৳299 Lifetime)',
    grammar_pro: 'Grammar Mastery Edition (৳199)',
    spoken: 'Spoken English (৳199)',
    ielts_spoken: 'IELTS + Spoken English (৳499)',
    unlimited_chat: 'Unlimited AI Chat (৳799)',
};

type Body = {
    name?: string;
    email?: string;
    password?: string;
    transactionId?: string;
    amount?: number;
    plan?: string;
};

export async function POST(request: Request) {
    try {
        const body = (await request.json()) as Body;
        const email = body.email?.trim().toLowerCase();
        const password = body.password?.trim();
        const transactionId = body.transactionId?.trim().toUpperCase();
        const amount = Number(body.amount || 0);
        const plan = body.plan || 'spoken';

        if (!email || !transactionId || !amount) {
            return NextResponse.json({ error: 'email, transactionId, amount required.' }, { status: 400 });
        }

        try {
            const existing = await prisma.paymentRequest.findUnique({ where: { transactionId } });
            const ensureRes = await ensureCheckoutUser({
                email,
                password,
                name: body.name,
            });
            if (!ensureRes.ok) {
                return NextResponse.json({ error: ensureRes.error }, { status: 401 });
            }

            if (existing) {
                if (existing.email === 'SMS_WEBHOOK_RECEIVED' && existing.status === 'APPROVED') {
                    await prisma.paymentRequest.update({
                        where: { transactionId },
                        data: { email, plan }
                    });

                    const days = getSubscriptionDurationDays(plan);
                    const subEnd = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

                    await prisma.user.update({
                        where: { email },
                        data: {
                            isSubscribed: true,
                            plan,
                            subscriptionEnd: subEnd
                        }
                    });
                    await grantEntitlement({
                        email,
                        productId: plan as ProductId,
                        source: 'subscription',
                        expiresAt: subEnd,
                        note: `Instant TxID: ${transactionId}`,
                    });

                    const okRes = NextResponse.json({ success: true, status: 'APPROVED', instantActivation: true, loggedIn: true });
                    setStudentSessionCookie(okRes, email);
                    return okRes;
                }
                return NextResponse.json({ error: 'Transaction ID already submitted.' }, { status: 409 });
            }

            const row = await prisma.paymentRequest.create({
                data: { email, transactionId, amount, plan, status: 'PENDING' },
            });

            // Notify admin via WhatsApp and Email
            await sendWhatsApp(
`🔔 নতুন Order!

📧 Email: ${email}
📦 Plan: ${PLAN_LABELS[plan] || plan}
💰 Amount: ৳${amount}
🧾 TxID: ${transactionId}

Approve: ${process.env.NEXT_PUBLIC_APP_URL || 'https://iltes.vercel.app'}/ai-26/orders`
            );

            await notifyAdminNewOrder({
                email,
                plan: PLAN_LABELS[plan] || plan,
                amount,
                transactionId,
            });

            const pendingRes = NextResponse.json({ success: true, id: row.id, status: row.status, source: 'database', loggedIn: true });
            setStudentSessionCookie(pendingRes, email);
            return pendingRes;
        } catch {
            const existing = await findLocalPaymentByTransaction(transactionId);
            if (existing) return NextResponse.json({ error: 'Transaction ID already submitted.' }, { status: 409 });

            const row = await createLocalPaymentRequest({ email, transactionId, amount });
            if (!row) return NextResponse.json({ error: 'Transaction ID already submitted.' }, { status: 409 });
            return NextResponse.json({ success: true, id: row.id, status: row.status, source: 'local' });
        }
    } catch {
        return NextResponse.json({ error: 'Could not create request.' }, { status: 500 });
    }
}
