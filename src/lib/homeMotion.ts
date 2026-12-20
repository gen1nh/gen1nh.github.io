/* Filme do processo na Home: 7 cenas com platô de leitura,
   timeline clicável, ondas nas letras e paralaxe na abertura. */

export function initHomeMotion(): () => void {
  const cleanups: Array<() => void> = [];
  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const film = document.querySelector<HTMLElement>('.film');
  const stage = document.querySelector<HTMLElement>('#stage');
  if (!film || !stage) return () => {};

  const sceneEls = [...document.querySelectorAll<HTMLElement>('[data-scene]')];
  const mists = [...document.querySelectorAll<HTMLElement>('.mist')];
  const openCta = document.querySelector<HTMLElement>('#openCta');
  const brand = document.querySelector<HTMLElement>('.brand');
  const tlSteps = [...document.querySelectorAll<HTMLButtonElement>('.tl-step')];
  const tlFill = document.querySelector<HTMLElement>('#tlFill');
  const tlMobileNum = document.querySelector<HTMLElement>('#tlMobileNum');
  const tlMobileName = document.querySelector<HTMLElement>('#tlMobileName');
  const stepNames = ['A tarefa', 'Quem usa', 'O desenho', 'O protótipo', 'A conversa', 'A entrega'];

  const PLATEAU = 0.38;
  const TRANSITION = 0.24;
  const maxBlur = () => 0;

  const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const themes: Array<[string, string, string]> = [
    [token('--paper'), token('--ink'), token('--muted')],
    [token('--paper'), token('--ink'), token('--muted')],
    [token('--paper-green'), token('--ink'), token('--muted-green')],
    [token('--paper'), token('--ink'), token('--muted')],
    [token('--paper-mint'), token('--ink'), token('--muted-mint')],
    [token('--paper-violet'), token('--ink'), token('--muted-violet')],
    [token('--night'), token('--white'), token('--night-muted')],
  ];

  const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const ease = (t: number) => t * t * (3 - 2 * t);
  const hex = (value: string) => {
    const raw = value.replace('#', '');
    const full = raw.length === 3 ? [...raw].map((c) => c + c).join('') : raw;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  };
  const mix = (a: string, b: string, t: number) => {
    const ca = hex(a);
    const cb = hex(b);
    return `rgb(${ca.map((v, i) => Math.round(lerp(v, cb[i], t))).join(',')})`;
  };

  const scenes = sceneEls.map((el) => ({
    el,
    copy: el.querySelector<HTMLElement>('.copy, .open-copy, .end-copy'),
    visual: el.querySelector<HTMLElement>('.visual'),
    notes: [...el.querySelectorAll<HTMLElement>('.note')],
    draws: [...el.querySelectorAll<HTMLElement>('.draw')],
    protoNext: el.querySelector<HTMLElement>('.proto-next'),
    comments: [...el.querySelectorAll<HTMLElement>('.fig-comment')],
    shown: null as boolean | null,
  }));

  let filmVisible = true;
  let lastNear = -1;

  const reveal = (el: HTMLElement, value: number, lift: number, blurPx: number) => {
    el.style.opacity = String(value);
    el.style.translate = `0 ${(1 - value) * lift}px`;
    el.style.filter = value < 1 ? `blur(${(1 - value) * blurPx}px)` : 'none';
  };

  const syncSceneState = (position: number) => {
    const atOpen = position < 0.5;
    document.body.classList.toggle('at-open', atOpen);
    document.body.classList.toggle('film-off', !filmVisible);
    if (brand) brand.tabIndex = atOpen ? -1 : 0;
    if (openCta) openCta.tabIndex = atOpen ? 0 : -1;
  };

  const dirs = [
    { copy: [0, 1], visual: [0, 1] },
    { copy: [-1, 0.25], visual: [1, -0.3] },
    { copy: [1, -0.2], visual: [-1, 0.35] },
    { copy: [-1, -0.45], visual: [1, 0.5] },
    { copy: [1, 0.4], visual: [-1, -0.4] },
    { copy: [-1, 0.55], visual: [1, -0.55] },
    { copy: [0, -1], visual: [0, 1] },
  ];

  const render = (progress: number) => {
    const position = clamp(progress) * (scenes.length - 1);
    const index = clamp(Math.floor(position), 0, scenes.length - 2);
    const local = clamp(position - index);

    const blend = ease(clamp((local - PLATEAU) / TRANSITION));
    const fgBlend = local < 0.5 ? 0 : 1;
    stage.style.setProperty('--bg', mix(themes[index][0], themes[index + 1][0], blend));
    stage.style.setProperty('--fg', mix(themes[index][1], themes[index + 1][1], fgBlend));
    stage.style.setProperty('--scene-muted', mix(themes[index][2], themes[index + 1][2], fgBlend));

    mists.forEach((mist, i) => {
      const drift = Math.sin(progress * Math.PI * (1.4 + i * 0.35) + i * 1.7);
      const x = drift * (30 + i * 14);
      const y = Math.cos(progress * Math.PI * (1.1 + i * 0.28) + i) * (20 + i * 9);
      const scale = 1 + Math.sin(progress * Math.PI * 2 + i * 2.1) * 0.07;
      mist.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
      mist.style.opacity = String(0.34 + Math.abs(drift) * 0.18);
    });

    const near = Math.round(position);
    if (near !== lastNear) {
      lastNear = near;
      scenes.forEach((scene, i) => scene.el.classList.toggle('is-near', Math.abs(i - near) <= 1));
    }

    scenes.forEach((scene, i) => {
      if (Math.abs(position - i) > 1.05) {
        if (scene.shown !== false) {
          scene.shown = false;
          scene.el.style.opacity = '0';
          scene.el.classList.remove('is-active');
        }
        return;
      }
      scene.shown = true;
      const distance = position - i;
      const absolute = Math.abs(distance);
      const t = ease(clamp((absolute - 0.34) / 0.16));
      const opacity =
        distance > 0
          ? 1 - ease(clamp((distance - 0.34) / 0.16))
          : ease(clamp((distance + 0.5) / 0.16));
      const blur = t * maxBlur() * 0.55;

      scene.el.style.opacity = String(opacity);
      scene.el.style.transform = `translate3d(0, ${distance < 0 ? t * 26 : -t * 26}px, 0) scale(${1 - t * 0.014})`;
      scene.el.style.filter = blur > 0.15 ? `blur(${blur}px)` : 'none';
      scene.el.classList.toggle('is-active', opacity > 0.015);

      const inner = clamp((distance + PLATEAU + TRANSITION) / 0.38);
      const dir = dirs[i] || dirs[1];
      const side = window.innerWidth <= 840 ? 52 : 110;
      const enter = 1 - ease(inner);
      const exit = distance > 0 ? t : 0;

      if (scene.copy) {
        const x = (enter * dir.copy[0] - exit * dir.copy[0] * 0.8) * side;
        const y = (enter * dir.copy[1] - exit * dir.copy[1] * 0.8) * side * 0.55;
        scene.copy.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${1 - enter * 0.02 - exit * 0.014}) rotate(${enter * dir.copy[0] * -1.2}deg)`;
        scene.copy.style.opacity = String(clamp(1 - enter * 0.95));
      }
      if (scene.visual) {
        const x = (enter * dir.visual[0] - exit * dir.visual[0] * 0.8) * side;
        const y = (enter * dir.visual[1] - exit * dir.visual[1] * 0.8) * side * 0.55;
        scene.visual.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${1 - enter * 0.04 - exit * 0.022}) rotate(${enter * dir.visual[0] * 1.6 + exit * dir.visual[0]}deg)`;
        scene.visual.style.opacity = String(clamp(1 - enter * 0.92));
      }

      scene.notes.forEach((note, n) => {
        reveal(note, ease(clamp((inner - 0.25 - n * 0.2) / 0.3)), 28, 7);
      });
      scene.draws.forEach((el, n) => {
        const value = ease(clamp((inner - 0.1 - n * 0.07) / 0.38));
        el.style.opacity = String(value);
        el.style.transform = `scaleX(${0.18 + value * 0.82})`;
      });
      if (scene.protoNext) {
        const value = ease(clamp((inner - 0.55) / 0.4));
        scene.protoNext.style.opacity = String(value);
        scene.protoNext.style.translate = `${(1 - value) * 72}px ${(1 - value) * 18}px`;
        scene.protoNext.style.filter = value < 1 ? `blur(${(1 - value) * 9}px)` : 'none';
      }
      scene.comments.forEach((el, n) => {
        const value = ease(clamp((inner - 0.3 - n * 0.22) / 0.32));
        const from = n % 2 ? 1 : -1;
        el.style.opacity = String(value);
        el.style.translate = `${(1 - value) * from * 64}px ${(1 - value) * 20}px`;
        el.style.scale = String(0.86 + value * 0.14);
      });
    });

    syncSceneState(position);
    const step = clamp(Math.round(position), 0, scenes.length - 1);
    stage.dataset.step = String(step);
    document.body.classList.toggle('film-done', position > 5.55);
    tlSteps.forEach((btn, n) => {
      btn.classList.toggle('is-current', n === step - 1);
      btn.classList.toggle('is-done', n < step - 1);
      if (n === step - 1) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });
    if (tlFill) {
      const pct = `${clamp((position - 1) / 5) * 100}%`;
      if (window.innerWidth <= 840) {
        tlFill.style.width = pct;
        tlFill.style.height = '100%';
      } else {
        tlFill.style.height = pct;
        tlFill.style.width = '100%';
      }
    }
    if (tlMobileNum && tlMobileName && step >= 1 && step <= 6) {
      tlMobileNum.textContent = String(step).padStart(2, '0');
      tlMobileName.textContent = stepNames[step - 1] || '';
    }

    document.dispatchEvent(new CustomEvent('nevoa:film'));
  };

  const startMotion = () => {
    let targetProgress = 0;
    let currentProgress = 0;
    let rafId: number | null = null;
    let lastTime = performance.now();

    const readProgress = () => {
      const rect = film.getBoundingClientRect();
      const total = Math.max(1, film.offsetHeight - window.innerHeight);
      targetProgress = clamp(-rect.top / total);
    };

    const tick = (now: number) => {
      const delta = clamp(now - lastTime, 0, 50);
      lastTime = now;
      const damping = 1 - Math.exp(-delta / 150);
      currentProgress += (targetProgress - currentProgress) * damping;
      if (Math.abs(targetProgress - currentProgress) < 0.00008) {
        currentProgress = targetProgress;
      }
      if (filmVisible && !document.hidden) render(currentProgress);
      if (currentProgress !== targetProgress && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const request = () => {
      readProgress();
      const jump = targetProgress - currentProgress;
      if (Math.abs(jump) > 0.18) {
        currentProgress = targetProgress - Math.sign(jump) * 0.18;
      }
      syncSceneState(targetProgress * (scenes.length - 1));
      if (rafId === null && filmVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver((entries) => {
      filmVisible = entries[0].isIntersecting;
      syncSceneState(targetProgress * (scenes.length - 1));
      if (filmVisible) request();
    });
    io.observe(film);

    const onVisibility = () => {
      if (!document.hidden) request();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);

    cleanups.push(() => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      document.body.classList.remove('at-open', 'film-off', 'film-done');
    });

    readProgress();
    currentProgress = targetProgress;
    render(currentProgress);
  };

  if (reducedQuery.matches) {
    if (brand) brand.tabIndex = 0;
    if (openCta) openCta.tabIndex = 0;
  } else {
    startMotion();
  }

  const onReducedChange = () => window.location.reload();
  reducedQuery.addEventListener('change', onReducedChange);
  cleanups.push(() => reducedQuery.removeEventListener('change', onReducedChange));

  /* Timeline clicável */
  let gotoRaf: number | null = null;
  const goToScene = (index: number) => {
    const total = Math.max(1, film.offsetHeight - window.innerHeight);
    const top = film.offsetTop + (index / (scenes.length - 1)) * total;
    if (reducedQuery.matches) {
      window.scrollTo({ top, behavior: 'instant' });
      return;
    }
    if (gotoRaf !== null) cancelAnimationFrame(gotoRaf);
    const start = window.scrollY;
    const distance = top - start;
    const duration = Math.min(1700, Math.max(700, Math.abs(distance) * 0.55));
    const t0 = performance.now();
    let cancelled = false;
    const cancel = () => {
      cancelled = true;
    };
    window.addEventListener('wheel', cancel, { once: true, passive: true });
    window.addEventListener('touchstart', cancel, { once: true, passive: true });
    const frame = (now: number) => {
      if (cancelled) {
        gotoRaf = null;
        return;
      }
      const p = clamp((now - t0) / duration);
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, start + distance * eased);
      gotoRaf = p < 1 ? requestAnimationFrame(frame) : null;
    };
    gotoRaf = requestAnimationFrame(frame);
  };
  cleanups.push(() => {
    if (gotoRaf !== null) cancelAnimationFrame(gotoRaf);
  });

  document.querySelectorAll<HTMLElement>('[data-goto-scene]').forEach((btn) => {
    const onClick = () => goToScene(Number(btn.dataset.gotoScene));
    btn.addEventListener('click', onClick);
    cleanups.push(() => btn.removeEventListener('click', onClick));
  });

  /* Letras mexendo */
  const splitLetters = (el: HTMLElement | null) => {
    if (!el || el.dataset.split) return;
    el.dataset.split = '1';
    el.setAttribute('aria-label', el.textContent?.trim() || '');
    el.classList.add('split-text');
    const walk = (node: Node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          (child.textContent || '').split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.append(' ');
              return;
            }
            const word = document.createElement('span');
            word.className = 'word';
            word.setAttribute('aria-hidden', 'true');
            [...part].forEach((ch) => {
              const span = document.createElement('span');
              span.className = 'letter';
              span.textContent = ch;
              word.append(span);
            });
            frag.append(word);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    };
    walk(el);
    el.querySelectorAll<HTMLElement>('.letter').forEach((letter, i) => letter.style.setProperty('--i', String(i)));
  };

  if (!reducedQuery.matches) {
    document.querySelectorAll<HTMLElement>('.open-copy h1, .copy h2, .end-copy h2').forEach(splitLetters);
    const wave = (el: HTMLElement) => {
      el.classList.remove('split-text');
      void el.offsetWidth;
      el.classList.add('split-text');
    };
    document.querySelectorAll<HTMLElement>('.split-text').forEach((el) => {
      const onEnter = () => wave(el);
      el.addEventListener('pointerenter', onEnter);
      cleanups.push(() => el.removeEventListener('pointerenter', onEnter));
    });
  }

  /* Abertura viva */
  const openScene = document.querySelector<HTMLElement>('.scene-open');
  if (openScene && !reducedQuery.matches) {
    const layers = [...openScene.querySelectorAll<HTMLElement>('.orbit-chip, .fig-cursor, .ac-halo')];
    const onMove = (event: PointerEvent) => {
      const rect = openScene.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      layers.forEach((layer, i) => {
        const depth = 8 + i * 7;
        layer.style.translate = `${x * depth}px ${y * depth}px`;
      });
    };
    const onLeave = () => {
      layers.forEach((layer) => {
        layer.style.translate = '';
      });
    };
    openScene.addEventListener('pointermove', onMove);
    openScene.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      openScene.removeEventListener('pointermove', onMove);
      openScene.removeEventListener('pointerleave', onLeave);
    });
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
