"use client";

import { useEffect, useState } from "react";
import type { FormSchema, Question } from "@/lib/types";
import { emptyChoice, emptyQuestion } from "@/lib/factory";
import { loadSchema, saveSchema } from "@/lib/storage";

// Estado inicial sin aleatoriedad (mismo en SSR y al hidratar)
const BOOTSTRAP_SCHEMA: FormSchema = {
  topic: "",
  questions: [
    {
      id: "q-0",
      title: "",
      description: "",
      allowMultiple: false,
      choices: [
        { id: "q-0-c-0", text: "" },
        { id: "q-0-c-1", text: "" },
      ],
      correctChoiceIds: [],
    },
  ],
};

export function useFormSchema() {
  const [schema, setSchema] = useState<FormSchema>(BOOTSTRAP_SCHEMA);

  // Cargar desde localStorage en cliente (post-hidratación)
  useEffect(() => {
    const loaded = loadSchema();
    setSchema(loaded);
  }, []);

  // Persistir en localStorage
  useEffect(() => {
    saveSchema(schema);
  }, [schema]);

  const updateTopic = (val: string) =>
    setSchema((s) => ({ ...s, topic: val }));

  const addQuestion = () =>
    setSchema((s) => ({ ...s, questions: [...s.questions, emptyQuestion()] }));

  const removeQuestion = (qid: string) =>
    setSchema((s) => ({
      ...s,
      questions: s.questions.filter((q) => q.id !== qid),
    }));

  const updateQuestion = (qid: string, patch: Partial<Question>) =>
    setSchema((s) => ({
      ...s,
      questions: s.questions.map((q) => {
        if (q.id !== qid) return q;
        const next: Question = { ...q, ...patch };
        // Si ya no permite múltiples y había varias correctas, deja solo una
        if (patch.allowMultiple === false && next.correctChoiceIds.length > 1) {
          next.correctChoiceIds = next.correctChoiceIds.slice(0, 1);
        }
        return next;
      }),
    }));

  const addChoice = (qid: string) =>
    setSchema((s) => ({
      ...s,
      questions: s.questions.map((q) =>
        q.id === qid ? { ...q, choices: [...q.choices, emptyChoice()] } : q
      ),
    }));

  const removeChoice = (qid: string, cid: string) =>
    setSchema((s) => ({
      ...s,
      questions: s.questions.map((q) =>
        q.id === qid
          ? {
              ...q,
              choices: q.choices.filter((c) => c.id !== cid),
              correctChoiceIds: q.correctChoiceIds.filter((id) => id !== cid),
            }
          : q
      ),
    }));

  const updateChoice = (qid: string, cid: string, text: string) =>
    setSchema((s) => ({
      ...s,
      questions: s.questions.map((q) =>
        q.id === qid
          ? {
              ...q,
              choices: q.choices.map((c) =>
                c.id === cid ? { ...c, text } : c
              ),
            }
          : q
      ),
    }));

  const toggleCorrect = (qid: string, cid: string) =>
    setSchema((s) => ({
      ...s,
      questions: s.questions.map((q) => {
        if (q.id !== qid) return q;

        if (q.allowMultiple) {
          const set = new Set<string>(q.correctChoiceIds);
          if (set.has(cid)) {
            set.delete(cid);
          } else {
            set.add(cid);
          }
          return { ...q, correctChoiceIds: Array.from(set) };
        }

        return { ...q, correctChoiceIds: [cid] };
      }),
    }));

  const importSchema = (incoming: FormSchema) => setSchema(incoming);

  const clearAll = () =>
    setSchema({
      topic: "",
      questions: [
        {
          id: "q-0",
          title: "",
          description: "",
          allowMultiple: false,
          choices: [
            { id: "q-0-c-0", text: "" },
            { id: "q-0-c-1", text: "" },
          ],
          correctChoiceIds: [],
        },
      ],
    });

  return {
    schema,
    updateTopic,
    addQuestion,
    removeQuestion,
    updateQuestion,
    addChoice,
    removeChoice,
    updateChoice,
    toggleCorrect,
    importSchema,
    clearAll,
  } as const;
}
