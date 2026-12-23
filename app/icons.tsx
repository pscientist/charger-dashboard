const icons = {
  home: <path d="M2 11 12 2l10 9m-18-1v11h6v-6h4v6h6V10"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  refresh: <path d="M21 4v6h-6M3 20v-6h6M4 9a8.5 8.5 0 0 1 17 1M3 14a8.5 8.5 0 0 0 17 1"/>,
  car: <path d="M4 10 6 6q.6-1.5 3-1.5h6q2.4 0 3 1.5l2 4m-18-1 3 1h14l3-1M4 10l-2 3v7h3v-2h14v2h3v-7l-2-3M4 13l3 1h1m8 0h1l3-1"/>,
  battery: <>
    <rect x="5" y="4" width="14" height="18" rx="2"/>
    <path d="M9 4V1.5h6V4"/>
    <path fill="currentColor" stroke="none" d="m14 7-6 7h4l-2 5 6-8h-4z"/>
  </>,
  solar: <>
    <circle cx="12" cy="12" r="5.5"/>
    <path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>
  </>,
  panel: <>
    <rect transform="skewX(-24)" x="6" y="4" width="18" height="12" rx="1.5"/>
    <path d="M12 4 7 16m11-12-5 12M2 10h17m-8 6v5m-4 0h8" strokeWidth=".55"/>
  </>,
  grid: <path d="M6 22 12 2l6 20M9 7h6l4 3H5l4-3m-2 6h10l5 3H2l5-3m0 9 9-6-6-6m7 12-9-6 6-6"/>,
};

export function Icon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}
