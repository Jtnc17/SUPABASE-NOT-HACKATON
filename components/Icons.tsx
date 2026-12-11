type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function Icon({ name, className }: { name: string; className?: string }) {
  const map: Record<string, React.ReactNode> = {
    compass: (<><circle cx="12" cy="12" r="9" {...base} /><path d="M15.2 8.8 13.4 13.4 8.8 15.2 10.6 10.6Z" {...base} /></>),
    shield: (<><path d="M12 3.5 19 6v5.5c0 4.2-2.9 7.3-7 9-4.1-1.7-7-4.8-7-9V6l7-2.5Z" {...base} /><path d="m9 12 2.2 2.2L15.5 10" {...base} /></>),
    grid: (<><rect x="4" y="4" width="16" height="16" rx="1.5" {...base} /><path d="M4 10h16M4 15h16M10 4v16" {...base} /></>),
    file: (<><path d="M6 3.5h7l5 5V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20V4a.5.5 0 0 1 .5-.5Z" {...base} /><path d="M13 3.5v5h5M9 13h6M9 16.5h4" {...base} /></>),
    repeat: (<><path d="M4 9a5 5 0 0 1 5-5h9m0 0-2.5-2.5M18 4l-2.5 2.5" {...base} /><path d="M20 15a5 5 0 0 1-5 5H6m0 0 2.5 2.5M6 20l2.5-2.5" {...base} /></>),
    alert: (<><path d="M12 4.5 21 19.5H3L12 4.5Z" {...base} /><path d="M12 10v4M12 16.8v.2" {...base} /></>),
    check: (<><path d="m5 12.5 4.5 4.5L19 7" {...base} strokeWidth={2.4} /></>),
    arrowLeft: (<><path d="M19 12H5m0 0 6-6m-6 6 6 6" {...base} /></>),
    target: (<><circle cx="12" cy="12" r="8.5" {...base} /><circle cx="12" cy="12" r="4" {...base} /><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" /></>),
    frame: (<><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" {...base} /></>),
    clock: (<><circle cx="12" cy="12" r="8.5" {...base} /><path d="M12 7.5V12l3 1.8" {...base} /></>),
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className ?? "size-4"}>
      {map[name] ?? map.compass}
    </svg>
  );
}

export function Dot({ filled }: { filled: boolean }) {
  return (
    <span
      className={`inline-block size-[7px] border border-ink ${filled ? "bg-mark" : "bg-transparent"}`}
    />
  );
}
export type { P };
