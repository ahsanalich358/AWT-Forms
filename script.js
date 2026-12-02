const THEME_META = {
  teal: {
    shortName: "Teal",
    name: "Spruce Teal",
    hex: "#0F766E",
    banner: "assets/banner-teal.png",
  },
  cobalt: {
    shortName: "Cobalt",
    name: "Royal Cobalt",
    hex: "#1D4ED8",
    banner: "assets/banner-cobalt.png",
  },
  copper: {
    shortName: "Copper",
    name: "Warm Copper",
    hex: "#B45309",
    banner: "assets/banner-copper.png",
  },
  plum: {
    shortName: "Plum",
    name: "Midnight Plum",
    hex: "#7E22CE",
    banner: "assets/banner-plum.png",
  },
  obsidian: {
    shortName: "Obsidian",
    name: "Obsidian Dark",
    hex: "#10B981",
    banner: "assets/banner-obsidian.png",
  },
};

/*
 * =========================================================================
 * PERMANENT GOOGLE FORM CONFIGURATION
 * Wired directly to your Contact Information Google Form (formResponse).
 * =========================================================================
 */
const GOOGLE_FORM_CONFIG = {
  "formResponseUrl": "https://docs.google.com/forms/d/e/1FAIpQLSd3L6tihRH0fH4oIeqE5ExcsD5m67e99BvFWKitK2Oy2PsERQ/formResponse",
  "entries": {
    "fullName": "entry.877086558",
    "email": "entry.1498135098",
    "address": "entry.1424661284",
    "phone": "entry.2606285"
  }
};

let activeCustomConfig = loadSavedCustomConfig();
let pendingCustomConfig = null;

function loadSavedCustomConfig() {
  try {
    const raw = localStorage.getItem("devspark-custom-fields-config");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.formResponseUrl && Array.isArray(parsed.fields) && parsed.fields.length) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

document.addEventListener("DOMContentLoaded", () => {
  initThemeSwitcher();
  initMobileNav();
  initScrollEffects();
  initTrackShortcuts();
  initGoogleFormEmbedShell();
});

function initThemeSwitcher() {
  let savedTheme = "teal";
  try {
    const stored = localStorage.getItem("devspark-theme");
    if (stored && THEME_META[stored]) savedTheme = stored;
  } catch {
    // Ignore storage access errors
  }

  applyTheme(savedTheme);

  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const choice = btn.getAttribute("data-theme-choice");
      if (choice && THEME_META[choice]) {
        applyTheme(choice);
        try {
          localStorage.setItem("devspark-theme", choice);
        } catch {
          // Ignore storage write errors
        }
      }
    });
  });
}

function applyTheme(themeKey) {
  const meta = THEME_META[themeKey] || THEME_META.teal;
  document.documentElement.setAttribute("data-theme", themeKey);

  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    const isActive = btn.getAttribute("data-theme-choice") === themeKey;
    btn.classList.toggle("is-active", isActive);
    if (btn.hasAttribute("aria-pressed")) {
      btn.setAttribute("aria-pressed", String(isActive));
    }
  });

  const pillLabel = document.getElementById("activeThemePillLabel");
  if (pillLabel) pillLabel.textContent = meta.shortName;

  const favicon = document.getElementById("dynamicFavicon");
  if (favicon) {
    const encodedHex = encodeURIComponent(meta.hex);
    favicon.setAttribute(
      "href",
      `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 36 36'%3E%3Crect width='36' height='36' rx='9' fill='${encodedHex}'/%3E%3Cpath d='M11 18l5-6v4h9l-5 8v-4h-9z' fill='%23ffffff'/%3E%3C/svg%3E`
    );
  }
}

