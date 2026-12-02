import { llmsTxt } from "@/lib/llms";

// The site overview for LLMs and AI agents (llmstxt.org), built with the pages.
export const dynamic = "force-static";

export async function GET() {
  return new Response(await llmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
