import { MarkerType, type Edge, type Node } from "@xyflow/react";
import type { Topic } from "@/lib/types";

const HUB = { w: 262, h: 152 };
const TOPIC = { w: 236, h: 132 };
const MILESTONE = { w: 304, h: 106 };
const SIDE = { w: 256, h: 94 };

const RX = 412;
const RY = 286;

const SOLID = { stroke: "var(--color-ink)", strokeWidth: 1.6 };
const DASHED = { stroke: "var(--color-ink)", strokeWidth: 1.3, strokeDasharray: "4 4" };

/** Handle del centro según hacia dónde sale la línea. */
function hubHandle(angle: number): string {
  const a = ((angle % 360) + 360) % 360;
  if (a > 45 && a < 135) return "b";
  if (a >= 135 && a <= 225) return "l";
  if (a > 225 && a < 315) return "t";
  return "r";
}
function opposite(h: string): string {
  return { t: "tb", b: "tt", l: "tr", r: "tl" }[h] ?? "tt";
}

/** Vista radial: centro + una rama por tópico, repartidas en elipse. */
export function buildMap(
  topics: Topic[],
  done: Set<string>,
  goal: string | null,
): { nodes: Node[]; edges: Edge[] } {
  const stepTotal = topics.reduce((n, t) => n + t.steps.length, 0);
  const doneTotal = topics.reduce((n, t) => n + t.steps.filter((s) => done.has(s.id)).length, 0);

  const nodes: Node[] = [
    {
      id: "hub",
      type: "hub",
      position: { x: -HUB.w / 2, y: -HUB.h / 2 },
      data: { goal, doneTotal, stepTotal },
      draggable: false,
      selectable: false,
    },
  ];
  const edges: Edge[] = [];

  topics.forEach((t) => {
    const rad = (t.angle * Math.PI) / 180;
    const cx = RX * Math.cos(rad);
    const cy = RY * Math.sin(rad);
    const sh = hubHandle(t.angle);

    nodes.push({
      id: `topic:${t.id}`,
      type: "topic",
      position: { x: cx - TOPIC.w / 2, y: cy - TOPIC.h / 2 },
      data: {
        title: t.title,
        tagline: t.tagline,
        icon: t.icon,
        minutes: t.est_minutes,
        done: t.steps.filter((s) => done.has(s.id)).length,
        total: t.steps.length,
        soon: t.status === "soon",
        index: t.order_index,
      },
      draggable: false,
    });

    edges.push({
      id: `e:hub:${t.id}`,
      source: "hub",
      target: `topic:${t.id}`,
      sourceHandle: sh,
      targetHandle: opposite(sh),
      type: "straight",
      style: t.status === "soon" ? DASHED : SOLID,
    });
  });

  return { nodes, edges };
}

/**
 * Vista de ruta: eje vertical central con los hitos,
 * variantes y notas colgando a los costados con línea punteada.
 */
export function buildRoute(
  topic: Topic,
  done: Set<string>,
  activeId: string | null,
): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  let y = 0;
  let lastMilestone: string | null = null;
  let milestoneNo = 0;
  let sideFlip = 0;
  let firstUndone = true;

  const ordered = [...topic.steps].sort((a, b) => a.order_index - b.order_index);

  for (const s of ordered) {
    const id = `step:${s.id}`;
    const isDone = done.has(s.id);
    const locked = topic.status === "soon";

    if (s.kind === "milestone") {
      milestoneNo += 1;
      nodes.push({
        id,
        type: "step",
        position: { x: -MILESTONE.w / 2, y },
        data: {
          kind: "milestone",
          order: milestoneNo,
          title: s.title,
          summary: s.summary,
          minutes: s.minutes,
          done: isDone,
          locked,
          active: activeId === s.id,
          dim: activeId !== null && activeId !== s.id,
        },
        draggable: false,
      });
      if (lastMilestone) {
        edges.push({
          id: `e:${lastMilestone}:${id}`,
          source: lastMilestone,
          target: id,
          sourceHandle: "b",
          targetHandle: "tt",
          type: "smoothstep",
          style: SOLID,
        });
      }
      lastMilestone = id;
      if (!isDone && firstUndone) firstUndone = false;
      y += MILESTONE.h + 72;
      continue;
    }

    // variante o nota: cuelga del hito anterior, alternando lado
    const right = sideFlip % 2 === 0;
    sideFlip += 1;
    const x = right ? MILESTONE.w / 2 + 104 : -(MILESTONE.w / 2 + 104 + SIDE.w);
    const sideY = y - (MILESTONE.h + 72) + 14;

    nodes.push({
      id,
      type: "step",
      position: { x, y: sideY < 0 ? 14 : sideY },
      data: {
        kind: s.kind,
        order: milestoneNo,
        title: s.title,
        summary: s.summary,
        minutes: s.minutes,
        done: isDone,
        locked,
        active: activeId === s.id,
        dim: activeId !== null && activeId !== s.id,
      },
      draggable: false,
    });

    if (lastMilestone) {
      edges.push({
        id: `e:${lastMilestone}:${id}`,
        source: lastMilestone,
        target: id,
        sourceHandle: right ? "r" : "l",
        targetHandle: right ? "tl" : "tr",
        type: "default",
        style: DASHED,
      });
    }
  }

  // El camino hacia el paso activo se resalta y fluye; el resto se atenúa.
  const flow = edges.map((e) => {
    const on = activeId !== null && e.target === `step:${activeId}`;
    return {
      ...e,
      animated: on,
      markerEnd: { type: MarkerType.ArrowClosed, color: "#1B1A17", width: 14, height: 14 },
      style: { ...e.style, strokeWidth: on ? 2.8 : 1.4, opacity: activeId && !on ? 0.4 : 1 },
    };
  });

  return { nodes, edges: flow };
}
