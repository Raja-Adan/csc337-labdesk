import { NextResponse, NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const id = req.headers.get("x-correlation-id") || crypto.randomUUID();
  const headers = new Headers(req.headers);
  headers.set("x-correlation-id", id);
  let response = NextResponse.next({ request: { headers } });
  if (/^\/(dashboard|staff)(\/|$)/.test(path)) {
    const token = await getToken({ req });
    if (!token)
      response = NextResponse.redirect(
        new URL("/login" + req.nextUrl.search, req.url),
      );
    else if (path.startsWith("/staff") && token.role !== "staff")
      response = NextResponse.redirect(new URL("/dashboard", req.url));
  }
  response.headers.set("x-correlation-id", id);
  return response;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
