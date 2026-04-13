// app/api/implementation/post_to_kantata/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { getParameter } from '@/lib/aws/getParameter';

export async function POST(req: NextRequest) {
  try {
    
    console.log('[PROSERVE][IMPLEMENTATION FORMS][TECH QUAL]');
    
    const body = await req.json();
    const username = req.cookies.get('username')?.value;
    // const username = 'gal.kol@contentsquare.com';
    if (!username) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const TOKEN = await getParameter('/csexplore/kantata/token', true);

    console.log('[PROSERVE][IMPLEMENTATION FORMS][TECH QUAL] Begin post-to-Kantata', body);

    // Step 1: Get Story ID
    const storyId = await getStoryId(body.projectId, TOKEN);

    // Step 2: Build message text
    let message = '';
    Object.entries(body.questions).forEach(([q, a]) => {
      message += `${q}: ${(a as string[]).join(', ')}\r\n\r\n`;
    });

    // Step 3: Post message to Kantata
    const postRes = await fetch('https://api.mavenlink.com/api/v1/posts', {
      method: 'POST',
      headers: {
        Authorization: TOKEN,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        post: {
          workspace_id: +body.projectId,
          story_id: +storyId,
          message
        }
      })
    });

    const postData = await postRes.json();

    // Step 4: Wait 10s before updating custom field
    await new Promise(resolve => setTimeout(resolve, 10000));

    // Step 5: Update custom field
    const updateRes = await fetch(`https://api.mavenlink.com/api/v1/workspaces/${body.projectId}`, {
      method: 'PUT',
      headers: {
        Authorization: TOKEN,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        workspace: {
          custom_fields: [
            {
              custom_field_id: 904630,
              value: 'Yes'
            }
          ]
        }
      })
    });

    const updateData = await updateRes.json();

    return NextResponse.json({ success: true });

  } catch (err: any) {
    console.error('[PROSERVE][IMPLEMENTATION FORMS][TECH QUAL][ERROR]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

async function getStoryId(projectId: string, token: string): Promise<string> {
  const query = new URLSearchParams({
    workspace_id: projectId,
    search: 'Initial Implementation Request',
    order: 'created_at:desc',
    parents_only: 'true',
    per_page: '1'
  }).toString();

  const resp = await fetch(`https://api.mavenlink.com/api/v1/stories?${query}`, {
    method: 'GET',
    headers: {
      Authorization: token,
      'Content-Type': 'application/json'
    }
  });

  const json = await resp.json();
  return Object.keys(json.stories)[0];
}
