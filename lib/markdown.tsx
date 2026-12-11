import { Fragment, type ReactNode } from "react";

/** Negrita y código en línea. Sin dependencias: el contenido es nuestro. */
function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) {
      out.push(<strong key={`${keyBase}-b${i}`}>{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith("*")) {
      out.push(<em key={`${keyBase}-i${i}`}>{tok.slice(1, -1)}</em>);
    } else {
      out.push(<code key={`${keyBase}-c${i}`}>{tok.slice(1, -1)}</code>);
    }
    last = m.index + tok.length;
    i++;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/**
 * Markdown acotado al subconjunto que usa el currículo:
 * ## títulos, listas con - o numeradas, bloques ``` , **negrita**, *cursiva*, `código`.
 */
export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let para: string[] = [];
  let list: string[] = [];
  let start: number | null = null; // número inicial si la lista es ordenada
  let code: string[] | null = null;

  const flushPara = () => {
    if (!para.length) return;
    const k = `p${blocks.length}`;
    blocks.push(<p key={k}>{inline(para.join(" "), k)}</p>);
    para = [];
  };
  const flushList = () => {
    if (!list.length) return;
    const k = `u${blocks.length}`;
    const items = list.map((li, n) => <li key={`${k}-${n}`}>{inline(li, `${k}-${n}`)}</li>);
    blocks.push(
      start === null ? (
        <ul key={k}>{items}</ul>
      ) : (
        <ol key={k} start={start} style={{ counterReset: `paso ${start - 1}` }}>
          {items}
        </ol>
      ),
    );
    list = [];
    start = null;
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.trimStart().startsWith("```")) {
      if (code === null) {
        flushPara();
        flushList();
        code = [];
      } else {
        blocks.push(<pre key={`k${blocks.length}`}>{code.join("\n")}</pre>);
        code = null;
      }
      continue;
    }
    if (code !== null) {
      code.push(raw);
      continue;
    }
    if (!line.trim()) {
      flushPara();
      flushList();
      continue;
    }
    const heading = line.match(/^(#{2,4})\s+(.*)$/);
    if (heading) {
      flushPara();
      flushList();
      const k = `h${blocks.length}`;
      blocks.push(<h2 key={k}>{inline(heading[2], k)}</h2>);
      continue;
    }
    const item = line.match(/^\s*[-*]\s+(.*)$/);
    if (item) {
      flushPara();
      if (start !== null) flushList();
      list.push(item[1]);
      continue;
    }
    const numbered = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
    if (numbered) {
      flushPara();
      if (start === null) {
        flushList();
        start = Number(numbered[1]);
      }
      list.push(numbered[2]);
      continue;
    }
    flushList();
    para.push(line.trim());
  }
  flushPara();
  flushList();
  if (code !== null && code.length) blocks.push(<pre key={`k${blocks.length}`}>{code.join("\n")}</pre>);

  return <Fragment>{blocks}</Fragment>;
}
