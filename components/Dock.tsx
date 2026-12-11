"use client";
import { Icon } from "@/components/Icons";

export function Dock({
  mode,
  topicTitle,
  done,
  total,
  canSave,
  onBack,
  onFit,
  stepIndex,
  stepTotal,
  onStep,
}: {
  mode: "map" | "route";
  topicTitle: string | null;
  done: number;
  total: number;
  canSave: boolean;
  onBack: () => void;
  onFit: () => void;
  /** Posición del paso activo (0 = ninguno). */
  stepIndex: number;
  stepTotal: number;
  onStep: (index: number) => void;
}) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-4">
      <div className="pointer-events-auto flex items-stretch divide-x-[1.5px] divide-ink overflow-hidden rounded-[8px] border-2 border-ink bg-paper shadow-print">
        {mode === "route" ? (
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-3.5 py-2.5 text-[12.5px] font-semibold text-ink transition-colors hover:bg-mark"
          >
            <Icon name="arrowLeft" className="size-[14px]" /> Mapa
          </button>
        ) : (
          <span className="flex items-center gap-2 px-3.5 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/55">
            <Icon name="compass" className="size-[14px]" /> Mapa completo
          </span>
        )}

        {mode === "route" && (
          <div className="flex items-stretch">
            <button
              onClick={() => onStep(stepIndex - 1)}
              disabled={stepIndex <= 1}
              className="px-3 py-2.5 text-[12.5px] font-semibold text-ink transition-colors hover:bg-mark disabled:cursor-not-allowed disabled:text-ink/30 disabled:hover:bg-transparent"
            >
              ← <span className="hidden sm:inline">Anterior</span>
            </button>
            <span className="flex items-center whitespace-nowrap px-1 font-mono text-[11px] tabular-nums text-ink" aria-live="polite">
              Paso {stepIndex || "–"} / {stepTotal}
            </span>
            <button
              onClick={() => onStep(stepIndex + 1)}
              disabled={stepIndex >= stepTotal}
              className="px-3 py-2.5 text-[12.5px] font-semibold text-ink transition-colors hover:bg-mark disabled:cursor-not-allowed disabled:text-ink/30 disabled:hover:bg-transparent"
            >
              <span className="hidden sm:inline">Siguiente</span> →
            </button>
          </div>
        )}

        <div className={`items-center gap-2.5 px-3.5 py-2.5 ${mode === "route" ? "hidden sm:flex" : "flex"}`}>
          {!topicTitle && (
            <span className="hidden text-[12.5px] font-medium text-ink sm:block">6 ramas</span>
          )}
          <span className="relative h-[7px] w-[64px] border-[1.5px] border-ink bg-card">
            <span className="absolute inset-y-0 left-0 bg-mark" style={{ width: `${pct}%` }} />
          </span>
          <span className="font-mono text-[11px] tabular-nums text-ink">
            {done}/{total}
          </span>
        </div>

        <button
          onClick={onFit}
          aria-label="Encuadrar el mapa"
          className="flex items-center gap-2 px-3.5 py-2.5 text-[12.5px] text-ink transition-colors hover:bg-mark"
        >
          <Icon name="frame" className="size-[14px]" />
          {mode === "map" && <span className="hidden sm:inline">Encuadrar</span>}
        </button>

        <span
          className="flex items-center gap-1.5 px-3.5 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em]"
          title={canSave ? "Sesión anónima activa" : "Sin sesión: el progreso no se guarda"}
        >
          <span
            className={`size-[7px] border border-ink ${canSave ? "bg-moss" : "bg-clay"}`}
          />
          <span className={`hidden sm:inline ${canSave ? "text-ink/55" : "text-clay"}`}>
            {canSave ? "guardando" : "sin guardar"}
          </span>
        </span>
      </div>
    </div>
  );
}
