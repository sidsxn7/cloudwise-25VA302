import { NextResponse } from "next/server";

export async function GET() {
  const commit = (
    process.env.VERCEL_GIT_COMMIT_SHA || "local-dev"
  ).slice(0, 7);

  return NextResponse.json({
    roll_no: process.env.ROLL_NO || "SET_ROLL_NO",
    problem: 2,
    commit,
  });
}