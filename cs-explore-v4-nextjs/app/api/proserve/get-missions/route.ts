import { NextRequest } from 'next/server';
import { db } from '@/lib/db/db';
// import { Prisma } from '@prisma/client';

export async function GET(req: NextRequest) {
  try {
    console.log('[PROSERV][GET MISSIONS]');
    // Use raw SQL to replicate the original join and order
    const missions = await (db as any).$queryRawUnsafe(`
      SELECT kantata_product_missions.*, kantata_product_categories.categoryOrder
      FROM kantata_product_missions
      LEFT JOIN kantata_product_categories 
        ON kantata_product_missions.categoryId = kantata_product_categories.id
      ORDER BY kantata_product_categories.categoryOrder ASC, kantata_product_missions.missionOrderInCategory ASC
    `);

    return new Response(JSON.stringify({ missions }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    console.error('[GET MISSIONS ERROR]', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}