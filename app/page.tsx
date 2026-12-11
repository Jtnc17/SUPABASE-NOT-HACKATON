import { getCurriculum } from "@/lib/catalog";
import { MindMap } from "@/components/MindMap";

// El catálogo vive en Supabase; se revalida para no servir contenido viejo.
export const revalidate = 30;

export default async function Home() {
  let topics;
  try {
    topics = await getCurriculum();
  } catch (e) {
    return (
      <main className="grid h-dvh place-items-center bg-canvas px-6">
        <div className="max-w-[460px] rounded-[8px] border-2 border-ink bg-paper px-6 py-6 shadow-print">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-clay">
            No se pudo cargar el contenido
          </p>
          <h1 className="mt-2 font-display text-[26px] leading-tight text-ink">
            El mapa no está disponible
          </h1>
          <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">
            El currículo se lee desde Supabase y la consulta falló. Revisa que las variables
            <code className="mx-1 border border-rule bg-cream px-1 font-mono text-[11px]">
              NEXT_PUBLIC_SUPABASE_URL
            </code>
            y la clave pública estén configuradas.
          </p>
          <p className="mt-3 font-mono text-[11px] leading-snug text-ink-faint">
            {e instanceof Error ? e.message : "Error desconocido"}
          </p>
        </div>
      </main>
    );
  }

  if (!topics.length) {
    return (
      <main className="grid h-dvh place-items-center bg-canvas px-6">
        <p className="font-mono text-[12px] text-ink-soft">
          Supabase respondió, pero todavía no hay tópicos cargados.
        </p>
      </main>
    );
  }

  return (
    <main>
      <MindMap topics={topics} />
    </main>
  );
}
