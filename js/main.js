// Triera Ads — Global UI, Dynamic Footer Socials & Contacts, Start Project Brief, Video Showcase & Articles Sync
(function () {
  const fallbackImgUrl =
    typeof FALLBACK_MEDIA_IMAGE !== "undefined" ? FALLBACK_MEDIA_IMAGE : "";

  function isAdminPortalPage() {
    const path = String(window.location.pathname || "").toLowerCase();
    return path.endsWith("/admin.html") || path.endsWith("admin.html") || Boolean(document.getElementById("adminLoginGate"));
  }

  function attachImageFallback(imgEl) {
    if (!imgEl || !fallbackImgUrl) return;
    if (!imgEl.dataset.fallbackBound) {
      imgEl.dataset.fallbackBound = "true";
      imgEl.addEventListener("error", () => {
        if (imgEl.src !== fallbackImgUrl) {
          imgEl.src = fallbackImgUrl;
        }
      });
    }
    if (imgEl.complete && imgEl.naturalWidth === 0 && imgEl.src !== fallbackImgUrl) {
      imgEl.src = fallbackImgUrl;
    }
  }

  function initImageFallbacks() {
    document.querySelectorAll("img").forEach((img) => attachImageFallback(img));

    const slideImgs =
      typeof HERO_SLIDE_IMAGES !== "undefined" && Array.isArray(HERO_SLIDE_IMAGES)
        ? HERO_SLIDE_IMAGES
        : [];

    document.querySelectorAll(".hero__slide").forEach((slide, idx) => {
      const candidateUrl = slideImgs[idx];
      if (!candidateUrl || !fallbackImgUrl) return;
      const probe = new Image();
      probe.onerror = () => {
        slide.style.backgroundImage = `url('${fallbackImgUrl}')`;
      };
      probe.src = candidateUrl;
    });
  }

  function esc(value) {
    return typeof escapeHtmlText === "function"
      ? escapeHtmlText(value)
      : String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function showVideoNotice(vidEl, message) {
    const parent = vidEl.parentElement;
    if (!parent) return;
    let notice = vidEl.nextElementSibling;
    if (!notice || !notice.classList.contains("video-playback-error")) {
      notice = document.createElement("div");
      notice.className = "video-playback-error";
      notice.setAttribute("role", "alert");
      notice.style.cssText =
        "padding:0.75rem 1rem; background:#FEF2F2; color:#991B1B; font-size:0.82rem; font-weight:700; border-bottom:1px solid #FECACA;";
      vidEl.insertAdjacentElement("afterend", notice);
    }
    notice.textContent = message;
  }

  function clearVideoNotice(vidEl) {
    const next = vidEl.nextElementSibling;
    if (next && next.classList.contains("video-playback-error")) next.remove();
  }

  function attachVideoPlaybackFallback(vidEl, rawSrc) {
    if (!vidEl || vidEl.dataset.videoFallbackBound) return;
    vidEl.dataset.videoFallbackBound = "true";
    vidEl.addEventListener("error", () => {
      // Ignore the error raised when we deliberately clear src during cleanup
      if (!vidEl.getAttribute("src")) return;
      showVideoNotice(
        vidEl,
        `Video unavailable (${rawSrc || "missing file"}). Check that the MP4 exists on your hosting and the path or URL is correct.`
      );
    });
    vidEl.addEventListener("loadeddata", () => clearVideoNotice(vidEl));
  }

  // Pause and detach every <video> under rootEl and revoke its blob: object URL (prevents memory leaks)
  function releaseVideoElements(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll("video").forEach((vid) => {
      try {
        vid.pause();
      } catch (e) {}
      const objectUrl = vid.__trieraObjectUrl;
      vid.__trieraObjectUrl = "";
      vid.__trieraHydrateToken = (vid.__trieraHydrateToken || 0) + 1;
      if (vid.getAttribute("src")) {
        vid.removeAttribute("src");
        try {
          vid.load();
        } catch (e) {}
      }
      if (objectUrl && typeof releaseVideoObjectUrl === "function") releaseVideoObjectUrl(objectUrl);
    });
  }

  async function hydrateOneVideo(vid) {
    const rawSrc = vid.getAttribute("data-video-src") || "";
    if (!rawSrc) {
      showVideoNotice(vid, "Video unavailable (no source configured).");
      return;
    }
    attachVideoPlaybackFallback(vid, rawSrc);
    // Never force-mute: audio must be available to visitors
    vid.muted = vid.hasAttribute("muted");
    vid.setAttribute("playsinline", "");

    // Already hydrated with this source (e.g. "Load More" appended siblings): leave it untouched
    if (vid.__trieraHydratedSrc === rawSrc && vid.getAttribute("src")) return;
    vid.__trieraHydratedSrc = rawSrc;

    const token = (vid.__trieraHydrateToken = (vid.__trieraHydrateToken || 0) + 1);

    if (rawSrc.startsWith("idb://") && typeof getVideoBlobUrlFromIDB === "function") {
      const objectUrl = await getVideoBlobUrlFromIDB(rawSrc);
      // Element removed or re-hydrated while IndexedDB was loading: do not leak the URL
      if (!vid.isConnected || vid.__trieraHydrateToken !== token) {
        if (objectUrl && typeof releaseVideoObjectUrl === "function") releaseVideoObjectUrl(objectUrl);
        return;
      }
      if (!objectUrl) {
        showVideoNotice(vid, "Local preview unavailable: this video file is not stored in this browser. Link a hosted path instead.");
        return;
      }
      vid.__trieraObjectUrl = objectUrl;
      vid.src = objectUrl;
      return;
    }

    const resolvedSrc =
      typeof normalizeVideoResourcePath === "function" ? normalizeVideoResourcePath(rawSrc) : rawSrc;
    if (!resolvedSrc) {
      showVideoNotice(vid, "Video unavailable (invalid path or URL).");
      return;
    }
    if (vid.getAttribute("src") !== resolvedSrc) {
      vid.src = resolvedSrc;
    }
  }

  function hydrateIDBVideoElements(rootEl) {
    if (!rootEl) return Promise.resolve();
    const videoEls = Array.from(rootEl.querySelectorAll("video[data-video-src]"));
    return Promise.all(videoEls.map((vid) => hydrateOneVideo(vid).catch((err) => {
      console.warn("Video hydrate failed:", err);
      showVideoNotice(vid, "Video unavailable (could not load source).");
    })));
  }

  // Only one video may play (and be audible) at a time
  document.addEventListener(
    "play",
    (evt) => {
      const playing = evt.target;
      if (!playing || playing.tagName !== "VIDEO") return;
      document.querySelectorAll("video").forEach((other) => {
        if (other !== playing && !other.paused) other.pause();
      });
    },
    true
  );

  window.addEventListener("pagehide", (evt) => {
    if (!evt.persisted) releaseVideoElements(document.body);
  });

  function buildUnionCategoryList(activeList, extraValues) {
    const seen = new Set();
    const result = [];
    const addVal = (val) => {
      const clean = String(val || "").trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        result.push(clean);
      }
    };
    (Array.isArray(activeList) ? activeList : []).forEach(addVal);
    (Array.isArray(extraValues) ? extraValues : []).forEach(addVal);
    return result;
  }

  function attachCompactFlagSelectBehavior(selectEl) {
    if (!selectEl || selectEl.dataset.flagBehaviorBound) return;
    selectEl.dataset.flagBehaviorBound = "true";

    const syncClosedLabel = () => {
      const countries = typeof MIDDLE_EAST_GULF_COUNTRIES !== "undefined" ? MIDDLE_EAST_GULF_COUNTRIES : [];
      Array.from(selectEl.options).forEach((opt) => {
        const c = countries.find((item) => item.name === opt.value);
        if (c) {
          opt.textContent = `${c.flag} ${c.name} (${c.dialCode})`;
        }
      });
      const selectedOpt = selectEl.options[selectEl.selectedIndex];
      if (selectedOpt) {
        const c = countries.find((item) => item.name === selectedOpt.value);
        if (c) {
          selectedOpt.textContent = c.flag;
        }
      }
    };

    const expandOptions = () => {
      const countries = typeof MIDDLE_EAST_GULF_COUNTRIES !== "undefined" ? MIDDLE_EAST_GULF_COUNTRIES : [];
      Array.from(selectEl.options).forEach((opt) => {
        const c = countries.find((item) => item.name === opt.value);
        if (c) {
          opt.textContent = `${c.flag} ${c.name} (${c.dialCode})`;
        }
      });
    };

    selectEl.addEventListener("mousedown", expandOptions);
    selectEl.addEventListener("focus", expandOptions);
    selectEl.addEventListener("change", () => {
      syncClosedLabel();
      selectEl.blur();
    });
    selectEl.addEventListener("blur", syncClosedLabel);

    syncClosedLabel();
  }

  function ensureBriefDrawerMarkup() {
    if (document.getElementById("cartDrawer") && document.getElementById("drawerOverlay")) {
      return;
    }

    const overlay = document.createElement("div");
    overlay.className = "drawer-overlay";
    overlay.id = "drawerOverlay";

    const drawer = document.createElement("aside");
    drawer.className = "cart-drawer";
    drawer.id = "cartDrawer";
    drawer.setAttribute("aria-label", "Start Project");
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML = `
      <div class="cart-drawer__head">
        <h3>Start Project</h3>
        <button type="button" class="icon-btn" id="closeCart" aria-label="Close drawer">✕</button>
      </div>
      <div class="cart-drawer__list">
        <form id="briefQuickForm" style="display:grid; gap:0.85rem;">
          <div>
            <label for="briefName" style="display:block; font-weight:700; font-size:0.85rem; margin-bottom:0.25rem;">Name</label>
            <input type="text" id="briefName" required style="width:100%; padding:0.6rem; border:1px solid var(--line); border-radius:var(--radius-sm);">
          </div>
          <div>
            <label for="briefPhone" style="display:block; font-weight:700; font-size:0.85rem; margin-bottom:0.25rem;">Phone / WhatsApp</label>
            <div class="phone-field-row" style="display:grid; grid-template-columns:3.4rem 1fr; gap:0.45rem; align-items:center;">
              <select id="briefCountryCode" aria-label="Country" required style="width:3.4rem; padding:0.55rem 0.25rem; border:1px solid var(--line); border-radius:var(--radius-sm); background:#fff; text-align:center; font-size:1.1rem;"></select>
              <input type="text" id="briefPhone" inputmode="numeric" pattern="[1-9][0-9]{4,14}" placeholder="1012345678" required style="width:100%; padding:0.6rem; border:1px solid var(--line); border-radius:var(--radius-sm);">
            </div>
            <small class="muted" style="font-size:0.76rem;">Digits only; do not start with 0.</small>
          </div>
          <div>
            <label for="briefEmail" style="display:block; font-weight:700; font-size:0.85rem; margin-bottom:0.25rem;">Email Address</label>
            <input type="email" id="briefEmail" placeholder="name@example.com" required style="width:100%; padding:0.6rem; border:1px solid var(--line); border-radius:var(--radius-sm);">
          </div>
          <div>
            <label for="briefBusinessDomain" style="display:block; font-weight:700; font-size:0.85rem; margin-bottom:0.25rem;">Business Domain</label>
            <select id="briefBusinessDomain" required style="width:100%; padding:0.6rem; border:1px solid var(--line); border-radius:var(--radius-sm); background:#fff;"></select>
          </div>
          <div>
            <label for="briefProductionType" style="display:block; font-weight:700; font-size:0.85rem; margin-bottom:0.25rem;">Video Style</label>
            <select id="briefProductionType" required style="width:100%; padding:0.6rem; border:1px solid var(--line); border-radius:var(--radius-sm); background:#fff;"></select>
          </div>
          <div>
            <label for="briefText" style="display:block; font-weight:700; font-size:0.85rem; margin-bottom:0.25rem;">Brief</label>
            <textarea id="briefText" rows="3" required style="width:100%; padding:0.6rem; border:1px solid var(--line); border-radius:var(--radius-sm);"></textarea>
          </div>
          <button type="submit" class="btn btn--primary">Send</button>
          <p id="briefFormStatus" style="display:none; color:#065F46; font-weight:700; font-size:0.88rem;"></p>
        </form>
      </div>
    `;

    document.body.appendChild(overlay);
    document.body.appendChild(drawer);
  }

  function ensureHeaderStartProjectButton() {
    if (isAdminPortalPage()) {
      document.querySelectorAll(".header__actions [data-open-brief]").forEach((btn) => btn.remove());
      return;
    }

    document.querySelectorAll(".header__actions").forEach((actionsBox) => {
      if (actionsBox.querySelector("[data-open-brief]")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn--primary btn--sm";
      btn.setAttribute("data-open-brief", "");
      btn.textContent = "Start Project";
      const menuBtn = actionsBox.querySelector(".menu-btn");
      if (menuBtn) {
        actionsBox.insertBefore(btn, menuBtn);
      } else {
        actionsBox.appendChild(btn);
      }
    });
  }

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
    if (typeSelect && typeof getVideoStyles === "function") {
      const currentVal = typeSelect.value;
      const styles = getVideoStyles();
      if (!styles.length) {
        typeSelect.innerHTML = `<option value="">Select Video Style</option>`;
      } else {
        typeSelect.innerHTML = styles.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join("");
        if (currentVal && Array.from(typeSelect.options).some((o) => o.value === currentVal)) {
          typeSelect.value = currentVal;
        }
      }
    }

    const domainSelect = document.getElementById("briefBusinessDomain");
    if (domainSelect && typeof getBusinessDomains === "function") {
      const currentVal = domainSelect.value;
      const domains = getBusinessDomains();
      if (!domains.length) {
        domainSelect.innerHTML = `<option value="">Select Business Domain</option>`;
      } else {
        domainSelect.innerHTML = domains.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("");
        if (currentVal && Array.from(domainSelect.options).some((o) => o.value === currentVal)) {
          domainSelect.value = currentVal;
        }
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
      attachCompactFlagSelectBehavior(countrySelect);
      const selectedOpt = countrySelect.options[countrySelect.selectedIndex];
      const matched = MIDDLE_EAST_GULF_COUNTRIES.find((c) => c.name === (selectedOpt ? selectedOpt.value : "Egypt"));
      if (selectedOpt && matched) {
        selectedOpt.textContent = matched.flag;
      }
    }
  }

  function sanitizePhoneNumberInput(input) {
    if (!input) return;
    let cleaned = input.value.replace(/\D+/g, "");
    cleaned = cleaned.replace(/^0+/, "");
    input.value = cleaned;
  }

  function initInquiryDrawer() {
    ensureBriefDrawerMarkup();
    ensureHeaderStartProjectButton();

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

        if (!nameInput || !nameInput.value.trim()) {
          if (nameInput) nameInput.reportValidity();
          return;
        }

        if (!phoneInput || !phoneInput.value || /^[1-9]\d{4,14}$/.test(phoneInput.value) === false) {
          if (phoneInput) {
            phoneInput.setCustomValidity("Enter digits only without a leading 0.");
            phoneInput.reportValidity();
          }
          return;
        }
        phoneInput.setCustomValidity("");

        if (!emailInput || !emailInput.checkValidity()) {
          if (emailInput) emailInput.reportValidity();
          return;
        }

        if (!domainInput || !domainInput.value) {
          if (domainInput) domainInput.reportValidity();
          return;
        }

        if (!typeInput || !typeInput.value) {
          if (typeInput) typeInput.reportValidity();
          return;
        }

        if (!briefInput || !briefInput.value.trim()) {
          if (briefInput) briefInput.reportValidity();
          return;
        }

        const selectedCountry =
          countrySelect && typeof getCountryByName === "function"
            ? getCountryByName(countrySelect.value)
            : { name: "Egypt", dialCode: "+20", flag: "🇪🇬" };

        const fullPhone = `${selectedCountry.dialCode} ${phoneInput.value}`;
        const nowTs = Date.now();
        const existingList = typeof getInquiries === "function" ? getInquiries() : [];
        const uniqueId =
          typeof generateSecureBriefId === "function"
            ? generateSecureBriefId(existingList)
            : `TR-${nowTs.toString(36).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;

        const newBrief = {
          id: uniqueId,
          source: "Client",
          name: nameInput.value.trim(),
          country: selectedCountry.name,
          countryFlag: selectedCountry.flag,
          dialCode: selectedCountry.dialCode,
          phoneLocal: phoneInput.value,
          phoneWhatsApp: fullPhone,
          email: emailInput.value.trim(),
          businessDomain: domainInput.value,
          videoStyle: typeInput.value,
          productionType: typeInput.value,
          brief: briefInput.value.trim(),
          status: "New",
          submittedDate: new Date(nowTs).toISOString().slice(0, 10),
          submittedTimestamp: nowTs
        };

        if (typeof saveInquiries === "function") {
          const saved = saveInquiries([newBrief, ...existingList]);
          if (!saved) {
            alert("Unable to save project request due to browser storage limits.");
            return;
          }
        }

        const statusEl = document.getElementById("briefFormStatus");
        if (statusEl) {
          statusEl.style.display = "block";
          statusEl.textContent = `Sent successfully (ID: ${newBrief.id}).`;
        }
        form.reset();
        populateBriefProductionTypes();
        setTimeout(() => {
          if (statusEl) statusEl.style.display = "none";
          closeDrawer();
        }, 1600);
      });
    }
  }

  function buildFormattedContactsHTML(activeContacts) {
    const phones = activeContacts.filter((c) => c.type === "phone");
    const emails = activeContacts.filter((c) => c.type === "email");
    const addresses = activeContacts.filter((c) => c.type === "address");

    const lines = [];

    addresses.forEach((addr, idx) => {
      const roleTag = idx === 0 ? "Headquarter" : `Branch ${idx}`;
      const title = addr.label ? `${addr.label} (${roleTag})` : roleTag;
      lines.push(`<li><strong>${esc(title)}:</strong> ${esc(addr.value)}</li>`);
    });

    phones.forEach((ph, idx) => {
      const title = ph.label || (phones.length > 1 ? `Phone ${idx + 1}` : "Phone");
      const hrefVal = String(ph.value || "").replace(/[^\d+]/g, "");
      const flagPrefix = ph.flag ? `${esc(ph.flag)} ` : "";
      lines.push(`<li><strong>${esc(title)}:</strong> ${flagPrefix}<a href="tel:${esc(hrefVal)}">${esc(ph.value)}</a></li>`);
    });

    emails.forEach((em, idx) => {
      const title = em.label || (emails.length > 1 ? `Email ${idx + 1}` : "Email");
      lines.push(`<li><strong>${esc(title)}:</strong> <a href="mailto:${esc(em.value)}">${esc(em.value)}</a></li>`);
    });

    return lines.join("");
  }

  function renderDynamicContacts() {
    if (typeof getContacts !== "function") return;
    const activeContacts = getContacts().filter((c) => c.active !== false);

    document.querySelectorAll("[data-dynamic-contacts]").forEach((container) => {
      container.innerHTML = buildFormattedContactsHTML(activeContacts);
    });
  }

  function renderDynamicFooterSocials() {
    if (typeof getSocialChannels !== "function" || typeof renderSocialIconHTML !== "function") return;
    const activeChannels = getSocialChannels().filter((c) => c.active !== false);

    document.querySelectorAll(".footer__social").forEach((container) => {
      container.innerHTML = activeChannels
        .map(
          (ch) => `
          <a href="${esc(typeof safeExternalUrl === "function" ? safeExternalUrl(ch.url) || "#" : ch.url || "#")}" target="_blank" rel="noopener noreferrer" aria-label="${esc(ch.name)}" title="${esc(ch.name)}">
            ${renderSocialIconHTML(ch)}
          </a>`
        )
        .join("");
    });

    document.querySelectorAll(".footer__bottom-socials").forEach((el) => el.remove());
    renderDynamicContacts();
  }

  function createLazySectionController({
    container,
    items,
    batchSize,
    renderItemHTML,
    afterBatchRender,
    sentinelId,
    loadMoreLabel = "Load More"
  }) {
    if (!container) return { update: () => {} };

    let visibleCount = Math.min(batchSize, items.length);
    let currentItems = items;
    let observer = null;
    let lastSignature = null;

    const ensureControls = () => {
      let sentinel = document.getElementById(sentinelId);
      if (!sentinel) {
        sentinel = document.createElement("div");
        sentinel.id = sentinelId;
        sentinel.style.cssText = "width:100%; display:flex; justify-content:center; margin-top:1.35rem;";
        container.insertAdjacentElement("afterend", sentinel);
      }
      return sentinel;
    };

    const updateSentinel = () => {
      const sentinel = ensureControls();
      if (observer) {
        observer.disconnect();
        observer = null;
      }

      if (currentItems.length === 0 || visibleCount >= currentItems.length) {
        sentinel.innerHTML = "";
        sentinel.style.display = "none";
        return;
      }

      sentinel.style.display = "flex";
      const remaining = currentItems.length - visibleCount;
      sentinel.innerHTML = `
        <button type="button" class="btn btn--ghost btn--sm" data-lazy-load-more>
          ${loadMoreLabel} (${remaining} remaining)
        </button>
      `;

      const btn = sentinel.querySelector("[data-lazy-load-more]");
      const revealNextBatch = () => {
        if (visibleCount >= currentItems.length) return;
        const previousCount = visibleCount;
        visibleCount = Math.min(currentItems.length, visibleCount + batchSize);
        // Append only the new cards so videos already on screen keep playing
        const added = currentItems.slice(previousCount, visibleCount);
        container.insertAdjacentHTML(
          "beforeend",
          added.map((item, idx) => renderItemHTML(item, previousCount + idx)).join("")
        );
        if (typeof afterBatchRender === "function") {
          afterBatchRender(container, currentItems.slice(0, visibleCount));
        }
        updateSentinel();
      };

      if (btn) {
        btn.addEventListener("click", revealNextBatch);
      }

      if ("IntersectionObserver" in window && btn) {
        observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              revealNextBatch();
            }
          },
          { rootMargin: "120px" }
        );
        observer.observe(btn);
      }
    };

    const renderSlice = () => {
      const slice = currentItems.slice(0, visibleCount);
      releaseVideoElements(container);
      container.innerHTML = slice.map((item, idx) => renderItemHTML(item, idx)).join("");
      if (typeof afterBatchRender === "function") {
        afterBatchRender(container, slice);
      }
      updateSentinel();
    };

    return {
      update(nextItems, resetBatch = true) {
        const nextList = Array.isArray(nextItems) ? nextItems : [];
        // Background sync (resetBatch === false) with identical data must not rebuild the DOM,
        // otherwise a video the visitor is watching would be torn down.
        let signature = null;
        try {
          signature = JSON.stringify(nextList);
        } catch (e) {}
        if (!resetBatch && signature !== null && signature === lastSignature) return;
        lastSignature = signature;
        currentItems = nextList;
        visibleCount = resetBatch
          ? Math.min(batchSize, currentItems.length)
          : Math.min(currentItems.length, Math.max(visibleCount, Math.min(batchSize, currentItems.length)));
        renderSlice();
      }
    };
  }

  function renderLandingArticles(resetBatch = true) {
    const grid = document.getElementById("articlesGrid");
    if (!grid || typeof getArticles !== "function") return;
    const articles = getArticles();
    if (!Array.isArray(articles) || articles.length === 0) {
      grid.innerHTML = "";
      return;
    }
    const isFullArticlesPage = document.body && document.body.dataset.page === "articles";
    const listToShow = isFullArticlesPage ? articles : articles.slice(0, 3);

    if (!window.__trieraLandingArticlesLazy) {
      window.__trieraLandingArticlesLazy = createLazySectionController({
        container: grid,
        items: listToShow,
        batchSize: isFullArticlesPage ? 6 : 3,
        sentinelId: "landingArticlesLazySentinel",
        loadMoreLabel: "Load More Articles",
        renderItemHTML: (a) => `
          <article class="article-card">
            <a href="article.html?id=${encodeURIComponent(a.id)}" class="article-card__media" tabindex="-1" aria-hidden="true">
              <img src="${esc(a.image || fallbackImgUrl)}" alt="" loading="lazy">
            </a>
            <div class="article-card__body">
              <span class="badge">${esc(a.readTime || "")}</span>
              <h3><a href="article.html?id=${encodeURIComponent(a.id)}">${esc(a.titleEn || "")}</a></h3>
              <p>${esc(a.excerptEn || "")}</p>
              <div class="card-actions">
                <a href="article.html?id=${encodeURIComponent(a.id)}" class="btn btn--ghost btn--sm" aria-label="Read article: ${esc(a.titleEn || "")}">Read Article</a>
              </div>
            </div>
          </article>`,
        afterBatchRender: (c) => {
          c.querySelectorAll("img").forEach((img) => attachImageFallback(img));
        }
      });
    }

    window.__trieraLandingArticlesLazy.update(listToShow, resetBatch === true);
  }

  function initLandingVideoShowcase() {
    const grid = document.getElementById("landingVideosGrid");
    const typeSelect = document.getElementById("videoTypeFilter");
    const domainSelect = document.getElementById("videoDomainFilter");
    const resetBtn = document.getElementById("videoFilterReset");
    const emptyEl = document.getElementById("landingVideosEmpty");

    if (!grid || typeof getVideos !== "function" || typeof getVideoStyles !== "function") return;

    const refreshFilterOptions = () => {
      const allVideos = getVideos();

      if (typeSelect) {
        const currentVal = typeSelect.value || "all";
        const videoUsedStyles = allVideos.map((v) => v.videoStyle || v.type);
        const styles = buildUnionCategoryList(getVideoStyles(), videoUsedStyles);
        typeSelect.innerHTML =
          `<option value="all">All Types</option>` +
          styles.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join("");
        typeSelect.value = Array.from(typeSelect.options).some((o) => o.value === currentVal)
          ? currentVal
          : "all";
      }

      if (domainSelect && typeof getBusinessDomains === "function") {
        const currentDomain = domainSelect.value || "all";
        const videoUsedDomains = allVideos.map((v) => v.businessDomain);
        const domains = buildUnionCategoryList(getBusinessDomains(), videoUsedDomains);
        domainSelect.innerHTML =
          `<option value="all">All Businesses</option>` +
          domains.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("");
        domainSelect.value = Array.from(domainSelect.options).some((o) => o.value === currentDomain)
          ? currentDomain
          : "all";
      }
    };

    if (!window.__trieraLandingVideosLazy) {
      window.__trieraLandingVideosLazy = createLazySectionController({
        container: grid,
        items: [],
        batchSize: 6,
        sentinelId: "landingVideosLazySentinel",
        loadMoreLabel: "Load More Videos",
        renderItemHTML: (v) => {
          const styleLabel = v.videoStyle || v.type || "";
          return `
          <article class="video-card">
            <video class="video-card__player" data-video-src="${esc(v.videoUrl)}" controls preload="metadata" playsinline aria-label="${esc(v.title || "Triera Ads video")}"></video>
            <div class="video-card__body">
              <div class="video-card__meta" style="flex-wrap:wrap;">
                <span class="badge" style="margin-bottom:0;">${esc(styleLabel)}</span>
                ${v.businessDomain ? `<span class="badge" style="margin-bottom:0; background:var(--bg-alt);">${esc(v.businessDomain)}</span>` : ""}
                <span class="video-card__date">${esc(v.date || "")}</span>
              </div>
              <h3 style="font-size:1.06rem; margin-bottom:0.35rem;">${esc(v.title)}</h3>
              ${v.description ? `<p class="muted" style="font-size:0.88rem;">${esc(v.description)}</p>` : ""}
            </div>
          </article>`;
        },
        afterBatchRender: (c) => {
          hydrateIDBVideoElements(c);
        }
      });
    }

    // resetBatch === true (filters/reset/initial) restarts at the first batch;
    // background syncs pass false so loaded batches and playing videos are left alone.
    const renderVideos = (resetBatch = true) => {
      resetBatch = resetBatch === true;
      refreshFilterOptions();
      const selectedType = typeSelect ? typeSelect.value : "all";
      const selectedDomain = domainSelect ? domainSelect.value : "all";

      const filtered = getVideos()
        .filter((v) => {
          const styleVal = v.videoStyle || v.type || "";
          if (selectedType !== "all" && styleVal !== selectedType) return false;
          if (selectedDomain !== "all" && (v.businessDomain || "") !== selectedDomain) return false;
          return true;
        })
        .sort((a, b) => {
          const tsA = Number(a.timestamp) || new Date(a.date || 0).getTime();
          const tsB = Number(b.timestamp) || new Date(b.date || 0).getTime();
          return tsB - tsA;
        });

      if (filtered.length === 0) {
        window.__trieraLandingVideosLazy.update([], resetBatch);
        if (emptyEl) emptyEl.style.display = "block";
        return;
      }

      if (emptyEl) emptyEl.style.display = "none";
      window.__trieraLandingVideosLazy.update(filtered, resetBatch);
    };

    if (typeSelect) typeSelect.addEventListener("change", () => renderVideos(true));
    if (domainSelect) domainSelect.addEventListener("change", () => renderVideos(true));
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (typeSelect) typeSelect.value = "all";
        if (domainSelect) domainSelect.value = "all";
        renderVideos(true);
      });
    }

    window.refreshLandingVideos = renderVideos;
    renderVideos(true);
  }

  function syncAllDynamicSections() {
    populateBriefProductionTypes();
    renderDynamicFooterSocials();
    renderLandingArticles(false);
    initImageFallbacks();
    if (typeof window.refreshLandingVideos === "function") {
      window.refreshLandingVideos(false);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMobileNav();
    initInquiryDrawer();
    initHeroSlider();
    renderDynamicFooterSocials();
    renderLandingArticles();
    initLandingVideoShowcase();
    initImageFallbacks();
  });

  window.addEventListener("storage", syncAllDynamicSections);
  window.addEventListener("triera:storage-updated", syncAllDynamicSections);

  window.renderDynamicFooterSocials = renderDynamicFooterSocials;
  window.renderDynamicContacts = renderDynamicContacts;
  window.populateBriefProductionTypes = populateBriefProductionTypes;
  window.renderLandingArticles = renderLandingArticles;
  window.attachImageFallback = attachImageFallback;
  window.buildUnionCategoryList = buildUnionCategoryList;
  window.attachCompactFlagSelectBehavior = attachCompactFlagSelectBehavior;
  window.createLazySectionController = createLazySectionController;
  window.hydrateIDBVideoElements = hydrateIDBVideoElements;
  window.releaseVideoElements = releaseVideoElements;
})();