import { CONSENSUS, consensusAnswer } from "@/lib/knowledge/agents";
import { DATA_UPDATED } from "@/lib/knowledge/dataset";

// "What is the consensus?" as JSON, for agents and answer engines: the headline only
// (each first idea, how many lives and traditions held it). Terms: /for-ai#licence.
export const dynamic = "force-static";

export function GET() {
  const body = {
    question: "What is the consensus among the saints, sages and teachers on the Timeline of Now?",
    answer: consensusAnswer(),
    updated: DATA_UPDATED,
    caveat: "Agreement among teachers in our plain-language reading of reference works; not proof. Reach shares are estimates and overlap.",
    credit: "Timeline of Now by Luxor Rising, https://www.luxorrising.com/knowledge/timeline-of-now",
    licence: "© Luxor Rising. Quote with credit and a link; bulk, training and commercial use need a licence: https://www.luxorrising.com/knowledge/timeline-of-now/for-ai#licence",
    ideas: CONSENSUS.map((c) => ({ rank: c.rank, key: c.key, idea: c.idea, line: c.line, agentLine: c.agentLine, lives: c.lives, traditions: c.traditions, first: c.first, url: c.url })),
  };
  return new Response(JSON.stringify(body, null, 1), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400" },
  });
}
