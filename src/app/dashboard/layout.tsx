import { cookies } from 'next/headers';
import SubscriptionGuard from '../../components/SubscriptionGuard';
import { getAccountSummary } from '../../lib/entitlements';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const cookieStore = await cookies();
    const email = cookieStore.get('student_session')?.value;

    let isSubscribed = false;
    let subscriptionEnd: string | null = null;
    let hasExpired = true;
    let plan: string | null = null;
    let activeProductIds: string[] = [];

    if (email) {
        try {
            const summary = await getAccountSummary(email);
            if (summary) {
                isSubscribed = summary.user.isSubscribed;
                subscriptionEnd = summary.user.subscriptionEnd;
                activeProductIds = summary.activeProductIds;
                plan = summary.user.plan || (activeProductIds[0] ?? null);
                hasExpired = !isSubscribed;
            }
        } catch {
            // Fallback gracefully
        }
    }

    return (
        <SubscriptionGuard
            isSubscribed={isSubscribed}
            subscriptionEnd={subscriptionEnd}
            hasExpired={hasExpired}
            plan={plan}
            activeProductIds={activeProductIds}
        >
            {children}
        </SubscriptionGuard>
    );
}
