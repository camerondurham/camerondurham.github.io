(() => {
  const root = document.documentElement;
  let theme;
  try {
    theme = localStorage.getItem('theme');
  } catch {}

  root.classList.toggle('dark', theme === 'dark' || (!theme && matchMedia('(prefers-color-scheme: dark)').matches));
  root.classList.add('theme-ready');

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('[data-theme-toggle]');
    if (!button) return;
    button.setAttribute('aria-pressed', String(root.classList.contains('dark')));
    button.addEventListener('click', () => {
      const isDark = root.classList.toggle('dark');
      button.setAttribute('aria-pressed', String(isDark));
      try {
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
      } catch {}
    });
  });
})();
