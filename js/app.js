/* ==========================================================================
   EKVIN CONSTRUCTION — INTERACTIVE ARCHITECTURAL & FLEET ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const DATA = window.EKVIN_DATA;
  if (!DATA) return;

  // Global App State
  const state = {
    projectFilter: 'All',
    machineryMode: 'all', // 'all' | 'rent' | 'buy'
    currency: 'LKR',      // 'LKR' | 'USD'
    compareIds: [],
    cart: [],             // { id, mode: 'rent'|'buy', days: 7, withOperator: true }
    activeRegionId: 'colombo',
    estimator: {
      typeName: 'Luxury Villa / Residence',
      ratePerSqft: 28500,
      area: 6500,
      tierName: 'Executive',
      tierMult: 1.0
    }
  };

  // ========================================================================
  // UTILITIES
  // ========================================================================
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  function formatMoney(lkrAmount, compact = false) {
    const isUSD = state.currency === 'USD';
    const val = isUSD ? lkrAmount / DATA.exchangeRateUSD : lkrAmount;
    const prefix = isUSD ? '$' : 'LKR ';

    if (compact) {
      if (val >= 1_000_000_000) return `${prefix}${(val / 1_000_000_000).toFixed(2)}B`;
      if (val >= 1_000_000) return `${prefix}${(val / 1_000_000).toFixed(1)}M`;
      if (val >= 1_000) return `${prefix}${Math.round(val / 1_000)}K`;
    }
    return `${prefix}${Math.round(val).toLocaleString('en-US')}`;
  }

  let toastTimer;
  function showToast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  // ========================================================================
  // 1. CINEMATIC PRELOADER
  // ========================================================================
  (function initPreloader() {
    const preloader = $('#preloader');
    const bar = $('#preloaderBar');
    const status = $('#preloaderStatus');
    const steps = [
      { pct: 32, text: 'LOADING STRUCTURAL BIM MODELS...' },
      { pct: 68, text: 'SYNCING HEAVY FLEET TELEMETRY...' },
      { pct: 100, text: 'EKVIN COMMAND READY' }
    ];

    let i = 0;
    const tick = setInterval(() => {
      if (i < steps.length) {
        bar.style.width = `${steps[i].pct}%`;
        status.textContent = steps[i].text;
        i++;
      } else {
        clearInterval(tick);
        setTimeout(() => preloader.classList.add('hidden'), 260);
      }
    }, 240);
  })();

  // ========================================================================
  // 2. HERO CANVAS — WELDING SPARKS & ARCHITECTURAL CONSTELLATION
  // ========================================================================
  (function initHeroCanvas() {
    const canvas = $('#hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, particles = [];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(60, Math.floor(w / 26));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -0.2 - Math.random() * 0.55,
        size: Math.random() * 2.1 + 0.7,
        isSpark: Math.random() > 0.55,
        alpha: Math.random() * 0.65 + 0.25
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const isBlueprint = document.body.classList.contains('blueprint-mode');

      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = isBlueprint
          ? `rgba(56, 189, 248, ${p.alpha})`
          : p.isSpark
            ? `rgba(250, 204, 21, ${p.alpha})`
            : `rgba(14, 165, 233, ${p.alpha})`;
        ctx.fill();

        // Connect nearby blueprint nodes
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 115) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = isBlueprint
              ? `rgba(56, 189, 248, ${(1 - dist / 115) * 0.22})`
              : `rgba(14, 165, 233, ${(1 - dist / 115) * 0.1})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      });

      requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', resize);
  })();

  // ========================================================================
  // 3. CUSTOM CROSSHAIR CURSOR, NAVBAR SCROLL & ELEVATION GAUGE
  // ========================================================================
  (function initCursorAndScroll() {
    const cursor = $('#customCursor');
    const dot = $('#customCursorDot');
    const label = $('#cursorLabel');
    const coordReadout = $('#coordReadout');

    let mx = -100, my = -100, cx = -100, cy = -100;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.left = `${mx}px`;
      dot.style.top = `${my}px`;

      if (coordReadout) {
        const xMm = String(Math.round(mx * 12)).padStart(4, '0');
        const yMm = String(Math.round((my + window.scrollY) * 12)).padStart(5, '0');
        coordReadout.textContent = `X: ${xMm}mm · Y: ${yMm}mm`;
      }
    });

    function animateCursor() {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      cursor.style.left = `${cx}px`;
      cursor.style.top = `${cy}px`;
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('[data-cursor]');
      if (target) {
        cursor.classList.add('active');
        label.textContent = target.dataset.cursor;
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('[data-cursor]')) {
        cursor.classList.remove('active');
        label.textContent = '';
      }
    });

    // Scroll navbar & elevation meter
    const navbar = $('#navbar');
    const elevFill = $('#elevationFill');
    const elevVal = $('#elevationValue');

    window.addEventListener('scroll', () => {
      const sy = window.scrollY;
      navbar.classList.toggle('scrolled', sy > 35);

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, sy / maxScroll));
      if (elevFill) elevFill.style.height = `${pct * 100}%`;
      if (elevVal) elevVal.textContent = `+${String(Math.round(pct * 142)).padStart(3, '0')}m`;
    }, { passive: true });

    // Mobile Nav
    const mobileToggle = $('#mobileToggle');
    const navLinks = $('#navLinks');
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('mobile-open');
    });
    $$('#navLinks a').forEach((a) => {
      a.addEventListener('click', () => navLinks.classList.remove('mobile-open'));
    });
  })();

  // ========================================================================
  // 4. GLOBAL CAD BLUEPRINT X-RAY MODE (TOGGLE + 'B' KEY)
  // ========================================================================
  const blueprintToggle = $('#blueprintToggle');
  function toggleBlueprintMode() {
    const active = document.body.classList.toggle('blueprint-mode');
    blueprintToggle.classList.toggle('active', active);
    showToast(active ? 'CAD Blueprint X-Ray Mode Activated' : 'Returned to Obsidian Architectural View');
  }
  blueprintToggle.addEventListener('click', toggleBlueprintMode);

  // ========================================================================
  // 5. SCROLL REVEAL & ANIMATED TELEMETRY COUNTERS
  // ========================================================================
  (function initObservers() {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    $$('.reveal').forEach((el) => revealObs.observe(el));

    // Counters
    $$('[data-counter]').forEach((el) => {
      const target = parseFloat(el.dataset.counter);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1500;
      const start = performance.now();

      function step(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = target * eased;
        el.textContent = `${decimals ? val.toFixed(decimals) : Math.round(val)}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      }
      setTimeout(() => requestAnimationFrame(step), 750);
    });
  })();

  // ========================================================================
  // 6. INTERACTIVE X-RAY BLUEPRINT VS. REALITY SPLIT SLIDER
  // ========================================================================
  (function initXraySlider() {
    const container = $('#xraySlider');
    const bpLayer = $('#xrayBlueprintLayer');
    const divider = $('#xrayDivider');
    if (!container) return;

    let dragging = false;

    function updateSplit(clientX) {
      const rect = container.getBoundingClientRect();
      let pct = ((clientX - rect.left) / rect.width) * 100;
      pct = Math.max(6, Math.min(94, pct));
      bpLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      divider.style.left = `${pct}%`;
    }

    container.addEventListener('mousedown', (e) => { dragging = true; updateSplit(e.clientX); });
    window.addEventListener('mousemove', (e) => { if (dragging) updateSplit(e.clientX); });
    window.addEventListener('mouseup', () => { dragging = false; });

    container.addEventListener('touchstart', (e) => { dragging = true; updateSplit(e.touches[0].clientX); }, { passive: true });
    window.addEventListener('touchmove', (e) => { if (dragging) updateSplit(e.touches[0].clientX); }, { passive: true });
    window.addEventListener('touchend', () => { dragging = false; });
  })();

  // ========================================================================
  // 7. PROJECTS PORTFOLIO + 3D TILT + BIM CASE STUDY DRAWER
  // ========================================================================
  const projectsGrid = $('#projectsGrid');

  function renderProjects() {
    const list = state.projectFilter === 'All'
      ? DATA.projects
      : DATA.projects.filter((p) => p.category === state.projectFilter);

    projectsGrid.innerHTML = list.map((p) => `
      <article class="project-card" data-project-id="${p.id}" data-cursor="INSPECT">
        <div class="project-media">
          <img src="${p.image}" alt="${p.title}" loading="lazy" />
          <span class="project-cat-badge">${p.category}</span>
          <span class="project-status-badge ${p.status === 'Ongoing' ? 'ongoing' : ''}">${p.status} · ${p.year}</span>
        </div>
        <div class="project-body">
          <div class="project-location">${p.location}</div>
          <h3 class="project-title">${p.title}</h3>
          <p style="font-size:0.86rem; color:var(--text-secondary);">${p.summary.slice(0, 105)}...</p>
          <div class="project-meta">
            <span>${p.area}</span>
            <span style="color:var(--accent-gold); font-weight:700;">${p.value}</span>
          </div>
        </div>
      </article>
    `).join('');

    // Attach 3D tilt & drawer click
    $$('.project-card', projectsGrid).forEach((card) => {
      card.addEventListener('click', () => openProjectDrawer(card.dataset.projectId));

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -7;
        const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  $$('#projectFilters .filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('#projectFilters .filter-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.projectFilter = btn.dataset.filter;
      renderProjects();
    });
  });

  function openProjectDrawer(projectId) {
    const p = DATA.projects.find((x) => x.id === projectId);
    if (!p) return;

    $('#pdCategory').textContent = `${p.category.toUpperCase()} · ${p.status.toUpperCase()} (${p.year})`;
    $('#pdTitle').textContent = p.title;
    $('#projectDrawerBody').innerHTML = `
      <img src="${p.image}" alt="${p.title}" style="width:100%; border-radius:14px; margin-bottom:1.35rem; aspect-ratio:16/10; object-fit:cover; border:1px solid var(--border-subtle);" />
      <p style="color:var(--text-secondary); margin-bottom:1.5rem;">${p.summary}</p>

      <div class="telemetry-grid" style="margin-bottom:1.6rem;">
        <div class="telemetry-stat"><div class="lbl">Location</div><div style="font-weight:700; margin-top:4px;">${p.location}</div></div>
        <div class="telemetry-stat"><div class="lbl">Built-Up Scale</div><div style="font-weight:700; margin-top:4px;">${p.area}</div></div>
        <div class="telemetry-stat"><div class="lbl">Project Value</div><div style="font-weight:700; color:var(--accent-gold); margin-top:4px;">${p.value}</div></div>
        <div class="telemetry-stat"><div class="lbl">Delivery Span</div><div style="font-weight:700; color:var(--brand-cyan); margin-top:4px;">${p.duration}</div></div>
      </div>

      <div style="padding:1rem; border-radius:12px; background:rgba(14,165,233,0.08); border:1px solid rgba(14,165,233,0.28); margin-bottom:1.6rem;">
        <div class="font-mono" style="font-size:0.68rem; color:var(--brand-cyan); margin-bottom:0.3rem;">STRUCTURAL SYSTEM</div>
        <div style="font-weight:600; font-size:0.94rem;">${p.structuralSystem}</div>
      </div>

      <h4 style="margin-bottom:0.9rem; font-size:1rem;">BIM Execution Milestones</h4>
      <div class="breakdown-list" style="margin-bottom:0;">
        ${p.timeline.map((t) => `
          <div class="breakdown-item">
            <div class="breakdown-top"><span>${t.phase}</span><strong class="font-mono" style="color:var(--brand-cyan);">${t.pct}%</strong></div>
            <div class="breakdown-bar"><span style="width:${t.pct}%; background:linear-gradient(90deg, var(--brand-cobalt), var(--brand-cyan));"></span></div>
          </div>
        `).join('')}
      </div>
    `;

    $('#pdRequestSimilar').onclick = () => {
      closeAllOverlays();
      $('#cType').value = 'Construction Project';
      $('#cMessage').value = `Hi Ekvin team, I'm interested in a project similar to "${p.title}" (${p.category} · ${p.area}). Please arrange a consultation.`;
      $('#contact').scrollIntoView({ behavior: 'smooth' });
      showToast('Project details pre-filled in inquiry form');
    };

    openOverlay('#projectDrawer');
  }

  // ========================================================================
  // 8. HEAVY MACHINERY HUB — RENT & BUY + COMPARISON + QUOTE CART
  // ========================================================================
  const machineryGrid = $('#machineryGrid');

  function renderMachinery() {
    const mode = state.machineryMode;
    machineryGrid.innerHTML = DATA.machinery.map((m) => {
      const isCompared = state.compareIds.includes(m.id);
      const showRent = mode === 'all' || mode === 'rent';
      const showBuy = mode === 'all' || mode === 'buy';

      return `
        <article class="machine-card">
          <div class="machine-media">
            <img src="${m.image}" alt="${m.name}" loading="lazy" />
            <div class="machine-badges">
              <span class="avail-tag">${m.availability}</span>
              <button class="compare-check ${isCompared ? 'selected' : ''}" data-compare-id="${m.id}">
                ${isCompared ? '✓ Comparing' : '+ Compare'}
              </button>
            </div>
          </div>

          <div class="machine-body">
            <div class="machine-brand">${m.brand} · ${m.category}</div>
            <h3 class="machine-name">${m.name}</h3>

            <div class="spec-bars">
              ${m.specs.map((s) => `
                <div class="spec-row">
                  <span>${s.label}</span>
                  <div class="spec-track"><div class="spec-fill" style="width:${s.pct}%"></div></div>
                  <strong style="color:#fff;">${s.value}</strong>
                </div>
              `).join('')}
            </div>

            <div class="machine-pricing" style="grid-template-columns: ${showRent && showBuy ? '1fr 1fr' : '1fr'};">
              ${showRent ? `
                <div class="price-box">
                  <div class="tag">Rent / Day</div>
                  <div class="val">${formatMoney(m.rentDailyLKR)}</div>
                  <div style="font-size:0.68rem; color:var(--text-muted);">${formatMoney(m.rentMonthlyLKR, true)} / mo</div>
                </div>
              ` : ''}
              ${showBuy ? `
                <div class="price-box buy">
                  <div class="tag">Outright Sale</div>
                  <div class="val">${formatMoney(m.buyPriceLKR, true)}</div>
                  <div style="font-size:0.68rem; color:var(--text-muted);">${m.condition.split('·')[0]}</div>
                </div>
              ` : ''}
            </div>

            <div class="machine-actions" style="grid-template-columns: ${showRent && showBuy ? '1fr 1fr' : '1fr'};">
              ${showRent ? `<button class="btn btn-primary btn-sm" data-add-cart="${m.id}" data-cart-mode="rent" data-cursor="RENT">+ Rent Unit</button>` : ''}
              ${showBuy ? `<button class="btn btn-amber btn-sm" data-add-cart="${m.id}" data-cart-mode="buy" data-cursor="BUY">+ Buy Quote</button>` : ''}
            </div>
          </div>
        </article>
      `;
    }).join('');

    // Wire Compare buttons
    $$('[data-compare-id]', machineryGrid).forEach((btn) => {
      btn.addEventListener('click', () => toggleCompare(btn.dataset.compareId));
    });

    // Wire Add to Quote Cart buttons
    $$('[data-add-cart]', machineryGrid).forEach((btn) => {
      btn.addEventListener('click', () => addToCart(btn.dataset.addCart, btn.dataset.cartMode));
    });
  }

  // Mode Tabs
  $$('#machineryModeTabs .mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      $$('#machineryModeTabs .mode-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      state.machineryMode = tab.dataset.mode;
      renderMachinery();
    });
  });

  // Currency Switcher
  $$('.currency-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.currency-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.currency = btn.dataset.currency;
      renderMachinery();
      renderCartDrawer();
      updateEstimator();
      showToast(`Pricing switched to ${state.currency}`);
    });
  });

  // Compare Engine
  function toggleCompare(id) {
    const idx = state.compareIds.indexOf(id);
    if (idx > -1) {
      state.compareIds.splice(idx, 1);
    } else {
      if (state.compareIds.length >= 3) {
        showToast('You can compare up to 3 machines side-by-side');
        return;
      }
      state.compareIds.push(id);
    }
    renderMachinery();
    renderCompareDock();
  }

  function renderCompareDock() {
    const dock = $('#compareDock');
    const chips = $('#compareChips');
    if (state.compareIds.length === 0) {
      dock.classList.remove('visible');
      return;
    }
    dock.classList.add('visible');
    chips.innerHTML = state.compareIds.map((id) => {
      const m = DATA.machinery.find((x) => x.id === id);
      return `<span class="compare-chip">${m.name.split(' ').slice(0, 2).join(' ')}</span>`;
    }).join('');
  }

  $('#clearCompareBtn').addEventListener('click', () => {
    state.compareIds = [];
    renderMachinery();
    renderCompareDock();
  });

  $('#openCompareModalBtn').addEventListener('click', () => {
    const selected = state.compareIds.map((id) => DATA.machinery.find((m) => m.id === id));
    const cols = `repeat(${selected.length}, minmax(200px, 1fr))`;

    $('#compareModalBody').innerHTML = `
      <div style="display:grid; grid-template-columns:${cols}; gap:1.25rem;">
        ${selected.map((m) => `
          <div style="background:rgba(255,255,255,0.03); border:1px solid var(--border-subtle); border-radius:16px; padding:1.15rem;">
            <img src="${m.image}" alt="${m.name}" style="width:100%; aspect-ratio:16/10; object-fit:cover; border-radius:10px; margin-bottom:0.9rem;" />
            <div class="font-mono" style="font-size:0.68rem; color:var(--accent-gold);">${m.brand}</div>
            <h4 style="font-size:1.05rem; margin:0.2rem 0 1rem;">${m.name}</h4>
            <div style="display:grid; gap:0.55rem; font-size:0.82rem; color:var(--text-secondary);">
              <div><strong style="color:#fff;">Weight:</strong> ${m.details.weight}</div>
              <div><strong style="color:#fff;">Power:</strong> ${m.details.power}</div>
              <div><strong style="color:#fff;">Capacity:</strong> ${m.details.capacity}</div>
              <div><strong style="color:#fff;">Operator:</strong> ${m.details.operatorIncluded}</div>
              <div style="padding-top:0.6rem; border-top:1px solid var(--border-subtle);">
                <div style="color:var(--brand-cyan); font-weight:700;">Rent: ${formatMoney(m.rentDailyLKR)} / day</div>
                <div style="color:var(--accent-gold); font-weight:700;">Buy: ${formatMoney(m.buyPriceLKR, true)}</div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    openOverlay('#compareModal');
  });

  // Quote & Rental Cart Engine
  function addToCart(id, mode) {
    const existing = state.cart.find((item) => item.id === id && item.mode === mode);
    if (existing) {
      if (mode === 'rent') existing.days += 7;
      showToast(`Updated ${mode.toUpperCase()} duration in your Fleet Quote`);
    } else {
      state.cart.push({ id, mode, days: 7, withOperator: true });
      const m = DATA.machinery.find((x) => x.id === id);
      showToast(`Added ${m.name} (${mode.toUpperCase()}) to Fleet Quote`);
    }
    updateCartBadge();
    renderCartDrawer();
  }

  function updateCartBadge() {
    const badge = $('#cartBadge');
    badge.textContent = state.cart.length;
    badge.classList.toggle('visible', state.cart.length > 0);
  }

  function renderCartDrawer() {
    const body = $('#cartDrawerBody');
    const footer = $('#cartDrawerFooter');

    if (state.cart.length === 0) {
      body.innerHTML = `
        <div style="text-align:center; padding:3.5rem 1rem; color:var(--text-secondary);">
          <div style="font-size:2.4rem; margin-bottom:0.75rem;">🚜</div>
          <h4 style="color:#fff; margin-bottom:0.4rem;">No Machinery Selected Yet</h4>
          <p style="font-size:0.88rem;">Add excavators, cranes, dozers, or loaders for Rent or Purchase to generate an instant fleet quote.</p>
        </div>
      `;
      footer.innerHTML = `<button class="btn btn-ghost" data-close-all style="width:100%;">Browse Heavy Fleet</button>`;
      return;
    }

    let grandTotalLKR = 0;

    body.innerHTML = state.cart.map((item, idx) => {
      const m = DATA.machinery.find((x) => x.id === item.id);
      const itemTotal = item.mode === 'rent'
        ? (m.rentDailyLKR * item.days) + (item.withOperator ? 8500 * item.days : 0)
        : m.buyPriceLKR;
      grandTotalLKR += itemTotal;

      return `
        <div style="background:rgba(255,255,255,0.03); border:1px solid var(--border-subtle); border-radius:14px; padding:1rem; margin-bottom:1rem;">
          <div style="display:flex; justify-content:space-between; gap:0.75rem; margin-bottom:0.75rem;">
            <div>
              <span class="font-mono" style="font-size:0.65rem; padding:0.15rem 0.5rem; border-radius:99px; background:${item.mode === 'rent' ? 'rgba(14,165,233,0.2)' : 'rgba(250,204,21,0.2)'}; color:${item.mode === 'rent' ? '#38bdf8' : '#facc15'};">
                ${item.mode === 'rent' ? 'RENTAL' : 'PURCHASE'}
              </span>
              <h4 style="font-size:1rem; margin-top:0.35rem;">${m.name}</h4>
            </div>
            <button data-remove-cart="${idx}" style="color:var(--accent-rose); font-size:0.85rem;">Remove</button>
          </div>

          ${item.mode === 'rent' ? `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem; font-size:0.82rem; margin-bottom:0.75rem;">
              <label style="color:var(--text-secondary);">Duration (Days):
                <input type="number" min="1" max="365" value="${item.days}" data-cart-days="${idx}"
                  style="width:68px; margin-left:6px; padding:0.3rem 0.45rem; border-radius:6px; background:#050810; border:1px solid var(--border-subtle); color:#fff;" />
              </label>
              <label style="display:flex; align-items:center; gap:0.35rem; color:var(--text-secondary); cursor:pointer;">
                <input type="checkbox" ${item.withOperator ? 'checked' : ''} data-cart-op="${idx}" />
                + Operator
              </label>
            </div>
          ` : `<div style="font-size:0.78rem; color:var(--text-secondary); margin-bottom:0.6rem;">Includes full inspection report &amp; warranty options.</div>`}

          <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:0.84rem; padding-top:0.6rem; border-top:1px solid var(--border-subtle);">
            <span style="color:var(--text-muted);">Subtotal</span>
            <strong style="color:#fff;">${formatMoney(itemTotal)}</strong>
          </div>
        </div>
      `;
    }).join('');

    footer.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
        <span class="font-mono" style="font-size:0.78rem; color:var(--text-secondary);">ESTIMATED FLEET TOTAL</span>
        <strong style="font-family:var(--font-display); font-size:1.35rem; color:var(--accent-gold);">${formatMoney(grandTotalLKR)}</strong>
      </div>
      <button class="btn btn-amber" id="dispatchQuoteBtn" style="width:100%;">Dispatch Quote Request to Engineers</button>
    `;

    $$('[data-remove-cart]', body).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cart.splice(Number(btn.dataset.removeCart), 1);
        updateCartBadge();
        renderCartDrawer();
      });
    });

    $$('[data-cart-days]', body).forEach((inp) => {
      inp.addEventListener('change', () => {
        state.cart[Number(inp.dataset.cartDays)].days = Math.max(1, Number(inp.value) || 1);
        renderCartDrawer();
      });
    });

    $$('[data-cart-op]', body).forEach((chk) => {
      chk.addEventListener('change', () => {
        state.cart[Number(chk.dataset.cartOp)].withOperator = chk.checked;
        renderCartDrawer();
      });
    });

    $('#dispatchQuoteBtn').addEventListener('click', () => {
      const summary = state.cart.map((item) => {
        const m = DATA.machinery.find((x) => x.id === item.id);
        return item.mode === 'rent'
          ? `• RENT: ${m.name} (${item.days} days, ${item.withOperator ? 'with operator' : 'dry lease'})`
          : `• BUY: ${m.name} (Outright Purchase)`;
      }).join('\n');

      closeAllOverlays();
      $('#cType').value = state.cart.some((x) => x.mode === 'buy') ? 'Machinery Purchase' : 'Machinery Rental';
      $('#cMessage').value = `Fleet Quote Request (${formatMoney(grandTotalLKR)}):\n${summary}`;
      $('#contact').scrollIntoView({ behavior: 'smooth' });
      showToast('Fleet quote summary loaded into inquiry form!');
    });
  }

  $('#cartOpenBtn').addEventListener('click', () => {
    renderCartDrawer();
    openOverlay('#cartDrawer');
  });

  // ========================================================================
  // 9. INTERACTIVE CONSTRUCTION COST ESTIMATOR
  // ========================================================================
  function updateEstimator() {
    const { ratePerSqft, area, tierMult } = state.estimator;
    const totalLKR = ratePerSqft * area * tierMult;
    const monthsMin = Math.max(6, Math.round(area / 550));
    const monthsMax = monthsMin + 3;

    $('#estAreaReadout').textContent = `${area.toLocaleString('en-US')} sq.ft`;
    $('#estTotalDisplay').textContent = formatMoney(totalLKR, true);
    $('#estTimelineDisplay').textContent = `Est. Delivery: ${monthsMin} – ${monthsMax} Months · Includes In-House Machinery`;

    $('#bdStructure').textContent = formatMoney(totalLKR * 0.42, true);
    $('#bdFinishes').textContent = formatMoney(totalLKR * 0.33, true);
    $('#bdMep').textContent = formatMoney(totalLKR * 0.17, true);
    $('#bdEng').textContent = formatMoney(totalLKR * 0.08, true);
  }

  $$('#estTypeOptions .est-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('#estTypeOptions .est-option').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.estimator.ratePerSqft = Number(btn.dataset.rate);
      state.estimator.typeName = btn.querySelector('strong').textContent;
      updateEstimator();
    });
  });

  $('#estAreaRange').addEventListener('input', (e) => {
    state.estimator.area = Number(e.target.value);
    updateEstimator();
  });

  $$('#estTierOptions .est-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('#estTierOptions .est-option').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.estimator.tierMult = Number(btn.dataset.mult);
      state.estimator.tierName = btn.querySelector('strong').textContent;
      updateEstimator();
    });
  });

  $('#lockEstimateBtn').addEventListener('click', () => {
    const estVal = $('#estTotalDisplay').textContent;
    $('#cType').value = 'BOQ & Site Visit';
    $('#cMessage').value = `Locked Estimate Request:\n• Project Type: ${state.estimator.typeName}\n• Built-Up Area: ${state.estimator.area.toLocaleString()} sq.ft\n• Finish Tier: ${state.estimator.tierName}\n• Estimated Budget: ${estVal}`;
    $('#contact').scrollIntoView({ behavior: 'smooth' });
    showToast('Estimate locked & ready to send!');
  });

  // ========================================================================
  // 10. SRI LANKA RADAR FOOTPRINT MAP
  // ========================================================================
  function renderRegionMap() {
    const pinsGroup = $('#slMapPins');
    const pillsWrap = $('#regionPills');

    pinsGroup.innerHTML = DATA.regions.map((r) => {
      const active = r.id === state.activeRegionId;
      return `
        <g class="map-pin-group" data-region-id="${r.id}">
          <circle class="map-pin-pulse" cx="${r.cx}" cy="${r.cy}" r="${active ? 10 : 7}" />
          <circle cx="${r.cx}" cy="${r.cy}" r="${active ? 6.5 : 4.5}" fill="${active ? '#facc15' : '#38bdf8'}" stroke="#050810" stroke-width="2" />
        </g>
      `;
    }).join('');

    pillsWrap.innerHTML = DATA.regions.map((r) => `
      <button class="filter-pill ${r.id === state.activeRegionId ? 'active' : ''}" data-region-id="${r.id}" style="padding:0.45rem 0.9rem; font-size:0.78rem;">
        ${r.name.split(' ')[0]}
      </button>
    `).join('');

    const current = DATA.regions.find((r) => r.id === state.activeRegionId);
    $('#regionCoords').textContent = current.coords;
    $('#regionName').textContent = current.name;
    $('#regionHighlight').textContent = current.highlight;
    $('#regionProjects').textContent = current.activeProjects;
    $('#regionFleet').textContent = current.fleetUnits;

    $$('[data-region-id]').forEach((el) => {
      el.addEventListener('click', () => {
        state.activeRegionId = el.dataset.regionId;
        renderRegionMap();
      });
    });
  }

  // ========================================================================
  // 11. COMMAND PALETTE (CTRL + K) & OVERLAY MANAGER
  // ========================================================================
  const backdrop = $('#overlayBackdrop');
  const overlays = ['#projectDrawer', '#cartDrawer', '#compareModal', '#cmdModal'];

  function openOverlay(selector) {
    closeAllOverlays(false);
    backdrop.classList.add('open');
    const el = $(selector);
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAllOverlays(restoreScroll = true) {
    backdrop.classList.remove('open');
    overlays.forEach((sel) => {
      const el = $(sel);
      if (el) {
        el.classList.remove('open');
        el.setAttribute('aria-hidden', 'true');
      }
    });
    if (restoreScroll) document.body.style.overflow = '';
  }

  backdrop.addEventListener('click', () => closeAllOverlays());
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close-all]')) closeAllOverlays();
  });

  // Command Palette Items
  function buildCommandItems(query = '') {
    const q = query.trim().toLowerCase();
    const items = [
      { label: 'Toggle CAD Blueprint X-Ray Mode', tag: 'ACTION', run: () => { closeAllOverlays(); toggleBlueprintMode(); } },
      { label: 'Open Live Construction Cost Estimator', tag: 'TOOL', run: () => { closeAllOverlays(); $('#estimator').scrollIntoView({ behavior: 'smooth' }); } },
      { label: 'View Heavy Machinery Rent & Buy Fleet', tag: 'FLEET', run: () => { closeAllOverlays(); $('#machinery').scrollIntoView({ behavior: 'smooth' }); } },
      ...DATA.projects.map((p) => ({
        label: `${p.title} (${p.location})`,
        tag: 'PROJECT',
        run: () => openProjectDrawer(p.id)
      })),
      ...DATA.machinery.map((m) => ({
        label: `${m.name} — Rent / Buy`,
        tag: 'MACHINE',
        run: () => { closeAllOverlays(); $('#machinery').scrollIntoView({ behavior: 'smooth' }); }
      }))
    ];

    const filtered = q ? items.filter((i) => i.label.toLowerCase().includes(q) || i.tag.toLowerCase().includes(q)) : items;
    $('#cmdResults').innerHTML = filtered.map((item, idx) => `
      <button class="cmd-item" data-cmd-idx="${idx}">
        <span>${item.label}</span>
        <span class="kbd-chip">${item.tag}</span>
      </button>
    `).join('') || `<div style="padding:1.5rem; text-align:center; color:var(--text-muted);">No matching command or equipment found.</div>`;

    $$('[data-cmd-idx]').forEach((btn) => {
      btn.addEventListener('click', () => filtered[Number(btn.dataset.cmdIdx)].run());
    });
  }

  $('#cmdOpenBtn').addEventListener('click', () => {
    openOverlay('#cmdModal');
    $('#cmdInput').value = '';
    buildCommandItems('');
    setTimeout(() => $('#cmdInput').focus(), 100);
  });

  $('#cmdInput').addEventListener('input', (e) => buildCommandItems(e.target.value));

  // Global Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      $('#cmdOpenBtn').click();
    } else if (e.key === 'Escape') {
      closeAllOverlays();
    } else if (!inInput && e.key.toLowerCase() === 'b') {
      toggleBlueprintMode();
    }
  });

  // ========================================================================
  // 12. CONTACT FORM & WHATSAPP DISPATCH
  // ========================================================================
  $('#contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#cName').value.trim();
    showToast(`Thank you ${name}! Ekvin Engineering Desk received your inquiry.`);
    e.target.reset();
  });

  $('#whatsappQuickBtn').addEventListener('click', () => {
    const name = $('#cName').value.trim() || 'Client';
    const type = $('#cType').value;
    const msg = $('#cMessage').value.trim() || 'I would like to discuss a construction project / machinery rental.';
    const text = encodeURIComponent(`Hello Ekvin Construction!\nName: ${name}\nInquiry: ${type}\n\n${msg}`);
    window.open(`https://wa.me/94778904422?text=${text}`, '_blank', 'noopener');
  });

  // ========================================================================
  // INITIALIZE ALL MODULES
  // ========================================================================
  renderProjects();
  renderMachinery();
  updateEstimator();
  renderRegionMap();
});
