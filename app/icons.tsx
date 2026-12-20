const icons = {
  home: <path d="M2 11 12 2l10 9m-18-1v11h6v-6h4v6h6V10"/>,
  car: <>
    <path d="m4 10 1.7-5A2 2 0 0 1 7.6 4h8.8a2 2 0 0 1 1.9 1L20 10M2 9l2 1m16 0 2-1M4 18v2m16-2v2"/>
    <rect x="2" y="10" width="20" height="8" rx="3"/>
    <path d="M6 14h1m10 0h1"/>
  </>,
  battery: <>
    <rect x="4" y="4" width="16" height="18" rx="2"/>
    <path d="M9 2h6"/>
    <path fill="currentColor" stroke="none" d="m14 7-6 7h4l-2 6 6-8h-4z"/>
  </>,
  panel: <path d="M5 4h14l3 12H2zm5 0L9 16m6-12 1 12M4 8h16M3 12h18m-10 4v5m-3 0h6"/>,
  solar: <>
    <path stroke="#10293b" d="M8 9a4 4 0 0 1 8 0M12 1v1M5 3l1 1m13-1-1 1M3 8h2m14 0h2"/>
    <path fill="currentColor" stroke="none" d="M3 12h18l3 9H0z"/>
    <path stroke="var(--mint)" strokeWidth="1" d="M2 16h20M8 11 6 22m6-11v11m4-11 2 11"/>
  </>,
  down: <path d="m6 9 6 6 6-6"/>,
};

export function Icon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}
