"use client";

import type { FormSchema, Question } from "@/lib/types";

type Props = {
  schema: FormSchema;
  onAddQuestion: () => void;
  onRemoveQuestion: (qid: string) => void;
  onUpdateQuestion: (qid: string, patch: Partial<Question>) => void;
  onAddChoice: (qid: string) => void;
  onRemoveChoice: (qid: string, cid: string) => void;
  onUpdateChoice: (qid: string, cid: string, text: string) => void;
  onToggleCorrect: (qid: string, cid: string) => void;
};

export default function Editor({
  schema,
  onAddQuestion,
  onRemoveQuestion,
  onUpdateQuestion,
  onAddChoice,
  onRemoveChoice,
  onUpdateChoice,
  onToggleCorrect,
}: Props) {
  return (
    <section className="space-y-6">
      {schema.questions.map((q, i) => (
        <article key={q.id} className="rounded-3xl border border-neutral-800 bg-neutral-900/40 p-4">
          <header className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-medium text-neutral-300">Pregunta {i + 1}</h2>
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs text-neutral-400">
                <input
                  type="checkbox"
                  checked={q.allowMultiple}
                  onChange={(e) => onUpdateQuestion(q.id, { allowMultiple: e.target.checked })}
                />
                Permitir múltiples respuestas
              </label>
              <button
                onClick={() => onRemoveQuestion(q.id)}
                className="rounded-xl border border-neutral-700 px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-800"
              >
                Eliminar
              </button>
            </div>
          </header>

          <div className="mb-3 grid gap-3 md:grid-cols-2">
            <div className="col-span-2">
              <input
                value={q.title}
                onChange={(e) => onUpdateQuestion(q.id, { title: e.target.value })}
                placeholder="Escribe el enunciado de la pregunta"
                className="w-full rounded-2xl bg-neutral-800 px-4 py-3 outline-none ring-1 ring-transparent focus:ring-emerald-400"
              />
            </div>
            <div className="col-span-2">
              <input
                value={q.description || ""}
                onChange={(e) => onUpdateQuestion(q.id, { description: e.target.value })}
                placeholder="Descripción (opcional)"
                className="w-full rounded-2xl bg-neutral-800 px-4 py-3 text-sm outline-none ring-1 ring-transparent focus:ring-emerald-400"
              />
            </div>
          </div>

          <p className="mb-2 text-xs text-neutral-400">
            Marca la(s) alternativa(s) correcta(s) {q.allowMultiple ? "(puede haber varias)" : "(solo una)"}:
          </p>

          <div className="space-y-2">
            {q.choices.map((c, idx) => {
              const isCorrect = q.correctChoiceIds.includes(c.id);
              return (
                <div key={c.id} className="flex flex-wrap items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-neutral-800 text-xs text-neutral-400">
                    {idx + 1}
                  </span>

                  <label className="flex items-center gap-2 rounded-xl bg-neutral-800 px-2 py-1 text-xs text-neutral-300">
                    <input
                      type={q.allowMultiple ? "checkbox" : "radio"}
                      name={`correct-${q.id}`}
                      checked={isCorrect}
                      onChange={() => onToggleCorrect(q.id, c.id)}
                    />
                    Correcta
                  </label>

                  <input
                    value={c.text}
                    onChange={(e) => onUpdateChoice(q.id, c.id, e.target.value)}
                    placeholder={`Alternativa ${idx + 1}`}
                    className="flex-1 rounded-2xl bg-neutral-800 px-4 py-2.5 outline-none ring-1 ring-transparent focus:ring-emerald-400"
                  />
                  <button
                    onClick={() => onRemoveChoice(q.id, c.id)}
                    className="rounded-xl border border-neutral-700 px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-800"
                  >
                    Quitar
                  </button>
                </div>
              );
            })}
            <div>
              <button
                onClick={() => onAddChoice(q.id)}
                className="mt-2 rounded-xl bg-white/10 px-3 py-1.5 text-xs hover:bg-white/20"
              >
                + Agregar alternativa
              </button>
            </div>
          </div>
        </article>
      ))}

      <div className="pt-2">
        <button
          onClick={onAddQuestion}
          className="w-full rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-medium text-emerald-950 hover:bg-emerald-400"
        >
          + Agregar pregunta
        </button>
      </div>
    </section>
  );
}
