/**
 * Runs `apply` inside a circular View Transition that grows from `origin`.
 * Falls back to an instant switch without the API or under reduced motion.
 * `apply` must update the DOM synchronously.
 */
export function withThemeTransition(origin: Element | null, apply: () => void) {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!origin || !document.startViewTransition || calm) {
    apply();
    return;
  }
  const r = origin.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const end = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );
  const root = document.documentElement;
  root.classList.add('theme-vt');
  const vt = document.startViewTransition(apply);
  vt.ready
    .then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${end}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 700,
          easing: 'cubic-bezier(.45,.05,.25,1)',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    })
    .catch(() => {});
  vt.finished.finally(() => root.classList.remove('theme-vt'));
}
