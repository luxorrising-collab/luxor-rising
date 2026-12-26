// The full dataset is no longer public: it is available by research access or licence.
// This stub tells crawlers and agents it is gone and where the terms are.
export const dynamic = "force-static";

export function GET() {
  const body = {
    available: false,
    licence: "© Luxor Rising. The full Timeline of Now dataset is available by research access or licence. Read and quote the pages with credit and a link.",
    terms: "https://www.luxorrising.com/knowledge/timeline-of-now/for-ai#licence",
  };
  return new Response(JSON.stringify(body), {
    status: 410,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400", "x-robots-tag": "noindex" },
  });
}
