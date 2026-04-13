// app/api/cs-project/mappings/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const projectId = req.nextUrl.searchParams.get('projectId');
  if (!projectId) {
    return NextResponse.json({ error: 'Missing projectId' }, { status: 400 });
  }
  const res = await fetch(`https://mappings.csq.io/v1/projects/${projectId}/mappings`); 
  const json = await res.json();

  const mappings = Object.values(json.payload || {}).map((m: any) => ({
    id: m.id,
    value: `${m.name} [id: ${m.id}]`,
  }));

  // const mappings = Object.values(json.payload || {}).map((m: any) => ({
  //   id: m.id,
  //   value: m.name,
  // }));

  return NextResponse.json({ data: mappings });
}
