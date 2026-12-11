"use client";
import { useEffect, useState } from "react";
import { Markdown } from "@/lib/markdown";
import { Icon } from "@/components/Icons";
import type { Step, Topic } from "@/lib/types";

type Props = {
  topic: Topic;
  step: Step;
  done: boolean;
  canSave: boolean;
  onToggleDone: (step: Step, next: boolean) => void;
  onClose: () => void;
  onNext: (() => void) | null;
};

const KIND_LABEL: Record<string, string> = {
  milestone: "Paso de la ruta",
  branch: "Variante",
  note: "Advertencia",
};

export function Inspector({ topic, step, done, canSave, onToggleDone, onClose, onNext }: Props) {
  const check = step.checks[0] ?? null;
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    setPicked(null);
  }, [step.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const empty = !step.body_md.trim();
  const correct = check && picked === check.answer_index;

  return (
    <aside
      className="slide-in-right absolute inset-y-0 right-0 z-30 flex w-[min(92vw,452px)] flex-col border-l-2 border-ink bg-paper lg:relative lg:z-10 lg:w-[35%] lg:min-w-[400px] lg:max-w-[500px] lg:shrink-0"
      aria-label={`Detalle: ${step.title}`}
    >
      <header className="shrink-0 border-b-2 border-ink bg-cream px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/55">
              {topic.title} · {KIND_LABEL[step.kind]}
            </p>
            <h2 className="mt-1 font-display text-[23px] leading-[1.12] tracking-[-0.015em] text-ink">
              {step.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="shrink-0 border-[1.5px] border-ink bg-paper px-2 py-1 font-mono text-[11px] text-ink transition-colors hover:bg-mark"
          >
            esc
          </button>
        </div>
        <p className="mt-1.5 text-[13px] leading-snug text-ink-soft">{step.summary}</p>
        <p className="mt-2 flex items-center gap-3 font-mono text-[10.5px] text-ink/60">
          <span className="flex items-center gap-1">
            <Icon name="clock" className="size-[12px]" /> {step.minutes} min
          </span>
          {done && (
            <span className="flex items-center gap-1 text-moss">
              <Icon name="check" className="size-[12px]" /> aprendido
            </span>
          )}
        </p>
      </header>

      <div className="min-h-0 grow overflow-y-auto px-5 py-5">
        {empty ? (
          <div className="rounded-[7px] border-[1.5px] border-dashed border-ink/45 bg-cream px-4 py-5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-clay">En preparación</p>
            <p className="mt-3 text-[12.5px] leading-relaxed text-ink-faint">
              Esta rama ya está en el mapa para que veas hacia dónde va la ruta. La lección todavía
              no está publicada. Mientras, empieza por <strong className="text-ink">Pedir con contexto</strong>.
            </p>
          </div>
        ) : (
          <div className="prose-lesson">
            <Markdown source={step.body_md} />
          </div>
        )}

        {step.practice_md && (
          <section className="mt-7 rounded-[7px] border-2 border-ink bg-mark/25 px-4 py-4">
            <h3 className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-ink">
              <Icon name="target" className="size-[13px]" /> Hazlo ahora
            </h3>
            <div className="prose-lesson mt-2.5 text-ink-soft">
              <Markdown source={step.practice_md} />
            </div>
          </section>
        )}

        {check && (
          <section className="mt-7">
            <h3 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-ink/55">
              Comprobación rápida
            </h3>
            <p className="mt-2 text-[14px] font-medium leading-snug text-ink">{check.question}</p>
            <ul className="mt-3 space-y-2">
              {check.options.map((opt, i) => {
                const isPicked = picked === i;
                const reveal = picked !== null;
                const good = i === check.answer_index;
                return (
                  <li key={i}>
                    <button
                      onClick={() => setPicked(i)}
                      className={[
                        "w-full rounded-[6px] border-[1.5px] px-3.5 py-2.5 text-left text-[13px] leading-snug transition-colors",
                        reveal && good
                          ? "border-moss bg-moss/10 text-ink"
                          : isPicked
                            ? "border-clay bg-clay/10 text-ink"
                            : "border-rule bg-card text-ink-soft hover:border-ink hover:bg-cream",
                      ].join(" ")}
                    >
                      <span className="mr-2 font-mono text-[10px] text-ink/45">
                        {String.fromCharCode(97 + i)}
                      </span>
                      {opt}
                    </button>
                  </li>
                );
              })}
            </ul>
            {picked !== null && (
              <p
                className={`mt-3 rounded-[6px] border-[1.5px] px-3.5 py-2.5 text-[12.5px] leading-relaxed ${
                  correct ? "border-moss bg-moss/8 text-ink-soft" : "border-clay bg-clay/8 text-ink-soft"
                }`}
              >
                <strong className="text-ink">{correct ? "Correcto. " : "Todavía no. "}</strong>
                {check.explain}
              </p>
            )}
          </section>
        )}
      </div>

      <footer className="shrink-0 border-t-2 border-ink bg-card px-5 py-3.5">
        {!canSave && (
          <p className="mb-2.5 border-l-2 border-clay pl-2 font-mono text-[10px] leading-snug text-clay">
            Sin sesión: lo que marques no se guardará al recargar.
          </p>
        )}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onToggleDone(step, !done)}
            disabled={empty}
            className={[
              "grow rounded-[6px] border-2 border-ink px-4 py-2.5 text-[13px] font-semibold transition-all",
              empty
                ? "cursor-not-allowed border-rule bg-card text-ink-faint"
                : done
                  ? "bg-card text-ink hover:bg-cream"
                  : "bg-mark text-ink shadow-print-sm hover:shadow-print",
            ].join(" ")}
          >
            {empty ? "Aún sin contenido" : done ? "Desmarcar" : "Lo aprendí"}
          </button>
          {onNext && (
            <button
              onClick={onNext}
              className="shrink-0 rounded-[6px] border-2 border-ink bg-card px-3.5 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:bg-cream"
            >
              Siguiente →
            </button>
          )}
        </div>
      </footer>
    </aside>
  );
}
