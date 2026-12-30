import { readJsonObject } from "@/lib/server/read-body";
import { NextResponse } from "next/server";
import { getPetitionSignatureCount, recordPetitionSubmission } from "@/lib/server/petition-store";
import { checkSubmission, tooManyLinks } from "@/lib/server/spam-guard";
import type { DriverCategory } from "@/lib/types";

const VALID_CATEGORIES: DriverCategory[] = [
  "commuter",
  "delivery-driver",
  "taxi-driver",
  "tradesperson",
  "small-business-owner",
  "family-household",
  "rural-driver",
  "other",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_SHORT = 120;
const MAX_LONG = 1500;

function sanitize(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  // Strip any HTML tags and collapse excess whitespace to reduce injection / markup risk.
  return value.replace(/<[^>]*>/g, "").trim().slice(0, maxLength);
}

/** The live signature count (a single number, never anything about individual signers). Read by the petition banners, which sit on cached pages. */
export async function GET() {
  const count = await getPetitionSignatureCount();
  return NextResponse.json({ count }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const body = await readJsonObject(request);
  if (!body) {
    return NextResponse.json({ success: false, errors: { form: "Invalid request body." } }, { status: 400 });
  }

  // Honeypot: a hidden field real users never fill in. If populated, silently
  // report success to the bot without recording anything.
  if (typeof body.companyWebsite === "string" && body.companyWebsite.trim() !== "") {
    return NextResponse.json({ success: true, signatureCount: null });
  }

  const guard = await checkSubmission(request, body);
  if (!guard.ok) {
    if (guard.silent) return NextResponse.json({ success: true, signatureCount: null });
    return NextResponse.json({ success: false, errors: { form: guard.error } }, { status: guard.status });
  }

  const fullName = sanitize(body.fullName, MAX_SHORT);
  const email = sanitize(body.email, MAX_SHORT);
  const postcode = sanitize(body.postcode, 12);
  const areaOrCounty = sanitize(body.areaOrCounty, MAX_SHORT);
  const category = sanitize(body.category, 40) as DriverCategory;
  const impactSummary = sanitize(body.impactSummary, MAX_LONG);
  const desiredChanges = sanitize(body.desiredChanges, MAX_LONG);
  const displayPublicly = body.displayPublicly === true;
  const privacyConsent = body.privacyConsent === true;

  const errors: Record<string, string> = {};
  if (!fullName) errors.fullName = "Enter your full name.";
  if (!email || !EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";
  if (!areaOrCounty) errors.areaOrCounty = "Enter your general area or county.";
  if (!VALID_CATEGORIES.includes(category)) errors.category = "Select an option.";
  if (!impactSummary || impactSummary.length < 3) errors.impactSummary = "Tell us how fuel prices are affecting you (at least 3 characters).";
  if (tooManyLinks(`${impactSummary} ${desiredChanges} ${areaOrCounty}`)) {
    errors.impactSummary = "Please remove the links from your message.";
  }
  if (!privacyConsent) errors.privacyConsent = "You must agree to the privacy policy to submit the form.";

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ success: false, errors }, { status: 400 });
  }

  // Full name and postcode are validated but deliberately never stored, and
  // the email is only kept as a one-way hash to block duplicate signatures
  // (see petition-store.ts).
  void fullName;
  void postcode;

  const forwarded = request.headers.get("x-forwarded-for");
  const result = await recordPetitionSubmission({
    email,
    ip: forwarded ? forwarded.split(",")[0].trim() : "unknown",
    areaOrCounty,
    category,
    impactSummary,
    desiredChanges,
    displayPublicly,
  });

  if (!result.ok) {
    return NextResponse.json({ success: false, errors: { form: result.error } }, { status: result.status });
  }

  return NextResponse.json({ success: true, signatureCount: result.signatureCount });
}
