import { list, put } from "@vercel/blob";
import { NextResponse } from "next/server";

interface Message {
  name: string;
  message: string;
  createdAt: string;
}

const BLOB_PATH = "guestbook/messages.json";

async function getMessages(): Promise<Message[]> {
  try {
    const { blobs } = await list({ prefix: BLOB_PATH });
    if (blobs.length === 0) return [];
    const response = await fetch(blobs[0].url);
    return (await response.json()) as Message[];
  } catch {
    return [];
  }
}

export async function GET() {
  const messages = await getMessages();
  return NextResponse.json(messages);
}

export async function POST(request: Request) {
  const body = await request.json();
  const name = String(body.name || "").trim().slice(0, 100);
  const message = String(body.message || "").trim().slice(0, 500);

  if (!name || !message) {
    return NextResponse.json({ error: "Name and message are required" }, { status: 400 });
  }

  const messages = await getMessages();
  messages.unshift({ name, message, createdAt: new Date().toISOString() });

  // Keep last 200 messages
  if (messages.length > 200) messages.length = 200;

  await put(BLOB_PATH, JSON.stringify(messages), {
    access: "public",
    addRandomSuffix: false,
  });

  return NextResponse.json(messages);
}
