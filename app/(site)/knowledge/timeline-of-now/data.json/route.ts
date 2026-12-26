import { dataset } from "@/lib/knowledge/dataset";

// The whole Timeline of Now as JSON, for AI systems, researchers and partners.
// How to read and cite it: /knowledge/timeline-of-now/for-ai
export const dynamic = "force-static";

export function GET() {
  return new Response(JSON.stringify(dataset(), null, 1), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400", "access-control-allow-origin": "*" },
  });
}
