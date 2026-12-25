import crypto from 'crypto';
import { prisma } from './prisma';
import { getSubscriptionDurationDays } from './phonicsBooksMeta';
import {
    PRODUCT_CATALOG,
    expandProductAccess,
    inferBookDigitalPack,
    type ProductId,
    type ProductMeta,
} from './productCatalog';

export {
    PRODUCT_CATALOG,
    expandProductAccess,
    inferBookDigitalPack,
    type ProductId,
    type ProductMeta,
};

const TYPE_ENTITLEMENT = 'USER_ENTITLEMENT';
const TYPE_BOOK_LINK = 'BOOK_ORDER_LINK';
const TYPE_VOUCHER = 'ACCESS_VOUCHER';
const TYPE_ADMISSION = 'COURSE_ADMISSION';

export interface EntitlementRecord {
    id: string;
    productId: ProductId;
    status: 'ACTIVE' | 'PENDING' | 'EXPIRED';
    source: 'subscription' | 'book_order' | 'voucher' | 'course_admission' | 'google_sheet';
    grantedAt: string;
    expiresAt: string | null;
    note?: string;
}

export interface VoucherRecord {
    id: string;
    code: string;
    productId: ProductId;
    label: string;
    usedByEmail: string | null;
    usedAt: string | null;
    createdAt: string;
}

/**
 * Grants or refreshes a product entitlement for a student email in CustomPost.
 */
export async function grantEntitlement(params: {
    email: string;
    productId: ProductId;
    source: EntitlementRecord['source'];
    note?: string;
    expiresAt?: Date | null;
}): Promise<void> {
    const cleanEmail = params.email.trim().toLowerCase();
    const existing = await prisma.customPost.findFirst({
        where: {
            type: TYPE_ENTITLEMENT,
            title: cleanEmail,
            category: params.productId,
        },
    });

    const days = getSubscriptionDurationDays(params.productId);
    const computedExpiry =
        params.expiresAt !== undefined
            ? params.expiresAt
            : new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    const payload = {
        productId: params.productId,
        status: 'ACTIVE',
        source: params.source,
        grantedAt: new Date().toISOString(),
        expiresAt: computedExpiry ? computedExpiry.toISOString() : null,
        note: params.note || '',
    };

    if (existing) {
        await prisma.customPost.update({
            where: { id: existing.id },
            data: { content: JSON.stringify(payload) },
        });
    } else {
        await prisma.customPost.create({
            data: {
                type: TYPE_ENTITLEMENT,
                title: cleanEmail,
                category: params.productId,
                content: JSON.stringify(payload),
            },
        });
    }
}

/**
 * Ensures a User row exists for checkout flows, returning its normalized email and password status.
 */
export async function ensureCheckoutUser(params: {
    email: string;
    password?: string;
    name?: string;
}): Promise<{ ok: boolean; created?: boolean; error?: string }> {
    const cleanEmail = params.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existing) {
        const dbPassword = existing.password || '123456';
        if (params.password && params.password !== dbPassword) {
            return { ok: false, error: 'এই ইমেইলের পাসওয়ার্ডটি মেলেনি। সঠিক পাসওয়ার্ড দিন অথবা নতুন ইমেইল ব্যবহার করুন।' };
        }
        if (params.name && !existing.name) {
            await prisma.user.update({
                where: { email: cleanEmail },
                data: { name: params.name.trim() },
            });
        }
        return { ok: true, created: false };
    }

    await prisma.user.create({
        data: {
            email: cleanEmail,
            name: params.name?.trim() || null,
            password: params.password?.trim() || '123456',
            isSubscribed: false,
        },
    });
    return { ok: true, created: true };
}

/**
 * Records a metadata link between a BookOrder ID and the buyer's account + free digital pack.
 */
export async function linkBookOrderToAccount(params: {
    orderId: string;
    email: string;
    bookTitle: string;
    digitalProductId: ProductId | null;
}): Promise<void> {
    const cleanEmail = params.email.trim().toLowerCase();
    await prisma.customPost.create({
        data: {
            type: TYPE_BOOK_LINK,
            title: cleanEmail,
            category: params.orderId,
            content: JSON.stringify({
                orderId: params.orderId,
                email: cleanEmail,
                bookTitle: params.bookTitle,
                digitalProductId: params.digitalProductId,
                unlocked: false,
            }),
        },
    });
}

/**
 * Unlocks the associated free digital pack when an admin confirms or delivers a printed book order.
 */