function initMobileNav() {
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("siteNav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function initScrollEffects() {
  const progressBar = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  const navLinks = Array.from(document.querySelectorAll(".site-nav .nav-link"));
  const sections = ["overview", "tracks", "schedule", "faq", "register"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    if (progressBar) {
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }
    if (backToTop) {
      backToTop.hidden = scrollTop < 420;
    }
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if ("IntersectionObserver" in window && sections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.id;
          navLinks.forEach((link) => {
            const matches = link.getAttribute("href") === `#${activeId}`;
            link.classList.toggle("is-current", matches);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => spyObserver.observe(sec));

    const revealTargets = document.querySelectorAll(
      ".highlight-item, .track-card, .timeline-step, .faq-item"
    );
    revealTargets.forEach((el) => el.classList.add("reveal-item"));

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealTargets.forEach((el) => revealObserver.observe(el));
  }
}

function initTrackShortcuts() {
  const regCard = document.getElementById("regCard");
  const toast = document.getElementById("trackSelectionToast");
  const toastName = document.getElementById("trackSelectionName");

  document.querySelectorAll("[data-select-track]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const trackValue = btn.getAttribute("data-select-track");
      if (!trackValue) return;

      document.querySelectorAll("[data-track-card]").forEach((card) => {
        card.classList.toggle(
          "is-selected",
          card.getAttribute("data-track-card") === trackValue
        );
      });

      const radio = document.querySelector(
        `input[name="demoTrack"][value="${CSS.escape(trackValue)}"]`
      );
      if (radio) {
        radio.checked = true;
      }

      if (toast && toastName) {
        toastName.textContent = trackValue;
        toast.hidden = false;
      }

      if (regCard) {
        regCard.classList.add("is-highlighted");
        window.setTimeout(() => regCard.classList.remove("is-highlighted"), 1600);
      }
    });
  });
}

function initGoogleFormEmbedShell() {
  const wrapper = document.getElementById("googleFormWrapper");
  const nativeContainer = document.getElementById("nativeFormContainer");
  const utilityWrap = document.getElementById("embedUtilityWrap");
  if (!wrapper || !nativeContainer) return;

  const placeholderIframe = wrapper.querySelector('iframe[data-placeholder="true"]');
  const realIframes = Array.from(wrapper.querySelectorAll("iframe")).filter(
    (frame) =>
      !frame.hasAttribute("data-placeholder") &&
      !frame.classList.contains("hidden-submit-frame")
  );

  if (realIframes.length > 0 || !placeholderIframe) {
    nativeContainer.remove();
    if (utilityWrap) utilityWrap.remove();
    wrapper.classList.add("is-iframe-active");
    return;
  }

  placeholderIframe.remove();
  if (activeCustomConfig) {
    renderCustomFieldsMode(activeCustomConfig);
  }
  initEmbedDrawerToggle();
  initPrefillConnector();
  initNativeFormFlow();
}

function initEmbedDrawerToggle() {
  const toggleBtn = document.getElementById("embedDrawerToggle");
  const drawer = document.getElementById("embedSetupDrawer");
  if (!toggleBtn || !drawer) return;

  toggleBtn.addEventListener("click", () => {
    const willOpen = drawer.hidden;
    drawer.hidden = !willOpen;
    toggleBtn.setAttribute("aria-expanded", String(willOpen));
  });
}

function inferFieldMeta(rawSample, index) {
  const cleanLabel = rawSample && rawSample.trim() ? rawSample.trim() : `Field ${index + 1}`;
  const lower = cleanLabel.toLowerCase();

  let type = "text";
  let fullWidth = false;
  let required = index < 2;

  if (lower.includes("email") || lower.includes("@")) {
    type = "email";
    required = true;
  } else if (lower.includes("phone") || lower.includes("mobile") || lower.includes("contact")) {
    type = "tel";
    required = false;
  } else if (
    lower.includes("comment") ||
    lower.includes("message") ||
    lower.includes("note") ||
    lower.includes("feedback") ||
    lower.includes("question") ||
    lower.includes("allerg") ||
    lower.includes("bring")
  ) {
    type = "textarea";
    fullWidth = true;
    required = false;
  } else if (lower.includes("address")) {
    required = true;
  }

  return {
    id: `customField${index + 1}`,
    label: cleanLabel,
    type,
    placeholder: `Enter ${cleanLabel.toLowerCase()}`,
    required,
    fullWidth,
  };
}

