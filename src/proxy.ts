import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { PUBLIC_PATHS, REQUIRE_SIGN_IN, SUPABASE_KEY, SUPABASE_URL, supabaseEnabled } from "@/lib/supabase/config";

// Refreshes the Supabase session cookie on every request. With REQUIRE_SIGN_IN on, it also sends visitors
// without an email account to /login.
export async function proxy(request: NextRequest) {
  if (!supabaseEnabled) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);
  const isGuest = Boolean(data?.claims?.is_anonymous);
  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC_PATHS.some((p) => path === p || path.startsWith(`${p}/`));

  // In open mode pages are public; guests get their session in the browser (see ensureSession).
  if (!REQUIRE_SIGN_IN) {
    if (signedIn && !isGuest && path === "/login") return redirectHome(request);
    return response;
  }

  if ((!signedIn || isGuest) && !isPublic) {
    if (path.startsWith("/api/")) return Response.json({ error: "Please sign in first." }, { status: 401 });
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = path === "/" ? "" : `?next=${encodeURIComponent(path)}`;
    return NextResponse.redirect(url);
  }

  if (signedIn && !isGuest && path === "/login") return redirectHome(request);

  return response;
}

function redirectHome(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
