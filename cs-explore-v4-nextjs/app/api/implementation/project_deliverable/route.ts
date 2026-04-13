// app/api/implementation/project_deliverable/route.ts

export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getParameter } from '@/lib/aws/getParameter';
import { sendEmail } from '@/lib/aws/awsSendSes';
import { processKantataImplementationSubmissions } from '@/lib/kantata/KantataImplementationSubmissions';
import { populateSubmissions } from '@/lib/kantata/populateSubmissions';
import type { Template } from '@/types/kantata';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from '@/lib/auth/cachedSession';

export async function POST(req: NextRequest) {
  try {
    console.log('[PROSERVE][IMPLEMENTATION FORMS][PROJECT DELIVERABLE]');

    const request = await getRequestFromHeaders();
    const session = await cachedSession(request);
    const username = session.user?.username ?? '';
    const email = session.user?.email ?? '';

    const submission = await req.json();
    console.log('[PROSERVE][IMPLEMENTATION FORMS][PROJECT DELIVERABLE] submission:', submission);

    const TOKEN: string = await getParameter('/csexplore/kantata/token', true);

    const userRequest = await fetch(`https://api.mavenlink.com/api/v1/users?by_email_address=${username}`, {
      headers: { Authorization: TOKEN },
    });
    const userResponse = await userRequest.json();
    const submitterID = userResponse?.results?.[0]?.id ?? 'unknown';

    const templates: Template[] = submission.templates.map((template: any) => ({
      submitter: username,
      submitterID,
      projectId: submission.projectId,
      language: template.language,
      templateID: template.templateID,
      name: template.name,
      startDate: template.startDate,
      status: 'saved',
      title: template.title,
      resourceID: template.resourceID ?? 'dummy',
    }));

    const populated: Template[] = await populateSubmissions(templates, TOKEN);

    await processKantataImplementationSubmissions(populated, TOKEN);

    const workspaceUrl = `https://api.mavenlink.com/api/v1/workspaces?by_custom_choice_value=${submission.projectId}&include=custom_field_values`;
    const workspaceRes = await fetch(workspaceUrl, {
      headers: { Authorization: TOKEN },
    });
    const workspaceData = await workspaceRes.json(); // Not used directly here but may be useful

    const htmlTable = populated.map((t: Template) => `
      <tr>
        <td>${t.name}</td>
        <td>${t.templateID}</td>
        <td>${t.language}</td>
        <td>${t.startDate}</td>
      </tr>
    `).join('');

    const html = `
      <head><style>td { padding:20px; }</style></head>
      <p>Submission from ${email} has been received:</p>
      <p>Project details:</p>
      <ul>
        <li><a href="https://contentsquare.mavenlink.com/workspaces/${populated[0].projectId}/tracker">Project ID: ${populated[0].projectId}</a></li>
      </ul>
      <p>Templates created:</p>
      <table style="border-collapse: collapse; width: 50%; border: 1px solid #ddd;">
        <thead>
          <tr style="background-color: #99b19c; color: white;">
            <th style="padding: 20px; text-align: left;">Name</th>
            <th style="padding: 20px; text-align: left;">Template ID</th>
            <th style="padding: 20px; text-align: left;">Language</th>
            <th style="padding: 20px; text-align: left;">Start Date</th>
          </tr>
        </thead>
        <tbody>${htmlTable}</tbody>
      </table>
    `;

    const emails = process.env.NEXT_PUBLIC_ENV === 'staging'
      ? ['gal.kol@contentsquare.com']
      : ['scott.thomas@contentsquare.com', 'gal.kol@contentsquare.com'];

    await sendEmail({
      to: emails,
      subject: 'Kantata Implementation Project Deliverable Submitted',
      htmlBody: html,
      textBody: JSON.stringify(populated, null, 2),
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('[PROJECT_DELIVERABLE ERROR]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
