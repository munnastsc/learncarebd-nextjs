import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { getSubscriptionDurationDays } from '../../../../../lib/phonicsBooksMeta';
import { grantEntitlement, inferBookDigitalPack, type ProductId } from '../../../../../lib/entitlements';
import { setStudentSessionCookie } from '../../../../../lib/authCookie';
import { getEpsConfig, verifyEpsTransaction } from '../../../../../lib/epsGateway';
import { sendWhatsApp } from '../../../../../lib/whatsapp';
import { notifyAdminNewOrder } from '../../../../../lib/email';

export const runtime = 'nodejs';

const TYPE_EPS_TX = 'EPS_TX_META';

export async function GET(request: NextRequest) {
    const sp = request.nextUrl.searchParams;
    const statusParam = (sp.get('status') || '').toLowerCase();
    const merchantTransactionId =
        sp.get('MerchantTransactionId') ||
        sp.get('merchantTransactionId') ||
        sp.get('merchantTransactonId') ||
        '';
    const epsTransactionId =
        sp.get('EPSTransactionId') ||
        sp.get('EpsTransactionId') ||
        sp.get('epsTransactionId') ||
        '';

    const reqOrigin = `${request.nextUrl.protocol}//${request.nextUrl.host}`;
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || reqOrigin || 'https://learncarebd.com').replace(/\/$/, '');

    if (!merchantTransactionId) {
        return NextResponse.redirect(`${appUrl}/dashboard/payment/eps-result?status=fail&reason=missing_tx`);
    }

    const txRecord = await prisma.customPost.findFirst({
        where: { type: TYPE_EPS_TX, title: merchantTransactionId },
        orderBy: { createdAt: 'desc' },
    });

    let meta: any = {};
    try {
        meta = txRecord ? JSON.parse(txRecord.content) : {};
    } catch {
        meta = {};
    }

    const plan = String(meta.plan || 'spoken');

    // Handle explicit fail / cancel immediately
    if (statusParam !== 'success') {
        if (txRecord && meta.status === 'INITIATED') {
            await prisma.customPost.update({
                where: { id: txRecord.id },
                data: {
                    content: JSON.stringify({
                        ...meta,
                        status: statusParam === 'cancel' ? 'CANCELLED' : 'FAILED',
                        epsTransactionId,
                        updatedAt: new Date().toISOString(),
                    }),
                },
            });
            await prisma.paymentRequest.updateMany({
                where: { transactionId: merchantTransactionId, status: 'PENDING' },
                data: { status: 'REJECTED' },
            });
        }
        return NextResponse.redirect(
            `${appUrl}/dashboard/payment/eps-result?status=${encodeURIComponent(statusParam || 'fail')}&tx=${encodeURIComponent(merchantTransactionId)}&plan=${encodeURIComponent(plan)}`
        );
    }

    const cfg = getEpsConfig();
    if (!cfg) {
        return NextResponse.redirect(
            `${appUrl}/dashboard/payment/eps-result?status=fail&tx=${encodeURIComponent(merchantTransactionId)}&reason=config_missing`
        );
    }

    try {
        const verified = await verifyEpsTransaction(cfg, merchantTransactionId, epsTransactionId);
        const expectedAmount = Number(meta.amount || 0);

        if (!verified.ok || (expectedAmount > 0 && verified.totalAmount + 1 < expectedAmount)) {
            await prisma.paymentRequest.updateMany({
                where: { transactionId: merchantTransactionId, status: 'PENDING' },
                data: { status: 'REJECTED' },
            });
            return NextResponse.redirect(
                `${appUrl}/dashboard/payment/eps-result?status=fail&tx=${encodeURIComponent(merchantTransactionId)}&plan=${encodeURIComponent(plan)}&reason=verify_failed`
            );
        }

        // Idempotent activation: if already COMPLETED, redirect directly to success
        if (meta.status !== 'COMPLETED' && meta.customerEmail) {
            const email = String(meta.customerEmail).trim().toLowerCase();
            const days = getSubscriptionDurationDays(plan);
            const subEnd = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

            await prisma.paymentRequest.updateMany({
                where: { transactionId: merchantTransactionId },
                data: { status: 'APPROVED' },
            });

            await prisma.user.updateMany({
                where: { email },
                data: {
                    isSubscribed: true,
                    plan,
                    subscriptionEnd: subEnd,
                },
            });

            const digitalProductId =
                meta.kind === 'book_order'
                    ? (inferBookDigitalPack(meta.bookSlug || meta.bookTitle || plan) || (plan as ProductId))
                    : (plan as ProductId);

            await grantEntitlement({
                email,
                productId: digitalProductId,
                source: meta.kind === 'book_order' ? 'book_order' : 'subscription',
                expiresAt: subEnd,
                note: `EPS Verified (${verified.financialEntity}): ${verified.epsTransactionId || merchantTransactionId}`,
            });

            // If it was a printed book order, create BookOrder record too
            if (meta.kind === 'book_order' && meta.bookId) {
                try {
                    const order = await prisma.bookOrder.create({
                        data: {
                            bookId: meta.bookId,
                            customerName: meta.customerName || 'LearnCare Student',
                            phone: meta.customerPhone || '',
                            address: `${meta.address || ''} [EPS PAID: ${verified.epsTransactionId || merchantTransactionId}]`,
                            quantity: 1,
                            totalAmount: expectedAmount,
                            status: 'CONFIRMED',
                        },
                    });
                    await prisma.customPost.create({
                        data: {
                            type: 'BOOK_ORDER_LINK',
                            title: email,
                            category: order.id,
                            link: digitalProductId || '',
                            price: expectedAmount,
                            content: JSON.stringify({
                                bookSlug: meta.bookSlug || '',
                                bookTitle: meta.bookTitle || '',
                                digitalProductId,
                                epsPaid: true,
                            }),
                        },
                    });
                } catch (bookErr) {
                    console.warn('EPS BookOrder link warning:', bookErr);
                }
            }

            if (txRecord) {
                await prisma.customPost.update({
                    where: { id: txRecord.id },
                    data: {
                        content: JSON.stringify({
                            ...meta,
                            status: 'COMPLETED',
                            epsTransactionId: verified.epsTransactionId,
                            financialEntity: verified.financialEntity,
                            verifiedAt: new Date().toISOString(),
                        }),
                    },
                });
            }

            await sendWhatsApp(
`⚡ EPS অটো পেমেন্ট কনফার্ম!

👤 Name: ${meta.customerName || ''}
📧 Email: ${email}
📦 Plan: ${meta.productName || plan}
💳 Method: EPS (${verified.financialEntity})
💰 Amount: ৳${verified.totalAmount}
🧾 TxID: ${verified.epsTransactionId || merchantTransactionId}`
            );

            await notifyAdminNewOrder({
                email,
                plan: `EPS (${verified.financialEntity}): ${meta.productName || plan}`,
                amount: verified.totalAmount,
                transactionId: verified.epsTransactionId || merchantTransactionId,
            });
        }

        const okRes = NextResponse.redirect(
            `${appUrl}/dashboard/payment/eps-result?status=success&tx=${encodeURIComponent(merchantTransactionId)}&epsTx=${encodeURIComponent(epsTransactionId || '')}&plan=${encodeURIComponent(plan)}`
        );
        if (meta.customerEmail) {
            setStudentSessionCookie(okRes, String(meta.customerEmail).trim().toLowerCase());
        }
        return okRes;
    } catch (error) {
        console.error('EPS Callback Verify Error:', error);
        return NextResponse.redirect(
            `${appUrl}/dashboard/payment/eps-result?status=fail&tx=${encodeURIComponent(merchantTransactionId)}&plan=${encodeURIComponent(plan)}&reason=server_error`
        );
    }
}
