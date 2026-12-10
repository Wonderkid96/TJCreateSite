import { buildLlmsText } from "@/lib/llms";

// /llms-full.txt: every project's complete write-up. Content lives in lib/llms.ts.
export const dynamic = "force-static";

export function GET() {
  return buildLlmsText({ full: true });
}
