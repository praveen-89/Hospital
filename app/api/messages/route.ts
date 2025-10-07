import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export const runtime = "nodejs";

// GET /api/messages?peerId=<userId> - list messages between current user and peer (latest 50)
export async function GET(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const peerId = searchParams.get("peerId");
    if (!peerId) return NextResponse.json({ error: "peerId is required" }, { status: 400 });

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: (user as any).id, recipientId: peerId },
          { senderId: peerId, recipientId: (user as any).id },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ messages });
  } catch (e: any) {
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

// POST /api/messages - send message
// Body: { recipientId: string, body: string }
export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { recipientId, body: content } = body || {};
    if (!recipientId || !content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const created = await prisma.message.create({
      data: {
        senderId: (user as any).id,
        recipientId,
        body: String(content),
      },
    });

    return NextResponse.json({ message: created }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
