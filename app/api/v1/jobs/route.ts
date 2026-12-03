import { NextRequest } from "next/server";
import { createServerComposition } from "@/src/composition/server";
import { requireRequestContext } from "@/src/shared/application/request-context";
import { parseJson } from "@/src/shared/application/validation";
import { parseJobRequest } from "@/src/modules/backup/index.server";
import { problemResponse, requestIdFrom } from "@/src/shared/errors/problem-details";
import { enforceMutationSecurity } from "@/src/shared/application/request-security";
import { getPublicConfig } from "@/src/shared/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const requestId = requestIdFrom(request);
  try {
    const composition = createServerComposition();
    const context = await requireRequestContext(request, composition.auth);
    const publicConfig = getPublicConfig();
    enforceMutationSecurity(request, { requireIdempotencyKey: true, allowedOrigins: [new URL(request.url).origin, ...(publicConfig.appUrl ? [publicConfig.appUrl] : [])] });
    const job = await composition.jobs.enqueue({ workspaceId: context.identity.workspaceId, ...parseJobRequest(await parseJson(request)) });
    return Response.json({ data: { jobId: job.id, status: job.status } }, { status: 202, headers: { "X-Request-ID": requestId, "Cache-Control": "no-store" } });
  } catch (error) {
    return problemResponse(error, request, requestId);
  }
}
