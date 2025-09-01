"use client";

import type { FormSchema } from "@/lib/types";
import { useMemo, useState } from "react";

export default function Preview({ schema }: { schema: FormSchema }) {
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [showResults, setShowResults] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false); // <- modal centrado

  const onToggle = (qid: string, cid: string, allowMultiple: boolean) => {
    setAnswers((prev) => {
      const current = prev[qid] || [];
      if (allowMultiple) {
        return {
          ...prev,
          [qid]: current.includes(cid) ? current.filter((x) => x !== cid) : [...current, cid],
        };
      }
      return { ...prev, [qid]: [cid] };
    });
  };

  const isEqualSet = (a: string[], b: string[]) => {
    if (a.length !== b.length) return false;
    const sa = new Set(a);
    for (const x of b) if (!sa.has(x)) return false;
    return true;
  };

  const total = schema.questions.length;

  const score = useMemo(
    () =>
      schema.questions.reduce(
        (acc, q) => acc + (isEqualSet(answers[q.id] || [], q.correctChoiceIds) ? 1 : 0),
        0
      ),
    [answers, schema]
  );

  // Nota en escala 0–10 (1 decimal)
  const grade10 = useMemo(() => {
    if (total === 0) return 0;
    return Math.round((score / total) * 100) / 10; // (score/total)*10 con 1 decimal
  }, [score, total]);

  const submit = () => {
    setShowResults(true);
    setShowOverlay(true); // mostrar modal
    const payload = {
      topic: schema.topic,
      responses: schema.questions.map((q) => ({
        questionId: q.id,
        title: q.title,
        selectedIds: answers[q.id] || [],
        correctIds: q.correctChoiceIds,
        correct: isEqualSet(answers[q.id] || [], q.correctChoiceIds),
      })),
    };
    console.log("Formulario – Respuestas", payload);
  };

  const resetAnswers = () => {
    setAnswers({});
    setShowResults(false);
    setShowOverlay(false);
  };

  return (
    <section className="space-y-6">
      {/* Header del tema (ocultamos el resumen para que el modal sea el protag.) */}
      <div className="rounded-3xl border border-neutral-800 bg-neutral-900/40 p-4">
        <h2 className="text-lg font-medium">{schema.topic || "(Sin tema)"}</h2>
      </div>

      {schema.questions.map((q, i) => (
        <article key={q.id} className="rounded-3xl border border-neutral-800 bg-neutral-900/40 p-4">
          <header className="mb-2">
            <h3 className="text-base font-medium">
              {i + 1}. {q.title || "(Pregunta sin enunciado)"}
            </h3>
            {q.description ? <p className="text-sm text-neutral-400">{q.description}</p> : null}
          </header>

          <ul className="space-y-2">
            {q.choices
              .filter((c) => c.text.trim() !== "")
              .map((c) => {
                const checked = (answers[q.id] || []).includes(c.id);
                const isCorrect = q.correctChoiceIds.includes(c.id);
                const showState = showResults;

                return (
                  <li key={c.id}>
                    <label
                      className={
                        "flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 hover:bg-neutral-800 " +
                        (showState
                          ? isCorrect
                            ? "bg-emerald-900/30 ring-1 ring-emerald-500/40"
                            : checked
                            ? "bg-rose-900/30 ring-1 ring-rose-500/40"
                            : "bg-neutral-800/60"
                          : "bg-neutral-800/60")
                      }
                    >
                      <input
                        type={q.allowMultiple ? "checkbox" : "radio"}
                        name={q.id}
                        checked={checked}
                        onChange={() => onToggle(q.id, c.id, q.allowMultiple)}
                        disabled={showState}
                      />
                      <span>{c.text}</span>

                      {showState && isCorrect && (
                        <span className="ml-auto rounded-md bg-emerald-600/20 px-2 py-0.5 text-xs text-emerald-300">
                          Correcta
                        </span>
                      )}
                      {showState && checked && !isCorrect && (
                        <span className="ml-auto rounded-md bg-rose-600/20 px-2 py-0.5 text-xs text-rose-300">
                          Tu elección
                        </span>
                      )}
                    </label>
                  </li>
                );
              })}
          </ul>
        </article>
      ))}

      <div className="flex justify-end gap-2">
        {showResults && (
          <button
            onClick={() => setShowResults(false)}
            className="rounded-2xl border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-800"
          >
            Editar respuestas
          </button>
        )}
        <button
          onClick={submit}
          className="rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-medium text-emerald-950 hover:bg-emerald-400"
        >
          {showResults ? "Recalcular puntaje" : "Enviar y corregir"}
        </button>
      </div>

      {/* MODAL CENTRADO CON LA NOTA */}
      {showOverlay && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border border-neutral-700 bg-neutral-900 p-6 text-center shadow-2xl">
            <h4 className="mb-3 text-lg font-medium text-neutral-200">Resultados</h4>

            <div className="mb-1 text-5xl font-bold leading-none text-neutral-50">
              {grade10}
              <span className="align-top text-2xl text-neutral-300">/10</span>
            </div>

            <div className="mb-4 text-sm text-neutral-400">
              Correctas: <span className="font-semibold text-neutral-200">{score}</span> / {total}
            </div>

            {score === total && (
              <div className="mx-auto mb-4 inline-block rounded-full bg-emerald-600/20 px-3 py-1 text-xs font-medium text-emerald-300">
                ¡Perfecto!
              </div>
            )}

            <div className="mt-4 flex justify-center gap-2">
              <button
                onClick={() => setShowOverlay(false)}
                className="rounded-2xl border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-800"
              >
                Aceptar
              </button>
              <button
                onClick={resetAnswers}
                className="rounded-2xl bg-white/10 px-4 py-2 text-sm hover:bg-white/20"
              >
                Volver a intentar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
