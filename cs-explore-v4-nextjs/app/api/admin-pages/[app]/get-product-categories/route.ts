import { db } from '@/lib/db/db';
import { routeParams } from '@/lib/reports/routeParams';
import { NextRequest } from 'next/server';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ app: string;}> }
) {
  try {
    const { app } = await context.params;
    console.log('[API][AdminPages][GetProductCategories] Getting product categories for app:', app);

    const config = routeParams[app];
    if (!config) return new Response('Invalid app', { status: 400 });

    let result = await (db as any).kantata_product_categories.findMany({
        orderBy: {
          updatedAt: 'asc',
        },
      });
    
    const options = result.map((q: any) => ({
      value: q.id,
      label: q.product,
    })); 

    return new Response(JSON.stringify({ options }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error(`Error loading product categories:`, err);
    return Response.json({ error: 'Failed to load product categories' }, { status: 500 });
  }
}