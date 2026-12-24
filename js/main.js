import {
  SECTIONS_META,
  ROLES_EXPERIENCE,
  WORKSHOPS_HACKATHONS,
  PROJECT_FILTERS,
  PROJECTS,
  EXPERTISE_BUSINESS,
  EXPERTISE_TECH,
  RESEARCH_PAPERS,
  CASE_STUDY,
  CREDENTIALS,
  BEYOND_INTERESTS,
} from './data.js';
import { initHeroSequence } from './sequence.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let sequenceController = null;

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

/* ============================================================
   1. RENDER DATA-DRIVEN SECTIONS
   ============================================================ */
function renderIndexMenu() {
  const grid = document.getElementById('indexMenuGrid');
  if (!grid) return;

  grid.innerHTML = SECTIONS_META.map(
    (item) => `
      <a class="index-link" href="#${item.id}" data-cursor>
        <span class="index-link-num">${item.index}</span>
        <span class="index-link-title">${item.label}</span>
        <span class="index-link-meta">${item.meta}</span>
      </a>
    `,
  ).join('');
}

function renderExperience() {
  const rolesEl = document.getElementById('rolesLedger');
  if (rolesEl) {
    rolesEl.innerHTML = ROLES_EXPERIENCE.map(
      (role) => `
        <article class="exp-row reveal">
          <div class="exp-code">${role.code}</div>
          <div>
            <h3 class="exp-role">${role.role}</h3>
            <div class="exp-org">${role.org}</div>
          </div>
          <p class="exp-desc">${role.description}</p>
          <div class="exp-meta">
            <span class="tag ${role.accent ? 'tag--lime' : ''}">${role.type}</span>
            <span class="exp-period">${role.period}</span>
          </div>
        </article>
      `,
    ).join('');
  }

  const eventsEl = document.getElementById('eventGrid');
  if (eventsEl) {
    eventsEl.innerHTML = WORKSHOPS_HACKATHONS.map(
      (ev, i) => `
        <article class="event-card reveal" style="--reveal-delay: ${(i % 3) * 0.06}s">
          <div class="event-card-top">
            <span class="event-code">${ev.code}</span>
            <span class="tag">${ev.type}</span>
          </div>
          <div>
            <h3 class="event-title">${ev.title}</h3>
            <p class="event-detail">${ev.detail}</p>
          </div>
        </article>
      `,
    ).join('');
  }
}

function renderProjects() {
  const filterBar = document.getElementById('projectFilterBar');
  const grid = document.getElementById('projectsGrid');
  if (!grid || !filterBar) return;

  filterBar.innerHTML = PROJECT_FILTERS.map(
    (f, idx) => `
      <button
        type="button"
        class="filter-btn ${idx === 0 ? 'is-active' : ''}"
        data-filter="${f.id}"
        aria-pressed="${idx === 0 ? 'true' : 'false'}"
        data-cursor
      >
        ${f.label}
      </button>
    `,
  ).join('');

  grid.innerHTML = PROJECTS.map((project, idx) => {
    const badgeClass =
      project.statusTone === 'solid-lime'
        ? 'tag tag--solid-lime'
        : project.statusTone === 'lime'
          ? 'tag tag--lime'
          : 'tag';

    return `
      <article
        class="project-card reveal"
        data-filter-group="${project.filter}"
        data-project-id="${project.id}"
        style="--reveal-delay: ${(idx % 2) * 0.07}s"
      >
        <div class="project-visual">
          ${project.svg}
          <div class="project-visual-overlay">
            <span class="project-serial">${project.code}</span>
            <span class="${badgeClass}">${project.status}</span>
          </div>
        </div>
        <div class="project-body">
          <div class="project-cat">${project.category}</div>
          <h3 class="project-title">${project.title}</h3>
          <p class="project-desc">${project.shortDesc}</p>
          <div class="project-tags">
            ${project.tags.map((tag) => `<span class="tag">${tag}</span>`).join('')}
          </div>
          <div class="project-footer">
            <button
              type="button"
              class="project-action"
              data-open-project="${project.id}"
              data-cursor
            >
              View Spec <span>[ + ]</span>
            </button>
            <span class="project-metric">${project.metricLabel}</span>
          </div>
        </div>
      </article>
    `;
  }).join('');

  const countEl = document.getElementById('projectsCount');
  filterBar.addEventListener('click', (event) => {
    const btn = event.target.closest('.filter-btn');
    if (!btn) return;

    const filter = btn.dataset.filter;
    filterBar.querySelectorAll('.filter-btn').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    let visibleCount = 0;
    grid.querySelectorAll('.project-card').forEach((card) => {
      const match = filter === 'all' || card.dataset.filterGroup === filter;
      card.classList.toggle('is-hidden', !match);
      if (match) visibleCount += 1;
    });

    if (countEl) {
      countEl.textContent = `${String(visibleCount).padStart(2, '0')} ARCHIVES`;
    }
    if (sequenceController && typeof sequenceController.sync === 'function') {
      window.requestAnimationFrame(() => sequenceController.sync());
    }
  });
}

