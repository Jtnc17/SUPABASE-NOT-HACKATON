"use client";
import { useState } from "react";

const GOALS = [
  { id: "trabajo", label: "Mi trabajo", hint: "Informes, correos, planillas, reuniones" },
  { id: "estudio", label: "Estudiar", hint: "Entender materia, resumir, prepararme" },
  { id: "vida", label: "Mi día a día", hint: "Trámites, decisiones, organizarme" },
] as const;

const LEVELS = [
  { id: 1, label: "Le hago preguntas sueltas", hint: "Abro un chat cuando se me ocurre algo" },
  { id: 2, label: "Ya la uso para tareas", hint: "Resumir, redactar, una fórmula de Excel" },
  { id: 3, label: "Quiero ordenar lo que hago", hint: "La uso harto pero sin método" },
] as const;

export function Intro({
  onStart,
  saving,
}: {
  onStart: (level: number, goal: string) => void;
  saving: boolean;
}) {
  const [level, setLevel] = useState<number | null>(null);
  const [goal, setGoal] = useState<string | null>(null);
  const ready = level !== null && goal !== null;

  return (
    <div className="absolute inset-0 z-40 overflow-y-auto bg-canvas">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage: "radial-gradient(var(--color-rule) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div className="relative mx-auto flex min-h-full w-full max-w-[940px] flex-col justify-center px-5 py-14 sm:px-8">
        <header className="rise max-w-[640px]">
          <p className="mb-7 inline-flex items-center gap-2.5 rounded-[6px] border-2 border-ink bg-paper px-3.5 py-2 shadow-print-sm">
            <span className="size-[9px] border border-ink bg-mark" />
            <span className="font-display text-[17px] leading-none tracking-[-0.01em] text-ink">
              Redemocrate the AI
            </span>
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/55">
            Guía abierta · nivel 1 → nivel 3
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.4rem,7vw,4.2rem)] leading-[0.98] tracking-[-0.02em] text-ink">
            Usas IA todos los días.
            <br />
            <span className="bg-mark px-1.5 box-decoration-clone">Todavía no la aplicas.</span>
          </h1>
          <p className="mt-6 max-w-[520px] text-[15px] leading-relaxed text-ink-soft">
            Preguntar y recibir una respuesta es el primer escalón. Aquí eliges un tema, sigues una
            ruta corta y terminas cada paso aplicándolo a algo tuyo de verdad. Sin instalar nada y sin
            vocabulario técnico.
          </p>
        </header>

        <div className="rise mt-11 grid gap-7 sm:grid-cols-2" style={{ animationDelay: "90ms" }}>
          <Group
            step="01"
            question="¿Cómo la usas hoy?"
            options={LEVELS.map((l) => ({ id: String(l.id), label: l.label, hint: l.hint }))}
            value={level === null ? null : String(level)}
            onPick={(v) => setLevel(Number(v))}
          />
          <Group
            step="02"
            question="¿Dónde quieres aplicarla?"
            options={GOALS.map((g) => ({ id: g.id, label: g.label, hint: g.hint }))}
            value={goal}
            onPick={setGoal}
          />
        </div>

        <div
          className="rise mt-10 flex flex-wrap items-center gap-4"
          style={{ animationDelay: "180ms" }}
        >
          <button
            disabled={!ready || saving}
            onClick={() => ready && onStart(level!, goal!)}
            className={[
              "rounded-[7px] border-2 px-7 py-3.5 text-[15px] font-semibold transition-all duration-200",
              ready && !saving
                ? "border-ink bg-mark text-ink shadow-print hover:shadow-print-lift hover:-translate-y-[1px]"
                : "cursor-not-allowed border-rule bg-card text-ink-faint",
            ].join(" ")}
          >
            {saving ? "Abriendo…" : "Abrir el mapa"}
          </button>
          <p className="font-mono text-[10.5px] leading-snug text-ink-faint">
            {ready
              ? "Tu progreso queda guardado en este navegador."
              : "Elige una opción de cada columna."}
          </p>
        </div>
      </div>
    </div>
  );
}

function Group({
  step,
  question,
  options,
  value,
  onPick,
}: {
  step: string;
  question: string;
  options: { id: string; label: string; hint: string }[];
  value: string | null;
  onPick: (v: string) => void;
}) {
  return (
    <fieldset>
      <legend className="flex items-baseline gap-2.5">
        <span className="font-mono text-[10px] text-ink/45">{step}</span>
        <span className="font-display text-[20px] tracking-[-0.01em] text-ink">{question}</span>
      </legend>
      <div className="mt-3.5 space-y-2.5">
        {options.map((o) => {
          const on = value === o.id;
          return (
            <button
              key={o.id}
              onClick={() => onPick(o.id)}
              aria-pressed={on}
              className={[
                "block w-full rounded-[7px] border-2 px-4 py-3 text-left transition-all duration-200",
                on
                  ? "border-ink bg-mark shadow-print-sm"
                  : "border-rule bg-card hover:border-ink hover:bg-cream",
              ].join(" ")}
            >
              <span className="block text-[14px] font-semibold leading-tight text-ink">{o.label}</span>
              <span className="mt-0.5 block text-[12px] leading-snug text-ink-soft">{o.hint}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
