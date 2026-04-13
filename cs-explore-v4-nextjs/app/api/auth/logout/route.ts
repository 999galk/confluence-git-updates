import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';

export async function POST(req: NextRequest): Promise<NextResponse> {
    const session = await getServerSession(authOptions);

    if (!session) {
        return NextResponse.json({ success: false, message: 'No active session' }, { status: 401 });
    }

    const response = NextResponse.json({ success: true });

    // Clear NextAuth session cookie
    response.cookies.set('__Secure-next-auth.session-token', '', {
        path: '/',
        httpOnly: true,
        expires: new Date(0),
    });

    // Also clear non-secure cookie (in case of localhost or dev)
    response.cookies.set('next-auth.session-token', '', {
        path: '/',
        httpOnly: true,
        expires: new Date(0),
    });

    return response;
}
