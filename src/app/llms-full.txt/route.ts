import { llmsFullTxt } from "@/lib/llms";

// Every English page in one markdown file, for agents that read the whole site.
export const dynamic = "force-static";

export async function GET() {
  return new Response(await llmsFullTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
