const THEME_KEY = 'kopius-food.appearance';
function createTheme(onChange) {
  const darkPreference = matchMedia('(prefers-color-scheme: dark)');
  let theme;
  try {
    theme = localStorage.getItem(THEME_KEY);
  } catch {}
  function apply() {
    const dark = theme ? theme === 'dark' : darkPreference.matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0a0b20' : '#a81746');
  }
  apply();
  darkPreference.addEventListener('change', () => {
    if (!theme) {
      apply();
      onChange();
    }
  });
  return function toggleTheme() {
    theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
    apply();
    onChange();
  };
}

export { createTheme };
