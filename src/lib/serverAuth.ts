import "server-only";
import { NextResponse } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";

// Firebase ID tokens are RS256 JWTs signed by Google's securetoken service. Verifying them with jose
// (per Firebase's "verify ID tokens using a third-party JWT library" guide) avoids firebase-admin/auth,
// whose CommonJS dependency chain fails to load in Vercel's Node runtime.
const GOOGLE_JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
// Small allowance for clock drift between Google and the server.
const CLOCK_TOLERANCE_SECONDS = 60;

function allowedEmails() {
  return (process.env.ALLOWED_EMAILS || "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
}

export type AuthedUser = { uid: string; email: string | null };

/**
 * Returns the signed-in user for this request, or a 401/403 response to return as-is.
 * If ALLOWED_EMAILS is set (comma-separated), only those accounts may use the API.
 */
export async function requireUser(request: Request): Promise<AuthedUser | NextResponse> {
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) return NextResponse.json({ error: "Inicia sesión para usar esta función." }, { status: 401 });

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) {
    console.error("Missing NEXT_PUBLIC_FIREBASE_PROJECT_ID; cannot verify ID tokens");
    return NextResponse.json({ error: "El servidor no está configurado." }, { status: 500 });
  }

  try {
    const { payload } = await jwtVerify(token, GOOGLE_JWKS, {
      algorithms: ["RS256"],
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      requiredClaims: ["exp", "iat", "sub", "auth_time"],
      clockTolerance: CLOCK_TOLERANCE_SECONDS,
    });
    const nowSeconds = Math.floor(Date.now() / 1000);
    const authTime = typeof payload.auth_time === "number" ? payload.auth_time : 0;
    if (!payload.sub || authTime > nowSeconds + CLOCK_TOLERANCE_SECONDS) throw new Error("Invalid subject or auth_time");

    const email = typeof payload.email === "string" ? payload.email.toLowerCase() : null;
    const allowed = allowedEmails();
    if (allowed.length > 0 && (payload.email_verified !== true || !email || !allowed.includes(email))) {
      return NextResponse.json({ error: "Esta cuenta no tiene acceso." }, { status: 403 });
    }
    return { uid: payload.sub, email };
  } catch (error) {
    console.error("ID token verification failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Tu sesión ha caducado. Vuelve a iniciar sesión." }, { status: 401 });
  }
}
