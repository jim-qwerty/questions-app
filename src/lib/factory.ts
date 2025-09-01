import type { Choice, Question, FormSchema } from "@/lib/types";
import { uid } from "@/lib/uid";

export const emptyChoice = (): Choice => ({ id: uid(), text: "" });

export const emptyQuestion = (): Question => ({
  id: uid(),
  title: "",
  description: "",
  allowMultiple: false,
  choices: [emptyChoice(), emptyChoice()],
  correctChoiceIds: [],
});

export const emptySchema = (): FormSchema => ({
  topic: "",
  questions: [emptyQuestion()],
});
