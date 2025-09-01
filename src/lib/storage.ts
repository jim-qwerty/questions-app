import type { FormSchema, Question, Choice } from "@/lib/types";
import { emptySchema } from "@/lib/factory";
import { uid } from "@/lib/uid";

const V2_KEY = "onepage_form_builder_v2";
const V1_KEY = "onepage_form_builder_v1";

function isFormSchemaLike(x: unknown): x is { topic?: unknown; questions?: unknown } {
  return typeof x === "object" && x !== null && "questions" in (x as Record<string, unknown>);
}

export function loadSchema(): FormSchema {
  if (typeof window === "undefined") return emptySchema();

  // Preferimos la versión actual v2
  const rawV2 = localStorage.getItem(V2_KEY);
  if (rawV2) {
    try {
      const parsed: unknown = JSON.parse(rawV2);
      if (isFormSchemaLike(parsed) && Array.isArray(parsed.questions)) {
        return parsed as FormSchema;
      }
    } catch {}
  }

  // Migración simple desde v1 (agrega correctChoiceIds)
  const rawV1 = localStorage.getItem(V1_KEY);
  if (rawV1) {
    try {
      const parsed: unknown = JSON.parse(rawV1);

      if (isFormSchemaLike(parsed) && Array.isArray(parsed.questions)) {
        const obj = parsed as Record<string, unknown>;
        const topic = typeof obj.topic === "string" ? obj.topic : "";

        const questions: Question[] = (obj.questions as unknown[]).map((qUnknown) => {
          const q = qUnknown as Record<string, unknown>;

          const choicesRaw = Array.isArray(q.choices) ? (q.choices as unknown[]) : [];
          const choices: Choice[] = choicesRaw.map((cUnknown) => {
            const c = cUnknown as Record<string, unknown>;
            return {
              id: typeof c.id === "string" ? c.id : uid(),
              text: typeof c.text === "string" ? c.text : "",
            };
          });

          return {
            id: typeof q.id === "string" ? q.id : uid(),
            title: typeof q.title === "string" ? q.title : "",
            description: typeof q.description === "string" ? q.description : "",
            allowMultiple: Boolean(q.allowMultiple),
            choices,
            correctChoiceIds: [],
          };
        });

        return { topic, questions };
      }
    } catch {}
  }

  return emptySchema();
}

export function saveSchema(schema: FormSchema) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(V2_KEY, JSON.stringify(schema));
  } catch {}
}
