/* =========================================================
   Sarka Vinç — Etkileşimler
   ========================================================= */
(function () {
  "use strict";

  const PHONE = "905355842050";

  /* ---------- Mobil menü ---------- */
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");

  function closeMenu() {
    if (!nav || !burger) return;
    nav.classList.remove("is-open");
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Menüyü aç");
  }

  if (burger && nav) {
    burger.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target) && !burger.contains(e.target)) {
        closeMenu();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  /* ---------- Header kaydırma durumu ---------- */
  const header = document.getElementById("header");
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  }
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  /* ---------- Scroll reveal ---------- */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  // Kart gruplarına kademeli gecikme ekle
  document.querySelectorAll(".services, .features, .tiers, .regions, .steps").forEach(function (group) {
    Array.from(group.children).forEach(function (child, i) {
      if (child.classList.contains("reveal")) {
        child.style.setProperty("--d", (i * 90) + "ms");
      }
    });
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Aktif menü bağlantısı ---------- */
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navLinks = Array.from(document.querySelectorAll(".nav__link"));

  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Teklif formu → WhatsApp ---------- */
  const form = document.getElementById("quoteForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      const name = form.elements.name;
      const phone = form.elements.phone;
      const service = form.elements.service;
      const district = form.elements.district;
      const message = form.elements.message;

      let valid = true;
      [name, phone].forEach(function (field) {
        const ok = field.value.trim().length >= 3 && (field !== phone || field.value.replace(/\D/g, "").length >= 10);
        field.classList.toggle("is-invalid", !ok);
        if (!ok && valid) { field.focus(); }
        if (!ok) valid = false;
      });

      if (!valid) return;

      const lines = [
        "Merhaba Sarka Vinç, teklif almak istiyorum.",
        "",
        "Ad Soyad: " + name.value.trim(),
        "Telefon: " + phone.value.trim(),
        "Hizmet: " + service.value
      ];
      if (district.value.trim()) lines.push("Bölge: " + district.value.trim());
      if (message.value.trim()) lines.push("İş Detayı: " + message.value.trim());

      const url = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener");
    });

    // Hata durumunu yazınca temizle
    form.querySelectorAll("input, textarea").forEach(function (field) {
      field.addEventListener("input", function () {
        field.classList.remove("is-invalid");
      });
    });
  }

  /* ---------- Bölge filtresi (bolgeler.html) ---------- */
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const bolgeCards = Array.from(document.querySelectorAll(".bolge-card"));

  if (filterTabs.length && bolgeCards.length) {
    filterTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        const filter = tab.getAttribute("data-filter");
        filterTabs.forEach(function (t) {
          t.classList.toggle("is-active", t === tab);
          t.setAttribute("aria-pressed", String(t === tab));
        });
        bolgeCards.forEach(function (card) {
          const show = filter === "all" || card.getAttribute("data-region") === filter;
          card.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  /* ---------- Dark mode (tema) ---------- */
  const themeToggle = document.getElementById("themeToggle");
  const rootEl = document.documentElement;
  const THEME_KEY = "sarka-theme";

  function syncToggle() {
    if (!themeToggle) return;
    const dark = rootEl.getAttribute("data-theme") === "dark";
    themeToggle.setAttribute("aria-pressed", String(dark));
    themeToggle.setAttribute("aria-label", dark ? "Aydınlık moda geç" : "Karanlık moda geç");
    themeToggle.setAttribute("title", dark ? "Aydınlık moda geç" : "Karanlık moda geç");
  }

  function setTheme(theme, animate) {
    const dark = theme === "dark";
    if (animate) {
      rootEl.classList.add("theme-transition");
      window.setTimeout(function () { rootEl.classList.remove("theme-transition"); }, 450);
    }
    if (dark) rootEl.setAttribute("data-theme", "dark");
    else rootEl.removeAttribute("data-theme");
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0b1118" : "#0f151d");
    syncToggle();
  }

  syncToggle();

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      const next = rootEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(next, true);
    });
  }
})();
