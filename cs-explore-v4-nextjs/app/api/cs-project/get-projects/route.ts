// cs-explore-v4-nextjs/app/api/cs-project/get-projects/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { cachedSession } from '@/lib/auth/cachedSession'
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders'

export async function GET(req: NextRequest) {
  const term = req.nextUrl.searchParams.get('term')?.toLowerCase() || ''

  try {
    // ✅ Get the authenticated user's session
    const requestForSession = await getRequestFromHeaders()
    const session = await cachedSession(requestForSession)

    if (!session || !session.projects) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // List of project IDs the user can access
    const allowedProjectIds = session.projects.map((p: any) => p.id)

    // ✅ Fetch all projects from CS API
    const response = await fetch(`https://projects.csq.io/v1/projects?fields=id,name,status`)
    const data = await response.json()
    let projects = data.payload || []

    // ✅ Filter projects by active status
    projects = projects.filter((p: any) => p.status === 1)

    // ✅ Restrict to projects in user session
    projects = projects.filter((p: any) => allowedProjectIds.includes(p.id))

    // ✅ Further filter by search term if provided
    if (term) {
      projects = projects.filter((p: any) => p.name.toLowerCase().includes(term))
    }

    return NextResponse.json({ projects })
  } catch (error) {
    console.error('Error fetching projects:', error)
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
  }
}
