// app/api/cs-project/goals/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const projectId = req.nextUrl.searchParams.get('projectId');
  if (!projectId) {
    return NextResponse.json({ error: 'Missing projectId' }, { status: 400 });
  }

  const res = await fetch(`https://goals.csq.io/v1/projects/${projectId}/goals`);
  const json = await res.json();

  const goals = [
    {
      text: "All E-Commerce",
      children: [{ id: 0, text: "Buyers vs Non-Buyers" }],
    },
    {
      text: "Select specific Goal Id",
      children: Object.values(json.payload || {}).map((g: any) => ({
        id: g.id,
        text: `${g.name} [id: ${g.id}]`,
      })),
    },
  ];

  return NextResponse.json({ data: goals });
}
