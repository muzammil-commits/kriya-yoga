/* ==========================================================================
   Main Application Script — Kriya Yoga Chidhguru Gita
   ========================================================================== */

(function () {
  const DATA = window.SAPTAHAM_DATA;
  if (!DATA) return;

  // Determine initial language from URL ?lang= or localStorage (default: 'te')
  const urlParams = new URLSearchParams(window.location.search);
  let currentLang = urlParams.get("lang") || localStorage.getItem("ky_lang") || "te";
  if (currentLang !== "te" && currentLang !== "en") currentLang = "te";

  function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("ky_lang", lang);
    document.documentElement.lang = lang === "en" ? "en" : "te";
    renderSafeImages();
    renderTranslations();
    renderDayDetailIfPresent();
    updateLangDropdownUI();
  }

  /**
   * SafeImage Helper: Renders each section's visual from SECTION_MEDIA
   * with explicit aspect-ratio and focal crop protection (top/center/bottom).
   */
  function renderSafeImages() {
    const MEDIA = window.SECTION_MEDIA;
    if (!MEDIA) return;

    document.querySelectorAll("[data-media]").forEach((slot) => {
      const key = slot.getAttribute("data-media");
      const cfg = MEDIA[key];
      if (!cfg) return;

      const alt = currentLang === "en" ? cfg.altEn : cfg.altTe;
      const focalClass =
        cfg.focal === "bottom"
          ? "focal-bottom"
          : cfg.focal === "center"
          ? "focal-center"
          : "focal-top";
      const ratioClass = slot.getAttribute("data-ratio") || cfg.ratio || "aspect-4-3";

      slot.className = `safe-image-frame ${ratioClass}`;
      slot.innerHTML = `<img src="${cfg.src}" alt="${alt}" loading="lazy" class="safe-image ${focalClass}" />`;
    });
  }

  function updateLangDropdownUI() {
    const labelEl = document.getElementById("currentLangLabel");
    if (labelEl) {
      labelEl.textContent = DATA.i18n[currentLang].langLabel;
    }
    document.querySelectorAll(".lang-option").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === currentLang);
    });
  }

  function renderTranslations() {
    const t = DATA.i18n[currentLang];

    // Static [data-i18n] elements
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (t[key] !== undefined && typeof t[key] === "string") {
        el.textContent = t[key];
      }
    });

    // Speaker bullet points (Desktop banner + Mobile card)
    const spkList = document.getElementById("speakerHighlights");
    if (spkList) {
      spkList.innerHTML = t.speakerPoints.map((pt) => `<li>${pt}</li>`).join("");
    }
    const spkListMob = document.getElementById("speakerHighlightsMobile");
    if (spkListMob) {
      spkListMob.innerHTML = t.speakerPoints.map((pt) => `<li>${pt}</li>`).join("");
    }

    // Seven Days Grid (Grand Editorial Vertical Cards — 4 top + 3 centered bottom)
    const daysGrid = document.getElementById("daysGrid");
    if (daysGrid) {
      const renderCard = (d) => {
        const title = currentLang === "te" ? d.titleTe : d.titleEn;
        const secret = currentLang === "te" ? d.secretTe : d.secretEn;
        const focalClass = d.focal || "focal-top";
        return `
          <article class="day-card-editorial" data-day="${d.day}" data-reveal>
            <div class="day-card-top">
              <div class="day-art-frame">
                <img class="day-art-img ${focalClass}" src="${d.image}" alt="${title}" loading="lazy" />
                <div class="day-art-vignette" aria-hidden="true"></div>
              </div>
              <div class="day-pill-row">
                <span class="day-pill">${d.badge}</span>
              </div>
              <div class="day-text-block">
                <h3 class="day-title">${title}</h3>
                <p class="day-secret">${secret}</p>
              </div>
            </div>
            <div class="day-card-footer">
              <button type="button" class="day-view-btn" data-day-trigger="${d.day}">
                <span>${t.dayOpenLabel}</span>
              </button>
            </div>
          </article>
        `;
      };

      const firstRow = DATA.days.slice(0, 4).map(renderCard).join("");
      const secondRow = DATA.days.slice(4, 7).map(renderCard).join("");

      daysGrid.innerHTML = `
        <div class="days-row-top">${firstRow}</div>
        <div class="days-row-bottom">${secondRow}</div>
      `;

      daysGrid.querySelectorAll("[data-day]").forEach((card) => {
        card.addEventListener("click", () => {
          openDayModal(parseInt(card.dataset.day, 10));
        });
      });

      // Re-observe newly rendered day cards for scroll reveal
      observeReveals();
    }

    // Days Dropdown (Desktop & Mobile — Scrolls to #days & opens in-page modal)
    const daysDropDesktop = document.getElementById("daysDropdownMenu");
    if (daysDropDesktop) {
      daysDropDesktop.innerHTML = DATA.days
        .map((d) => {
          const title = currentLang === "te" ? d.titleTe : d.titleEn;
          return `
            <button type="button" class="dropdown-item" data-day="${d.day}">
              <span>${title}</span>
              <span class="dropdown-badge">${d.badge}</span>
            </button>
          `;
        })
        .join("");

      daysDropDesktop.querySelectorAll("[data-day]").forEach((btn) => {
        btn.addEventListener("click", () => {
          closeAllDropdowns();
          const daysEl = document.getElementById("days");
          if (daysEl) daysEl.scrollIntoView({ behavior: "smooth", block: "start" });
          openDayModal(parseInt(btn.dataset.day, 10));
        });
      });
    }

    const daysDropMobile = document.getElementById("mobileDaysSublist");
    if (daysDropMobile) {
      daysDropMobile.innerHTML = DATA.days
        .map((d) => {
          const title = currentLang === "te" ? d.titleTe : d.titleEn;
          return `<button type="button" data-day="${d.day}">${d.badge}: ${title}</button>`;
        })
        .join("");

      daysDropMobile.querySelectorAll("[data-day]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const drawer = document.getElementById("mobileDrawer");
          if (drawer) drawer.classList.remove("open");
          const daysEl = document.getElementById("days");
          if (daysEl) daysEl.scrollIntoView({ behavior: "smooth", block: "start" });
          openDayModal(parseInt(btn.dataset.day, 10));
        });
      });
    }

    // Gifts Section (Illustrated Cards inspired by Reference Banner)
    const giftVisuals = {
      madhaganam: `
        <div class="gift-art gift-art-gold">
          <div class="gift-art-glow"></div>
          <div class="gift-art-emblem">📖</div>
          <div class="gift-art-waves"><span></span><span></span><span></span></div>
        </div>
      `,
      "personal-energy": `
        <div class="gift-art gift-art-chakra">
          <div class="gift-art-glow"></div>
          <div class="gift-art-emblem">🧘</div>
          <div class="gift-art-ring"></div>
        </div>
      `,
      "name-energy": `
        <div class="gift-art gift-art-scroll">
          <div class="gift-art-glow"></div>
          <div class="gift-art-om">ॐ</div>
        </div>
      `
    };

    const giftsGrid = document.getElementById("giftsGrid");
    if (giftsGrid) {
      giftsGrid.innerHTML = DATA.gifts
        .map((g) => {
          const title = currentLang === "te" ? g.titleTe : g.titleEn;
          const art = giftVisuals[g.id] || `<div class="gift-art"><div class="gift-art-emblem">${g.icon}</div></div>`;
          return `
            <button type="button" class="gift-card-editorial" data-gift="${g.id}" data-reveal>
              <div class="gift-card-media">
                ${art}
              </div>
              <div class="gift-card-ribbon">
                <span class="gift-card-title">${title}</span>
              </div>
            </button>
          `;
        })
        .join("");

      giftsGrid.querySelectorAll(".gift-card-editorial").forEach((btn) => {
        btn.addEventListener("click", () => openGiftModal(btn.dataset.gift));
      });
      observeReveals();
    }

    // Gifts Dropdown Menu
    const giftsDrop = document.getElementById("giftsDropdownMenu");
    if (giftsDrop) {
      giftsDrop.innerHTML = DATA.gifts
        .map((g) => {
          const title = currentLang === "te" ? g.titleTe : g.titleEn;
          return `<button type="button" class="dropdown-item" data-gift="${g.id}"><span>${g.icon} ${title}</span></button>`;
        })
        .join("");
      giftsDrop.querySelectorAll("[data-gift]").forEach((btn) => {
        btn.addEventListener("click", () => {
          closeAllDropdowns();
          openGiftModal(btn.dataset.gift);
        });
      });
    }
  }

  // ========================================================================
  // Day Detail Page Renderer (for day.html)
  // ========================================================================
  function renderDayDetailIfPresent() {
    const container = document.getElementById("dayDetailRoot");
    if (!container) return;

    const t = DATA.i18n[currentLang];
    const dayNum = parseInt(urlParams.get("day") || "1", 10);
    const dayObj = DATA.days.find((d) => d.day === dayNum) || DATA.days[0];

    const title = currentLang === "te" ? dayObj.titleTe : dayObj.titleEn;
    const secret = currentLang === "te" ? dayObj.secretTe : dayObj.secretEn;
    const summary = currentLang === "te" ? dayObj.summaryTe : dayObj.summaryEn;
    const science = currentLang === "te" ? dayObj.scienceTe : dayObj.scienceEn;
    const practice = currentLang === "te" ? dayObj.practiceTe : dayObj.practiceEn;

    document.title = `${dayObj.badge} — ${title} | Kriya Yoga Chidhguru Gita`;

    document.getElementById("dayBadgeEl").textContent = dayObj.badge;
    document.getElementById("dayTitleEl").textContent = title;
    document.getElementById("daySecretEl").textContent = secret;
    document.getElementById("dayArtEl").src = dayObj.image;
    document.getElementById("dayArtEl").alt = title;

    document.getElementById("daySummaryHeading").textContent = t.daySummaryHeading;
    document.getElementById("daySummaryText").textContent = summary;
    document.getElementById("dayScienceHeading").textContent = t.dayScienceHeading;
    document.getElementById("dayScienceText").textContent = science;
    document.getElementById("dayPracticeHeading").textContent = t.dayPracticeHeading;
    document.getElementById("dayPracticeText").textContent = practice;
  }

  // ========================================================================
  // Dropdowns (Desktop & Language Selector)
  // ========================================================================
  function closeAllDropdowns() {
    document.querySelectorAll(".nav-item.open, .lang-dropdown.open").forEach((el) => {
      el.classList.remove("open");
    });
  }

  function initDropdowns() {
    document.querySelectorAll(".nav-item > .nav-link[data-dropdown]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const parent = btn.closest(".nav-item");
        const wasOpen = parent.classList.contains("open");
        closeAllDropdowns();
        if (!wasOpen) parent.classList.add("open");
      });
    });

    const langBtn = document.getElementById("langToggleBtn");
    const langDrop = document.getElementById("langDropdown");
    if (langBtn && langDrop) {
      langBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const wasOpen = langDrop.classList.contains("open");
        closeAllDropdowns();
        if (!wasOpen) langDrop.classList.add("open");
      });
    }

    document.querySelectorAll(".lang-option").forEach((opt) => {
      opt.addEventListener("click", () => {
        setLanguage(opt.dataset.lang);
        closeAllDropdowns();
      });
    });

    document.addEventListener("click", closeAllDropdowns);
  }

  // ========================================================================
  // Mobile Drawer
  // ========================================================================
  function initMobileMenu() {
    const toggle = document.getElementById("mobileToggle");
    const drawer = document.getElementById("mobileDrawer");
    if (!toggle || !drawer) return;

    toggle.addEventListener("click", () => {
      drawer.classList.toggle("open");
    });

    drawer.querySelectorAll(".mobile-nav-btn[data-sub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.dataset.sub);
        if (target) target.classList.toggle("open");
      });
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => drawer.classList.remove("open"));
    });
  }

  // ========================================================================
  // Modals / Popups
  // ========================================================================
  function openModal(id) {
    document.querySelectorAll(".modal-backdrop.active").forEach((m) => {
      if (m.id !== id) m.classList.remove("active");
    });
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("active");
    document.body.style.overflow = "";
  }

  function openGiftModal(giftId) {
    const gift = DATA.gifts.find((g) => g.id === giftId);
    if (!gift) return;
    const title = currentLang === "te" ? gift.titleTe : gift.titleEn;
    const desc = currentLang === "te" ? gift.descTe : gift.descEn;
    document.getElementById("giftModalIcon").textContent = gift.icon;
    document.getElementById("giftModalTitle").textContent = title;
    document.getElementById("giftModalDesc").textContent = desc;
    openModal("giftModal");
  }

  function openDayModal(dayNum) {
    const dayModal = document.getElementById("dayModal");
    if (!dayModal) return;
    const t = DATA.i18n[currentLang];
    const d = DATA.days.find((item) => item.day === dayNum) || DATA.days[0];
    const title = currentLang === "te" ? d.titleTe : d.titleEn;
    const secret = currentLang === "te" ? d.secretTe : d.secretEn;
    const summary = currentLang === "te" ? d.summaryTe : d.summaryEn;
    const science = currentLang === "te" ? d.scienceTe : d.scienceEn;
    const practice = currentLang === "te" ? d.practiceTe : d.practiceEn;

    document.getElementById("dayModalImg").src = d.image;
    document.getElementById("dayModalImg").alt = title;
    document.getElementById("dayModalBadge").textContent = d.badge;
    document.getElementById("dayModalTitle").textContent = title;
    document.getElementById("dayModalSecret").textContent = secret;
    document.getElementById("dayModalSumHead").textContent = t.daySummaryHeading;
    document.getElementById("dayModalSumText").textContent = summary;
    document.getElementById("dayModalSciHead").textContent = t.dayScienceHeading;
    document.getElementById("dayModalSciText").textContent = science;
    document.getElementById("dayModalPracHead").textContent = t.dayPracticeHeading;
    document.getElementById("dayModalPracText").textContent = practice;
    openModal("dayModal");
  }

  function initModals() {
    document.querySelectorAll("[data-open-modal]").forEach((trigger) => {
      trigger.addEventListener("click", (e) => {
        e.preventDefault();
        closeAllDropdowns();
        const drawer = document.getElementById("mobileDrawer");
        if (drawer) drawer.classList.remove("open");
        openModal(trigger.dataset.openModal);
      });
    });

    document.querySelectorAll("[data-open-gift]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        closeAllDropdowns();
        openGiftModal(trigger.dataset.openGift);
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
      const closeBtn = backdrop.querySelector(".modal-close");
      if (closeBtn) {
        closeBtn.addEventListener("click", () => closeModal(backdrop));
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop.active").forEach(closeModal);
      }
    });

    const regForm = document.getElementById("registerForm");
    if (regForm) {
      regForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const formBody = document.getElementById("registerFormBody");
        const successBody = document.getElementById("registerSuccessBody");
        if (formBody && successBody) {
          formBody.style.display = "none";
          successBody.style.display = "block";
        }
      });
    }
  }

  // ========================================================================
  // Scroll Reveal Animations
  // ========================================================================
  let revealObserver = null;
  function observeReveals() {
    const els = document.querySelectorAll("[data-reveal]:not(.revealed)");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("revealed"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("revealed");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
    }
    els.forEach((el) => revealObserver.observe(el));
  }

  // ========================================================================
  // Boot
  // ========================================================================
  document.addEventListener("DOMContentLoaded", () => {
    initDropdowns();
    initMobileMenu();
    initModals();
    setLanguage(currentLang);
    observeReveals();
  });
})();
