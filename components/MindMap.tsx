"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { browserClient } from "@/lib/supabase/browser";
import { buildMap, buildRoute } from "@/lib/layout";
import { HubNode, StepNode, TopicNode } from "@/components/nodes/Nodes";
import { Inspector } from "@/components/Inspector";
import { Dock } from "@/components/Dock";
import { Intro } from "@/components/Intro";
import { Icon } from "@/components/Icons";
import type { Step, Topic } from "@/lib/types";

const nodeTypes = { hub: HubNode, topic: TopicNode, step: StepNode };
const INTRO_KEY = "mapa-ia:intro";
// Abajo se reserva espacio para que la barra flotante no tape ninguna rama.
const MAP_PADDING = { top: "24px", bottom: "92px", x: "32px" } as const;

export function MindMap({ topics }: { topics: Topic[] }) {
  return (
    <ReactFlowProvider>
      <Board topics={topics} />
    </ReactFlowProvider>
  );
}

function Board({ topics }: { topics: Topic[] }) {
  const rf = useReactFlow();

  const [userId, setUserId] = useState<string | null>(null);
  const [canSave, setCanSave] = useState(false);
  const [booted, setBooted] = useState(false);
  const [needsIntro, setNeedsIntro] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [goal, setGoal] = useState<string | null>(null);

  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());
  const [routeId, setRouteId] = useState<string | null>(null);
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  const fitTimer = useRef<number | null>(null);
  const activeRef = useRef<string | null>(null);
  activeRef.current = activeStepId;

  /* ---------- sesión anónima + carga de progreso ---------- */
  useEffect(() => {
    let alive = true;
    (async () => {
      const sb = browserClient();
      try {
        const { data: s } = await sb.auth.getSession();
        let uid = s.session?.user.id ?? null;

        if (!uid) {
          const { data, error } = await sb.auth.signInAnonymously();
          if (error) throw error;
          uid = data.user?.id ?? null;
        }
        if (!alive) return;

        if (uid) {
          setUserId(uid);
          setCanSave(true);

          const [{ data: prof }, { data: prog }] = await Promise.all([
            sb.from("profiles").select("goal,level_self").eq("id", uid).maybeSingle(),
            sb.from("step_progress").select("step_id").eq("user_id", uid),
          ]);
          if (!alive) return;

          if (prog) setDoneIds(new Set(prog.map((r) => r.step_id as string)));
          if (prof?.goal) {
            setGoal(prof.goal as string);
            setNeedsIntro(false);
          } else {
            setNeedsIntro(true);
          }
        }
      } catch {
        // Sin sesión: la guía sigue navegable, pero se avisa que no se guarda.
        if (!alive) return;
        setCanSave(false);
        let seen = false;
        try {
          seen = localStorage.getItem(INTRO_KEY) === "1";
        } catch {}
        setNeedsIntro(!seen);
      } finally {
        if (alive) setBooted(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const startFromIntro = useCallback(
    async (level: number, pickedGoal: string) => {
      setSavingProfile(true);
      setGoal(pickedGoal);
      try {
        localStorage.setItem(INTRO_KEY, "1");
      } catch {}
      if (userId) {
        const sb = browserClient();
        const { error } = await sb
          .from("profiles")
          .upsert({ id: userId, level_self: level, goal: pickedGoal });
        if (error) setCanSave(false);
      }
      setSavingProfile(false);
      setNeedsIntro(false);
    },
    [userId],
  );

  /* ---------- progreso ---------- */
  const toggleDone = useCallback(
    async (step: Step, next: boolean) => {
      setDoneIds((prev) => {
        const n = new Set(prev);
        if (next) n.add(step.id);
        else n.delete(step.id);
        return n;
      });
      if (!userId) return;
      const sb = browserClient();
      const { error } = next
        ? await sb.from("step_progress").upsert({ user_id: userId, step_id: step.id, state: "done" })
        : await sb.from("step_progress").delete().eq("user_id", userId).eq("step_id", step.id);
      if (error) setCanSave(false);
    },
    [userId],
  );

  /* ---------- grafo ---------- */
  const topic = useMemo(() => topics.find((t) => t.id === routeId) ?? null, [topics, routeId]);

  const { nodes, edges } = useMemo(() => {
    if (topic) return buildRoute(topic, doneIds, activeStepId);
    return buildMap(topics, doneIds, goal);
  }, [topic, topics, doneIds, activeStepId, goal]);

  /**
   * El mapa se encuadra completo; una ruta no: encuadrarla entera dejaría
   * la letra ilegible. Se centra en el eje a un zoom cómodo de lectura.
   * Se reintenta porque React Flow necesita medir los nodos primero.
   */
  const scheduleFit = useCallback(
    (mode: "map" | "route") => {
      if (fitTimer.current) window.clearTimeout(fitTimer.current);
      const run = () => {
        if (mode === "map") rf.fitView({ padding: MAP_PADDING, duration: 420, maxZoom: 1 });
        else {
          // Se sigue en vertical al paso activo sin perder de vista las ramas laterales.
          const id = activeRef.current;
          const y = id ? (rf.getNode(`step:${id}`)?.position.y ?? 250) + 70 : 320;
          const w = document.querySelector(".react-flow")?.clientWidth ?? 1040;
          rf.setCenter(0, y, { zoom: Math.max(0.55, Math.min(0.85, w / 1060)), duration: 420 });
        }
      };
      fitTimer.current = window.setTimeout(() => {
        run();
        window.setTimeout(run, 320);
      }, 110);
    },
    [rf],
  );

  useEffect(() => {
    scheduleFit(routeId ? "route" : "map");
  }, [routeId, activeStepId, needsIntro, booted, scheduleFit]);

  const onNodeClick = useCallback(
    (_: unknown, node: Node) => {
      if (node.id.startsWith("topic:")) {
        const id = node.id.slice("topic:".length);
        const steps = [...(topics.find((t) => t.id === id)?.steps ?? [])].sort(
          (a, b) => a.order_index - b.order_index,
        );
        // En pantallas anchas se entra directo al primer paso pendiente.
        const first = steps.find((s) => !doneIds.has(s.id)) ?? steps[0];
        setActiveStepId(window.innerWidth >= 1024 ? (first?.id ?? null) : null);
        setRouteId(id);
        return;
      }
      if (node.id.startsWith("step:")) {
        setActiveStepId(node.id.slice("step:".length));
      }
    },
    [topics, doneIds],
  );

  const backToMap = useCallback(() => {
    setActiveStepId(null);
    setRouteId(null);
  }, []);

  /* ---------- paso abierto en el inspector ---------- */
  const activeStep = useMemo(() => {
    if (!topic || !activeStepId) return null;
    return topic.steps.find((s) => s.id === activeStepId) ?? null;
  }, [topic, activeStepId]);

  const ordered = useMemo(
    () => [...(topic?.steps ?? [])].sort((a, b) => a.order_index - b.order_index),
    [topic],
  );
  const stepIndex = activeStep ? ordered.findIndex((s) => s.id === activeStep.id) + 1 : 0;
  const nextStep = stepIndex > 0 ? (ordered[stepIndex] ?? null) : null;

  const doneCount = topic
    ? topic.steps.filter((s) => doneIds.has(s.id)).length
    : topics.reduce((n, t) => n + t.steps.filter((s) => doneIds.has(s.id)).length, 0);
  const totalCount = topic ? topic.steps.length : topics.reduce((n, t) => n + t.steps.length, 0);

  return (
    <div className="relative flex h-dvh w-full overflow-hidden">
      <div className="relative h-full min-w-0 flex-1">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        onPaneClick={() => setActiveStepId(null)}
        nodesDraggable={false}
        nodesConnectable={false}
        edgesFocusable={false}
        elementsSelectable
        minZoom={0.3}
        maxZoom={1.6}
        fitView
        fitViewOptions={{ padding: MAP_PADDING, maxZoom: 1 }}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={22} size={1.1} color="var(--color-rule)" />
        <Controls showInteractive={false} position="bottom-right" />

        <Panel position="top-left">
          <div className="rise max-w-[340px] rounded-[8px] border-2 border-ink bg-paper px-4 py-3 shadow-print">
            {topic ? (
              <>
                <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-ink/55">
                  <Icon name={topic.icon} className="size-[12px]" /> Rama{" "}
                  {String(topic.order_index).padStart(2, "0")}
                </p>
                <h1 className="mt-1 font-display text-[21px] leading-[1.12] tracking-[-0.015em] text-ink">
                  {topic.title}
                </h1>
                <p className="mt-1 text-[12px] leading-snug text-ink-soft">{topic.tagline}</p>
                <p className="mt-2 border-t border-ink/15 pt-2 font-mono text-[10px] text-ink-faint">
                  Haz clic en un paso para abrirlo
                </p>
              </>
            ) : (
              <>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink/55">
                  Nivel 1 → nivel 3
                </p>
                <h1 className="mt-1 font-display text-[21px] leading-[1.12] tracking-[-0.015em] text-ink">
                  Redemocrate the AI
                </h1>
                <p className="mt-1 text-[12px] leading-snug text-ink-soft">
                  Seis ramas. Elige una y sigue su ruta paso a paso.
                </p>
              </>
            )}
          </div>
        </Panel>
      </ReactFlow>

      <Dock
        mode={topic ? "route" : "map"}
        topicTitle={topic?.title ?? null}
        done={doneCount}
        total={totalCount}
        canSave={canSave}
        onBack={backToMap}
        onFit={() => scheduleFit(routeId ? "route" : "map")}
        stepIndex={stepIndex}
        stepTotal={ordered.length}
        onStep={(i) => setActiveStepId(ordered[i - 1]?.id ?? null)}
      />
      </div>

      {topic && activeStep && (
        <Inspector
          topic={topic}
          step={activeStep}
          done={doneIds.has(activeStep.id)}
          canSave={canSave}
          onToggleDone={toggleDone}
          onClose={() => setActiveStepId(null)}
          onNext={nextStep ? () => setActiveStepId(nextStep.id) : null}
        />
      )}

      {booted && needsIntro && <Intro onStart={startFromIntro} saving={savingProfile} />}
    </div>
  );
}
