import { NextRequest, NextResponse } from "next/server";
import {
  getPortfolioPassword,
  hasPortfolioSession,
  privateHeaders,
  sessionCookie,
  unlockPath,
} from "./lib/portfolio-access";

export function proxy(request: NextRequest) {
  const password = getPortfolioPassword();
  if (!password) {
    return new NextResponse("Portfolio temporarily unavailable.", {
      status: 503,
      headers: privateHeaders,
    });
  }

  const { pathname, search } = request.nextUrl;
  const authenticated = hasPortfolioSession(request.cookies.get(sessionCookie)?.value, password);
  if (pathname === unlockPath) {
    return NextResponse.next({ headers: privateHeaders });
  }

  if (authenticated) {
    const directory = pathname.replace(/\/$/, "");
    if (["/decks/vetra-case-study", "/decks/jobpilot-case-study"].includes(directory)) {
      const destination = request.nextUrl.clone();
      if (!pathname.endsWith("/")) {
        destination.pathname = directory + "/";
        return NextResponse.redirect(destination, { status: 307, headers: privateHeaders });
      }
      destination.pathname = directory + "/index.html";
      return NextResponse.rewrite(destination, { headers: privateHeaders });
    }
    return NextResponse.next({ headers: privateHeaders });
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    return new NextResponse("Portfolio password required.", {
      status: 401,
      headers: privateHeaders,
    });
  }

  const destination = new URL(unlockPath, request.url);
  destination.searchParams.set("next", pathname + search);
  return NextResponse.redirect(destination, { status: 307, headers: privateHeaders });
}

export const config = { matcher: "/:path*" };
