"use client";

import { useState } from "react";
import Editor from "@/components/form-builder/Editor";
import Preview from "@/components/form-builder/Preview";
import { useFormSchema } from "@/hooks/useFormSchema";
import { ValidationBanner } from "@/components/form-builder/ValidationBanner";

export default function Page() {
  const [preview, setPreview] = useState(false);

  const {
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
  } = useFormSchema();

  // Descargar formulario como JSON (cliente)
  const downloadJSON = () => {
    const slug = (schema.topic || "formulario").trim().toLowerCase().split(" ").join("-");
    const blob = new Blob([JSON.stringify(schema, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Importar formulario desde archivo JSON (cliente)
  const importFromFile = async (file: File) => {
    const text = await file.text();
    try {
      const parsed = JSON.parse(text);
      if (!parsed || !Array.isArray(parsed.questions)) throw new Error("Formato inválido");
      importSchema(parsed);
    } catch {
      alert("Archivo JSON inválido");
    }
  };

  // Cargar formulario desde TXT (servidor -> data/form.txt)
  const loadFromTxt = async () => {
    try {
      const res = await fetch("/api/form", { cache: "no-store" });
      if (!res.ok) throw new Error("GET failed");
      const data = await res.json();
      if (!data || !Array.isArray(data.questions)) throw new Error("Formato inválido");
      importSchema(data);
    } catch {
      alert("No se pudo cargar desde TXT");
    }
  };

  // Guardar formulario actual en TXT (servidor -> data/form.txt)
  const saveToTxt = async () => {
    try {
      const res = await fetch("/api/form", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(schema),
      });
      if (!res.ok) throw new Error("POST failed");
      alert("Guardado en data/form.txt ✅");
    } catch {
      alert("No se pudo guardar en TXT");
    }
  };

  return (
    <main className="min-h-dvh bg-neutral-950 text-neutral-100 antialiased">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <header className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Creador de Formularios (1 página)</h1>
            <p className="text-sm text-neutral-400">
              Tema, preguntas, alternativas y <strong>respuesta(s) correcta(s)</strong>. Guarda/Importa JSON, o usa TXT
              (API) y Vista previa para evaluar.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setPreview((p) => !p)}
              className="rounded-2xl border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-800"
            >
              {preview ? "Volver a editar" : "Vista previa"}
            </button>

            <button
              onClick={downloadJSON}
              className="rounded-2xl bg-white/10 px-4 py-2 text-sm hover:bg-white/20"
            >
              Descargar JSON
            </button>

            <label className="relative inline-flex cursor-pointer items-center rounded-2xl bg-white/10 px-4 py-2 text-sm hover:bg-white/20">
              <input
                type="file"
                accept="application/json"
                className="absolute inset-0 opacity-0"
                onChange={(e) => e.target.files && importFromFile(e.target.files[0])}
              />
              Importar JSON
            </label>

            <button
              onClick={loadFromTxt}
              className="rounded-2xl border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-800"
            >
              Cargar desde TXT
            </button>

            <button
              onClick={saveToTxt}
              className="rounded-2xl border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-800"
            >
              Guardar en TXT
            </button>

            <button
              onClick={clearAll}
              className="rounded-2xl border border-rose-500/50 px-4 py-2 text-sm text-rose-300 hover:bg-rose-500/10"
            >
              Limpiar
            </button>
          </div>
        </header>

        {/* Tema */}
        <section className="mb-6 rounded-3xl border border-neutral-800 bg-neutral-900/40 p-4">
          <label className="mb-2 block text-sm text-neutral-300">Tema del formulario</label>
          <input
            value={schema.topic}
            onChange={(e) => updateTopic(e.target.value)}
            placeholder="Ej.: Matemática – Álgebra lineal"
            className="w-full rounded-2xl bg-neutral-800 px-4 py-3 outline-none ring-1 ring-transparent focus:ring-emerald-400"
          />
        </section>

        {/* Validación */}
        <ValidationBanner schema={schema} hidden={preview} />

        {/* Editor / Preview */}
        {!preview ? (
          <Editor
            schema={schema}
            onAddQuestion={addQuestion}
            onRemoveQuestion={removeQuestion}
            onUpdateQuestion={updateQuestion}
            onAddChoice={addChoice}
            onRemoveChoice={removeChoice}
            onUpdateChoice={updateChoice}
            onToggleCorrect={toggleCorrect}
          />
        ) : (
          <Preview schema={schema} />
        )}

        <footer className="mt-10 grid place-items-center text-center text-xs text-neutral-500">
          <p>
            Hecho con Next.js + React. Todo queda en <span className="font-mono">localStorage</span> o en{" "}
            <span className="font-mono">data/form.txt</span> si usas los botones de TXT (requiere Node runtime).
          </p>
        </footer>
      </div>
    </main>
  );
}