function renderExpertise() {
  const bizEl = document.getElementById('businessSkills');
  if (bizEl) {
    bizEl.innerHTML = EXPERTISE_BUSINESS.map(
      (s) => `
        <li class="skill-item" data-cursor>
          <span class="skill-code">${s.code}</span>
          <span class="skill-name">${s.name}</span>
          <span class="skill-domain">${s.domain}</span>
        </li>
      `,
    ).join('');
  }

  const techEl = document.getElementById('techSkills');
  if (techEl) {
    techEl.innerHTML = EXPERTISE_TECH.map(
      (s) => `
        <li class="skill-item" data-cursor>
          <span class="skill-code">${s.code}</span>
          <span class="skill-name">${s.name}</span>
          <span class="skill-domain">${s.domain}</span>
        </li>
      `,
    ).join('');
  }
}

function renderResearch() {
  const grid = document.getElementById('researchGrid');
  if (grid) {
    grid.innerHTML = RESEARCH_PAPERS.map((item, idx) => {
      const isInProgress = item.statusTone === 'in-progress';
      return `
        <article
          class="research-card ${isInProgress ? 'research-card--active reg-frame' : 'research-card--completed'} reveal"
          style="--reveal-delay: ${idx * 0.08}s"
        >
          <div class="research-visual">${item.svg}</div>
          <div class="research-body">
            <div class="research-card-top">
              <span class="research-code">${item.code} // ${item.category}</span>
              <span class="tag ${isInProgress ? 'tag--solid-lime' : 'tag--completed'}">
                ${item.status}
              </span>
            </div>
            <h3 class="research-title">${item.title}</h3>
            <p class="research-text">${item.description}</p>
            <div class="research-tags">
              ${item.focusAreas.map((area) => `<span class="tag ${isInProgress ? 'tag--lime' : ''}">${area}</span>`).join('')}
            </div>
            <div class="research-note">${item.note}</div>
          </div>
        </article>
      `;
    }).join('');
  }

  const csEl = document.getElementById('caseStudyStrip');
  if (csEl) {
    csEl.innerHTML = `
      <article class="case-study-strip reveal">
        <div class="case-study-head">
          <span class="research-code">${CASE_STUDY.code} // ${CASE_STUDY.category}</span>
          <span class="tag">${CASE_STUDY.status}</span>
        </div>
        <div class="case-study-body">
          <h3 class="case-study-title">${CASE_STUDY.title}</h3>
          <p class="research-text">${CASE_STUDY.description}</p>
        </div>
        <div class="research-tags">
          ${CASE_STUDY.focusAreas.map((area) => `<span class="tag">${area}</span>`).join('')}
        </div>
      </article>
    `;
  }
}

