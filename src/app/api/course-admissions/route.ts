import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { setStudentSessionCookie } from '../../../lib/authCookie';
import { ensureCheckoutUser, grantEntitlement } from '../../../lib/entitlements';

const ADMISSION_TYPE = 'COURSE_ADMISSION';

export interface CourseAdmissionPayload {
    id: string;
    admissionCode: string;
    studentName: string;
    whatsapp: string;
    email: string;
    profession: string;
    courseTitle: string;
    courseSlug: string;
    regularFee: number;
    fee: number;
    paymentMethod: 'bkash' | 'nagad' | 'rocket' | 'later';
    senderNumber: string;
    txId: string;
    status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
    createdAt: string;
}

export async function GET() {
    try {
        const rows = await prisma.customPost.findMany({
            where: { type: ADMISSION_TYPE },
            orderBy: { createdAt: 'desc' },
        });

        const items: CourseAdmissionPayload[] = rows.map((r) => {
            let parsed: Partial<CourseAdmissionPayload> = {};
            try {
                parsed = JSON.parse(r.content || '{}');
            } catch {
                parsed = {};
            }
            return {
                id: r.id,
                admissionCode: parsed.admissionCode || r.category || 'LC-RP-0001',
                studentName: parsed.studentName || r.title,
                whatsapp: parsed.whatsapp || '',
                email: parsed.email || '',
                profession: parsed.profession || 'Student',
                courseTitle: parsed.courseTitle || 'English Reading & Pronunciation Mastery (Batch: 21 Jan 2027)',
                courseSlug: parsed.courseSlug || 'reading-pronunciation',
                regularFee: parsed.regularFee || 3000,
                fee: typeof r.price === 'number' ? r.price : (parsed.fee || 1500),
                paymentMethod: parsed.paymentMethod || 'bkash',
                senderNumber: parsed.senderNumber || '',
                txId: parsed.txId || 'Pending Payment',
                status: parsed.status || 'PENDING',
                createdAt: r.createdAt.toISOString(),
            };
        });

        return NextResponse.json({ items });
    } catch (e: any) {
        return NextResponse.json({ error: e.message || 'Failed to load admissions' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const studentName = String(body.studentName || '').trim();
        const whatsapp = String(body.whatsapp || '').trim();
        const email = String(body.email || '').trim().toLowerCase();
        const profession = String(body.profession || '').trim();
        const paymentMethodRaw = String(body.paymentMethod || 'bkash').trim().toLowerCase();
        const paymentMethod = (['bkash', 'nagad', 'rocket', 'later'].includes(paymentMethodRaw)
            ? paymentMethodRaw
            : 'bkash') as CourseAdmissionPayload['paymentMethod'];
        const senderNumber = String(body.senderNumber || '').trim();
        const txIdRaw = String(body.txId || '').trim();
        const courseTitle = String(body.courseTitle || 'English Reading & Pronunciation Mastery (Batch: 21 Jan 2027)').trim();
        const courseSlug = String(body.courseSlug || 'reading-pronunciation').trim();

        if (!studentName || !whatsapp || !email || !profession) {
            return NextResponse.json(
                { error: 'অনুগ্রহ করে নাম, WhatsApp নম্বর, ইমেইল এবং পেশা সঠিকভাবে পূরণ করুন।' },
                { status: 400 },
            );
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return NextResponse.json(
                { error: 'সঠিক ইমেইল ঠিকানা লিখুন।' },
                { status: 400 },
            );
        }

        if (paymentMethod !== 'later' && !txIdRaw) {
            return NextResponse.json(
                { error: 'Payment সম্পন্ন করে Transaction ID লিখুন অথবা "পরে Payment (সিট বুকিং)" সিলেক্ট করুন।' },
                { status: 400 },
            );
        }

        await ensureCheckoutUser({
            email,
            name: studentName,
        });

        const isKids = courseSlug === 'kids-english';
        const resolvedFee = isKids ? 5000 : 1500;
        const resolvedRegularFee = isKids ? 8000 : 3000;
        const admissionCode = `${isKids ? 'LC-KD' : 'LC-RP'}-${Date.now().toString().slice(-6)}`;
        const payload: Omit<CourseAdmissionPayload, 'id'> = {
            admissionCode,
            studentName,
            whatsapp,
            email,
            profession,
            courseTitle,
            courseSlug,
            regularFee: resolvedRegularFee,
            fee: resolvedFee,
            paymentMethod,
            senderNumber,
            txId: paymentMethod === 'later' ? 'Pay Later (Seat Reserved)' : txIdRaw,
            status: 'PENDING',
            createdAt: new Date().toISOString(),
        };

        const created = await prisma.customPost.create({
            data: {
                title: `${studentName} — ${courseTitle}`,
                content: JSON.stringify(payload),
                type: ADMISSION_TYPE,
                price: resolvedFee,
                category: admissionCode,
                link: `/courses/${courseSlug}`,
            },
        });

        const res = NextResponse.json({
            success: true,
            admission: { id: created.id, ...payload },
            loggedIn: true,
        });
        setStudentSessionCookie(res, email);
        return res;
    } catch (e: any) {
        return NextResponse.json({ error: e.message || 'ভর্তি আবেদন Submit করা যায়নি।' }, { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const body = await req.json();
        const id = String(body.id || '').trim();
        const status = String(body.status || '').trim();

        if (!id || !['PENDING', 'CONFIRMED', 'CANCELLED'].includes(status)) {
            return NextResponse.json({ error: 'Valid id and status are required' }, { status: 400 });
        }

        const existing = await prisma.customPost.findUnique({ where: { id } });
        if (!existing) {
            return NextResponse.json({ error: 'Admission record not found' }, { status: 404 });
        }

        let parsed: Record<string, any> = {};
        try {
            parsed = JSON.parse(existing.content || '{}');
        } catch {
            parsed = {};
        }

        parsed.status = status;
        await prisma.customPost.update({
            where: { id },
            data: { content: JSON.stringify(parsed) },
        });

        if (status === 'CONFIRMED' && parsed.email) {
            const productId =
                parsed.courseSlug === 'kids-english' ? 'kids_english' : 'reading_pronunciation';
            await grantEntitlement({
                email: String(parsed.email),
                productId,
                source: 'course_admission',
                note: `Admission ${parsed.admissionCode || ''}`,
            });
        }

        return NextResponse.json({ success: true, status });
    } catch (e: any) {
        return NextResponse.json({ error: e.message || 'Failed to update admission' }, { status: 500 });
    }
}
