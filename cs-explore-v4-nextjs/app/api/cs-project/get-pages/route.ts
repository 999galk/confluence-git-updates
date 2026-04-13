// app/api/cs-project/pages/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const projectId = req.nextUrl.searchParams.get('projectId');
  const mappingId = req.nextUrl.searchParams.get('mappingId');
  if (!projectId || !mappingId) {
    return NextResponse.json({ error: 'Missing projectId or mappingId' }, { status: 400 });
  }

  const res = await fetch(`https://mappings.csq.io/v1/projects/${projectId}/mappings/${mappingId}/pages`);
  const json = await res.json();

  const pages = Object.values(json.payload || {}).map((p: any) => ({
    id: p.id,
    text: `${p.name} [id: ${p.id}]`,
  }));

  // const pages = Object.values(json.payload || {}).map((p: any) => ({
  //   id: p.id,
  //   text: p.name,
  // }));

  return NextResponse.json({ data: pages });
}
