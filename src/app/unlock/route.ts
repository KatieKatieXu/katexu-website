import { NextRequest, NextResponse } from "next/server";
import {
  createPortfolioSession,
  getPortfolioPassword,
  passwordMatches,
  privateHeaders,
  safePortfolioPath,
  sessionCookie,
  sessionSeconds,
  unlockPath,
} from "@/lib/portfolio-access";

export const dynamic = "force-dynamic";

function escapeAttribute(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

function passwordPage(next: string, invalid = false) {
  return new NextResponse(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" href="data:,">
  <title>Private portfolio</title>
  <style>
    :root { font: 16px/1.5 system-ui, sans-serif; color: #1b1b1a; background: #fbfaf8; }
    body { margin: 0; min-height: 100svh; display: grid; place-items: center; }
    main { box-sizing: border-box; width: min(100%, 410px); padding: 32px; }
    h1 { font-size: 2rem; font-weight: 600; letter-spacing: -.04em; margin: 0; }
    p { color: #565651; margin: 8px 0 24px; }
    label { display: block; font-size: .875rem; font-weight: 600; margin-bottom: 8px; }
    input, button { box-sizing: border-box; width: 100%; font: inherit; border-radius: 8px; padding: 11px 13px; }
    input { background: #fff; color: inherit; border: 1px solid #888781; }
    button { border: 1px solid #1b1b1a; background: #1b1b1a; color: #fff; cursor: pointer; margin-top: 12px; }
    :focus-visible { outline: 2px solid #515149; outline-offset: 3px; }
    .error { font-size: .875rem; color: #9b2424; margin: 8px 0 0; }
  </style>
</head>
<body>
  <main>
    <h1>Private portfolio</h1>
    <p>Enter the password to view the portfolio.</p>
    <form action="${unlockPath}" method="post">
      <input type="hidden" name="next" value="${escapeAttribute(next)}">
      <label for="password">Password</label>
      <input id="password" name="password" type="password" autocomplete="current-password" maxlength="256" required${invalid ? ' aria-invalid="true" aria-describedby="password-error"' : ""}>
      ${invalid ? '<p class="error" id="password-error" role="alert">That password didn’t match. Try again.</p>' : ""}
      <button type="submit">Unlock portfolio</button>
    </form>
  </main>
</body>
</html>`, {
    status: invalid ? 401 : 200,
    headers: {
      ...privateHeaders,
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      "Referrer-Policy": "no-referrer",
    },
  });
}

export function GET(request: NextRequest) {
  return passwordPage(safePortfolioPath(request.nextUrl.searchParams.get("next")));
}

export async function POST(request: NextRequest) {
  const password = getPortfolioPassword();
  if (!password) {
    return new NextResponse("Portfolio temporarily unavailable.", { status: 503, headers: privateHeaders });
  }

  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return new NextResponse(null, { status: 403, headers: privateHeaders });
  }
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) {
    return new NextResponse(null, { status: 415, headers: privateHeaders });
  }

  // Cap the body even when the client sends the form without a Content-Length.
  const reader = request.body?.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = "";
  if (reader) {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 8192) {
        await reader.cancel();
        return new NextResponse(null, { status: 413, headers: privateHeaders });
      }
      body += decoder.decode(value, { stream: true });
    }
  }

  const form = new URLSearchParams(body + decoder.decode());
  const input = form.get("password") ?? "";
  const next = safePortfolioPath(form.get("next"));
  if (input.length > 256 || !passwordMatches(input, password)) return passwordPage(next, true);

  const response = new NextResponse(null, {
    status: 303,
    headers: { ...privateHeaders, Location: next },
  });
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(request.nextUrl.hostname);
  response.cookies.set(sessionCookie, createPortfolioSession(password), {
    httpOnly: true,
    secure: Boolean(process.env.VERCEL) || !local,
    sameSite: "lax",
    path: "/",
    maxAge: sessionSeconds,
  });
  return response;
}
