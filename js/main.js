// Triera Ads — Global UI, Dynamic Footer Socials & Contacts, Start Project Brief, Video Showcase & Blog Sync
(function () {
  function initMobileNav() {
    const menuToggle = document.getElementById("menuToggle");
    const mobileNav = document.getElementById("mobileNav");
    const navOverlay = document.getElementById("navOverlay");
    if (!menuToggle || !mobileNav) return;

    const toggle = (open) => {
      mobileNav.classList.toggle("is-open", open);
      if (navOverlay) navOverlay.classList.toggle("is-open", open);
    };

    menuToggle.addEventListener("click", () => {
      toggle(!mobileNav.classList.contains("is-open"));
    });
    if (navOverlay) {
      navOverlay.addEventListener("click", () => toggle(false));
    }
  }

  function initHeroSlider() {
    const slider = document.getElementById("heroSlider");
    if (!slider) return;

    const slides = slider.querySelectorAll(".hero__slide");
    const dots = slider.querySelectorAll(".slider-dot");
    const prevBtn = document.getElementById("slidePrev");
    const nextBtn = document.getElementById("slideNext");

    if (slides.length <= 1) return;

    let currentIndex = Array.from(slides).findIndex((s) => s.classList.contains("is-active"));
    if (currentIndex < 0) currentIndex = 0;
    let timer = null;

    function goToSlide(index) {
      slides[currentIndex].classList.remove("is-active");
      if (dots[currentIndex]) dots[currentIndex].classList.remove("is-active");
      currentIndex = (index + slides.length) % slides.length;
      slides[currentIndex].classList.add("is-active");
      if (dots[currentIndex]) dots[currentIndex].classList.add("is-active");
    }

    function next() { goToSlide(currentIndex + 1); }
    function prev() { goToSlide(currentIndex - 1); }
    function play() { pause(); timer = setInterval(next, 5500); }
    function pause() { if (timer) clearInterval(timer); }

    if (nextBtn) nextBtn.addEventListener("click", () => { next(); play(); });
    if (prevBtn) prevBtn.addEventListener("click", () => { prev(); play(); });

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const targetIndex = parseInt(dot.dataset.slide, 10);
        if (!Number.isNaN(targetIndex)) {
          goToSlide(targetIndex);
          play();
        }
      });
    });

    slider.addEventListener("mouseenter", pause);
    slider.addEventListener("mouseleave", play);
    play();
  }

  function populateBriefProductionTypes() {
    const typeSelect = document.getElementById("briefProductionType");
    if (typeSelect && typeof getVideoTypes === "function") {
      const types = getVideoTypes();
      if (!types.length) {
        typeSelect.innerHTML = `<option value="General">General</option>`;
      } else {
        typeSelect.innerHTML = types.map((t) => `<option value="${t}">${t}</option>`).join("");
      }
    }

    const domainSelect = document.getElementById("briefBusinessDomain");
    if (domainSelect && typeof getBusinessDomains === "function") {
      const domains = getBusinessDomains();
      if (!domains.length) {
        domainSelect.innerHTML = `<option value="General Business">General Business</option>`;
      } else {
        domainSelect.innerHTML = domains.map((d) => `<option value="${d}">${d}</option>`).join("");
      }
    }

    const countrySelect = document.getElementById("briefCountryCode");
    if (countrySelect && typeof MIDDLE_EAST_GULF_COUNTRIES !== "undefined") {
      const currentVal = countrySelect.value || "Egypt";
      countrySelect.innerHTML = MIDDLE_EAST_GULF_COUNTRIES
        .map(
          (c) =>
            `<option value="${c.name}" data-dial="${c.dialCode}" ${c.name === currentVal ? "selected" : ""}>${c.flag} ${c.name} (${c.dialCode})</option>`
        )
        .join("");
    }
  }

  function sanitizePhoneNumberInput(input) {
    if (!input) return;
    let cleaned = input.value.replace(/\D+/g, "");
    cleaned = cleaned.replace(/^0+/, "");
    input.value = cleaned;
  }

  function initInquiryDrawer() {
    const drawer = document.getElementById("cartDrawer");
    const overlay = document.getElementById("drawerOverlay");
    const closeBtn = document.getElementById("closeCart");
    const triggers = document.querySelectorAll("[data-open-brief]");
    const form = document.getElementById("briefQuickForm");
    const phoneInput = document.getElementById("briefPhone");
    const countrySelect = document.getElementById("briefCountryCode");

    populateBriefProductionTypes();

    if (phoneInput) {
      phoneInput.addEventListener("input", () => {
        sanitizePhoneNumberInput(phoneInput);
        phoneInput.setCustomValidity("");
      });
    }

    if (countrySelect && phoneInput) {
      countrySelect.addEventListener("change", () => {
        sanitizePhoneNumberInput(phoneInput);
      });
    }

    const openDrawer = () => {
      if (!drawer) return;
      populateBriefProductionTypes();
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      if (overlay) overlay.classList.add("is-open");
    };

    const closeDrawer = () => {
      if (!drawer) return;
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      if (overlay) overlay.classList.remove("is-open");
    };

    triggers.forEach((btn) => btn.addEventListener("click", openDrawer));
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    if (overlay) overlay.addEventListener("click", closeDrawer);

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameInput = document.getElementById("briefName");
        const emailInput = document.getElementById("briefEmail");
        const domainInput = document.getElementById("briefBusinessDomain");
        const typeInput = document.getElementById("briefProductionType");
        const briefInput = document.getElementById("briefText");

        sanitizePhoneNumberInput(phoneInput);

        if (!phoneInput || !phoneInput.value || /^[1-9]\d{4,14}$/.test(phoneInput.value) === false) {
          if (phoneInput) {
            phoneInput.setCustomValidity("Enter digits only without a leading 0.");
            phoneInput.reportValidity();
          }
          return;
        }
        phoneInput.setCustomValidity("");

        if (!emailInput.checkValidity()) {
          emailInput.reportValidity();
          return;
        }

        const selectedCountry =
          countrySelect && typeof getCountryByName === "function"
            ? getCountryByName(countrySelect.value)
            : { name: "Egypt", dialCode: "+20", flag: "🇪🇬" };

        const fullPhone = `${selectedCountry.dialCode} ${phoneInput.value}`;
        const nowTs = Date.now();
        const newBrief = {
          id: "BR-" + Math.floor(10000 + Math.random() * 90000),
          name: nameInput.value.trim(),
          country: selectedCountry.name,
          countryFlag: selectedCountry.flag,
          dialCode: selectedCountry.dialCode,
          phoneLocal: phoneInput.value,
          phoneWhatsApp: fullPhone,
          email: emailInput.value.trim(),
          businessDomain: domainInput ? domainInput.value : "",
          productionType: typeInput ? typeInput.value : "",
          brief: briefInput.value.trim(),
          status: "New",
          submittedDate: new Date(nowTs).toISOString().slice(0, 10),
          submittedTimestamp: nowTs
        };

        if (typeof getInquiries === "function" && typeof saveInquiries === "function") {
          const list = getInquiries();
          list.unshift(newBrief);
          saveInquiries(list);
        }

        const statusEl = document.getElementById("briefFormStatus");
        if (statusEl) {
          statusEl.style.display = "block";
          statusEl.textContent = "Sent successfully.";
        }
        form.reset();
        populateBriefProductionTypes();
        setTimeout(() => {
          if (statusEl) statusEl.style.display = "none";
          closeDrawer();
        }, 1500);
      });
    }
  }

  function buildFormattedContactsHTML(activeContacts, includeListWrapper) {
    const phones = activeContacts.filter((c) => c.type === "phone");
    const emails = activeContacts.filter((c) => c.type === "email");
    const addresses = activeContacts.filter((c) => c.type === "address");

    const lines = [];

    addresses.forEach((addr, idx) => {
      const roleTag = idx === 0 ? "Headquarter" : `Branch ${idx}`;
      const title = addr.label ? `${addr.label} (${roleTag})` : roleTag;
      lines.push(`<li><strong>${title}:</strong> ${addr.value}</li>`);
    });

    phones.forEach((ph, idx) => {
      const title = ph.label || (phones.length > 1 ? `Phone ${idx + 1}` : "Phone");
      const hrefVal = String(ph.value || "").replace(/[^\d+]/g, "");
      const flagPrefix = ph.flag ? `${ph.flag} ` : "";
      lines.push(`<li><strong>${title}:</strong> ${flagPrefix}<a href="tel:${hrefVal}">${ph.value}</a></li>`);
    });

    emails.forEach((em, idx) => {
      const title = em.label || (emails.length > 1 ? `Email ${idx + 1}` : "Email");
      lines.push(`<li><strong>${title}:</strong> <a href="mailto:${em.value}">${em.value}</a></li>`);
    });

    if (includeListWrapper) {
      return lines.join("");
    }
    return lines.join("");
  }

  function renderDynamicContacts() {
    if (typeof getContacts !== "function") return;
    const activeContacts = getContacts().filter((c) => c.active !== false);

    document.querySelectorAll("[data-dynamic-contacts]").forEach((container) => {
      container.innerHTML = buildFormattedContactsHTML(activeContacts, true);
    });
  }

  function renderDynamicFooterSocials() {
    if (typeof getSocialChannels !== "function" || typeof renderSocialIconHTML !== "function") return;
    const activeChannels = getSocialChannels().filter((c) => c.active !== false);

    document.querySelectorAll(".footer__social").forEach((container) => {
      container.innerHTML = activeChannels
        .map(
          (ch) => `
          <a href="${ch.url || "#"}" target="_blank" rel="noopener" aria-label="${ch.name}" title="${ch.name}">
            ${renderSocialIconHTML(ch)}
          </a>`
        )
        .join("");
    });

    document.querySelectorAll(".footer__copy").forEach((copyBar) => {
      let bottomBar = copyBar.querySelector(".footer__bottom-socials");
      if (!bottomBar) {
        bottomBar = document.createElement("div");
        bottomBar.className = "footer__bottom-socials";
        copyBar.appendChild(bottomBar);
      }
      bottomBar.innerHTML = activeChannels
        .map(
          (ch) => `
          <a href="${ch.url || "#"}" target="_blank" rel="noopener" class="footer__bottom-social-link" aria-label="${ch.name}">
            ${renderSocialIconHTML(ch)}
            <span>${ch.name}</span>
          </a>`
        )
        .join("");
    });

    renderDynamicContacts();
  }

  function renderLandingArticles() {
    const grid = document.getElementById("articlesGrid");
    if (!grid || typeof getArticles !== "function") return;
    const articles = getArticles();
    if (!Array.isArray(articles) || articles.length === 0) {
      grid.innerHTML = "";
      return;
    }
    grid.innerHTML = articles
      .slice(0, 3)
      .map(
        (a) => `
        <article class="article-card">
          <a href="article.html?id=${a.id}" class="article-card__media">
            <img src="${a.image}" alt="${a.titleEn || ""}" loading="lazy">
          </a>
          <div class="article-card__body">
            <span class="badge">${a.readTime || ""}</span>
            <h3><a href="article.html?id=${a.id}">${a.titleEn || ""}</a></h3>
            <p>${a.excerptEn || ""}</p>
            <div class="card-actions">
              <a href="article.html?id=${a.id}" class="btn btn--ghost btn--sm">Read Post</a>
            </div>
          </div>
        </article>`
      )
      .join("");
  }

  function initLandingVideoShowcase() {
    const grid = document.getElementById("landingVideosGrid");
    const typeSelect = document.getElementById("videoTypeFilter");
    const fromInput = document.getElementById("videoDateFrom");
    const toInput = document.getElementById("videoDateTo");
    const resetBtn = document.getElementById("videoFilterReset");
    const emptyEl = document.getElementById("landingVideosEmpty");

    if (!grid || typeof getVideos !== "function" || typeof getVideoTypes !== "function") return;

    const refreshTypeOptions = () => {
      if (!typeSelect) return;
      const currentVal = typeSelect.value || "all";
      const types = getVideoTypes();
      typeSelect.innerHTML =
        `<option value="all">All Types</option>` +
        types.map((t) => `<option value="${t}">${t}</option>`).join("");
      typeSelect.value = Array.from(typeSelect.options).some((o) => o.value === currentVal)
        ? currentVal
        : "all";
    };

    const renderVideos = () => {
      refreshTypeOptions();
      const selectedType = typeSelect ? typeSelect.value : "all";
      const fromDate = fromInput ? fromInput.value : "";
      const toDate = toInput ? toInput.value : "";

      const filtered = getVideos()
        .filter((v) => {
          if (selectedType !== "all" && v.type !== selectedType) return false;
          if (fromDate && (v.date || "") < fromDate) return false;
          if (toDate && (v.date || "") > toDate) return false;
          return true;
        })
        .sort((a, b) => {
          const tsA = Number(a.timestamp) || new Date(a.date || 0).getTime();
          const tsB = Number(b.timestamp) || new Date(b.date || 0).getTime();
          return tsB - tsA;
        });

      if (filtered.length === 0) {
        grid.innerHTML = "";
        if (emptyEl) emptyEl.style.display = "block";
        return;
      }

      if (emptyEl) emptyEl.style.display = "none";
      grid.innerHTML = filtered
        .map(
          (v) => `
          <article class="video-card">
            <video class="video-card__player" src="${v.videoUrl}" controls preload="metadata" playsinline></video>
            <div class="video-card__body">
              <div class="video-card__meta">
                <span class="badge" style="margin-bottom:0;">${v.type}</span>
                <span class="video-card__date">${v.date || ""}</span>
              </div>
              <h3 style="font-size:1.06rem; margin-bottom:0.35rem;">${v.title}</h3>
              ${v.description ? `<p class="muted" style="font-size:0.88rem;">${v.description}</p>` : ""}
            </div>
          </article>`
        )
        .join("");
    };

    if (typeSelect) typeSelect.addEventListener("change", renderVideos);
    if (fromInput) fromInput.addEventListener("change", renderVideos);
    if (toInput) toInput.addEventListener("change", renderVideos);
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (typeSelect) typeSelect.value = "all";
        if (fromInput) fromInput.value = "";
        if (toInput) toInput.value = "";
        renderVideos();
      });
    }

    window.refreshLandingVideos = renderVideos;
    renderVideos();
  }

  function syncAllDynamicSections() {
    populateBriefProductionTypes();
    renderDynamicFooterSocials();
    renderLandingArticles();
    if (typeof window.refreshLandingVideos === "function") {
      window.refreshLandingVideos();
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMobileNav();
    initHeroSlider();
    initInquiryDrawer();
    renderDynamicFooterSocials();
    renderLandingArticles();
    initLandingVideoShowcase();
  });

  window.addEventListener("storage", syncAllDynamicSections);
  window.addEventListener("triera:storage-updated", syncAllDynamicSections);

  window.renderDynamicFooterSocials = renderDynamicFooterSocials;
  window.renderDynamicContacts = renderDynamicContacts;
  window.populateBriefProductionTypes = populateBriefProductionTypes;
  window.renderLandingArticles = renderLandingArticles;
})();