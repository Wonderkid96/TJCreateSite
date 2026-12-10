import { buildLlmsText } from "@/lib/llms";

// /llms.txt (llmstxt.org): the short summary. Content lives in lib/llms.ts.
export const dynamic = "force-static";

export function GET() {
  return buildLlmsText({ full: false });
}
