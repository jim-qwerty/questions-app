import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { FormSchema } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_PATH = path.join(DATA_DIR, "form.txt");

// ---------- type guards (sin any) ----------
function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

function isFormSchema(x: unknown): x is FormSchema {
  if (!isRecord(x)) return false;

  const topic = x["topic"];
  const questions = x["questions"];

  if (typeof topic !== "string") return false;
  if (!Array.isArray(questions)) return false;

  for (const q of questions) {
    if (!isRecord(q)) return false;

    if (typeof q["id"] !== "string") return false;
    if (typeof q["title"] !== "string") return false;
    if (typeof q["allowMultiple"] !== "boolean") return false;

    const choices = q["choices"];
    const correctChoiceIds = q["correctChoiceIds"];

    if (!Array.isArray(choices)) return false;
    for (const c of choices) {
      if (!isRecord(c)) return false;
      if (typeof c["id"] !== "string") return false;
      if (typeof c["text"] !== "string") return false;
    }

    if (!Array.isArray(correctChoiceIds)) return false;
    for (const id of correctChoiceIds) if (typeof id !== "string") return false;

    // description es opcional si existe, debe ser string
    if ("description" in q && typeof q["description"] !== "string") return false;
  }

  return true;
}

// ---------- helpers ----------
async function ensureFile() {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    await readFile(DATA_PATH, "utf8");
  } catch {
    const empty: FormSchema = { topic: "", questions: [] };
    await writeFile(DATA_PATH, JSON.stringify(empty, null, 2), "utf8");
  }
}

// ---------- handlers ----------
export async function GET() {
  try {
    await ensureFile();
    const str = await readFile(DATA_PATH, "utf8");
    let data: unknown;

    try {
      data = JSON.parse(str);
    } catch {
      // si el txt estaba roto, lo reparamos con un schema vacío
      data = { topic: "", questions: [] } as FormSchema;
      await writeFile(DATA_PATH, JSON.stringify(data, null, 2), "utf8");
    }

    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const bodyUnknown: unknown = await req.json();

    if (!isFormSchema(bodyUnknown)) {
      return NextResponse.json(
        { error: "Formato inválido: se esperaba { topic: string, questions: Question[] }" },
        { status: 400 }
      );
    }

    await ensureFile();
    await writeFile(DATA_PATH, JSON.stringify(bodyUnknown, null, 2), "utf8");

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
