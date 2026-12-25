import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { createVoucherBatch, listVouchers, type ProductId, PRODUCT_CATALOG } from '../../../../lib/entitlements';

export async function GET() {
    try {
        const items = await listVouchers();
        return NextResponse.json({ items });
    } catch {
        return NextResponse.json({ error: 'Failed to load vouchers' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const productId = String(body.productId || 'phonics') as ProductId;
        const count = Number(body.count || 10);
        if (!(productId in PRODUCT_CATALOG)) {
            return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
        }
        const created = await createVoucherBatch(productId, count);
        return NextResponse.json({ items: created });
    } catch {
        return NextResponse.json({ error: 'Failed to create voucher batch' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');
        if (!id) return NextResponse.json({ error: 'Voucher id required' }, { status: 400 });
        await prisma.customPost.delete({ where: { id } });
        return NextResponse.json({ ok: true });
    } catch {
        return NextResponse.json({ error: 'Failed to delete voucher' }, { status: 500 });
    }
}
