import { NextRequest, NextResponse } from 'next/server';
import { saveReport } from '@/lib/reports/reportSaveHandlers';
import { IncomingForm, File as FormidableFile } from 'formidable';
import { readFile } from 'fs/promises';
import type { IncomingMessage } from 'http';
import streamifier from 'streamifier';

// Converts NextRequest into a fake IncomingMessage for formidable
async function toIncomingMessage(req: NextRequest): Promise<IncomingMessage> {
  const headers = Object.fromEntries(req.headers.entries());
  const bodyBuffer = Buffer.from(await req.arrayBuffer());

  const stream = streamifier.createReadStream(bodyBuffer) as IncomingMessage;
  stream.headers = headers;
  stream.method = req.method || 'POST';
  stream.url = req.url || '';
  return stream;
}

// Disable Next.js default body parsing
export const config = {
  api: {
    bodyParser: false,
  },
};

async function readFileAsBuffer(filePath: string): Promise<Buffer> {
  return await readFile(filePath);
}

export async function POST(req: NextRequest): Promise<Response> {
  const pathname = req.nextUrl.pathname;
  const match = pathname.match(/\/reports\/([^/]+)\/save-report/);
  const app = match?.[1];

  if (!app) {
    return NextResponse.json({ success: false, error: 'Missing app' }, { status: 400 });
  }

  const form = new IncomingForm({ multiples: false, keepExtensions: true });
  const incomingReq = await toIncomingMessage(req);

  return new Promise((resolve) => {
    form.parse(incomingReq, async (err, fields, files) => {
      if (err) {
        console.error('[save-report] Formidable parse error:', err);
        return resolve(
          NextResponse.json({ success: false, error: 'Failed to parse form data' }, { status: 500 })
        );
      }

      const file = (Array.isArray(files.pdfFile) ? files.pdfFile[0] : files.pdfFile) as FormidableFile | undefined;

      let pdfBuffer: Buffer | undefined = undefined;
      if (file && file.filepath) {
        pdfBuffer = await readFileAsBuffer(file.filepath);
      }

      const payload = {
        ...Object.fromEntries(
          Object.entries(fields).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])
        ),
        ...(pdfBuffer && file?.originalFilename
          ? {
            pdfFile: {
              name: file.originalFilename,
              buffer: pdfBuffer,
            },
          }
          : {}),
      };

      console.log('[API][Reports][SAVE-REPORT] payload:', payload);

      try {
        const result = await saveReport(app, payload);
        resolve(NextResponse.json({ success: true, data: result }));
      } catch (err: any) {
        console.error(`[save-report] Error saving report for ${app}:`, err);
        resolve(
          NextResponse.json({ success: false, error: err.message }, { status: 500 })
        );
      }
    });
  });
}
