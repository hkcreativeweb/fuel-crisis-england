import { readJsonObject } from "@/lib/server/read-body";
import { NextResponse } from "next/server";
import { getApprovedComments, submitComment } from "@/lib/server/comment-store";
import { notifyNewComment } from "@/lib/server/notify";
import { isCommentTopic } from "@/lib/data/comment-topics";
import { checkSubmission } from "@/lib/server/spam-guard";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 30;

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const offset = Math.max(0, Number(searchParams.get("offset")) || 0);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number(searchParams.get("limit")) || DEFAULT_LIMIT));

  const topicParam = searchParams.get("topic");
  const topic = isCommentTopic(topicParam) ? topicParam : undefined;

  const result = await getApprovedComments(offset, limit, topic);
  if (result === null) {
    return NextResponse.json({ comments: [], hasMore: false, available: false });
  }
  return NextResponse.json({ ...result, available: true });
}

export async function POST(request: Request) {
  const body = await readJsonObject(request);
  if (!body) {
    return NextResponse.json({ success: false, errors: { form: "Invalid request body." } }, { status: 400 });
  }

  // Honeypot: a hidden field real users never fill in. Silently report
  // success to bots without recording anything.
  if (typeof body.companyWebsite === "string" && body.companyWebsite.trim() !== "") {
    return NextResponse.json({ success: true });
  }

  const guard = await checkSubmission(request, body);
  if (!guard.ok) {
    if (guard.silent) return NextResponse.json({ success: true });
    return NextResponse.json({ success: false, errors: { form: guard.error } }, { status: guard.status });
  }

  const result = await submitComment({
    name: body.name,
    email: body.email,
    topic: body.topic,
    comment: body.comment,
    ip: clientIp(request),
  });

  if (!result.ok) {
    if (result.status === 400) {
      return NextResponse.json({ success: false, errors: result.errors }, { status: 400 });
    }
    return NextResponse.json({ success: false, errors: { form: result.error } }, { status: result.status });
  }

  // Awaited (not fire-and-forget) because a serverless function can be
  // frozen right after the response is sent, which would abort a
  // detached fetch before the email actually goes out. notifyNewComment
  // never throws, so this can't turn an email failure into a 500.
  await notifyNewComment(result.comment);

  return NextResponse.json({ success: true });
}