function parsePrefilledGoogleFormUrl(rawInput) {
  let candidate = rawInput.trim();
  if (!candidate) return null;

  // Extract src if user accidentally pasted an <iframe> tag
  if (candidate.toLowerCase().includes("<iframe")) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(candidate, "text/html");
    const frame = doc.querySelector("iframe");
    candidate = frame?.getAttribute("src")?.trim() || "";
  }

  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:" || url.hostname !== "docs.google.com") return null;
    if (!url.pathname.includes("/forms/")) return null;

    const responsePath = url.pathname
      .replace(/\/viewform.*$/, "/formResponse")
      .replace(/\/prefill.*$/, "/formResponse");
    if (!responsePath.endsWith("/formResponse")) return null;

    const byEntry = new Map();
    for (const [key, val] of url.searchParams.entries()) {
      if (/^entry\.\d+$/.test(key)) {
        if (!byEntry.has(key)) {
          byEntry.set(key, []);
        }
        if (val && val.trim()) {
          byEntry.get(key).push(val.trim());
        }
      }
    }
    if (byEntry.size === 0) return { missingEntries: true };

    const detectedEntries = Array.from(byEntry.entries()).map(([key, samples]) => ({
      key,
      sample: samples.join(", "),
    }));

    const fields = detectedEntries.map((item, idx) => ({
      ...inferFieldMeta(item.sample, idx),
      entry: item.key,
    }));

    const entries = {};
    const slotNames = ["fullName", "email", "address", "phone", "comments"];
    fields.forEach((f, idx) => {
      entries[slotNames[idx] || f.id] = f.entry;
    });

    return {
      formResponseUrl: `${url.origin}${responsePath}`,
      fields,
      entries,
      detectedEntries,
    };
  } catch {
    return null;
  }
}

function setDefaultFieldsDisabled(disabled) {
  const defaultGrid = document.getElementById("defaultFieldsGrid");
  const trackBlock = document.getElementById("trackSectionBlock");
  if (defaultGrid) {
    defaultGrid.hidden = disabled;
    defaultGrid.querySelectorAll("input, textarea").forEach((el) => {
      el.disabled = disabled;
    });
  }
  if (trackBlock) {
    trackBlock.hidden = disabled;
    trackBlock.querySelectorAll("input, textarea").forEach((el) => {
      el.disabled = disabled;
    });
  }
}

function renderCustomFieldsMode(config) {
  const form = document.getElementById("demoFormPreview");
  const customMount = document.getElementById("customFieldsMount");
  if (!form || !customMount || !config) return;

  activeCustomConfig = config;
  form.setAttribute("action", config.formResponseUrl);
  setDefaultFieldsDisabled(true);

  customMount.replaceChildren();
  config.fields.forEach((field, idx) => {
    const group = document.createElement("div");
    group.className = field.fullWidth ? "field-group field-group-full" : "field-group";

    const inputId = `cf_${field.id || idx}`;
    const label = document.createElement("label");
    label.className = "field-label";
    label.setAttribute("for", inputId);
    label.textContent = field.label + " ";

    const tag = document.createElement("span");
    if (field.required) {
      tag.className = "req-star";
      tag.textContent = "*";
    } else {
      tag.className = "opt-note";
      tag.textContent = "(Optional)";
    }
    label.appendChild(tag);

    let control;
    if (field.type === "textarea") {
      control = document.createElement("textarea");
      control.rows = 3;
      control.className = "field-control field-textarea";
    } else {
      control = document.createElement("input");
      control.type = field.type || "text";
      control.className = "field-control";
    }

    control.id = inputId;
    control.name = field.entry;
    control.placeholder = field.placeholder || `Enter ${field.label}`;
    control.required = Boolean(field.required);
    control.setAttribute("data-field-label", field.label);

    group.append(label, control);
    customMount.appendChild(group);
  });

  customMount.hidden = false;
}

function restoreDefaultStaticMode() {
  const form = document.getElementById("demoFormPreview");
  const customMount = document.getElementById("customFieldsMount");
  activeCustomConfig = null;
  pendingCustomConfig = null;

  if (customMount) {
    customMount.replaceChildren();
    customMount.hidden = true;
  }
  setDefaultFieldsDisabled(false);

  if (form) {
    form.setAttribute("action", GOOGLE_FORM_CONFIG.formResponseUrl);
  }
}

