import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { STUDENT_SESSION_COOKIE, setStudentSessionCookie } from '../../../../lib/authCookie';
import { ensureCheckoutUser, grantEntitlement, redeemVoucherForEmail } from '../../../../lib/entitlements';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const code = String(body.code || '').trim().toUpperCase();
        const source = String(body.source || 'voucher');
        const cookieStore = await cookies();
        const sessionEmail = cookieStore.get(STUDENT_SESSION_COOKIE)?.value;
        const bodyEmail = String(body.email || '').trim().toLowerCase();
        const email = (sessionEmail || bodyEmail).trim().toLowerCase();

        if (!email) {
            return NextResponse.json(
                { error: 'কোড রিডিম করতে অনুগ্রহ করে আগে ইমেইল দিয়ে Login করুন বা নিচে ইমেইল দিন।' },
                { status: 401 }
            );
        }

        if (!sessionEmail && bodyEmail) {
            const ensure = await ensureCheckoutUser({
                email: bodyEmail,
                password: String(body.password || '').trim() || undefined,
            });
            if (!ensure.ok) {
                return NextResponse.json({ error: ensure.error }, { status: 401 });
            }
        }

        // Allow linking validated Google Sheet Oxford 3000 code directly to logged-in account
        if (source === 'google_sheet' && code) {
            await grantEntitlement({
                email,
                productId: 'oxford_3000',
                source: 'google_sheet',
                note: `Oxford Sheet Code: ${code}`,
            });
            const res = NextResponse.json({
                ok: true,
                productId: 'oxford_3000',
                title: 'Oxford 3000™ শব্দ, IPA ও Speaking App',
            });
            if (!sessionEmail) setStudentSessionCookie(res, email);
            return res;
        }

        const result = await redeemVoucherForEmail(code, email);
        if (!result.ok) {
            return NextResponse.json({ error: result.error }, { status: 400 });
        }

        const res = NextResponse.json(result);
        if (!sessionEmail) setStudentSessionCookie(res, email);
        return res;
    } catch {
        return NextResponse.json({ error: 'কোড ভেরিফাই করা যায়নি।' }, { status: 500 });
    }
}
