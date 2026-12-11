import { catalogClient } from "@/lib/supabase/public";
import type { Topic, Step, Check } from "@/lib/types";

type RawStep = Omit<Step, "checks"> & { step_checks: Check[] | null };
type RawTopic = Omit<Topic, "steps"> & { steps: RawStep[] | null };

/** Lee el currículo completo desde Postgres (Supabase). Una sola consulta anidada. */
export async function getCurriculum(): Promise<Topic[]> {
  const sb = catalogClient();
  const { data, error } = await sb
    .from("topics")
    .select(
      "id,title,tagline,icon,angle,est_minutes,status,order_index," +
        "steps(id,topic_id,order_index,kind,title,summary,body_md,practice_md,minutes," +
        "step_checks(id,question,options,answer_index,explain))",
    )
    .order("order_index", { ascending: true })
    .order("order_index", { referencedTable: "steps", ascending: true });

  if (error) throw new Error(`Supabase: no se pudo leer el currículo — ${error.message}`);

  return (data as unknown as RawTopic[]).map((t) => ({
    ...t,
    angle: Number(t.angle),
    steps: (t.steps ?? []).map((s) => ({ ...s, checks: s.step_checks ?? [] })),
  }));
}
