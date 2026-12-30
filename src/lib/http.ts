import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { DomainError } from "./domain";
import { repository, appUrl } from "./repository";
import { isSameOrigin } from "./request-origin";
export function errorResponse(error: unknown) {
  if (error instanceof ZodError)
    return NextResponse.json(
      {
        error: "Please check the submitted fields.",
        fields: error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  if (error instanceof DomainError)
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status }
    );
  console.error("Valora operation failed:",
    error instanceof Error
      ? { name: error.name, message: error.message }
      : { name: "Unknown error" }
  );
  return NextResponse.json(
    { error: "The operation could not be completed. Please try again." },
    { status: 503 }
  );
}
export function sameOrigin(request: Request) {
  if (!isSameOrigin(request))
    throw new DomainError("ORIGIN", "Invalid request origin.", 403);
}
export async function rate(
  request: Request,
  scope: string,
  limit = 10,
  windowMs = 60000
) {
  // Vercel overwrites x-vercel-forwarded-for. On local preview, group requests together.
  const ip = process.env.VERCEL
    ? request.headers.get("x-vercel-forwarded-for") ?? "unknown"
    : "local";
  const key = createHash("sha256")
    .update(scope + ":" + ip)
    .digest("hex");
  if (!(await repository().rateLimit(key, limit, windowMs)))
    throw new DomainError(
      "RATE_LIMIT",
      "Too many attempts. Please try again shortly.",
      429
    );
}
/**
 * Sign-in requests: generous per network, because a whole school often shares
 * one IP address, and strict per email so nobody's inbox can be flooded.
 * Applied before checking registration, so it never reveals who is registered.
 */
export async function loginRate(request: Request, scope: string, email: string) {
  await rate(request, scope, 100, 10 * 60000);
  const key = createHash("sha256")
    .update(scope + ":email:" + email.trim().toLowerCase())
    .digest("hex");
  if (!(await repository().rateLimit(key, 5, 10 * 60000)))
    throw new DomainError(
      "RATE_LIMIT",
      "Several links were already requested for this email. Check your inbox and spam folder, or try again in 10 minutes.",
      429
    );
}
export function requireLoginEmail() {
  if (process.env.EMAIL_PROVIDER !== "nodemailer")
    throw new DomainError(
      "EMAIL_CONFIG",
      "Sign-in emails are temporarily unavailable. Please contact the organisers.",
      503
    );
}
export async function jsonBody(request: Request, maxBytes = 32000) {
  const text = await request.text();
  if (text.length > maxBytes)
    throw new DomainError("TOO_LARGE", "Request too large.", 413);
  try {
    return JSON.parse(text);
  } catch {
    throw new DomainError("INVALID_JSON", "Invalid request.", 400);
  }
}
