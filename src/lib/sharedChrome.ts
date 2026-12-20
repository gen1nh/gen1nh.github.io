/* Casca compartilhada: salto, foco, reveal e botão flutuante.
   Portado para ciclo de vida React com cleanup completo por rota. */

export function initSharedChrome(jumpMode: 'home' | 'cases'): () => void {
  const cleanups: Array<() => void> = [];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const jumpBtn = document.querySelector<HTMLAnchorElement>('#jumpBtn');
  const jumpLabel = document.querySelector<HTMLElement>('#jumpLabel');
  const topbar = document.querySelector<HTMLElement>('.topbar');
  const stage = document.querySelector<HTMLElement>('#stage');

  document.body.dataset.jump = jumpMode;

  /* Reveal */
  const revealEls = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];
  revealEls.forEach((el, i) => {
    if (!el.dataset.dir) el.dataset.dir = i % 2 ? 'right' : 'left';
  });

  const revealNow = (el: Element, instant = false) => {
    if (instant) el.classList.add('reveal-instant');
    el.classList.remove('reveal-wait');
    el.classList.add('reveal-in');
  };

  const revealAround = (root: Element | null) => {
    revealEls.forEach((el) => {
      if (!root || root.contains(el) || el.getBoundingClientRect().top < window.innerHeight * 1.05) {
        revealNow(el, true);
      }
    });
  };

  if (!reduced.matches && 'IntersectionObserver' in window) {
    const waiting = revealEls.filter((el) => el.getBoundingClientRect().top > window.innerHeight * 1.05);
    waiting.forEach((el) => el.classList.add('reveal-wait'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealNow(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px 16% 0px', threshold: 0 }
    );
    waiting.forEach((el) => observer.observe(el));
    cleanups.push(() => observer.disconnect());
  }

  /* Barra legível sobre fundo claro e escuro */
  const luminance = (rgb: string) => {
    const parts = rgb.match(/[\d.]+/g);
    if (!parts) return 1;
    const [r, g, b] = parts.slice(0, 3).map((v) => {
      const c = Number(v) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const updateTopbar = () => {
    if (!topbar) return;
    let dark = false;
    if (stage) {
      const rect = stage.getBoundingClientRect();
      if (rect.top <= 40 && rect.bottom > 40) {
        dark = luminance(getComputedStyle(stage).backgroundColor) < 0.2;
        topbar.classList.toggle('topbar-on-night', dark);
        return;
      }
    }
    const under = document.elementFromPoint(window.innerWidth / 2, 34);
    dark = Boolean(under && under.closest('.on-night, .case-pincel, .contact, .scene-end'));
    topbar.classList.toggle('topbar-on-night', dark);
  };

  const updateChrome = () => {
    updateTopbar();
    if (!jumpBtn || !jumpLabel) return;

    if (jumpMode === 'cases') {
      jumpBtn.classList.toggle('show', window.scrollY > 240);
      return;
    }

    const projects = document.querySelector('#projetos');
    if (!projects) return;
    const afterFilm = projects.getBoundingClientRect().top <= window.innerHeight * 0.62;
    jumpBtn.classList.toggle('show', window.scrollY > window.innerHeight * 0.5);
    jumpBtn.classList.toggle('up', afterFilm);
    const label = afterFilm ? 'Início' : 'Projetos';
    if (jumpLabel.textContent !== label) {
      jumpLabel.textContent = label;
      jumpBtn.setAttribute('href', afterFilm ? '#inicio' : '#projetos');
      jumpBtn.setAttribute('aria-label', afterFilm ? 'Subir para o início' : 'Descer para os projetos');
    }
  };

  let chromeFrame: number | null = null;
  const requestChrome = () => {
    if (chromeFrame !== null) return;
    chromeFrame = requestAnimationFrame(() => {
      chromeFrame = null;
      updateChrome();
    });
  };
  cleanups.push(() => {
    if (chromeFrame !== null) cancelAnimationFrame(chromeFrame);
  });

  window.addEventListener('scroll', requestChrome, { passive: true });
  document.addEventListener('nevoa:film', requestChrome);
  window.addEventListener('resize', requestChrome);
  cleanups.push(() => {
    window.removeEventListener('scroll', requestChrome);
    document.removeEventListener('nevoa:film', requestChrome);
    window.removeEventListener('resize', requestChrome);
  });

  const onVisibilityChange = () => {
    document.body.classList.toggle('doc-hidden', document.hidden);
    if (!document.hidden) requestChrome();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);
  cleanups.push(() => document.removeEventListener('visibilitychange', onVisibilityChange));

  /* Salto na mesma página */
  let anchorGuardUntil = 0;
  let scrollAnim: number | null = null;
  const smoothScrollTo = (top: number) => {
    if (scrollAnim !== null) cancelAnimationFrame(scrollAnim);
    const start = window.scrollY;
    const distance = top - start;
    const duration = Math.min(1500, Math.max(650, Math.abs(distance) * 0.5));
    const t0 = performance.now();
    let cancelled = false;
    const cancel = () => {
      cancelled = true;
    };
    window.addEventListener('wheel', cancel, { once: true, passive: true });
    window.addEventListener('touchstart', cancel, { once: true, passive: true });
    const frame = (now: number) => {
      if (cancelled) {
        scrollAnim = null;
        return;
      }
      const p = Math.min(1, (now - t0) / duration);
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, start + distance * eased);
      scrollAnim = p < 1 ? requestAnimationFrame(frame) : null;
    };
    scrollAnim = requestAnimationFrame(frame);
  };
  cleanups.push(() => {
    if (scrollAnim !== null) cancelAnimationFrame(scrollAnim);
  });

  const goTo = (target: HTMLElement, { focus = true, push = null as string | null } = {}) => {
    const rect = target.getBoundingClientRect();
    const distance = Math.abs(rect.top);
    anchorGuardUntil = performance.now() + 1700;
    revealAround(target);
    if (reduced.matches || distance > window.innerHeight * 6) {
      document.documentElement.classList.add('instant-chrome');
      requestAnimationFrame(() => document.documentElement.classList.remove('instant-chrome'));
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
    } else {
      smoothScrollTo(window.scrollY + rect.top);
    }
    if (push) history.pushState(null, '', push);
    if (focus && target.hasAttribute('tabindex')) {
      target.focus({ preventScroll: true });
    }
    requestChrome();
  };

  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    const onClick = (event: MouseEvent) => {
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      event.preventDefault();
      goTo(target, { push: hash });
    };
    link.addEventListener('click', onClick);
    cleanups.push(() => link.removeEventListener('click', onClick));
  });

  const settleHash = (focus: boolean) => {
    if (!location.hash) return;
    let target: HTMLElement | null = null;
    try {
      target = document.querySelector<HTMLElement>(location.hash);
    } catch {
      return;
    }
    if (!target) return;
    anchorGuardUntil = performance.now() + 700;
    document.documentElement.classList.add('instant-chrome');
    requestAnimationFrame(() => document.documentElement.classList.remove('instant-chrome'));
    revealAround(target);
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
  const onPageShow = (event: PageTransitionEvent) => {
    if (event.persisted) settleHash(false);
    requestChrome();
  };
  window.addEventListener('popstate', onPopState);
  window.addEventListener('pageshow', onPageShow);
  cleanups.push(() => {
    window.removeEventListener('popstate', onPopState);
    window.removeEventListener('pageshow', onPageShow);
  });

  const onFocusIn = (event: FocusEvent) => {
    if (performance.now() < anchorGuardUntil) return;
    const el = event.target;
    if (!(el instanceof HTMLElement) || el.closest('.topbar, .skip, .jump')) return;
    const rect = el.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      revealAround(el);
      el.scrollIntoView({ behavior: 'instant', block: 'center' });
      requestChrome();
    }
  };
  document.addEventListener('focusin', onFocusIn);
  cleanups.push(() => document.removeEventListener('focusin', onFocusIn));

  /* Velocidade de rolagem amortecida (estilo Dogstudio / Peachworlds)
     exposta em --scroll-vel para dar inércia tátil aos cards e elementos */
  if (!reduced.matches) {
    let lastScrollY = window.scrollY;
    let vel = 0;
    let velRaf: number | null = null;
    const tickVel = () => {
      velRaf = null;
      const nowY = window.scrollY;
      const delta = Math.max(-60, Math.min(60, nowY - lastScrollY));
      lastScrollY = nowY;
      vel += (delta / 28 - vel) * 0.18;
      if (Math.abs(vel) < 0.002) {
        vel = 0;
        document.documentElement.style.setProperty('--scroll-vel', '0');
        return;
      }
      document.documentElement.style.setProperty('--scroll-vel', vel.toFixed(4));
      velRaf = requestAnimationFrame(tickVel);
    };
    const onScrollVel = () => {
      if (velRaf === null) velRaf = requestAnimationFrame(tickVel);
    };
    window.addEventListener('scroll', onScrollVel, { passive: true });
    cleanups.push(() => {
      window.removeEventListener('scroll', onScrollVel);
      if (velRaf !== null) cancelAnimationFrame(velRaf);
      document.documentElement.style.setProperty('--scroll-vel', '0');
    });
  }

  /* Interação ao mouse e ao toque */
  if (!reduced.matches && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll<HTMLElement>('.project-card, .gestor-shot, .pincel-visual').forEach((card) => {
      const onMove = (event: PointerEvent) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1100px) rotateY(${x * 3.2}deg) rotateX(${-y * 3.2}deg) translateY(-.3rem)`;
      };
      const onLeave = () => {
        card.style.transform = '';
      };
      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
      });
    });

    document.querySelectorAll<HTMLElement>('.btn, .open-cta, .contact-links a').forEach((btn) => {
      const onMove = (event: PointerEvent) => {
        const rect = btn.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        btn.style.transform = `translate(${x * 10}px, ${y * 8 - 3}px)`;
      };
      const onLeave = () => {
        btn.style.transform = '';
      };
      btn.addEventListener('pointermove', onMove);
      btn.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        btn.removeEventListener('pointermove', onMove);
        btn.removeEventListener('pointerleave', onLeave);
      });
    });
  }

  updateChrome();

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
