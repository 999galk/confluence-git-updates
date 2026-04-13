import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { randomUUID } from 'crypto';

const prisma = new PrismaClient();

export async function POST(req: NextRequest): Promise<NextResponse> {
    try {
        const body = await req.json();
        const endpoint = `${process.env.CS_API}/v1/auth`;

        const csResponse = await fetch(endpoint, {
            method: 'POST',
            body: JSON.stringify(body),
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
        });

        const json = await csResponse.json();

        if (json.success === true) {
            const sessionId = randomUUID();

            await prisma.session.create({
                data: {
                    session_id: sessionId,
                    payload: JSON.stringify(json.payload),
                },
            });

            return NextResponse.json({
                success: true,
                payload: json.payload,
                session_id: sessionId,
            });
        } else {
            return NextResponse.json({ success: false });
        }
    } catch (error) {
        console.error('[LOGIN ERROR]', error);
        return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
    }
}