function initPrefillConnector() {
  const input = document.getElementById("prefillLinkInput");
  const connectBtn = document.getElementById("connectPrefillBtn");
  const disconnectBtn = document.getElementById("disconnectPrefillBtn");
  const statusEl = document.getElementById("prefillStatus");
  const editorBox = document.getElementById("fieldEditorBox");
  const editorRows = document.getElementById("fieldEditorRows");
  const applyEditedBtn = document.getElementById("applyEditedFieldsBtn");
  const configBox = document.getElementById("prefillConfigBox");
  const configPre = document.getElementById("prefillConfigPre");
  const copyBtn = document.getElementById("copyConfigBtn");

  if (!input || !connectBtn || !statusEl) return;

  const renderFieldEditor = (cfg) => {
    if (!editorBox || !editorRows) return;
    editorRows.replaceChildren();
    cfg.fields.forEach((f, idx) => {
      const row = document.createElement("div");
      row.className = "field-editor-row";

      const labelInput = document.createElement("input");
      labelInput.type = "text";
      labelInput.className = "tester-input";
      labelInput.value = f.label;
      labelInput.setAttribute("data-edit-idx", String(idx));
      labelInput.setAttribute("aria-label", `Field ${idx + 1} label`);

      const reqLabel = document.createElement("label");
      const reqCheck = document.createElement("input");
      reqCheck.type = "checkbox";
      reqCheck.checked = Boolean(f.required);
      reqCheck.setAttribute("data-edit-req", String(idx));

      reqLabel.append(reqCheck, document.createTextNode("Required"));
      row.append(labelInput, reqLabel);
      editorRows.appendChild(row);
    });
    editorBox.hidden = false;
  };

  const renderConnectedState = (cfg) => {
    statusEl.classList.remove("is-error");
    statusEl.textContent = `Connected ${cfg.fields.length} field(s) into our 5-theme colored form! Google's white UI will never be shown.`;
    if (disconnectBtn) disconnectBtn.hidden = false;
    renderFieldEditor(cfg);

    if (configBox && configPre) {
      const mapped = {};
      const slotNames = ["fullName", "email", "address", "phone", "comments"];
      cfg.fields.forEach((f, idx) => {
        mapped[slotNames[idx] || f.id] = f.entry;
      });
      configPre.textContent = `const GOOGLE_FORM_CONFIG = ${JSON.stringify(
        {
          formResponseUrl: cfg.formResponseUrl,
          entries: mapped,
        },
        null,
        2
      )};`;
      configBox.hidden = false;
    }
  };

  if (activeCustomConfig) {
    renderConnectedState(activeCustomConfig);
  }

  connectBtn.addEventListener("click", () => {
    const parsed = parsePrefilledGoogleFormUrl(input.value);
    if (!parsed) {
      statusEl.textContent =
        "Please paste a valid https://docs.google.com/forms/... link.";
      statusEl.classList.add("is-error");
      return;
    }

    if (parsed.missingEntries) {
      statusEl.textContent =
        "That link does not include ?entry.XXXXX field IDs (so it would show Google's form). In Google Forms, click ⋮ → Get pre-filled link, type dummy text in each question, click Get link → Copy link, and paste it here!";
      statusEl.classList.add("is-error");
      return;
    }

    const cfg = {
      formResponseUrl: parsed.formResponseUrl,
      fields: parsed.fields,
    };
    pendingCustomConfig = cfg;
    renderCustomFieldsMode(cfg);
    try {
      localStorage.setItem("devspark-custom-fields-config", JSON.stringify(cfg));
    } catch {
      // Ignore storage write errors
    }
    renderConnectedState(cfg);
  });

  if (applyEditedBtn) {
    applyEditedBtn.addEventListener("click", () => {
      const cfg = pendingCustomConfig || activeCustomConfig;
      if (!cfg) return;

      document.querySelectorAll("[data-edit-idx]").forEach((inp) => {
        const idx = Number(inp.getAttribute("data-edit-idx"));
        if (cfg.fields[idx]) {
          const updatedLabel = inp.value.trim() || cfg.fields[idx].label;
          const reinferred = inferFieldMeta(updatedLabel, idx);
          cfg.fields[idx].label = updatedLabel;
          cfg.fields[idx].type = reinferred.type;
          cfg.fields[idx].fullWidth = reinferred.fullWidth;
          cfg.fields[idx].placeholder = `Enter ${updatedLabel.toLowerCase()}`;
        }
      });
      document.querySelectorAll("[data-edit-req]").forEach((chk) => {
        const idx = Number(chk.getAttribute("data-edit-req"));
        if (cfg.fields[idx]) {
          cfg.fields[idx].required = chk.checked;
        }
      });

      renderCustomFieldsMode(cfg);
      try {
        localStorage.setItem("devspark-custom-fields-config", JSON.stringify(cfg));
      } catch {
        // Ignore storage write errors
      }
      statusEl.classList.remove("is-error");
      statusEl.textContent = "Updated custom form labels!";
    });
  }

  if (disconnectBtn) {
    disconnectBtn.addEventListener("click", () => {
      try {
        localStorage.removeItem("devspark-custom-fields-config");
      } catch {
        // Ignore storage errors
      }
      restoreDefaultStaticMode();
      if (editorBox) editorBox.hidden = true;
      if (configBox) configBox.hidden = true;
      disconnectBtn.hidden = true;
      statusEl.classList.remove("is-error");
      statusEl.textContent = "Restored default permanently connected 5-field form.";
    });
  }

  if (copyBtn && configPre) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(configPre.textContent);
        copyBtn.textContent = "Copied!";
        window.setTimeout(() => (copyBtn.textContent = "Copy JS Config"), 1600);
      } catch {
        copyBtn.textContent = "Select & Copy";
      }
    });
  }
}

