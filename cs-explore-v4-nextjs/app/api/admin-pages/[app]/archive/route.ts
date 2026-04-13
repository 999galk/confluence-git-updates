import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/db';
import { routeParams } from '@/lib/reports/routeParams';
import { SESClient, ListTemplatesCommand, DeleteTemplateCommand } from '@aws-sdk/client-ses';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ app: string; id: string }> }
) {
  try {
    const body = await req.json();
    const { id } = body;
    const { app } = await context.params;

    console.log('[API][AdminPages][ARCHIVE] app:', app, ', id:', id);

    const config = routeParams[app];
    if (!config) {
      return NextResponse.json({ error: 'Invalid app' }, { status: 400 });
    }

    if (app === 'email-templates') {
      const ses = new SESClient({ region: process.env.AWS_REGION_US || process.env.AWS_REGION });

      const existingTemplates = await ses.send(new ListTemplatesCommand({ MaxItems: 100 }));
      const existing = existingTemplates.TemplatesMetadata?.some(t => t.Name === id);

      if (!existing) {
        return NextResponse.json({ error: 'Template not found' }, { status: 404 });
      }

      const deleteCommand = new DeleteTemplateCommand({ TemplateName: id });
      const response = await ses.send(deleteCommand);

      return NextResponse.json({ success: true });
    }

    // Default archival for other admin-page types
    const model = (db as any)[config.model.toLowerCase()];
    const existing = await model.findFirst({ where: { id: id } });

    if (!existing) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    const deleteRes = await model.delete({
      where: { id: existing.id }
    });
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[API][AdminPages][ARCHIVE API ERROR]', error);

    if (error.code === 'P2003') {
      return NextResponse.json(
        { error: 'Error: Category contains missions and cannot be deleted' },
        { status: 400 }
      );
    }

    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
