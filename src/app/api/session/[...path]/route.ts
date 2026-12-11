import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "dewmart_session";
const ALLOWED_PATHS = new Set([
  "auth/login",
  "auth/register",
  "auth/logout",
  "auth/me",
  "auth/orders",
  "wishlist",
  "wishlist/toggle",
  "wishlist/sync",
  "orders",
]);

function getBackendBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.API_URL ||
    "http://127.0.0.1:8000/api/v1";
  return raw.replace(/\/$/, "");
}

async function handleRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const subPath = path.join("/");

  if (!ALLOWED_PATHS.has(subPath)) {
    return NextResponse.json(
      { success: false, message: "Not found" },
      { status: 404 }
    );
  }

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(COOKIE_NAME)?.value;

  const requiresAuth =
    subPath === "auth/me" ||
    subPath === "auth/orders" ||
    subPath.startsWith("wishlist");

  if (requiresAuth && !sessionToken) {
    return NextResponse.json(
      { success: false, message: "Unauthenticated" },
      { status: 401 }
    );
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (sessionToken) {
    headers.Authorization = `Bearer ${sessionToken}`;
  }

  let body: string | undefined;
  if (request.method !== "GET" && request.method !== "HEAD") {
    headers["Content-Type"] = "application/json";
    try {
      body = await request.text();
    } catch {
      body = undefined;
    }
  }

  try {
    const upstream = await fetch(`${getBackendBaseUrl()}/${subPath}`, {
      method: request.method,
      headers,
      body: body && body.length > 0 ? body : undefined,
      cache: "no-store",
    });

    const data = await upstream.json().catch(() => ({
      success: false,
      message: "Invalid upstream response.",
    }));

    if (
      (subPath === "auth/login" || subPath === "auth/register") &&
      upstream.ok &&
      data?.success &&
      typeof data?.token === "string"
    ) {
      const token = data.token;
      const sanitized = { ...data };
      delete sanitized.token;

      const response = NextResponse.json(sanitized, { status: upstream.status });
      response.cookies.set(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
      return response;
    }

    if (subPath === "auth/logout") {
      const response = NextResponse.json(data, { status: upstream.status });
      response.cookies.set(COOKIE_NAME, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
      });
      return response;
    }

    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to reach backend service." },
      { status: 502 }
    );
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return handleRequest(request, context);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return handleRequest(request, context);
}
