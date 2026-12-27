// Loaded before the stylesheet, so the page never flashes the wrong theme.
// The portfolio sets the same cookie (src/lib/theme-preference.ts), so the
// two sites open in the theme the visitor last chose on either.
document.documentElement.dataset.theme = /(?:^|; )theme=light/.test(document.cookie)
  ? 'light'
  : 'dark';
