import "server-only";

/*
 * Shared spam checks for the petition and comment forms. These run before
 * anything is stored. The per-IP rate limits, duplicate checks and moderation
 * queue in the stores stay as the later layers.
 *
 *  1. Same-origin: the browser must say the request came from this site.
 *  2. Timing: a human takes more than a few seconds to fill in a form.
 *  3. Cloudflare Turnstile: a privacy-friendly human check. Switched on only
 *     when TURNSTILE_SECRET_KEY is set (and NEXT_PUBLIC_TURNSTILE_SITE_KEY for
 *     the widget), so the site keeps working without it.
 */

const MIN_FILL_MS = 3_000;
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;
const TURNSTILE_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type GuardResult =
  | { ok: true }
  /** Looks like a bot: report success without recording anything, so it learns nothing. */
  | { ok: false; silent: true }
  | { ok: false; silent: false; status: number; error: string };

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function turnstileOk(token: unknown, ip: string): Promise<boolean | null> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // not configured: skip this layer
  if (typeof token !== "string" || token.length === 0 || token.length > 2048) return false;
  try {
    const form = new URLSearchParams({ secret, response: token });
    if (ip !== "unknown") form.set("remoteip", ip);
    const res = await fetch(TURNSTILE_URL, { method: "POST", body: form, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return null; // Cloudflare unreachable
  }
}

export function clientIpFrom(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded ? forwarded.split(",")[0].trim() : "unknown";
}

export async function checkSubmission(request: Request, body: Record<string, unknown>): Promise<GuardResult> {
  if (!sameOrigin(request)) {
    return { ok: false, silent: false, status: 403, error: "This request could not be verified. Please reload the page and try again." };
  }

  const startedAt = typeof body.formStartedAt === "number" ? body.formStartedAt : NaN;
  const elapsed = Date.now() - startedAt;
  if (!Number.isFinite(elapsed) || elapsed < 0) {
    return { ok: false, silent: false, status: 400, error: "Please reload the page and try again." };
  }
  if (elapsed < MIN_FILL_MS) return { ok: false, silent: true };
  if (elapsed > MAX_FORM_AGE_MS) {
    return { ok: false, silent: false, status: 400, error: "This form has been open for a long time. Please reload the page and try again." };
  }

  const human = await turnstileOk(body.turnstileToken, clientIpFrom(request));
  if (human === false) {
    return { ok: false, silent: false, status: 400, error: "We couldn't confirm you're a person. Please complete the check and try again." };
  }
  // human === null: the check service was unreachable. Let the request through; the other layers still apply.

  return { ok: true };
}

/** True when the text carries more than `max` links. */
export function tooManyLinks(text: string, max = 2): boolean {
  return (text.match(/https?:\/\/|www\./gi) || []).length > max;
}
