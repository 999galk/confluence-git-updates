import { NextRequest, NextResponse } from 'next/server';
import { saveReport } from '@/lib/adminPages/adminSaveHandlers';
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

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ app: string }> }
): Promise<Response> { // Explicit return type
  const { app } = await context.params;
  const form = new IncomingForm({ multiples: false, keepExtensions: true });
  const incomingReq = await toIncomingMessage(req);

  return new Promise<Response>((resolve) => { // Explicit promise type
    form.parse(incomingReq, async (err, fields, files) => {
      if (err) {
        console.error('[save-report] Formidable parse error:', err);
        return resolve(
          NextResponse.json({ success: false, error: 'Failed to parse form data' }, { status: 500 })
        );
      }

      const file = (Array.isArray(files.pdfFile) ? files.pdfFile[0] : files.pdfFile) as FormidableFile | undefined;

      let pdfBuffer: Buffer | undefined = undefined;
      if (file?.filepath) {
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
      console.log('[API][AdminPages][SAVE-REPORT] payload:', payload);

      try {
        const result = await saveReport(app, payload);
        return resolve(NextResponse.json({ success: true, data: result }));
      } catch (err: any) {
        console.error(`[save-report] Error saving report for ${app}:`, err);
        return resolve(
          NextResponse.json({ success: false, error: err.message }, { status: 500 })
        );
      }
    });
  });
}
