// app/api/reports/[app]/get-brands/route.ts
import { db } from '@/lib/db/db';
import { routeParams } from '@/lib/reports/routeParams';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ app: string; id: string }> }
) {
  try {
    const website = req.nextUrl.searchParams.get('website');
    if (!website) {
      return NextResponse.json({ error: 'Missing website' }, { status: 400 });
    }

    const { app} = await context.params;
    // console.log('[API][REPORTS][GetBrands] Getting brands for app:', app, 'website:', website);

    const config = routeParams[app];
    if (!config) {
      return NextResponse.json({ error: 'Invalid app' }, { status: 400 });
    }

    const result = await db.csx_static_data.findFirst({ where: { key: 'thg' } });
    let brands: string[] = [];

    if (result && result.value) {
      const jsonString = Buffer.from(result.value).toString('utf8');

      try {
        const staticData = JSON.parse(jsonString);

        if (Array.isArray(staticData.brand_and_Site)) {
          // ✅ filter by the selected website
          const siteItem = staticData.brand_and_Site.find(
            (item: any) => item.site_name === website
          );

          if (siteItem && Array.isArray(siteItem.brand_name)) {
            brands = siteItem.brand_name;
          }
        }
      } catch (error) {
        console.error('Failed to parse JSON from value:', error);
      }
    }

    const options = brands.map((brand: string) => ({
      value: brand,
      label: brand,
    }));

    return NextResponse.json({ options }, { status: 200 });
  } catch (err) {
    console.error(`[API][REPORTS][GetBrands] Error:`, err);
    return NextResponse.json({ error: 'Failed to load brands' }, { status: 500 });
  }
}
