const PATHS: Record<string, string[]> = {
  home: ['M3 10.5 12 3l9 7.5', 'M5 9.5V21h14V9.5', 'M10 21v-6h4v6'],
  news: ['M16 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h13a2 2 0 0 0 2-2V8', 'M16 4v13a2 2 0 0 0 2 2', 'M8 8h5', 'M8 12h5', 'M8 16h3'],
  star: ['M12 3.2l2.5 5.2 5.7.8-4.1 4 .98 5.7L12 16.9 6.92 19.7l.98-5.7-4.1-4 5.7-.8z'],
  settings: [
    'M20 7h-7',
    'M9 7H4',
    'M15 12H4',
    'M20 12h-1',
    'M14 17H4',
    'M20 17h-1',
    'M13 7a2 2 0 1 0-4 0 2 2 0 0 0 4 0Z',
    'M21 12a2 2 0 1 0-4 0 2 2 0 0 0 4 0Z',
    'M16 17a2 2 0 1 0-4 0 2 2 0 0 0 4 0Z',
  ],
  search: ['M21 21l-4.3-4.3', 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z'],
  bell: ['M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9', 'M13.7 21a2 2 0 0 1-3.4 0'],
  back: ['M19 12H5', 'M12 19l-7-7 7-7'],
  plus: ['M12 5v14', 'M5 12h14'],
  check: ['M20 6 9 17l-5-5'],
  sun: ['M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z', 'M12 1.5v2.5', 'M12 20v2.5', 'M4 4l1.8 1.8', 'M18.2 18.2 20 20', 'M1.5 12H4', 'M20 12h2.5', 'M4 20l1.8-1.8', 'M18.2 5.8 20 4'],
  moon: ['M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z'],
  up: ['M22 7 13.5 15.5 8.5 10.5 2 17', 'M16 7h6v6'],
  down: ['M22 17 13.5 8.5 8.5 13.5 2 7', 'M16 17h6v-6'],
  chev: ['M9 6l6 6-6 6'],
  sparkle: ['M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z', 'M18.5 15l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z'],
  refresh: ['M20 11a8 8 0 1 0-.6 4', 'M20 5v6h-6'],
  logout: ['M15 12H3', 'M7 8l-4 4 4 4', 'M10 4h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-8'],
};

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 18,
  strokeWidth = 2,
}: {
  name: IconName | string;
  size?: number;
  strokeWidth?: number;
}) {
  const paths = PATHS[name] ?? [];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