function renderCredentials() {
  const grid = document.getElementById('credGrid');
  if (!grid) return;

  grid.innerHTML = CREDENTIALS.map(
    (cred, idx) => `
      <article class="cred-card reveal" style="--reveal-delay: ${(idx % 2) * 0.06}s" data-cursor>
        <div class="cred-card-top">
          <span class="cred-code">${cred.code}</span>
          <span class="tag ${cred.accent ? 'tag--lime' : ''}">${cred.category}</span>
        </div>
        <div class="cred-card-body">
          <h3 class="cred-name">${cred.name}</h3>
          <p class="cred-desc">${cred.description}</p>
        </div>
        <div class="cred-card-foot">
          <span class="cred-assoc-label">Focus Area</span>
          <span class="cred-assoc-value">${cred.label}</span>
        </div>
      </article>
    `,
  ).join('');
}

function renderBeyond() {
  const grid = document.getElementById('interestsGrid');
  if (!grid) return;

  grid.innerHTML = BEYOND_INTERESTS.map(
    (item, idx) => `
      <article
        class="interest-cell ${idx === 0 ? 'interest-cell--wide' : ''} reveal"
        style="--reveal-delay: ${(idx % 3) * 0.05}s"
        data-cursor
      >
        <div class="interest-cell-top">
          <span class="interest-num">${item.num} // ${item.tag}</span>
          <span class="interest-icon">${item.icon}</span>
        </div>
        <div class="interest-cell-bottom">
          <h3 class="interest-name">${item.name}</h3>
          <p class="interest-desc">${item.desc}</p>
        </div>
      </article>
    `,
  ).join('');
}

/* ============================================================
   2. MENU & PROJECT DETAIL DRAWER
   ============================================================ */
function initMenu() {
  const trigger = document.getElementById('menuTrigger');
  const menu = document.getElementById('indexMenu');
  const closeBtn = document.getElementById('menuClose');
  if (!trigger || !menu || !closeBtn) return;

  let isOpen = false;

  const setOpen = (next) => {
    isOpen = next;
    menu.classList.toggle('is-open', isOpen);
    menu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    document.body.classList.toggle('is-locked', isOpen);

    if (isOpen) {
      closeBtn.focus();
    } else {
      trigger.focus();
    }
  };

  trigger.addEventListener('click', () => setOpen(!isOpen));
  closeBtn.addEventListener('click', () => setOpen(false));

  menu.addEventListener('click', (event) => {
    const link = event.target.closest('.index-link');
    if (link) {
      setOpen(false);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen) {
      setOpen(false);
    }
  });
}

function initProjectDrawer() {
  const backdrop = document.getElementById('projectDrawer');
  const closeBtn = document.getElementById('drawerClose');
  const codeEl = document.getElementById('drawerCode');
  const bodyEl = document.getElementById('drawerBody');
  const grid = document.getElementById('projectsGrid');
  if (!backdrop || !closeBtn || !codeEl || !bodyEl || !grid) return;

  let lastTrigger = null;

  const close = () => {
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  const open = (projectId, triggerEl) => {
    const project = PROJECTS.find((p) => p.id === projectId);
    if (!project) return;

    lastTrigger = triggerEl;
    codeEl.textContent = `${project.code} // ${project.category}`;

    const linksHtml = [];
    if (project.githubUrl) {
      linksHtml.push(
        `<a class="btn-lime" href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" data-cursor>GitHub <span class="btn-arrow">↗</span></a>`,
      );
    } else {
      linksHtml.push('<span class="tag">GitHub URL: Pending Verified Link</span>');
    }
    if (project.demoUrl) {
      linksHtml.push(
        `<a class="btn-ghost" href="${project.demoUrl}" target="_blank" rel="noopener noreferrer" data-cursor>Live Demo ↗</a>`,
      );
    } else {
      linksHtml.push('<span class="tag">Live Demo: Not Linked</span>');
    }

    bodyEl.innerHTML = `
      <div class="drawer-thumb">${project.svg}</div>
      <h2 class="drawer-title">${project.title}</h2>
      <div class="drawer-meta-grid">
        <div class="drawer-meta-cell">
          <div class="drawer-meta-label">Category</div>
          <div class="drawer-meta-value">${project.category}</div>
        </div>
        <div class="drawer-meta-cell">
          <div class="drawer-meta-label">Status</div>
          <div class="drawer-meta-value">${project.status}</div>
        </div>
      </div>
      <p class="drawer-text">${project.fullDesc}</p>
      <div>
        <div class="drawer-section-label">Key Work & Architecture</div>
        <ul class="drawer-list">
          ${project.highlights.map((h) => `<li>${h}</li>`).join('')}
        </ul>
      </div>
      <div>
        <div class="drawer-section-label">Technology / Methods</div>
        <div class="drawer-tags">
          ${project.tags.map((t) => `<span class="tag tag--lime">${t}</span>`).join('')}
        </div>
      </div>
      <div class="drawer-note">${project.scopeNote}</div>
      <div class="drawer-links">${linksHtml.join('')}</div>
    `;

    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    closeBtn.focus();
  };

  grid.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-open-project]');
    if (!btn) return;
    open(btn.dataset.openProject, btn);
  });

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) {
      close();
    }
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && backdrop.classList.contains('is-open')) {
      close();
    }
  });
}

