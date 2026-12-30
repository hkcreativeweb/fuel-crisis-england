import { readJsonObject } from "@/lib/server/read-body";
import { NextResponse } from "next/server";
import { registerForUpdates } from "@/lib/server/registration-store";
import { checkSubmission, clientIpFrom } from "@/lib/server/spam-guard";

export async function POST(request: Request) {
  const body = await readJsonObject(request);
  if (!body) {
    return NextResponse.json({ success: false, errors: { form: "Invalid request." } }, { status: 400 });
  }

  // Honeypot: real visitors never fill this in. Report success to bots without storing anything.
  if (typeof body.companyWebsite === "string" && body.companyWebsite.trim() !== "") {
    return NextResponse.json({ success: true });
  }

  const guard = await checkSubmission(request, body);
  if (!guard.ok) {
    if (guard.silent) return NextResponse.json({ success: true });
    return NextResponse.json({ success: false, errors: { form: guard.error } }, { status: guard.status });
  }

  const result = await registerForUpdates({
    name: body.name,
    email: body.email,
    postcode: body.postcode,
    interests: body.interests,
    consent: body.consent,
    ip: clientIpFrom(request),
  });

  if (!result.ok) {
    if (result.status === 400) return NextResponse.json({ success: false, errors: result.errors }, { status: 400 });
    return NextResponse.json({ success: false, errors: { form: result.error } }, { status: result.status });
  }
  return NextResponse.json({ success: true });
}
