/* ==========================================================================
   EDUKONECT EDUCATION CONSULTANCY - INTERACTIVE BEHAVIOUR & DYNAMIC RENDERING
   Pure Vanilla JavaScript (works over HTTP/HTTPS and file://)
   ========================================================================== */
(function () {
  "use strict";

  const DATA = window.VE_DATA || {};

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }
  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function waLink(msg) {
    const num = (DATA.brand && DATA.brand.whatsappNumber) || "9235006155";
    return msg ? `https://wa.me/${num}?text=${encodeURIComponent(msg)}` : `https://wa.me/${num}`;
  }

  /* ------------------------------------------------------------------------
     1. HEADER, MOBILE MENU, DROPDOWNS & SCROLL STATE
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const nav = qs(".ca-nav");
    if (!nav) return;

    window.addEventListener("scroll", () => {
      nav.classList.toggle("scrolled", window.scrollY > 12);
      const topBtn = qs("#scrollTopBtn");
      if (topBtn) topBtn.classList.toggle("is-visible", window.scrollY > 360);
    }, { passive: true });

    const menuBtn = qs("#mobileMenuBtn");
    const mobilePanel = qs("#mobileNavPanel");
    if (menuBtn && mobilePanel) {
      menuBtn.addEventListener("click", () => {
        const open = mobilePanel.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
    }

    // Dropdown toggle for click / touch
    qsa(".n-nav-item").forEach((item) => {
      const trigger = qs(".n-link", item);
      const drop = qs(".n-dropdown", item);
      if (!trigger || !drop) return;
      trigger.addEventListener("click", (e) => {
        if (trigger.tagName === "BUTTON" || window.innerWidth < 1024) {
          e.preventDefault();
          const wasOpen = item.classList.contains("open");
          qsa(".n-nav-item.open").forEach((o) => o.classList.remove("open"));
          if (!wasOpen) item.classList.add("open");
        }
      });
    });

    // Mobile accordion submenus
    qsa(".n-mobile-group-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const grp = btn.closest(".n-mobile-group");
        if (grp) grp.classList.toggle("open");
      });
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".n-nav-item")) {
        qsa(".n-nav-item.open").forEach((o) => o.classList.remove("open"));
      }
    });

    const scrollTopBtn = qs("#scrollTopBtn");
    if (scrollTopBtn) {
      scrollTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. FULL-SCREEN SEARCH OVERLAY (.ca-so)
     ------------------------------------------------------------------------ */
  function initSearchOverlay() {
    const overlay = qs("#veSearchOverlay");
    if (!overlay) return;

    const input = qs("#veSearchInput", overlay);
    const resultsBox = qs("#veSearchResults", overlay);
    const openers = qsa("[data-open-search]");
    const closeBtn = qs("#veSearchClose", overlay);

    function openSearch() {
      overlay.classList.add("is-open");
      document.body.style.overflow = "hidden";
      renderResults(input ? input.value : "");
      setTimeout(() => input && input.focus(), 60);
    }

    function closeSearch() {
      overlay.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    openers.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        openSearch();
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeSearch);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay.classList.contains("is-open")) closeSearch();
    });

    function renderResults(query) {
      if (!resultsBox) return;
      const q = (query || "").trim().toLowerCase();
      const courses = (DATA.courses || []).filter((c) => {
        if (!q) return c.popular;
        return (
          c.name.toLowerCase().includes(q) ||
          (c.shortName || "").toLowerCase().includes(q) ||
          c.group.toLowerCase().includes(q) ||
          c.path.toLowerCase().includes(q) ||
          c.eligibility.toLowerCase().includes(q) ||
          (c.feeNote || "").toLowerCase().includes(q)
        );
      }).slice(0, 8);

      const guides = (DATA.guides || []).filter((g) => {
        if (!q) return false;
        return g.title.toLowerCase().includes(q) || g.summary.toLowerCase().includes(q);
      }).slice(0, 4);

      const colleges = (DATA.colleges || []).filter((col) => {
        if (!q) return false;
        return col.toLowerCase().includes(q);
      }).slice(0, 6);

      let html = "";

      if (courses.length) {
        html += `<div class="so__card">
          <div class="so__card-title">${q ? "Matching Courses" : "Popular Courses at Edukonect"}</div>
          ${courses.map((c) => `
            <a class="so__row" href="course-detail.html?course=${encodeURIComponent(c.slug)}">
              <div>
                <div class="so__row-text">${escapeHtml(c.name)}</div>
                <div class="so__row-sub">${escapeHtml(c.duration)} • ${escapeHtml(c.eligibility)}</div>
              </div>
              <span class="so__row-cat">${escapeHtml(c.group)}</span>
            </a>`).join("")}
        </div>`;
      }

      if (guides.length) {
        html += `<div class="so__card">
          <div class="so__card-title">Admission Guides</div>
          ${guides.map((g) => `
            <a class="so__row" href="admission-guides.html#${escapeHtml(g.id)}">
              <div>
                <div class="so__row-text">${escapeHtml(g.title)}</div>
                <div class="so__row-sub">${escapeHtml(g.summary)}</div>
              </div>
              <span class="so__row-cat">Guide</span>
            </a>`).join("")}
        </div>`;
      }

      if (colleges.length) {
        html += `<div class="so__card">
          <div class="so__card-title">Guided Colleges & Institutes</div>
          ${colleges.map((col) => `
            <a class="so__row" href="registration.html?college=${encodeURIComponent(col)}">
              <div>
                <div class="so__row-text">${escapeHtml(col)}</div>
                <div class="so__row-sub">Click to enquire or register for admission guidance</div>
              </div>
              <span class="so__row-cat">College</span>
            </a>`).join("")}
        </div>`;
      }

      if (!html) {
        html = `<div class="so__card">
          <div class="so__card-title">No exact match found</div>
          <p style="font-size:14px;color:#4b5563;margin-bottom:12px;">Try searching for GNM, ANM, B.Sc Nursing, D.Pharm, B.Tech, BCA, MBA, Law, or contact our counselling desk directly.</p>
          <a href="${waLink("Hello Edukonect Education Consultancy, I need course guidance for: " + query)}" target="_blank" rel="noopener noreferrer" class="btn-primary">Ask on WhatsApp</a>
        </div>`;
      }

      resultsBox.innerHTML = html;
    }

    if (input) {
      input.addEventListener("input", () => renderResults(input.value));
    }
  }

  /* ------------------------------------------------------------------------
     3. HERO SHOWCASE CAROUSEL
     ------------------------------------------------------------------------ */
  function initHeroCarousel() {
    const root = qs("#heroCarousel");
    if (!root) return;

    const strip = qs(".carousel-strip", root);
    const slides = qsa(".carousel-slide", root);
    const dots = qsa(".carousel-dot", root);
    const thumbs = qsa(".thumb-item", root);
    const prevBtn = qs(".carousel-arrow-left", root);
    const nextBtn = qs(".carousel-arrow-right", root);
    const countEl = qs("#heroSlideIndex", root);
    const progressEl = qs(".progress-bar", root);

    if (!strip || slides.length === 0) return;

    let current = 0;
    const total = slides.length;
    const DURATION = 5500;
    let progress = 0;
    let paused = false;
    let timer = null;

    function goTo(index) {
      current = (index + total) % total;
      strip.style.transform = `translateX(-${current * 100}%)`;
      slides.forEach((s, i) => s.setAttribute("aria-hidden", String(i !== current)));
      dots.forEach((d, i) => d.classList.toggle("active", i === current));
      thumbs.forEach((t, i) => t.classList.toggle("active", i === current));
      if (countEl) countEl.textContent = String(current + 1).padStart(2, "0");
      progress = 0;
      if (progressEl) progressEl.style.width = "0%";
    }

    function startTicker() {
      clearInterval(timer);
      timer = setInterval(() => {
        if (paused) return;
        progress += 100;
        if (progressEl) progressEl.style.width = `${Math.min(100, (progress / DURATION) * 100)}%`;
        if (progress >= DURATION) goTo(current + 1);
      }, 100);
    }

    if (prevBtn) prevBtn.addEventListener("click", () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goTo(current + 1));
    dots.forEach((d, i) => d.addEventListener("click", () => goTo(i)));
    thumbs.forEach((t, i) => t.addEventListener("click", () => goTo(i)));

    root.addEventListener("mouseenter", () => { paused = true; });
    root.addEventListener("mouseleave", () => { paused = false; });

    // Touch swipe support
    let startX = 0;
    root.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", (e) => {
      const diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 45) goTo(diff < 0 ? current + 1 : current - 1);
    }, { passive: true });

    goTo(0);
    startTicker();
  }

  /* ------------------------------------------------------------------------
     4. POPULAR COURSES & ALL COURSES CARD RENDERING + FILTERING
     ------------------------------------------------------------------------ */
  function buildCourseCardHtml(course) {
    return `
      <article class="cc-card" data-group="${escapeHtml(course.tabGroup)}" data-category="${escapeHtml(course.group)}">
        <div class="cc-header">
          <div class="cc-header-inner">
            <div class="cc-logo-wrap">
              <img src="${escapeHtml(course.cardImage || course.image)}" alt="${escapeHtml(course.name)} - Edukonect" loading="lazy">
            </div>
            <div style="flex:1;min-width:0;">
              <a href="course-detail.html?course=${encodeURIComponent(course.slug)}">
                <h3 class="cc-name">${escapeHtml(course.name)}</h3>
              </a>
              <p class="cc-location">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                ${escapeHtml(course.duration)}
              </p>
            </div>
          </div>
        </div>
        <div class="cc-tags">
          <div class="cc-tag-row">
            <span class="cc-cert">${escapeHtml(course.group)}</span>
            <span class="cc-inst-tag">${escapeHtml(course.level)}</span>
          </div>
          <p class="cc-desc">${escapeHtml(course.description)}</p>
          <p style="font-size:0.78rem;color:#314158;font-weight:600;margin-top:auto;">
            पात्रता: ${escapeHtml(course.eligibility)}
          </p>
        </div>
        <div class="cc-actions">
          <a href="pricing.html" class="cc-action-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12"/><path d="M6 8h12"/><path d="m6 13 8.5 8"/><path d="M6 13h3"/><path d="M9 13c6.667 0 6.667-10 0-10"/></svg>
            ${escapeHtml(course.feeNote)}
          </a>
          <a href="${waLink("Hello Edukonect Education Consultancy, please share admission details for " + course.name)}" target="_blank" rel="noopener noreferrer" class="cc-action-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            WhatsApp
          </a>
        </div>
        <div class="cc-ctas">
          <a class="cc-btn-primary" href="course-detail.html?course=${encodeURIComponent(course.slug)}">डिटेल्स देखें</a>
          <a class="cc-btn-apply" href="registration.html?course=${encodeURIComponent(course.name)}">रजिस्ट्रेशन करें</a>
        </div>
      </article>
    `;
  }

  function initHomePopularCourses() {
    const grid = qs("#homeCoursesGrid");
    const tabsWrap = qs("#homeCoursesTabs");
    if (!grid || !DATA.courses) return;

    const featuredSlugs = ["gnm", "bsc-nursing", "anm", "dpharma", "polytechnic", "btech", "bsc-agriculture", "mba", "law"];
    const featured = DATA.courses.filter((c) => featuredSlugs.includes(c.slug));

    function render(filterKey) {
      const list = filterKey === "all"
        ? featured
        : DATA.courses.filter((c) => c.tabGroup === filterKey).slice(0, 6);
      grid.innerHTML = list.map(buildCourseCardHtml).join("");
    }

    if (tabsWrap) {
      qsa(".cs-tab", tabsWrap).forEach((btn) => {
        btn.addEventListener("click", () => {
          qsa(".cs-tab", tabsWrap).forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          render(btn.getAttribute("data-filter") || "all");
        });
      });
    }

    render("all");
  }

  function initAllCoursesPage() {
    const grid = qs("#allCoursesGrid");
    if (!grid || !DATA.courses) return;

    const tabsWrap = qs("#allCoursesTabs");
    const searchInput = qs("#allCoursesSearch");
    const countLabel = qs("#allCoursesCount");
    let activeGroup = new URLSearchParams(window.location.search).get("category") || "all";

    if (tabsWrap) {
      qsa(".cs-tab", tabsWrap).forEach((btn) => {
        const g = btn.getAttribute("data-group");
        btn.classList.toggle("active", g === activeGroup);
        btn.addEventListener("click", () => {
          activeGroup = g;
          qsa(".cs-tab", tabsWrap).forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          render();
        });
      });
    }

    function render() {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const filtered = DATA.courses.filter((c) => {
        const groupOk = activeGroup === "all" || c.group === activeGroup;
        const qOk = !q ||
          c.name.toLowerCase().includes(q) ||
          (c.shortName || "").toLowerCase().includes(q) ||
          c.group.toLowerCase().includes(q) ||
          c.eligibility.toLowerCase().includes(q) ||
          (c.feeNote || "").toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q);
        return groupOk && qOk;
      });
      if (countLabel) countLabel.textContent = `${filtered.length} Courses Available`;
      if (filtered.length === 0) {
        grid.innerHTML = `<div class="info-card" style="grid-column:1/-1;text-align:center;">
          <h3 style="color:var(--navy);margin-bottom:8px;">No matching course found</h3>
          <p style="color:var(--slate-600);margin-bottom:14px;">कृपया कोई अन्य कोर्स नाम खोजें या सही मार्गदर्शन के लिए Edukonect Education Consultancy से संपर्क करें।</p>
          <a href="${waLink("Hello Edukonect Education Consultancy, I need course guidance")}" target="_blank" rel="noopener noreferrer" class="btn-primary">WhatsApp Counselling</a>
        </div>`;
      } else {
        grid.innerHTML = filtered.map(buildCourseCardHtml).join("");
      }
    }

    if (searchInput) searchInput.addEventListener("input", render);
    render();
  }

  /* ------------------------------------------------------------------------
     5. COURSE CATEGORIES SECTION ON HOMEPAGE
     ------------------------------------------------------------------------ */
  function initCategoriesGrid() {
    const grid = qs("#homeCategoriesGrid");
    if (!grid || !DATA.categories || !DATA.courses) return;

    grid.innerHTML = DATA.categories.map((cat, idx) => {
      const courseChips = cat.courses.map((slug) => {
        const c = DATA.courses.find((item) => item.slug === slug);
        if (!c) return "";
        return `<a class="cf-exam-chip" href="course-detail.html?course=${encodeURIComponent(c.slug)}">${escapeHtml(c.shortName)}</a>`;
      }).join("");

      const btnClass = idx % 2 === 0 ? "cf-card-btn-navy" : "cf-card-btn-gold";
      return `
        <div class="cf-card">
          <div class="cf-card-shimmer"></div>
          <span class="cf-badge ${escapeHtml(cat.badgeClass)}">${escapeHtml(cat.badge)}</span>
          <div style="display:flex;align-items:flex-start;gap:14px;margin-bottom:12px;padding-right:64px;">
            <div class="cf-icon-box">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
            </div>
            <div>
              <h3 class="cf-card-title">${escapeHtml(cat.title)}</h3>
            </div>
          </div>
          <p class="cf-card-sub">${escapeHtml(cat.subtitle)}</p>
          <div class="cf-exam-chips">${courseChips}</div>
          <a class="${btnClass}" href="courses.html?category=${encodeURIComponent(cat.id)}">
            Explore ${escapeHtml(cat.title)}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
        </div>
      `;
    }).join("");
  }

  /* ------------------------------------------------------------------------
     6. INTERACTIVE SMART COURSE FINDER (HOMEPAGE & COURSE-FINDER PAGE)
     ------------------------------------------------------------------------ */
  function initCourseFinder(containerId, enableCompare) {
    const root = qs(containerId);
    if (!root || !DATA.courses) return;

    const qualSelect = qs("[data-finder-qual]", root);
    const interestSelect = qs("[data-finder-interest]", root);
    const searchInput = qs("[data-finder-search]", root);
    const resultsWrap = qs("[data-finder-results]", root);
    const countBadge = qs("[data-finder-count]", root);
    const compareBar = qs("[data-compare-bar]");
    const compareList = new Set();

    const params = new URLSearchParams(window.location.search);
    const preQual = params.get("qualification");
    if (preQual && qualSelect) {
      const normalized = preQual === "nursing-qualified" ? "nursing-qualified" : preQual;
      if (Array.from(qualSelect.options).some((o) => o.value === normalized)) {
        qualSelect.value = normalized;
      }
    }

    function render() {
      const qual = qualSelect ? qualSelect.value : "all";
      const interest = interestSelect ? interestSelect.value : "all";
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();

      const matches = DATA.courses.filter((c) => {
        const qualOk = qual === "all" ||
          c.qualifications.includes(qual) ||
          (qual === "nursing-qualified" && (c.qualifications.includes("nursing-professional") || c.qualifications.includes("nursing-graduate")));
        const intOk = interest === "all" || c.interests.includes(interest);
        const searchOk = !q || c.name.toLowerCase().includes(q) || (c.shortName || "").toLowerCase().includes(q) || c.group.toLowerCase().includes(q) || c.path.toLowerCase().includes(q) || (c.feeNote || "").toLowerCase().includes(q);
        return qualOk && intOk && searchOk;
      });

      if (countBadge) countBadge.textContent = `${matches.length} Matching Courses`;

      if (!resultsWrap) return;
      if (matches.length === 0) {
        resultsWrap.innerHTML = `<div style="padding:32px;text-align:center;">
          <p style="font-weight:700;color:var(--navy);margin-bottom:8px;">No exact match found for selected filters</p>
          <p style="font-size:0.88rem;color:var(--slate-500);margin-bottom:14px;">Reset filters to view all 28 courses or chat with our Edukonect counselling team.</p>
          <a href="${waLink("Hello Edukonect Education Consultancy, please suggest courses matching my qualification.")}" target="_blank" rel="noopener noreferrer" class="btn-primary">Ask Counsellor on WhatsApp</a>
        </div>`;
        return;
      }

      resultsWrap.innerHTML = matches.map((c, idx) => `
        <div class="cp-result-item">
          <div class="cp-result-left">
            <div class="cp-result-num">${idx + 1}</div>
            <div>
              <div class="cp-result-name">${escapeHtml(c.name)} <span style="font-weight:500;font-size:0.82rem;color:#62748e;">(${escapeHtml(c.level)})</span></div>
              <div class="cp-result-meta">${escapeHtml(c.group)} • ${escapeHtml(c.duration)} • ${escapeHtml(c.feeNote)}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
            ${enableCompare ? `<button type="button" class="n-ghost" data-compare-toggle="${escapeHtml(c.slug)}" style="color:var(--navy);border-color:rgba(13,27,62,0.22);font-size:12px;padding:6px 12px;">${compareList.has(c.slug) ? "Selected ✓" : "+ Compare"}</button>` : ""}
            <a href="course-detail.html?course=${encodeURIComponent(c.slug)}" class="cc-btn-primary" style="padding:8px 14px;flex:none;">View Course</a>
          </div>
        </div>
      `).join("");

      if (enableCompare) {
        qsa("[data-compare-toggle]", resultsWrap).forEach((btn) => {
          btn.addEventListener("click", () => {
            const slug = btn.getAttribute("data-compare-toggle");
            if (compareList.has(slug)) compareList.delete(slug);
            else if (compareList.size < 3) compareList.add(slug);
            render();
            renderCompare();
          });
        });
      }
    }

    function renderCompare() {
      if (!compareBar) return;
      if (compareList.size === 0) {
        compareBar.innerHTML = `<p style="font-size:0.88rem;color:var(--slate-500);">Select up to 3 courses above using <strong>+ Compare</strong> to view duration, eligibility & fee side-by-side.</p>`;
        return;
      }
      const items = Array.from(compareList).map((s) => DATA.courses.find((c) => c.slug === s)).filter(Boolean);
      compareBar.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <strong style="color:var(--navy);">Course Comparison (${items.length}/3)</strong>
          <button type="button" id="clearCompareBtn" style="background:none;border:none;color:#dc2626;font-weight:600;cursor:pointer;font-size:0.84rem;">Clear Comparison</button>
        </div>
        <div class="fee-table-wrap">
          <table class="fee-table" style="min-width:520px;">
            <thead><tr><th>Course</th><th>Category</th><th>Duration</th><th>Eligibility</th><th>Fee Info</th></tr></thead>
            <tbody>
              ${items.map((c) => `<tr>
                <td><strong><a href="course-detail.html?course=${encodeURIComponent(c.slug)}">${escapeHtml(c.name)}</a></strong></td>
                <td>${escapeHtml(c.group)}</td>
                <td>${escapeHtml(c.duration)}</td>
                <td>${escapeHtml(c.eligibility)}</td>
                <td>${escapeHtml(c.feeNote)}</td>
              </tr>`).join("")}
            </tbody>
          </table>
        </div>`;
      const clr = qs("#clearCompareBtn");
      if (clr) clr.addEventListener("click", () => { compareList.clear(); render(); renderCompare(); });
    }

    if (qualSelect) qualSelect.addEventListener("change", render);
    if (interestSelect) interestSelect.addEventListener("change", render);
    if (searchInput) searchInput.addEventListener("input", render);
    render();
    if (enableCompare) renderCompare();
  }

  /* ------------------------------------------------------------------------
     7. COURSE DETAIL PAGE RENDERER (course-detail.html?course=gnm)
     ------------------------------------------------------------------------ */
  function initCourseDetailPage() {
    const host = qs("#courseDetailHost");
    if (!host || !DATA.courses) return;

    const params = new URLSearchParams(window.location.search);
    const slug = (params.get("course") || "gnm").toLowerCase();
    const course = DATA.courses.find((c) => c.slug === slug) || DATA.courses[0];

    document.title = `${course.name} Admission Guidance | Edukonect Education Consultancy`;
    const breadcrumbTitle = qs("#courseBreadcrumbName");
    const heroTitle = qs("#courseHeroTitle");
    const heroDesc = qs("#courseHeroDesc");
    if (breadcrumbTitle) breadcrumbTitle.textContent = course.name;
    if (heroTitle) heroTitle.textContent = `${course.name} Admission Guidance`;
    if (heroDesc) heroDesc.textContent = course.description;

    const relatedCourses = DATA.courses.filter((c) => c.group === course.group && c.slug !== course.slug).slice(0, 4);

    host.innerHTML = `
      <div class="info-grid-2" style="margin-bottom:28px;">
        <div class="info-card" style="padding:0;overflow:hidden;">
          <img src="${escapeHtml(course.image)}" alt="${escapeHtml(course.name)}" style="width:100%;height:300px;object-fit:cover;">
          <div style="padding:22px;">
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
              <span class="cc-cert">${escapeHtml(course.group)}</span>
              <span class="cc-inst-tag">${escapeHtml(course.level)}</span>
              <span class="cc-inst-tag">${escapeHtml(course.duration)}</span>
            </div>
            <h2 style="font-family:'Playfair Display',serif;font-size:1.5rem;color:var(--navy);margin-bottom:10px;">${escapeHtml(course.name)} — Quick Highlights</h2>
            <p style="font-size:0.92rem;color:var(--slate-600);margin-bottom:8px;"><strong>Eligibility:</strong> ${escapeHtml(course.eligibility)}</p>
            <p style="font-size:0.92rem;color:var(--slate-600);margin-bottom:8px;">${/^Total Fees:/i.test(course.feeNote) ? `<strong>${escapeHtml(course.feeNote)}</strong>` : `<strong>Fee Indication:</strong> ${escapeHtml(course.feeNote)}`}</p>
            <p style="font-size:0.92rem;color:var(--slate-600);margin-bottom:16px;"><strong>Career Focus:</strong> ${escapeHtml(course.path)}</p>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <span class="fc-badge-free" style="padding:3px 10px;font-size:0.68rem;">★ FREE COUNSELLING AVAILABLE</span>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <a href="registration.html?course=${encodeURIComponent(course.name)}" class="fc-cta-btn" style="padding:11px 20px;font-size:0.86rem;">GET FREE COUNSELLING →</a>
              <a href="${waLink("Hello Edukonect Education Consultancy, please share admission details, colleges & fees for " + course.name)}" target="_blank" rel="noopener noreferrer" class="btn-ghost" style="color:var(--navy);border-color:var(--navy);">WhatsApp Counselling</a>
            </div>
          </div>
        </div>

        <div class="info-card">
          <h2 style="font-family:'Playfair Display',serif;font-size:1.45rem;color:var(--navy);margin-bottom:14px;">Course Overview & Admission Process</h2>
          ${course.overview.map((p) => `<p style="color:var(--slate-600);font-size:0.94rem;margin-bottom:12px;line-height:1.68;">${escapeHtml(p)}</p>`).join("")}
          <h3 style="font-size:1.05rem;font-weight:700;color:var(--navy);margin:18px 0 10px;">Key Subjects / Training Areas</h3>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px;">
            ${course.subjects.map((s) => `<span class="cf-exam-chip">${escapeHtml(s)}</span>`).join("")}
          </div>
          <h3 style="font-size:1.05rem;font-weight:700;color:var(--navy);margin:16px 0 10px;">Career Pathways</h3>
          <ul class="cg-checklist" style="margin-bottom:0;">
            ${course.careers.map((car) => `<li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>${escapeHtml(car)}</li>`).join("")}
          </ul>
        </div>
      </div>

      <div class="info-grid-2" style="margin-bottom:28px;">
        <div class="info-card">
          <h3 style="font-family:'Playfair Display',serif;font-size:1.25rem;color:var(--navy);margin-bottom:12px;">Common Documents Required</h3>
          <ul class="cg-checklist" style="margin-bottom:12px;">
            <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>10th & 12th Marksheet and Certificate (Graduation marksheet for PG)</li>
            <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>Aadhaar Card or Valid Government ID Proof</li>
            <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>Recent Passport-size Photographs & Signature</li>
            <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>Transfer Certificate (TC) / Migration / Caste / Income Certificate (if applicable)</li>
          </ul>
          <a href="admission-guides.html#documents-checklist" style="color:#a97820;font-weight:700;font-size:0.88rem;">Open Full Document Checklist →</a>
        </div>

        <div class="info-card">
          <h3 style="font-family:'Playfair Display',serif;font-size:1.25rem;color:var(--navy);margin-bottom:12px;">एडमिशन से पहले जानकारी की पुष्टि करें</h3>
          <p style="font-size:0.9rem;color:var(--slate-600);line-height:1.65;margin-bottom:12px;">
            कॉलेज से मौजूदा सत्र की संबद्धता, संबंधित नियामक की स्वीकृति (UGC / INC / PCI / AICTE जहाँ लागू हो), कुल फीस और प्रवेश नियम लिखित में माँगें। Edukonect Education Consultancy प्रवेश मार्गदर्शन एवं प्रक्रिया सहायता प्रदान करता है — कोई "guarantee" दावा नहीं करता।
          </p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a href="tel:9580001268" class="cc-btn-primary" style="flex:none;padding:9px 16px;">Call 9580001268</a>
            <a href="https://wa.me/9235006155" target="_blank" rel="noopener noreferrer" class="cc-btn-apply" style="flex:none;padding:9px 16px;">WhatsApp 9235006155</a>
          </div>
        </div>
      </div>

      ${course.faqs && course.faqs.length ? `
        <div class="info-card" style="margin-bottom:28px;">
          <h3 style="font-family:'Playfair Display',serif;font-size:1.35rem;color:var(--navy);margin-bottom:14px;">Frequently Asked Questions — ${escapeHtml(course.name)}</h3>
          <div class="faq-list" style="margin:0;max-width:100%;">
            ${course.faqs.map((f, i) => `
              <div class="faq-item ${i === 0 ? "open" : ""}">
                <button type="button" class="faq-question">
                  <span>${escapeHtml(f.q)}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                <div class="faq-answer"><div class="faq-answer-inner">${escapeHtml(f.a)}</div></div>
              </div>
            `).join("")}
          </div>
        </div>` : ""}

      ${relatedCourses.length ? `
        <div>
          <h3 style="font-family:'Playfair Display',serif;font-size:1.35rem;color:var(--navy);margin-bottom:14px;">Related Courses in ${escapeHtml(course.group)}</h3>
          <div class="cs-grid" style="margin-top:0;">
            ${relatedCourses.map(buildCourseCardHtml).join("")}
          </div>
        </div>` : ""}
    `;

    initFaqAccordions(host);
  }

  /* ------------------------------------------------------------------------
     8. STUDENT REVIEWS CAROUSEL & REVIEWS FILTER PAGE
     ------------------------------------------------------------------------ */
  function initReviewsSpotlight() {
    const card = qs("#testiSpotlightCard");
    const pillsWrap = qs("#testiAvatarPills");
    if (!card || !DATA.reviews) return;

    const spotlight = DATA.reviews.slice(0, 8);
    let idx = 0;

    function render() {
      const r = spotlight[idx];
      qs("#testiQuote", card).textContent = `“${r.quote}”`;
      qs("#testiAvatar", card).textContent = r.initials;
      qs("#testiName", card).textContent = r.name;
      qs("#testiMeta", card).textContent = `${r.course} • ${r.city} • ${r.tag}`;
      if (pillsWrap) {
        qsa(".avatar-pill", pillsWrap).forEach((p, i) => p.classList.toggle("active-av", i === idx));
      }
    }

    if (pillsWrap) {
      pillsWrap.innerHTML = spotlight.map((r, i) =>
        `<button type="button" class="avatar-pill ${i === 0 ? "active-av" : ""}" aria-label="${escapeHtml(r.name)}">${escapeHtml(r.initials)}</button>`
      ).join("");
      qsa(".avatar-pill", pillsWrap).forEach((p, i) => {
        p.addEventListener("click", () => { idx = i; render(); });
      });
    }

    const prevBtn = qs("#testiPrevBtn");
    const nextBtn = qs("#testiNextBtn");
    if (prevBtn) prevBtn.addEventListener("click", () => { idx = (idx - 1 + spotlight.length) % spotlight.length; render(); });
    if (nextBtn) nextBtn.addEventListener("click", () => { idx = (idx + 1) % spotlight.length; render(); });

    render();
  }

  function initReviewsGridPage() {
    const grid = qs("#allReviewsGrid");
    const tabs = qs("#reviewsFilterTabs");
    if (!grid || !DATA.reviews) return;

    function render(filter) {
      const list = filter === "all"
        ? DATA.reviews
        : DATA.reviews.filter((r) => r.course.toLowerCase().includes(filter.toLowerCase()));
      grid.innerHTML = list.map((r) => `
        <article class="info-card" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <span class="cc-cert">${escapeHtml(r.course)}</span>
            <span style="color:#fb923c;font-size:0.85rem;">★★★★★</span>
          </div>
          <p style="font-family:'Lora',serif;font-style:italic;color:var(--slate-700);font-size:0.96rem;line-height:1.6;">“${escapeHtml(r.quote)}”</p>
          <div style="display:flex;align-items:center;gap:10px;margin-top:auto;">
            <div class="testi-avatar" style="width:40px;height:40px;font-size:0.88rem;border-radius:10px;">${escapeHtml(r.initials)}</div>
            <div>
              <strong style="font-size:0.9rem;color:var(--navy);display:block;">${escapeHtml(r.name)}</strong>
              <span style="font-size:0.78rem;color:var(--slate-500);">${escapeHtml(r.city)}</span>
            </div>
          </div>
        </article>
      `).join("");
    }

    if (tabs) {
      qsa(".cs-tab", tabs).forEach((btn) => {
        btn.addEventListener("click", () => {
          qsa(".cs-tab", tabs).forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          render(btn.getAttribute("data-review-filter") || "all");
        });
      });
    }
    render("all");
  }

  /* ------------------------------------------------------------------------
     9. GALLERY LIGHTBOX & FAQ ACCORDION
     ------------------------------------------------------------------------ */
  function initGalleryLightbox() {
    const modal = qs("#galleryLightbox");
    const imgEl = qs("#lightboxImg");
    const capEl = qs("#lightboxCaption");
    const closeBtn = qs("#lightboxClose");
    const items = qsa("[data-lightbox-src]");
    if (!modal || !items.length) return;

    items.forEach((item) => {
      item.addEventListener("click", () => {
        if (imgEl) imgEl.src = item.getAttribute("data-lightbox-src");
        if (imgEl) imgEl.alt = item.getAttribute("data-lightbox-caption") || "Edukonect Education Consultancy";
        if (capEl) capEl.textContent = item.getAttribute("data-lightbox-caption") || "";
        modal.classList.add("is-open");
      });
    });

    function close() { modal.classList.remove("is-open"); }
    if (closeBtn) closeBtn.addEventListener("click", close);
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("is-open")) close(); });
  }

  function initFaqAccordions(scope = document) {
    qsa(".faq-question", scope).forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        if (!item) return;
        const wasOpen = item.classList.contains("open");
        qsa(".faq-item", item.parentElement).forEach((x) => x.classList.remove("open"));
        if (!wasOpen) item.classList.add("open");
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. PRICING TABLE & REGISTRATION POPULATE + FORM VALIDATION
     ------------------------------------------------------------------------ */
  function initPricingTable() {
    const tbody = qs("#pricingTableBody");
    const search = qs("#pricingSearch");
    if (!tbody || !DATA.fees) return;

    function render() {
      const q = (search ? search.value : "").trim().toLowerCase();
      const rows = DATA.fees.filter((f) => {
        if (!q) return true;
        const qNorm = q.replace(/\s+/g, "");
        return (
          f.course.toLowerCase().includes(q) ||
          f.course.toLowerCase().replace(/\s+/g, "").includes(qNorm) ||
          f.eligibility.toLowerCase().includes(q) ||
          f.fee.toLowerCase().includes(q)
        );
      });
      tbody.innerHTML = rows.map((f) => `
        <tr>
          <td>${f.sno}</td>
          <td><strong>${escapeHtml(f.course)}</strong></td>
          <td>${escapeHtml(f.duration)}</td>
          <td>${escapeHtml(f.eligibility)}</td>
          <td><span class="cc-inst-tag">${escapeHtml(f.fee)}</span></td>
          <td><a href="registration.html?course=${encodeURIComponent(f.course)}" style="color:var(--navy);font-weight:700;">Apply →</a></td>
        </tr>
      `).join("");
    }
    if (search) search.addEventListener("input", render);
    render();
  }

  function initGuidedCollegesSelect() {
    const collegeSel = qs("#regCollege");
    const distSel = qs("#regDistrict");
    const courseSel = qs("#regCourse");
    const params = new URLSearchParams(window.location.search);

    if (collegeSel && DATA.colleges) {
      DATA.colleges.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        collegeSel.appendChild(opt);
      });
      const preCol = params.get("college");
      if (preCol) collegeSel.value = preCol;
    }

    if (distSel && DATA.districts) {
      DATA.districts.forEach((d) => {
        const opt = document.createElement("option");
        opt.value = d;
        opt.textContent = d;
        distSel.appendChild(opt);
      });
    }

    if (courseSel && DATA.courses) {
      DATA.courses.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c.name;
        opt.textContent = `${c.name} (${c.group})`;
        courseSel.appendChild(opt);
      });
      const preCourse = params.get("course");
      if (preCourse) {
        const match = Array.from(courseSel.options).find((o) =>
          o.value.toLowerCase().includes(preCourse.toLowerCase())
        );
        if (match) courseSel.value = match.value;
      }
    }
  }

  function validateField(input, condition) {
    const wrap = input.closest(".f-field");
    if (!wrap) return condition;
    wrap.classList.toggle("has-error", !condition);
    return condition;
  }

  function initForms() {
    // 1. Contact / Counselling Enquiry Form
    qsa(".ve-enquiry-form").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameEl = qs("[name='student_name']", form);
        const phoneEl = qs("[name='mobile']", form);
        const courseEl = qs("[name='course']", form);
        const emailEl = qs("[name='email']", form);
        const msgEl = qs("[name='message']", form);
        const successBox = qs(".form-success-box", form);

        const cleanPhone = (phoneEl.value || "").replace(/\D/g, "");
        const emailVal = (emailEl ? emailEl.value : "").trim();

        const okName = validateField(nameEl, (nameEl.value || "").trim().length >= 2);
        const okPhone = validateField(phoneEl, /^[6-9]\d{9}$/.test(cleanPhone));
        const okCourse = validateField(courseEl, (courseEl.value || "").trim().length >= 2);
        const okEmail = !emailVal || validateField(emailEl, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal));

        if (!(okName && okPhone && okCourse && okEmail)) return;

        const summaryMsg = `नमस्ते Edukonect Education Consultancy, मेरा नाम ${(nameEl.value || "").trim()} है। मोबाइल: ${cleanPhone}। मुझे ${(courseEl.value || "").trim()} कोर्स के बारे में काउंसलिंग चाहिए। ${msgEl && msgEl.value.trim() ? "सवाल: " + msgEl.value.trim() : ""}`;
        if (successBox) {
          successBox.innerHTML = `
            <strong>धन्यवाद, ${escapeHtml(nameEl.value.trim())}!</strong> आपकी काउंसलिंग जानकारी सत्यापित हो गई है।
            सीधे त्वरित सहायता के लिए नीचे WhatsApp (9235006155) पर भेजें या 9580001268 पर कॉल करें।
            <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
              <a href="${waLink(summaryMsg)}" target="_blank" rel="noopener noreferrer" class="btn-primary" style="padding:8px 16px;font-size:13px;">Send Enquiry on WhatsApp</a>
              <a href="tel:9580001268" class="btn-ghost" style="padding:8px 16px;font-size:13px;color:var(--navy);border-color:var(--navy);">Call 9580001268</a>
            </div>`;
          successBox.classList.add("is-visible");
        }
        form.reset();
      });
    });

    // 2. Full Registration Form
    const regForm = qs("#veRegistrationForm");
    if (regForm) {
      regForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameEl = qs("#regName", regForm);
        const fatherEl = qs("#regFather", regForm);
        const aadhaarEl = qs("#regAadhaar", regForm);
        const mobEl = qs("#regMobile", regForm);
        const waEl = qs("#regWhatsapp", regForm);
        const emailEl = qs("#regEmail", regForm);
        const qualEl = qs("#regQual", regForm);
        const courseEl = qs("#regCourse", regForm);
        const distEl = qs("#regDistrict", regForm);
        const pinEl = qs("#regPincode", regForm);
        const successBox = qs("#regSuccessBox");

        const cleanMob = (mobEl.value || "").replace(/\D/g, "");
        const cleanWa = (waEl.value || "").replace(/\D/g, "");
        const cleanAadhaar = (aadhaarEl.value || "").replace(/\D/g, "");
        const cleanPin = (pinEl.value || "").replace(/\D/g, "");

        let valid = true;
        valid &= validateField(nameEl, nameEl.value.trim().length >= 2);
        valid &= validateField(fatherEl, fatherEl.value.trim().length >= 2);
        valid &= validateField(aadhaarEl, /^\d{12}$/.test(cleanAadhaar));
        valid &= validateField(mobEl, /^[6-9]\d{9}$/.test(cleanMob));
        valid &= validateField(waEl, /^[6-9]\d{9}$/.test(cleanWa));
        valid &= validateField(emailEl, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim()));
        valid &= validateField(qualEl, qualEl.value !== "");
        valid &= validateField(courseEl, courseEl.value !== "");
        valid &= validateField(distEl, distEl.value !== "");
        valid &= validateField(pinEl, /^\d{6}$/.test(cleanPin));

        if (!valid) {
          const firstErr = qs(".f-field.has-error", regForm);
          if (firstErr) firstErr.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }

        const collegeVal = (qs("#regCollege", regForm) || {}).value || "Guidance Needed";
        const msg = `Edukonect Student Registration:\nName: ${nameEl.value.trim()}\nFather: ${fatherEl.value.trim()}\nMobile: ${cleanMob}\nWhatsApp: ${cleanWa}\nEmail: ${emailEl.value.trim()}\nQualification: ${qualEl.value}\nCourse Interest: ${courseEl.value}\nCollege Preference: ${collegeVal}\nDistrict: ${distEl.value}, PIN: ${cleanPin}`;

        if (successBox) {
          successBox.innerHTML = `
            <strong>Registration Details Ready, ${escapeHtml(nameEl.value.trim())}!</strong>
            <p style="margin:6px 0 10px;">Your details have been validated. Click below to send your registration directly to Edukonect on WhatsApp (9235006155) or call 9580001268.</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <a href="${waLink(msg)}" target="_blank" rel="noopener noreferrer" class="btn-primary">Submit via WhatsApp</a>
              <a href="tel:9580001268" class="btn-ghost" style="color:var(--navy);border-color:var(--navy);">Call 9580001268</a>
            </div>`;
          successBox.classList.add("is-visible");
          successBox.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     11. GUIDED COLLEGES GRID (FOR HOME & COLLEGES VIEW)
     ------------------------------------------------------------------------ */
  function initGuidedColleges() {
    const grid = qs("#guidedCollegesGrid");
    if (!grid || !DATA.colleges) return;

    const search = qs("#collegesSearch");
    function render() {
      const q = (search ? search.value : "").trim().toLowerCase();
      const filtered = DATA.colleges.filter((c) => !q || c.toLowerCase().includes(q));
      grid.innerHTML = filtered.slice(0, 12).map((col) => `
        <div class="info-card" style="padding:16px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div style="min-width:0;">
            <strong style="font-size:0.92rem;color:var(--navy);display:block;">${escapeHtml(col)}</strong>
            <span style="font-size:0.78rem;color:var(--slate-500);">Available for Admission Guidance via Edukonect</span>
          </div>
          <a href="registration.html?college=${encodeURIComponent(col)}" class="cc-btn-apply" style="flex:none;padding:7px 12px;font-size:0.76rem;">Enquire</a>
        </div>
      `).join("");
    }
    if (search) search.addEventListener("input", render);
    render();
  }

  /* ------------------------------------------------------------------------
     12. ADMISSION GUIDES & NEWS ARTICLES RENDERER
     ------------------------------------------------------------------------ */
  function initGuidesAndNews() {
    const gg = qs("#guidesGrid");
    if (gg && DATA.guides) {
      gg.innerHTML = DATA.guides.map((g) => `
        <article class="info-card" id="${escapeHtml(g.id)}">
          <span class="cc-cert" style="margin-bottom:10px;">Admission Planning Guide</span>
          <h2 style="font-family:'Playfair Display',serif;color:var(--navy);font-size:1.35rem;margin-bottom:8px;">${escapeHtml(g.title)}</h2>
          <p style="color:var(--slate-600);font-size:0.9rem;margin-bottom:14px;">${escapeHtml(g.summary)}</p>
          <ul class="cg-checklist" style="margin-bottom:14px;">
            ${g.points.map((pt) => `<li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>${escapeHtml(pt)}</li>`).join("")}
          </ul>
          <a href="contact.html" style="color:#a97820;font-weight:700;font-size:0.86rem;">Ask Counselling Team →</a>
        </article>
      `).join("");
    }

    const ng = qs("#newsArticlesGrid");
    if (ng && DATA.news) {
      ng.innerHTML = DATA.news.map((n) => `
        <article class="cc-card">
          <img src="${escapeHtml(n.image)}" alt="${escapeHtml(n.title)}" style="width:100%;height:170px;object-fit:cover;">
          <div class="cc-tags">
            <div class="cc-tag-row"><span class="cc-cert">${escapeHtml(n.category)}</span><span class="cc-inst-tag">${escapeHtml(n.date)}</span></div>
            <h3 style="font-family:'Playfair Display',serif;color:var(--navy);font-size:1.05rem;">${escapeHtml(n.title)}</h3>
            <p class="cc-desc">${escapeHtml(n.excerpt)}</p>
          </div>
          <div class="cc-ctas"><a class="cc-btn-primary" href="course-detail.html?course=${encodeURIComponent(n.course)}">Read Course Guide →</a></div>
        </article>
      `).join("");
    }
  }

  /* ------------------------------------------------------------------------
     13. BOOTSTRAP ALL MODULES ON DOM READY
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initSearchOverlay();
    initHeroCarousel();
    initHomePopularCourses();
    initAllCoursesPage();
    initCategoriesGrid();
    initCourseFinder("#homeCourseFinder", false);
    initCourseFinder("#fullCourseFinder", true);
    initCourseDetailPage();
    initReviewsSpotlight();
    initReviewsGridPage();
    initGalleryLightbox();
    initFaqAccordions(document);
    initPricingTable();
    initGuidedCollegesSelect();
    initGuidedColleges();
    initGuidesAndNews();
    initForms();

    qsa("[data-focus-enquiry]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nameInput = qs("#homeEnqName");
        if (nameInput) {
          setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
        }
      });
    });
  });
})();
