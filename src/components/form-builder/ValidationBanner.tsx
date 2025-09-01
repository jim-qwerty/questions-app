"use client";

import type { FormSchema } from "@/lib/types";
import { validateSchema } from "@/lib/validation";

export function ValidationBanner({ schema, hidden }: { schema: FormSchema; hidden?: boolean }) {
  if (hidden) return null;

  const issues = validateSchema(schema);
  if (issues.length === 0) return null;

  return (
    <div className="mb-6 rounded-3xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200">
      <p className="mb-1 font-medium">Pendientes para poder compartir:</p>
      <ul className="list-inside list-disc space-y-1">
        {issues.map((it) => (
          <li key={it}>{it}</li>
        ))}
      </ul>
    </div>
  );
}
