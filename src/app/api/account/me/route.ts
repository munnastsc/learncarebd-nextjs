import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { STUDENT_SESSION_COOKIE } from '../../../../lib/authCookie';
import { getAccountSummary } from '../../../../lib/entitlements';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const cookieStore = await cookies();
        const email = cookieStore.get(STUDENT_SESSION_COOKIE)?.value;
        if (!email) {
            return NextResponse.json({ loggedIn: false, user: null, activeProductIds: [] });
        }

        const summary = await getAccountSummary(email);
        if (!summary) {
            return NextResponse.json({ loggedIn: false, user: null, activeProductIds: [] });
        }

        return NextResponse.json({
            loggedIn: true,
            ...summary,
        });
    } catch {
        return NextResponse.json({ loggedIn: false, user: null, activeProductIds: [] });
    }
}
