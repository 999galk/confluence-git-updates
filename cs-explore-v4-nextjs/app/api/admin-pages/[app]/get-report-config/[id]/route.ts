import { db } from '@/lib/db/db';
import { routeParams } from '@/lib/reports/routeParams';
import { NextRequest } from 'next/server';
import { SESClient, GetTemplateCommand } from '@aws-sdk/client-ses';
import beautify from 'js-beautify';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ app: string; id: string }> }
) {
  try {
    const { app, id } = await context.params;
    console.log('[API][AdminPages][GetAdminPageConfig] Getting config for app:', app, 'id:', id);

    const config = routeParams[app];
    if (!config) return new Response('Invalid app', { status: 400 });

    let report;

    if (app === 'email-templates') {
      const regions = ['us-east-1', 'eu-west-1'];
      let report;
      let foundRegion = null;

      for (const region of regions) {
        const sesClient = new SESClient({ region });

        try {
          const command = new GetTemplateCommand({ TemplateName: id });
          const data = await sesClient.send(command);

          report = {
            templateName: data.Template?.TemplateName,
            emailSubject: data.Template?.SubjectPart,
            htmlBody: beautify.html(data.Template?.HtmlPart || ''),
            region, // ← include the found region
            username: '', // optionally prefill if needed
          };

          foundRegion = region;
          break; // exit loop once found
        } catch (err: any) {
          if (err.name !== 'TemplateDoesNotExist') {
            console.error(`[SES ERROR - ${region}]`, err);
            return new Response('Failed to fetch template from SES', { status: 500 });
          }
          // If template not found in this region, continue to the next
        }
      }

      if (!report) {
        return new Response('Template not found in any region', { status: 404 });
      }

      return new Response(JSON.stringify({ data: report }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }


    report = await (db as any)[config.model].findFirst({
      where: { id: parseInt(id) },
    });
    if (app == 'kantata-missions-categories') {
      report.missions = await db.kantata_product_missions.findMany({
        where: { categoryId: parseInt(id) },
      });
    }

    if (!report) return new Response('Report not found', { status: 404 });

    return new Response(JSON.stringify({ data: report }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[API][AdminPages][GetAdminPageConfig ERROR]', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}
