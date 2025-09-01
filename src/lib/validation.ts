import type { FormSchema } from "@/lib/types";

export function validateSchema(schema: FormSchema): string[] {
  const errors: string[] = [];

  if (!schema.topic.trim()) errors.push("• Falta el tema del formulario.");

  schema.questions.forEach((q, idx) => {
    if (!q.title.trim()) errors.push(`• Pregunta ${idx + 1}: falta el enunciado.`);

    const filled = q.choices.filter((c) => c.text.trim() !== "");
    if (filled.length < 2) errors.push(`• Pregunta ${idx + 1}: debes tener al menos 2 alternativas con texto.`);

    if (q.correctChoiceIds.length === 0)
      errors.push(`• Pregunta ${idx + 1}: marca al menos 1 respuesta correcta.`);

    if (!q.allowMultiple && q.correctChoiceIds.length > 1)
      errors.push(`• Pregunta ${idx + 1}: solo 1 correcta si no es múltiple.`);

    const filledIds = new Set(filled.map((c) => c.id));
    const allCorrectExist = q.correctChoiceIds.every((id) => filledIds.has(id));
    if (!allCorrectExist) errors.push(`• Pregunta ${idx + 1}: hay correctas vacías o eliminadas.`);
  });

  return errors;
}
