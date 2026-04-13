import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/db';
import { routeParams } from '@/lib/reports/routeParams';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ app: string; id: string }> } 
) {
  try {
    const { id } = await req.json(); 
    const { app } = await context.params;
    console.log('[API][REPORTS][ARCHIVE] app:', app, ', id:', id);
    const config = routeParams[app];
    if (!config) return NextResponse.json({ error: 'Invalid app' }, { status: 400 });

    const model = (db as any)[config.model.toLowerCase()];
    let existing;
    try {
      // Try using reportId
      existing = await (db as any)[config.model].findFirst({
        where: { reportId: id },
      });
    } catch (err: any) {
      if (
        err.name === 'PrismaClientValidationError' &&
        err.message.includes('Unknown argument `reportId`')
      ) {
        // Fallback to id
        existing = await (db as any)[config.model].findFirst({
          where: { id: parseInt(id as string, 10) },
        });
      } else {
        // Unexpected error, rethrow
        throw err;
      }
    }
    // const existing = await model.findFirst({ where: { reportId: id } });
    if (!existing) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    } 

    const report = await model.update({
      where: { id: existing.id }, // ✅ now using unique `id`
      data: { status: 'archived' },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[API][REPORTS][ARCHIVE API ERROR]', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

