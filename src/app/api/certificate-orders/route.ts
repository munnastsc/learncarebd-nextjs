import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

const ORDER_TYPE = 'CERTIFICATE_ORDER';

const ZONE_FEES: Record<string, number> = {
    inside_dhaka: 350,
    outside_dhaka: 450,
};

export interface CertificateOrderPayload {
    id: string;
    studentName: string;
    certificateTitle: string;
    certificateCode: string;
    phone: string;
    address: string;
    zone: 'inside_dhaka' | 'outside_dhaka';
    fee: number;
    txId: string;
    status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
    createdAt: string;
}

export async function GET() {
    try {
        const rows = await prisma.customPost.findMany({
            where: { type: ORDER_TYPE },
            orderBy: { createdAt: 'desc' },
        });

        const items: CertificateOrderPayload[] = rows.map((r) => {
            let parsed: Partial<CertificateOrderPayload> = {};
            try {
                parsed = JSON.parse(r.content || '{}');
            } catch {
                parsed = {};
            }
            return {
                id: r.id,
                studentName: parsed.studentName || r.title,
                certificateTitle: parsed.certificateTitle || r.category || 'Spoken English Certificate',
                certificateCode: parsed.certificateCode || 'LC-SPK-VERIFIED',
                phone: parsed.phone || '',
                address: parsed.address || '',
                zone: parsed.zone === 'inside_dhaka' ? 'inside_dhaka' : 'outside_dhaka',
                fee: typeof r.price === 'number' ? r.price : (parsed.fee || 450),
                txId: parsed.txId || 'Cash on Delivery',
                status: parsed.status || 'PENDING',
                createdAt: r.createdAt.toISOString(),
            };
        });

        return NextResponse.json({ items });
    } catch (e: any) {
        return NextResponse.json({ error: e.message || 'Failed to load orders' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const studentName = String(body.studentName || '').trim();
        const certificateTitle = String(body.certificateTitle || 'Spoken English Mastery').trim();
        const certificateCode = String(body.certificateCode || `LC-SPK-${Date.now().toString().slice(-6)}`).trim();
        const phone = String(body.phone || '').trim();
        const address = String(body.address || '').trim();
        const zone = body.zone === 'inside_dhaka' ? 'inside_dhaka' : 'outside_dhaka';
        const txId = String(body.txId || 'Cash on Delivery').trim();

        if (!studentName || !phone || !address) {
            return NextResponse.json(
                { error: 'নাম, মোবাইল নম্বর এবং কুরিয়ারের পূর্ণ ঠিকানা দিন।' },
                { status: 400 },
            );
        }

        const fee = ZONE_FEES[zone];
        const payload: Omit<CertificateOrderPayload, 'id'> = {
            studentName,
            certificateTitle,
            certificateCode,
            phone,
            address,
            zone,
            fee,
            txId,
            status: 'PENDING',
            createdAt: new Date().toISOString(),
        };

        const created = await prisma.customPost.create({
            data: {
                title: `${studentName} — ${certificateTitle}`,
                content: JSON.stringify(payload),
                type: ORDER_TYPE,
                price: fee,
                category: certificateCode,
            },
        });

        return NextResponse.json({
            success: true,
            order: { id: created.id, ...payload },
        });
    } catch (e: any) {
        return NextResponse.json({ error: e.message || 'Failed to submit order' }, { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const body = await req.json();
        const id = String(body.id || '').trim();
        const status = String(body.status || '').trim();

        if (!id || !['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].includes(status)) {
            return NextResponse.json({ error: 'Valid id and status are required' }, { status: 400 });
        }

        const existing = await prisma.customPost.findUnique({ where: { id } });
        if (!existing) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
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

        return NextResponse.json({ success: true, id, status });
    } catch (e: any) {
        return NextResponse.json({ error: e.message || 'Failed to update status' }, { status: 500 });
    }
}
