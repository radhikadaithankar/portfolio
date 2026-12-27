const printButton = document.querySelector('.print-link');
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
}

// Theme switch. Same behaviour as the portfolio's src/lib/theme-preference.ts.
const themeButton = document.querySelector('.theme-toggle');
if (themeButton) {
  const root = document.documentElement;
  const browserBar = document.querySelector('meta[name="theme-color"]');
  const show = () => {
    const light = root.dataset.theme === 'light';
    themeButton.setAttribute('aria-pressed', String(light));
    themeButton.title = light ? 'Switch to dark' : 'Switch to light';
    browserBar.content = light ? '#f3f6f4' : '#080d10';
  };
  const apply = (theme) => {
    root.dataset.theme = theme;
    const shared = location.hostname.endsWith('radhikakd.com') ? '; domain=radhikakd.com; secure' : '';
    document.cookie = `theme=${theme}; path=/; max-age=31536000; samesite=lax${shared}`;
    show();
  };
  themeButton.hidden = false;
  show();
  themeButton.addEventListener('click', () => {
    const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || still) return apply(theme);
    // The new theme spreads out from the button.
    const box = themeButton.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document
      .startViewTransition(() => apply(theme))
      .ready.then(() =>
        root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
          { duration: 750, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      )
      .catch(() => undefined);
  });
}

// Anchor navigation also works when JavaScript is unavailable.
if ('IntersectionObserver' in window) {
  const links = [...document.querySelectorAll('.section-nav a')];
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of links) {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-5% 0px -65% 0px' });
  document.querySelectorAll('.resume-section').forEach(section => observer.observe(section));
}

// A sticky sidebar taller than the window would hide its foot; let it scroll
// until the bottom shows, then stick there.
const sidebar = document.querySelector('.sidebar');
if (sidebar) {
  const fit = () => {
    const top = Math.min(24, window.innerHeight - sidebar.offsetHeight - 24);
    sidebar.style.setProperty('--sidebar-top', `${top}px`);
  };
  fit();
  window.addEventListener('resize', fit, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(sidebar);
}
