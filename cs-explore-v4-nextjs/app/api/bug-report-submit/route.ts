import { NextRequest, NextResponse } from 'next/server';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const s3 = new S3Client({ region: 'eu-west-1' });
const ses = new SESClient({ region: 'eu-west-1' });

/** Minimal HTML escaper to prevent XSS when interpolating into HTML */
function escapeHtml(v: unknown) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseSteps(steps: string | null) {
  if (!steps) return '<p>Not provided</p>';
  const items = String(steps)
    .split('\n')
    .map(s => `<li>${escapeHtml(s.trim())}</li>`)
    .join('');
  return `<ul>${items}</ul>`;
}

function getSeverityColor(severity: string) {
  const map: Record<string, string> = {
    minor: '#f1c40f',
    major: '#e67e22',
    critical: '#e74c3c',
  };
  return map[severity] || '#34495e';
}

/** Accept only jpeg/png data URLs; fix missing images by using correct MIME/ext and presigned URL */
async function uploadScreenshot(base64Image: string, username: string) {
  if (!base64Image) return null;

  const m = /^data:(image\/(jpeg|png));base64,/.exec(base64Image);
  if (!m) return null; // ignore unsupported or malformed input

  const mime = m[1]; // image/jpeg or image/png
  const ext = mime.endsWith('png') ? 'png' : 'jpg';
  const safeUser = (username || 'user').replace(/[^a-zA-Z0-9_-]/g, '');
  const key = `${Date.now()}_${safeUser}_bug_screenshot.${ext}`;
  const b64 = base64Image.slice(m[0].length);
  const buffer = Buffer.from(b64, 'base64');

  const command = new PutObjectCommand({
    Bucket: 'csx-bug-report-img',
    Key: key,
    Body: buffer,
    ContentType: mime,
    CacheControl: 'max-age=31536000, immutable',
  });

  await s3.send(command);

  const getCmd = new GetObjectCommand({
    Bucket: 'csx-bug-report-img',
    Key: key,
  });
  const url = await getSignedUrl(s3, getCmd, { expiresIn: 60 * 60 * 24 * 7 }); // 7 days

  return url;
}

function buildHtmlContent(data: any, username: string, screenshotUrl: string | null) {
  // whitelist severity to avoid CSS injection
  const allowedSeverity = ['minor', 'major', 'critical'];
  const severity = allowedSeverity.includes(String(data.severity)) ? data.severity : 'minor';

  return `
    <html>
      <body style="font-family: Arial; background: #f4f4f4; padding: 20px;">
        <div style="background: #fff; padding: 20px; border-radius: 8px; max-width: 600px; margin: auto;">
          <h2>Bug Report Submitted</h2>
          <p><strong>User:</strong> ${escapeHtml(username)}</p>
          <p><strong>Email:</strong> ${escapeHtml(data.userEmail)}</p>
          <p><strong>Location:</strong> ${escapeHtml(data.bugLocation)}</p>
          <p><strong>Description:</strong> ${escapeHtml(data.description)}</p>
          <p><strong>Severity:</strong> <span style="color: ${getSeverityColor(severity)};">${escapeHtml(severity)}</span></p>
          <p><strong>Steps:</strong></p>${parseSteps(data.steps)}
          <p><strong>OS/Browser:</strong> ${escapeHtml(data.osBrowserInfo || 'N/A')}</p>
          ${screenshotUrl
      ? `<img src="${escapeHtml(screenshotUrl)}" style="max-width: 100%; margin-top: 20px;" />`
      : '<p><em>No screenshot provided</em></p>'
    }
        </div>
      </body>
    </html>
  `;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const userEmail = (formData.get('userEmail') || '').toString().slice(0, 320);
    const bugLocation = (formData.get('bugLocation') || '').toString().slice(0, 2048);
    const description = (formData.get('description') || '').toString().slice(0, 8000);
    const severity = (formData.get('severity') || '').toString().toLowerCase();
    const steps = (formData.get('steps') || '').toString().slice(0, 8000);
    const osBrowserInfo = (formData.get('osBrowserInfo') || '').toString().slice(0, 512);
    const screenshot = (formData.get('screenshot') || '').toString();

    const username = userEmail.split('@')[0] || 'Anonymous';
    const screenshotUrl = await uploadScreenshot(screenshot, username);

    const htmlContent = buildHtmlContent(
      { userEmail, bugLocation, description, severity, steps, osBrowserInfo },
      username,
      screenshotUrl
    );

    const sendCommand = new SendEmailCommand({
      Source: 'noreply@beta.contentsquare.com',
      Destination: {
        ToAddresses: ['field-innovations-ale-aaaajdf3b5zpdjqed2gmyv6vme@contentsquare.slack.com'],
      },
      Message: {
        Subject: { Charset: 'UTF-8', Data: `Bug Report from ${username}` },
        Body: {
          Html: { Charset: 'UTF-8', Data: htmlContent },
          Text: { Charset: 'UTF-8', Data: `Bug report from ${username}: ${description}` },
        },
      },
      ReplyToAddresses: ['noreply@beta.contentsquare.com'],
    });

    await ses.send(sendCommand);

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Bug Report Submission Error:', err);
    return NextResponse.json({ success: false, message: 'Failed to submit bug report.' }, { status: 500 });
  }
}
