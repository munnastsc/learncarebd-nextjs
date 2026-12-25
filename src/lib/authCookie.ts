import { NextResponse } from 'next/server';

export const STUDENT_SESSION_COOKIE = 'student_session';

/**
 * Sets the persistent 30-day student session cookie so checkouts auto-login.
 */
export function setStudentSessionCookie(res: NextResponse, email: string): void {
    const cleanEmail = email.trim().toLowerCase();
    res.cookies.set(STUDENT_SESSION_COOKIE, cleanEmail, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30,
        path: '/',
    });
}
