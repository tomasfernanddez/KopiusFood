const iconPaths = {
  brand: 'M4 4v6a3 3 0 0 0 6 0V4M7 4v16m10-16c-2 3-3 6-3 9h5m0-9v16',
  dashboard: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  bag: 'M5 7h14l1 14H4L5 7zm4 2V6a3 3 0 1 1 6 0v3',
  menu: 'M4 19h16M5 16a7 7 0 0 1 14 0M3 16h18M12 7V5',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm4-4a4 4 0 0 1 0 8',
  calendar: 'M3 6h18v15H3zM3 10h18M7 3v5m10-5v5m-10 7h3m4 0h3',
  mail: 'M3 5h18v14H3zm0 1 9 7 9-7',
  history: 'M3 12a9 9 0 1 1 3 6.7M3 18v-6h6m3-5v5l3 2',
  bell: 'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zm5 3h4',
  logout: 'M10 3H4v18h6m4-14 5 5-5 5m-5-5h10',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9-5v5l3 2',
  plus: 'M12 5v14m-7-7h14',
  check: 'm5 12 4 4L19 6',
  arrow: 'm9 18 6-6-6-6',
  left: 'm15 18-6-6 6-6',
  search: 'm21 21-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
  close: 'm6 6 12 12M18 6 6 18',
  settings: 'M4 7h16M4 17h16M8 4v6m8 4v6',
  export: 'M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5',
  edit: 'm4 16-1 5 5-1L20 8l-4-4zm9-9 4 4',
  alert: 'M12 4 2 21h20L12 4zm0 6v4m0 3v1',
  nav: 'M3 6h18M3 12h18M3 18h18'
};
const Icon = ({
  name,
  size = 20
}) => <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d={iconPaths[name]} />
  </svg>;

export { Icon };