function initNativeFormFlow() {
  const form = document.getElementById("demoFormPreview");
  const hiddenTarget = document.getElementById("hiddenGoogleTarget");
  const successBox = document.getElementById("demoFormSuccess");
  const confirmSubtitle = document.getElementById("confirmSubtitle");
  const summaryGrid = document.getElementById("confirmSummaryGrid");
  const resetSuccessBtn = document.getElementById("demoResetSuccess");
  const submitBtn = document.getElementById("nativeSubmitBtn");
  if (!form || !successBox) return;

  let awaitingGoogleReply = false;
  let fallbackTimer = null;

  const showSuccessTicket = (snapshot) => {
    awaitingGoogleReply = false;
    if (fallbackTimer) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Complete Registration <span aria-hidden="true">&rarr;</span>';
    }

    if (confirmSubtitle) {
      confirmSubtitle.innerHTML = `Thank you, <strong>${escapeHtml(snapshot.primaryName)}</strong>. Your details have been saved right inside this page.`;
    }

    if (summaryGrid) {
      summaryGrid.replaceChildren();
      snapshot.items.forEach((item) => {
        const wrap = document.createElement("div");
        const dt = document.createElement("dt");
        dt.textContent = item.label;
        const dd = document.createElement("dd");
        dd.textContent = item.value || "—";
        wrap.append(dt, dd);
        summaryGrid.appendChild(wrap);
      });
    }

    form.hidden = true;
    successBox.hidden = false;
  };

  if (hiddenTarget) {
    hiddenTarget.addEventListener("load", () => {
      if (!awaitingGoogleReply) return;
      showSuccessTicket(getFormSnapshot(form));
    });
  }

  form.addEventListener("submit", (event) => {
    if (!form.checkValidity()) {
      event.preventDefault();
      form.reportValidity();
      return;
    }

    const snapshot = getFormSnapshot(form);

    if (!activeCustomConfig && !GOOGLE_FORM_CONFIG.formResponseUrl) {
      event.preventDefault();
      showSuccessTicket(snapshot);
      return;
    }

    if (!activeCustomConfig) {
      const commentsInput = document.getElementById("demoComments");
      const track = form.querySelector('input[name="demoTrack"]:checked')?.value || "";
      if (commentsInput && track && !commentsInput.value.includes(track)) {
        const raw = commentsInput.value.trim();
        commentsInput.value = raw ? `${track} — ${raw}` : track;
        snapshot.items[snapshot.items.length - 1].value = commentsInput.value;
      }
    }

    awaitingGoogleReply = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting…";
    }

    fallbackTimer = window.setTimeout(() => {
      if (awaitingGoogleReply) {
        showSuccessTicket(snapshot);
      }
    }, 2200);
  });

  if (resetSuccessBtn) {
    resetSuccessBtn.addEventListener("click", () => {
      form.reset();
      form.hidden = false;
      successBox.hidden = true;
    });
  }
}

function getFormSnapshot(form) {
  if (activeCustomConfig) {
    const items = activeCustomConfig.fields.map((field, idx) => {
      const el = document.getElementById(`cf_${field.id || idx}`);
      return {
        label: field.label,
        value: el ? el.value.trim() : "",
      };
    });
    return {
      primaryName: items[0]?.value || "Participant",
      items,
    };
  }

  const track = form.querySelector('input[name="demoTrack"]:checked')?.value || "";
  const rawComments = document.getElementById("demoComments")?.value.trim() || "";
  const combinedComments =
    track && rawComments
      ? `${track} — ${rawComments}`
      : track || rawComments || "—";

  const fullName = document.getElementById("demoFullName")?.value.trim() || "Participant";
  return {
    primaryName: fullName,
    items: [
      { label: "Email", value: document.getElementById("demoEmail")?.value.trim() || "—" },
      { label: "Phone", value: document.getElementById("demoPhone")?.value.trim() || "—" },
      { label: "Address", value: document.getElementById("demoAddress")?.value.trim() || "—" },
      { label: "Track / Comments", value: combinedComments },
    ],
  };
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
