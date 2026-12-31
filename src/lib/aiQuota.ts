import { cookies, headers } from 'next/headers';
import { prisma } from './prisma';
import { STUDENT_SESSION_COOKIE } from './authCookie';
import { getAccountSummary } from './entitlements';

const TYPE_AI_QUOTA = 'AI_DAILY_QUOTA';

export interface AiQuotaResult {
    allowed: boolean;
    used: number;
    limit: number;
    remaining: number;
    tier: 'guest' | 'starter_or_spoken' | 'ielts_pro' | 'unlimited';
    messageBn: string;
}

function getUtcDateKey(): string {
    return new Date().toISOString().slice(0, 10);
}

/**
 * Enforces daily per-student or per-IP AI usage limits in CustomPost without schema migrations.
 */
export async function checkAndConsumeAiQuota(): Promise<AiQuotaResult> {
    try {
        const cookieStore = await cookies();
        const hdrs = await headers();
        const email = cookieStore.get(STUDENT_SESSION_COOKIE)?.value?.trim().toLowerCase() || '';
        const ip =
            hdrs.get('x-forwarded-for')?.split(',')[0]?.trim() ||
            hdrs.get('x-real-ip')?.trim() ||
            'anonymous';

        let limit = 5;
        let tier: AiQuotaResult['tier'] = 'guest';

        if (email) {
            const summary = await getAccountSummary(email);
            const active = new Set(summary?.activeProductIds || []);
            if (active.has('unlimited_chat')) {
                limit = 100;
                tier = 'unlimited';
            } else if (active.has('ielts_spoken') || active.has('ielts_spoken_3m')) {
                limit = 25;
                tier = 'ielts_pro';
            } else if (active.size > 0) {
                limit = 12;
                tier = 'starter_or_spoken';
            } else {
                limit = 5;
                tier = 'guest';
            }
        }

        const dateKey = getUtcDateKey();
        const identity = email || `ip:${ip}`;
        const rowTitle = `${dateKey}:${identity}`;

        const existing = await prisma.customPost.findFirst({
            where: { type: TYPE_AI_QUOTA, title: rowTitle },
        });

        const currentUsed = existing ? Math.max(0, Math.round(Number(existing.price) || 0)) : 0;

        if (currentUsed >= limit) {
            const messageBn =
                tier === 'guest'
                    ? `ফ্রি ট্রায়ালে আজকের ${limit}টি AI প্রশ্নের লিমিট শেষ হয়েছে। প্রতিদিন ২৫+ AI প্রশ্ন ও সম্পূর্ণ কোর্স আনলক করতে সাবস্ক্রিপশন নিন (/dashboard/payment)।`
                    : `আজকের ${limit}টি AI প্রশ্নের দৈনিক লিমিট পূর্ণ হয়েছে। আগামীকাল আবার নতুন কোটা পাবেন অথবা VIP Unlimited প্ল্যানে আপগ্রেড করতে পারবেন।`;

            return {
                allowed: false,
                used: currentUsed,
                limit,
                remaining: 0,
                tier,
                messageBn,
            };
        }

        const nextUsed = currentUsed + 1;
        if (existing) {
            await prisma.customPost.update({
                where: { id: existing.id },
                data: {
                    price: nextUsed,
                    content: JSON.stringify({ tier, updatedAt: new Date().toISOString() }),
                },
            });
        } else {
            await prisma.customPost.create({
                data: {
                    type: TYPE_AI_QUOTA,
                    title: rowTitle,
                    category: tier,
                    price: nextUsed,
                    content: JSON.stringify({ tier, createdAt: new Date().toISOString() }),
                },
            });
        }

        return {
            allowed: true,
            used: nextUsed,
            limit,
            remaining: Math.max(0, limit - nextUsed),
            tier,
            messageBn: '',
        };
    } catch {
        // Fail open cleanly if DB check encounters a transient blip
        return {
            allowed: true,
            used: 0,
            limit: 10,
            remaining: 10,
            tier: 'guest',
            messageBn: '',
        };
    }
}