/* ============================================================
   3. SCROLL PROGRESS, HERO PARALLAX & ACTIVE SECTION HUD
   ============================================================ */
function initScrollEffects() {
  const progressBar = document.getElementById('scrollProgress');
  const cinemaBand = document.getElementById('cinemaBand');
  const heroCanvas = document.getElementById('heroCanvas');
  const heroScrim = document.getElementById('heroScrim');
  const cinemaScrimContent = document.getElementById('cinemaScrimContent');
  const heroExitVeil = document.getElementById('heroExitVeil');
  const heroBackdropWord = document.getElementById('heroBackdropWord');
  const heroHud = document.getElementById('heroHud');
  const heroSeqFill = document.getElementById('heroSeqFill');
  const heroFrameNum = document.getElementById('heroFrameNum');
  const readoutEl = document.getElementById('chromeReadout');
  const portraitImg = document.getElementById('aboutPortraitImg');
  const aboutSection = document.getElementById('about');

  let ticking = false;

  const smoothstep = (t) => t * t * (3 - 2 * t);

  const updateHeroMotion = ({ heroProgress, sequenceProgress, frameNumber, totalFrames }) => {
    if (heroSeqFill) {
      heroSeqFill.style.transform = `scaleX(${sequenceProgress.toFixed(4)})`;
    }
    if (heroFrameNum) {
      heroFrameNum.textContent = `${String(frameNumber).padStart(3, '0')} / ${totalFrames}`;
    }

    if (reducedMotion.matches) {
      return;
    }

    // As the visitor scrolls past the hero cover into WHO AM I?, Experience, and Projects:
    // 1. Soften the left-heavy hero scrim into an airy balanced wash so sunlit concrete stays visible
    const midBlend = smoothstep(clamp((heroProgress - 0.03) / 0.16, 0, 1));
    if (heroScrim) {
      heroScrim.style.opacity = String((1 - midBlend).toFixed(4));
    }
    if (cinemaScrimContent) {
      cinemaScrimContent.style.opacity = String(midBlend.toFixed(4));
    }

    if (heroBackdropWord) {
      heroBackdropWord.style.transform = `translate3d(${(-heroProgress * 90).toFixed(1)}px, 0, 0)`;
      heroBackdropWord.style.opacity = String((0.055 * (1 - midBlend)).toFixed(4));
    }

    // 2. Keep the cinematic footage 100% clear behind Sections 01–04 until frame 192 completes (0.88).
    // Hold frame 192 across 0.88 -> 0.94, then smoothly dissolve into #F2F0E9 editorial mode (0.94 -> 1.00).
    const exitT = smoothstep(clamp((heroProgress - 0.94) / 0.06, 0, 1));
    if (heroCanvas) {
      const holdScale = 1 + smoothstep(clamp((heroProgress - 0.88) / 0.12, 0, 1)) * 0.035;
      heroCanvas.style.transform = `translateZ(0) scale(${holdScale.toFixed(4)})`;
    }
    if (heroExitVeil) {
      heroExitVeil.style.opacity = String(exitT.toFixed(4));
    }

    if (heroHud) {
      const hudFade = smoothstep(clamp((heroProgress - 0.9) / 0.07, 0, 1));
      heroHud.style.opacity = String((1 - hudFade).toFixed(4));
      heroHud.style.visibility = hudFade >= 0.99 ? 'hidden' : 'visible';
    }
  };

  const updateGlobalScroll = () => {
    ticking = false;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const totalProgress = maxScroll > 0 ? clamp(window.scrollY / maxScroll, 0, 1) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${totalProgress.toFixed(4)})`;
    }

    if (heroHud && cinemaBand) {
      const bandRect = cinemaBand.getBoundingClientRect();
      const pastBand = bandRect.bottom <= window.innerHeight * 0.15;
      if (pastBand) {
        heroHud.style.opacity = '0';
        heroHud.style.visibility = 'hidden';
      }
    }

    if (!reducedMotion.matches && portraitImg && aboutSection) {
      const rect = aboutSection.getBoundingClientRect();
      const viewH = window.innerHeight || 1;
      const ratio = clamp((viewH - rect.top) / (viewH + rect.height), 0, 1);
      const offset = (ratio - 0.5) * -36;
      portraitImg.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
    }
  };

  const requestUpdate = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateGlobalScroll);
    }
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  updateGlobalScroll();

  // Active section indicator via IntersectionObserver
  if (readoutEl && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length === 0) return;

        const id = visible[0].target.id;
        const meta = SECTIONS_META.find((s) => s.id === id);
        if (meta) {
          readoutEl.innerHTML = `<strong>${meta.index}</strong> / 10 — ${meta.label.toUpperCase()}`;
        }
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0, 0.2, 0.5, 0.8] },
    );

    SECTIONS_META.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
  }

  // Initialize shared scroll-synchronised 192-frame sequence behind Sections 01–04
  sequenceController = initHeroSequence({
    sectionEl: cinemaBand,
    stageEl: document.getElementById('cinemaSticky'),
    posterEl: document.getElementById('heroPoster'),
    canvasEl: document.getElementById('heroCanvas'),
    onProgress: updateHeroMotion,
  });
}

/* ============================================================
   4. SCROLL-TRIGGERED EDITORIAL REVEALS
   ============================================================ */
function initReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  if (reducedMotion.matches || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -48px 0px' },
  );

  els.forEach((el) => observer.observe(el));
}

/* ============================================================
   5. PRECISION CUSTOM CURSOR (DESKTOP FINE POINTERS ONLY)
   ============================================================ */
function initCursor() {
  const ring = document.getElementById('cursorRing');
  if (!ring || reducedMotion.matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  let mouseX = -100;
  let mouseY = -100;
  let curX = -100;
  let curY = -100;
  let active = false;
  let rafId = 0;

  const tick = () => {
    rafId = 0;
    curX += (mouseX - curX) * 0.22;
    curY += (mouseY - curY) * 0.22;
    ring.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;

    if (Math.abs(mouseX - curX) > 0.2 || Math.abs(mouseY - curY) > 0.2) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  window.addEventListener(
    'pointermove',
    (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!active) {
        active = true;
        curX = mouseX;
        curY = mouseY;
        ring.classList.add('is-visible');
      }
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    },
    { passive: true },
  );

  document.addEventListener('pointerover', (event) => {
    const interactive = event.target.closest('a, button, [data-cursor]');
    ring.classList.toggle('is-hover', Boolean(interactive));
  });

  document.addEventListener('pointerleave', () => {
    ring.classList.remove('is-visible');
    active = false;
  });
}

function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  });
}

/* Boot */
renderIndexMenu();
renderExperience();
renderProjects();
renderExpertise();
renderResearch();
renderCredentials();
renderBeyond();
initMenu();
initProjectDrawer();
initScrollEffects();
initReveals();
initCursor();
initBackToTop();
