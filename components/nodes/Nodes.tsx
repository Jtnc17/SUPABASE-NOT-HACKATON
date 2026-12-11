"use client";
import { Handle, Position } from "@xyflow/react";
import { Icon, Dot } from "@/components/Icons";

const H = () => (
  <>
    <Handle type="source" position={Position.Top} id="t" isConnectable={false} />
    <Handle type="source" position={Position.Bottom} id="b" isConnectable={false} />
    <Handle type="source" position={Position.Left} id="l" isConnectable={false} />
    <Handle type="source" position={Position.Right} id="r" isConnectable={false} />
    <Handle type="target" position={Position.Top} id="tt" isConnectable={false} />
    <Handle type="target" position={Position.Bottom} id="tb" isConnectable={false} />
    <Handle type="target" position={Position.Left} id="tl" isConnectable={false} />
    <Handle type="target" position={Position.Right} id="tr" isConnectable={false} />
  </>
);

/* ---------------- Centro del mapa ---------------- */
export type HubData = { goal: string | null; doneTotal: number; stepTotal: number };

export function HubNode({ data }: { data: HubData }) {
  const pct = data.stepTotal ? Math.round((data.doneTotal / data.stepTotal) * 100) : 0;
  return (
    <div className="w-[262px] rounded-[7px] border-2 border-ink bg-mark px-5 py-4 shadow-print-lift">
      <H />
      <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-ink/60">Punto de partida</p>
      <h2 className="mt-1 font-display text-[26px] leading-[1.08] tracking-[-0.015em] text-ink">
        Tu mapa de uso de IA
      </h2>
      <p className="mt-1.5 text-[12.5px] leading-snug text-ink/75">
        {data.goal
          ? `Enfocado en tu ${data.goal}. Elige una rama para empezar.`
          : "Elige una rama del mapa para empezar."}
      </p>
      <div className="mt-3 flex items-center gap-2 border-t border-ink/25 pt-2.5">
        <span className="font-mono text-[11px] font-medium text-ink">{pct}%</span>
        <span className="text-[11px] text-ink/70">
          {data.doneTotal} de {data.stepTotal} pasos
        </span>
      </div>
    </div>
  );
}

/* ---------------- Rama / tópico ---------------- */
export type TopicData = {
  title: string;
  tagline: string;
  icon: string;
  minutes: number;
  done: number;
  total: number;
  soon: boolean;
  index: number;
};

export function TopicNode({ data }: { data: TopicData }) {
  const complete = data.total > 0 && data.done === data.total;
  return (
    <div
      className={[
        "group w-[236px] rounded-[7px] px-4 py-3.5 transition-transform duration-200 ease-out",
        "hover:-translate-y-[2px]",
        data.soon
          ? "border-[1.5px] border-dashed border-ink/45 bg-paper shadow-print-sm"
          : complete
            ? "border-2 border-ink bg-mark shadow-print"
            : "border-2 border-ink bg-cream shadow-print",
      ].join(" ")}
    >
      <H />
      <div className="flex items-start gap-2.5">
        <span
          className={`mt-[1px] shrink-0 border-[1.5px] border-ink p-[5px] ${data.soon ? "bg-cream" : "bg-paper"}`}
        >
          <Icon name={data.icon} className="size-[15px] text-ink" />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink/55">
            Rama {String(data.index).padStart(2, "0")}
          </p>
          <h3 className="mt-0.5 font-display text-[18px] leading-[1.15] tracking-[-0.01em] text-ink">
            {data.title}
          </h3>
        </div>
      </div>
      <p className="mt-2 text-[12px] leading-[1.45] text-ink-soft">{data.tagline}</p>
      <div className="mt-2.5 flex items-center justify-between border-t border-ink/20 pt-2">
        {data.soon ? (
          <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-clay">En preparación</span>
        ) : (
          <span className="flex items-center gap-[3px]">
            {Array.from({ length: data.total }).map((_, i) => (
              <Dot key={i} filled={i < data.done} />
            ))}
          </span>
        )}
        <span className="flex items-center gap-1 font-mono text-[10px] text-ink/55">
          <Icon name="clock" className="size-[11px]" />
          {data.minutes}m
        </span>
      </div>
    </div>
  );
}

/* ---------------- Paso de la ruta ---------------- */
export type StepData = {
  kind: "milestone" | "branch" | "note";
  order: number;
  title: string;
  summary: string;
  minutes: number;
  done: boolean;
  locked: boolean;
  active: boolean;
};

export function StepNode({ data }: { data: StepData }) {
  if (data.kind === "note") {
    return (
      <div
        className={`w-[252px] rounded-[7px] border-[1.5px] bg-paper px-3.5 py-3 ${
          data.active ? "border-ink shadow-print-sm" : "border-rule"
        }`}
      >
        <H />
        <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-clay">
          <Icon name="alert" className="size-[11px]" /> Ojo con esto
        </p>
        <h4 className="mt-1.5 text-[13.5px] font-semibold leading-tight text-ink">{data.title}</h4>
        <p className="mt-1 text-[11.5px] leading-[1.45] text-ink-faint">{data.summary}</p>
      </div>
    );
  }

  const milestone = data.kind === "milestone";
  return (
    <div
      className={[
        "rounded-[7px] px-4 py-3 transition-transform duration-200 ease-out hover:-translate-y-[2px]",
        milestone ? "w-[304px] border-2" : "w-[256px] border-[1.5px] border-dashed",
        data.done
          ? "border-ink bg-mark"
          : milestone
            ? "border-ink bg-card"
            : "border-ink/55 bg-cream",
        data.active ? "shadow-print-lift" : "shadow-print-sm",
        data.locked ? "opacity-55" : "",
      ].join(" ")}
    >
      <H />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink/55">
            {milestone ? `Paso ${String(data.order).padStart(2, "0")}` : "Variante"}
          </p>
          <h4
            className={`mt-0.5 leading-[1.18] text-ink ${
              milestone ? "font-display text-[17.5px] tracking-[-0.01em]" : "text-[13.5px] font-semibold"
            }`}
          >
            {data.title}
          </h4>
        </div>
        <span
          className={`mt-[2px] grid shrink-0 place-items-center border-[1.5px] border-ink ${
            milestone ? "size-[26px]" : "size-[21px]"
          } ${data.done ? "bg-ink text-mark" : "bg-paper text-ink/35"}`}
        >
          {data.done ? (
            <Icon name="check" className="size-[13px]" />
          ) : (
            <span className="font-mono text-[10px] leading-none">{data.order}</span>
          )}
        </span>
      </div>
      <p className="mt-1.5 text-[12px] leading-[1.45] text-ink-soft">{data.summary}</p>
      <div className="mt-2 flex items-center gap-2 border-t border-ink/15 pt-1.5">
        <span className="font-mono text-[10px] text-ink/55">{data.minutes} min</span>
        {data.done && (
          <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-moss">Aprendido</span>
        )}
      </div>
    </div>
  );
}
