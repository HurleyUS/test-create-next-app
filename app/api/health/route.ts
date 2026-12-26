/**
 * App Api Health Route public module surface.
 */
import { NextResponse } from "next/server";

/** Reports deployment health and optional environment configuration status. */
export function GET() {
  const optionalMissing = process.env.OPENROUTER_API_KEY ? [] : ["OPENROUTER_API_KEY"];
  return NextResponse.json({
    ok: true,
    env: {
      missing: [],
      optionalMissing,
    },
  });
}
