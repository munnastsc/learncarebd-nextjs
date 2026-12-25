import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { syncBookOrderStatusEntitlement } from '../../../../lib/entitlements';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const orderId = (await params).id;
        const data = await req.json();
        const order = await prisma.bookOrder.update({
            where: { id: orderId },
            data: {
                status: data.status,
            }
        });
        await syncBookOrderStatusEntitlement(orderId, String(data.status || ''));
        return NextResponse.json(order);
    } catch (error) {
        console.error('Error updating order:', error);
        return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
    }
}