export async function syncBookOrderStatusEntitlement(orderId: string, newStatus: string): Promise<void> {
    const link = await prisma.customPost.findFirst({
        where: { type: TYPE_BOOK_LINK, category: orderId },
    });
    if (!link) return;

    let meta: { email?: string; bookTitle?: string; digitalProductId?: ProductId | null; unlocked?: boolean } = {};
    try {
        meta = JSON.parse(link.content || '{}');
    } catch {
        return;
    }

    const shouldUnlock = ['CONFIRMED', 'SHIPPED', 'DELIVERED'].includes(newStatus.toUpperCase());
    if (shouldUnlock && meta.email && meta.digitalProductId) {
        await grantEntitlement({
            email: meta.email,
            productId: meta.digitalProductId,
            source: 'book_order',
            note: `প্রিন্টেড বই (${meta.bookTitle || 'Hardcopy'}) সাথে ফ্রি আনলক`,
        });

        await prisma.customPost.update({
            where: { id: link.id },
            data: { content: JSON.stringify({ ...meta, unlocked: true }) },
        });
    }
}

/**
 * Creates a batch of unique printable voucher codes for offline/courier book buyers.
 */
export async function createVoucherBatch(productId: ProductId, count: number, customPrefix?: string): Promise<VoucherRecord[]> {
    const prefix =
        customPrefix ||
        (productId === 'phonics'
            ? 'LC-PHONICS'
            : productId === 'oxford_3000'
              ? 'LC-OX3K'
              : `LC-${productId.toUpperCase().slice(0, 6)}`);

    const safeCount = Math.max(1, Math.min(100, count));
    const created: VoucherRecord[] = [];

    for (let i = 0; i < safeCount; i++) {
        const seg1 = crypto.randomBytes(2).toString('hex').toUpperCase();
        const seg2 = crypto.randomBytes(2).toString('hex').toUpperCase();
        const code = `${prefix}-${seg1}-${seg2}`;
        const row = await prisma.customPost.create({
            data: {
                type: TYPE_VOUCHER,
                title: code,
                category: productId,
                content: JSON.stringify({
                    code,
                    productId,
                    label: PRODUCT_CATALOG[productId]?.title || productId,
                    usedByEmail: null,
                    usedAt: null,
                }),
            },
        });
        created.push({
            id: row.id,
            code,
            productId,
            label: PRODUCT_CATALOG[productId]?.title || productId,
            usedByEmail: null,
            usedAt: null,
            createdAt: row.createdAt.toISOString(),
        });
    }
    return created;
}

export async function listVouchers(): Promise<VoucherRecord[]> {
    const rows = await prisma.customPost.findMany({
        where: { type: TYPE_VOUCHER },
        orderBy: { createdAt: 'desc' },
        take: 300,
    });
    return rows.map((r) => {
        let p: Partial<VoucherRecord> = {};
        try {
            p = JSON.parse(r.content || '{}');
        } catch {}
        return {
            id: r.id,
            code: p.code || r.title,
            productId: (p.productId || r.category || 'phonics') as ProductId,
            label: p.label || PRODUCT_CATALOG[(r.category as ProductId) || 'phonics']?.title || r.category || '',
            usedByEmail: p.usedByEmail || null,
            usedAt: p.usedAt || null,
            createdAt: r.createdAt.toISOString(),
        };
    });
}

export async function redeemVoucherForEmail(codeRaw: string, email: string): Promise<{ ok: boolean; productId?: ProductId; title?: string; error?: string }> {
    const code = codeRaw.trim().toUpperCase();
    const cleanEmail = email.trim().toLowerCase();
    if (!code) return { ok: false, error: 'কোড লিখুন।' };

    const row = await prisma.customPost.findFirst({
        where: { type: TYPE_VOUCHER, title: code },
    });
    if (!row) {
        return { ok: false, error: 'কোডটি সঠিক নয়। অনুগ্রহ করে মিলিয়ে দেখুন।' };
    }

    let payload: Partial<VoucherRecord> = {};
    try {
        payload = JSON.parse(row.content || '{}');
    } catch {}

    if (payload.usedByEmail && payload.usedByEmail.toLowerCase() !== cleanEmail) {
        return { ok: false, error: 'এই কোডটি ইতোমধ্যে অন্য একটি অ্যাকাউন্টে ব্যবহার হয়ে গেছে।' };
    }

    const productId = (payload.productId || row.category || 'phonics') as ProductId;
    await grantEntitlement({
        email: cleanEmail,
        productId,
        source: 'voucher',
        note: `Voucher: ${code}`,
    });

    await prisma.customPost.update({
        where: { id: row.id },
        data: {
            content: JSON.stringify({
                ...payload,
                code,
                productId,
                usedByEmail: cleanEmail,
                usedAt: new Date().toISOString(),
            }),
        },
    });

    return {
        ok: true,
        productId,
        title: PRODUCT_CATALOG[productId]?.titleBn || productId,
    };
}

/**
 * Returns complete unified account state (owned products, pending items, book orders, admissions).
 */
