
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Run for application pages, excluding:
     * - Next.js static files
     * - Next.js image optimization
     * - favicon
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
