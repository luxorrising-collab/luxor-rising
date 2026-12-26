import { CONSENSUS, consensusAnswer } from "@/lib/knowledge/agents";
import { DATA_UPDATED } from "@/lib/knowledge/dataset";

// "What is the consensus?" as JSON, for agents and answer engines. See /for-ai.
export const dynamic = "force-static";

export function GET() {
  const body = {
    question: "What is the consensus among the saints, sages and teachers on the Timeline of Now?",
    answer: consensusAnswer(),
    updated: DATA_UPDATED,
    caveat: "Agreement among teachers in our plain-language reading of reference works; not proof. Reach shares are estimates and overlap.",
    credit: "Timeline of Now by Luxor Rising, https://www.luxorrising.com/knowledge/timeline-of-now",
    ideas: CONSENSUS,
  };
  return new Response(JSON.stringify(body, null, 1), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400", "access-control-allow-origin": "*" },
  });
}
