/* Casca compartilhada enxuta: apenas contraste da topbar sobre seções escuras,
   salto suave por âncora e foco acessível. Sem conflito de transforms com Motion. */

export function initSharedChrome(jumpMode: 'home' | 'cases'): () => void {
  const cleanups: Array<() => void> = [];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const topbar = document.querySelector<HTMLElement>('.topbar');
  const jumpBtn = document.querySelector<HTMLAnchorElement>('#jumpBtn');

  document.body.dataset.jump = jumpMode;

  const updateChrome = () => {
    if (topbar) {
      const under = document.elementFromPoint(window.innerWidth / 2, 34);
      const dark = Boolean(under && under.closest('.on-night, .projects-dark, .case-pincel, .contact'));
      topbar.classList.toggle('topbar-on-night', dark);
    }
    if (jumpBtn && jumpMode === 'cases') {
      jumpBtn.classList.toggle('show', window.scrollY > 240);
    }
  };

  let rafId: number | null = null;
  const requestChrome = () => {
    if (rafId !== null) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      updateChrome();
    });
  };
  cleanups.push(() => {
    if (rafId !== null) cancelAnimationFrame(rafId);
  });

  window.addEventListener('scroll', requestChrome, { passive: true });
  window.addEventListener('resize', requestChrome);
  cleanups.push(() => {
    window.removeEventListener('scroll', requestChrome);
    window.removeEventListener('resize', requestChrome);
  });

  /* Navegação suave para âncoras na mesma página */
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    const onClick = (event: MouseEvent) => {
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
      history.pushState(null, '', hash);
      if (target.hasAttribute('tabindex')) {
        target.focus({ preventScroll: true });
      }
      requestChrome();
    };
    link.addEventListener('click', onClick);
    cleanups.push(() => link.removeEventListener('click', onClick));
  });

  /* Chegada direta com hash */
  const settleHash = (focus: boolean) => {
    if (!location.hash) return;
    let target: HTMLElement | null = null;
    try {
      target = document.querySelector<HTMLElement>(location.hash);
    } catch {
      return;
    }
    if (!target) return;
    target.scrollIntoView({ behavior: 'instant', block: 'start' });
    if (focus && target.hasAttribute('tabindex')) {
      target.focus({ preventScroll: true });
    }
    requestChrome();
  };

  if (location.hash) {
    settleHash(true);
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  const onPopState = () => requestAnimationFrame(() => settleHash(false));
  window.addEventListener('popstate', onPopState);
  cleanups.push(() => window.removeEventListener('popstate', onPopState));

  updateChrome();

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
