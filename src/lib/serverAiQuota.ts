import "server-only";
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebaseAdmin";

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
const USER_MINUTE_LIMIT = 6;
const USER_DAY_LIMIT = 40;
const PROJECT_DAY_LIMIT = 250;

function windowCount(counter: unknown, window: number): number {
  const value = counter as { window?: unknown; count?: unknown } | undefined;
  return value?.window === window && typeof value.count === "number" && Number.isSafeInteger(value.count) && value.count >= 0
    ? value.count
    : 0;
}

/** Reserve one request across all Gemini routes and server instances before contacting Gemini. */
export async function reserveAiRequest(uid: string): Promise<NextResponse | null> {
  try {
    const db = getAdminDb();
    // This collection is outside /users, so the browser cannot edit its counters.
    const quotas = db.collection("_aiQuota");
    const userRef = quotas.doc(createHash("sha256").update(uid).digest("hex"));
    const projectRef = quotas.doc("project");
    const retryAfter = await db.runTransaction(async (transaction) => {
      const now = Date.now();
      const minute = Math.floor(now / MINUTE_MS);
      const day = Math.floor(now / DAY_MS);
      const user = await transaction.get(userRef);
      const minuteCount = windowCount(user.get("minute"), minute);
      const userDayCount = windowCount(user.get("day"), day);
      if (userDayCount >= USER_DAY_LIMIT) return Math.ceil(((day + 1) * DAY_MS - now) / 1000);
      if (minuteCount >= USER_MINUTE_LIMIT) return Math.ceil(((minute + 1) * MINUTE_MS - now) / 1000);

      const project = await transaction.get(projectRef);
      const projectDayCount = windowCount(project.get("day"), day);
      if (projectDayCount >= PROJECT_DAY_LIMIT) return Math.ceil(((day + 1) * DAY_MS - now) / 1000);

      transaction.set(userRef, {
        minute: { window: minute, count: minuteCount + 1 },
        day: { window: day, count: userDayCount + 1 },
      });
      transaction.set(projectRef, { day: { window: day, count: projectDayCount + 1 } });
      return 0;
    });

    if (!retryAfter) return null;
    return NextResponse.json(
      { error: "Se ha alcanzado el límite de solicitudes de IA. Inténtalo más tarde.", retryAfterSeconds: retryAfter },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  } catch {
    console.error("Could not reserve an AI request in Firestore");
    return NextResponse.json({ error: "La IA no está disponible temporalmente." }, { status: 503 });
  }
}
