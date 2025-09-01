export type Choice = { id: string; text: string };

export type Question = {
  id: string;
  title: string;
  description?: string;
  allowMultiple: boolean;      // true = varias correctas (checkboxes), false = una sola (radio)
  choices: Choice[];
  correctChoiceIds: string[];  // ids de las alternativas correctas
};

export type FormSchema = {
  topic: string;
  questions: Question[];
};
