import { getDhiData } from './controller';
import { requireSession } from '@/lib/auth/requireSession';
import { NextRequest, NextResponse } from 'next/server';

export async function handleDhiSessionRequest(req: NextRequest) {
    try {
        const session = await requireSession();

        const url = new URL(req.url);
        const queryCustomerId = url.searchParams.get('id');

        const result = await getDhiData({
            queryCustomerId: queryCustomerId ? parseInt(queryCustomerId) : undefined
        });

        // Type guard: make sure result is not an error response
        if ('redirectId' in result && result.redirectId) {
            return NextResponse.redirect(new URL(`/dhi?id=${result.redirectId}`, req.url));
        }

        return NextResponse.json(result);
    } catch (err: any) {
        if (err.message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        console.error('DHI session error:', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
