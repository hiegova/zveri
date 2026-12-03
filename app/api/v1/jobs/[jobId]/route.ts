import { NextRequest } from "next/server";
import { createServerComposition } from "@/src/composition/server";
import { requireRequestContext } from "@/src/shared/application/request-context";
import { DomainError } from "@/src/shared/errors/domain-error";
import { problemResponse, requestIdFrom } from "@/src/shared/errors/problem-details";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, { params }: { params: Promise<{ jobId: string }> }) {
  const requestId = requestIdFrom(request);
  try {
    const composition = createServerComposition();
    const context = await requireRequestContext(request, composition.auth);
    const { jobId } = await params;
    if (!/^[0-9a-f-]{36}$/i.test(jobId)) throw new DomainError("malformed_request", "jobId must be a UUID.");
    const job = await composition.jobs.get(context.identity.workspaceId, jobId);
    if (!job) throw new DomainError("not_found", "Job was not found.");
    return Response.json({ data: { jobId: job.id, status: job.status, result: job.result } }, { headers: { "X-Request-ID": requestId, "Cache-Control": "no-store" } });
  } catch (error) {
    return problemResponse(error, request, requestId);
  }
}
