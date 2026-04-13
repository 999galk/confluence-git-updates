import { NextRequest } from 'next/server';
import { getDhiData } from './controller';

export async function GET(req: NextRequest) {
    try {
        const url = new URL(req.url);
        const idParam = url.searchParams.get('id');

        const queryCustomerId =
            idParam && !isNaN(Number(idParam)) ? parseInt(idParam, 10) : undefined;

        return await getDhiData({ queryCustomerId });
    } catch (error) {
        console.error('[API][DHI][route.ts] Error:', error);
        return new Response(JSON.stringify({ error: 'Unexpected error' }), {
            status: 500,
        });
    }
}
