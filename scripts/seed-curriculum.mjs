#!/usr/bin/env node
/**
 * Genera el SQL de carga del currículo a partir de content/curriculum.json.
 * Uso:  node scripts/seed-curriculum.mjs > /tmp/seed.sql
 * El SQL es idempotente: upsert por id y reemplazo de las comprobaciones.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(here, "..", "content", "curriculum.json"), "utf8"));

/** Cita segura con dollar-quoting: el contenido trae comillas, acentos y backticks. */
let tagN = 0;
const q = (v) => {
  if (v === null || v === undefined) return "null";
  const tag = `c${tagN++}`;
  if (String(v).includes(`$${tag}$`)) throw new Error("colisión de tag en dollar-quoting");
  return `$${tag}$${v}$${tag}$`;
};
const n = (v) => String(Number(v));

const out = ["begin;"];

for (const t of data.topics) {
  out.push(
    `insert into public.topics (id,title,tagline,icon,angle,est_minutes,status,order_index) values (` +
      [q(t.id), q(t.title), q(t.tagline), q(t.icon), n(t.angle), n(t.est_minutes), q(t.status), n(t.order_index)].join(",") +
      `) on conflict (id) do update set title=excluded.title, tagline=excluded.tagline, icon=excluded.icon,` +
      ` angle=excluded.angle, est_minutes=excluded.est_minutes, status=excluded.status, order_index=excluded.order_index;`,
  );

  for (const s of t.steps) {
    out.push(
      `insert into public.steps (id,topic_id,order_index,kind,title,summary,body_md,practice_md,minutes) values (` +
        [q(s.id), q(t.id), n(s.order_index), q(s.kind), q(s.title), q(s.summary), q(s.body_md ?? ""), q(s.practice_md ?? null), n(s.minutes)].join(",") +
        `) on conflict (id) do update set topic_id=excluded.topic_id, order_index=excluded.order_index, kind=excluded.kind,` +
        ` title=excluded.title, summary=excluded.summary, body_md=excluded.body_md, practice_md=excluded.practice_md, minutes=excluded.minutes;`,
    );
    out.push(`delete from public.step_checks where step_id = ${q(s.id)};`);
    if (s.check) {
      out.push(
        `insert into public.step_checks (step_id,question,options,answer_index,explain) values (` +
          [q(s.id), q(s.check.question), `${q(JSON.stringify(s.check.options))}::jsonb`, n(s.check.answer_index), q(s.check.explain ?? "")].join(",") +
          `);`,
      );
    }
  }
}

out.push("commit;");
process.stdout.write(out.join("\n") + "\n");
