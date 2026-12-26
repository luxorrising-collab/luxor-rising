import { agentsText } from "@/lib/knowledge/agents";
import { DATA_UPDATED } from "@/lib/knowledge/dataset";

// Rules for AI agents, from the first ideas the teachers shared. Terms: /for-ai#licence.
export const dynamic = "force-static";

export function GET() {
  return new Response(agentsText(DATA_UPDATED), {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400", "access-control-allow-origin": "*" },
  });
}
