import { NextResponse } from "next/server";

const ONE_WEEK_IN_SECONDS = 60 * 60 * 24 * 7;

export async function POST(request: Request) {
  const expectedName = process.env.LOGIN_NAME;
  const expectedPassword = process.env.LOGIN_PASSWORD;
  if (!expectedName || !expectedPassword) {
    return NextResponse.json({ error: "Sign-in is not configured." }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  if (body?.name !== expectedName || body?.password !== expectedPassword) {
    return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set("habit_auth", "1", { path: "/", maxAge: ONE_WEEK_IN_SECONDS });
  return response;
}
