function ThemeToggle() {
  const dark = document.documentElement.dataset.theme === 'dark';
  return <button type="button" className="btn theme-toggle quiet" data-action="theme" aria-pressed={dark} aria-label="Modo oscuro" title={dark ? 'Activar modo claro' : 'Activar modo oscuro'}>
      {dark ? <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2" />
      </svg> : <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M20.7 15.1A9 9 0 0 1 8.9 3.3a9 9 0 1 0 11.8 11.8Z" />
      </svg>}
      <span>Modo oscuro</span>
    </button>;
}

export { ThemeToggle };