export async function getAccountSummary(emailRaw: string) {
    const cleanEmail = emailRaw.trim().toLowerCase();
    const user = await prisma.user.findUnique({
        where: { email: cleanEmail },
        select: {
            id: true,
            name: true,
            email: true,
            isSubscribed: true,
            plan: true,
            subscriptionEnd: true,
            createdAt: true,
        },
    });

    if (!user) return null;

    const now = new Date();
    const directOwnedIds = new Set<string>();
    const entitlements: EntitlementRecord[] = [];

    // 1. Legacy User subscription check
    const legacyValid = Boolean(
        user.isSubscribed && (!user.subscriptionEnd || new Date(user.subscriptionEnd) >= now)
    );
    if (legacyValid && user.plan && user.plan in PRODUCT_CATALOG) {
        directOwnedIds.add(user.plan);
        entitlements.push({
            id: `legacy-${user.plan}`,
            productId: user.plan as ProductId,
            status: 'ACTIVE',
            source: 'subscription',
            grantedAt: user.createdAt.toISOString(),
            expiresAt: user.subscriptionEnd ? user.subscriptionEnd.toISOString() : null,
        });
    }

    // 2. Multi-product entitlements in CustomPost
    const entRows = await prisma.customPost.findMany({
        where: { type: TYPE_ENTITLEMENT, title: cleanEmail },
        orderBy: { updatedAt: 'desc' },
    });

    for (const r of entRows) {
        try {
            const p = JSON.parse(r.content || '{}');
            const pid = (p.productId || r.category) as ProductId;
            if (!(pid in PRODUCT_CATALOG)) continue;
            const expired = Boolean(p.expiresAt && new Date(p.expiresAt) < now);
            const status: EntitlementRecord['status'] = expired ? 'EXPIRED' : 'ACTIVE';
            if (status === 'ACTIVE') directOwnedIds.add(pid);
            if (!entitlements.some((e) => e.productId === pid && e.status === 'ACTIVE')) {
                entitlements.push({
                    id: r.id,
                    productId: pid,
                    status,
                    source: p.source || 'subscription',
                    grantedAt: p.grantedAt || r.createdAt.toISOString(),
                    expiresAt: p.expiresAt || null,
                    note: p.note || '',
                });
            }
        } catch {}
    }

    // 3. Payment requests (Pending + Approved + Rejected)
    const payments = await prisma.paymentRequest.findMany({
        where: { email: cleanEmail },
        orderBy: { createdAt: 'desc' },
    });

    // 4. Book orders linked to this email
    const bookLinks = await prisma.customPost.findMany({
        where: { type: TYPE_BOOK_LINK, title: cleanEmail },
        orderBy: { createdAt: 'desc' },
    });
    const orderIds = bookLinks.map((b) => b.category).filter((x): x is string => Boolean(x));
    const bookOrdersRaw = orderIds.length
        ? await prisma.bookOrder.findMany({
              where: { id: { in: orderIds } },
              include: { book: true },
              orderBy: { createdAt: 'desc' },
          })
        : [];

    const bookOrders = bookOrdersRaw.map((o) => {
        const link = bookLinks.find((l) => l.category === o.id);
        let digitalProductId: ProductId | null = inferBookDigitalPack(o.book?.slug || o.book?.title);
        try {
            const parsed = JSON.parse(link?.content || '{}');
            if (parsed.digitalProductId) digitalProductId = parsed.digitalProductId;
        } catch {}
        return {
            id: o.id,
            bookTitle: o.book?.title || 'LearnCare Book',
            quantity: o.quantity,
            totalAmount: o.totalAmount,
            status: o.status,
            digitalProductId,
            digitalUnlocked: ['CONFIRMED', 'SHIPPED', 'DELIVERED'].includes(o.status),
            createdAt: o.createdAt.toISOString(),
        };
    });

    // 5. Course admissions matching this email
    const admissionRows = await prisma.customPost.findMany({
        where: { type: TYPE_ADMISSION },
        orderBy: { createdAt: 'desc' },
        take: 100,
    });
    const admissions = admissionRows
        .map((r) => {
            try {
                const p = JSON.parse(r.content || '{}');
                if ((p.email || '').toLowerCase() !== cleanEmail) return null;
                return {
                    id: r.id,
                    admissionCode: p.admissionCode || r.category || '',
                    courseTitle: p.courseTitle || r.title,
                    fee: p.fee || r.price || 1500,
                    status: p.status || 'PENDING',
                    txId: p.txId || '',
                    createdAt: r.createdAt.toISOString(),
                };
            } catch {
                return null;
            }
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const activeProductIds = Array.from(expandProductAccess(directOwnedIds));

    return {
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            isSubscribed: activeProductIds.length > 0 || legacyValid,
            plan: user.plan,
            subscriptionEnd: user.subscriptionEnd ? user.subscriptionEnd.toISOString() : null,
        },
        activeProductIds,
        entitlements,
        payments: payments.map((p) => ({
            id: p.id,
            plan: (p.plan || 'spoken') as ProductId,
            amount: p.amount,
            transactionId: p.transactionId,
            status: p.status,
            createdAt: p.createdAt.toISOString(),
        })),
        bookOrders,
        admissions,
    };
}
