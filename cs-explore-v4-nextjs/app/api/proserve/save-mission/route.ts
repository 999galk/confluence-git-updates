//cs-explore-v4-nextjs/app/api/proserve/save-mission/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getParameter } from '@/lib/aws/getParameter';
import moment from 'moment';
import AWS from 'aws-sdk';
import { sendEmail } from '@/lib/aws/awsSendSes';


const KANTATA_API = 'https://api.mavenlink.com/api/v1';
const TEMPLATE_ID = 2664074;
const REQUESTOR_FIELD_ID = 898846;
const SERVICE_MISSION_FIELD_ID = 909213;
const SERVICE_MISSION_VALUE = [4934447];

export async function POST(req: NextRequest) {
  try {
    const TOKEN = await getParameter('/csexplore/kantata/token', true);
    const form = await req.json();

    // ✅ Use the requestor passed from frontend (user session)
    if (!form.requestor) {
      // Fallback if frontend didn’t pass it
      form.requestor = 'unknown@contentsquare.com';
    }
    if (form.requestMeeting === undefined) {
      form.requestMeeting = false;
    }

    // Apply Template to Workspace
    const workspaceResponse = await fetch(`${KANTATA_API}/workspaces/${form.projectId}/apply_template?parents_only=true`, {
      method: 'PUT',
      headers: {
        'Authorization': TOKEN,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        workspace: {
          project_tracker_template_id: TEMPLATE_ID,
          project_template_weekends_as_workdays: false,
          project_template_start_date: moment().format('YYYY-MM-DD'),
          project_template_create_unnamed_resources: true,
          project_template_distribute_hours: true
        }
      })
    });

    const workspaceData = await workspaceResponse.json();
    const storyId = workspaceData.results?.[0]?.id;
    if (!storyId) throw new Error('No storyId returned');

    // Update Description Field
    await fetch(`${KANTATA_API}/stories/${storyId}`, {
      method: 'PUT',
      headers: {
        'Authorization': TOKEN,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        story: {
          description: `**Product:** ${form.product}\n**Mission:** ${form.mission}\n**Requested Completion Date:** ${moment(form.completionDate, 'MM/DD/YYYY').format('YYYY-MM-DD')}\n**Devices:** ${form.devices}\n**Pages:** ${form.pages}\n**Meeting requested:** ${form.requestMeeting}\n\n**Additional Details:**\n${form.additionalDetails}`
        }
      })
    });

    // Add Requestor Custom Field
    await fetch(`${KANTATA_API}/custom_field_values`, {
      method: 'POST',
      headers: {
        'Authorization': TOKEN,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        custom_field_value: {
          subject_type: 'story',
          subject_id: storyId,
          custom_field_id: REQUESTOR_FIELD_ID,
          value: form.requestor
        }
      })
    });

    // Delay 15 seconds
    await new Promise(resolve => setTimeout(resolve, 15000));

    // Add Service Mission Custom Field
    await fetch(`${KANTATA_API}/custom_field_values`, {
      method: 'POST',
      headers: {
        'Authorization': TOKEN,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        custom_field_value: {
          subject_type: 'story',
          subject_id: storyId,
          custom_field_id: SERVICE_MISSION_FIELD_ID,
          value: SERVICE_MISSION_VALUE
        }
      })
    });

    // Send confirmation email
    // AWS.config.update({ region: 'us-east-1' });
    // const ses = new AWS.SES({ apiVersion: '2010-12-01' });

    const html = `
      <p>Your submission has been received and has successfully been entered into Kantata.</p>
      <pre>${JSON.stringify(form, null, 4)}</pre>
    `;

    const emails = process.env.NEXT_PUBLIC_ENV === 'development'
      ? ['gal.kol@contentsquare.com']
      : [
        'gal.kol@contentsquare.com',
        'scott.thomas@contentsquare.com'
      ];

    // ✅ Add the requestor if available
    if (form.requestor && !emails.includes(form.requestor)) {
      emails.push(form.requestor);
    }

    await sendEmail({
      to: emails,
      subject: '[Confirmation] Professional Services / Mission Request',
      htmlBody: html,
      textBody: JSON.stringify(form, null, 4),
    });
    // await sendConfirmationEmail(emails, html, JSON.stringify(form, null, 4));

    return NextResponse.json({ success: 'true' });
  } catch (err) {
    console.error('[SAVE MISSION ERROR]', err);
    return NextResponse.json({ error: 'Mission save failed' }, { status: 500 });
  }
}
