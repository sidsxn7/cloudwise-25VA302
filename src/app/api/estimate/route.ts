import { NextResponse } from "next/server";
import { z } from "zod";
import { evaluateWorkload } from "@/lib/engine";
import { getDb } from "@/lib/db";

const schema = z.object({
  title: z.string().min(1).max(80),
  peakUsers: z.number().min(10).max(500000),
  baseLoadPercent: z.number().min(5).max(95),
  storageGb: z.number().min(1).max(100000),
  save: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const result = evaluateWorkload(parsed.data);
    let id: string | null = null;

    if (parsed.data.save) {
      id = crypto.randomUUID().slice(0, 8);
      const sql = getDb();
      await sql`
        INSERT INTO scenarios (id, title, workload_json, result_json)
        VALUES (${id}, ${parsed.data.title}, ${JSON.stringify(parsed.data)}, ${JSON.stringify(result)})
      `;
    }

    return NextResponse.json({ id, workload: parsed.data, result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}