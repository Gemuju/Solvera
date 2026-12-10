/* Solvera Media Africa — site behaviour (no dependencies) */
(function () {
  "use strict";
  function initSite() {
  var CFG = window.SOLVERA_CONFIG || {};
  var doc = document;
  doc.documentElement.classList.remove("no-js");

  /* ---------- Header: sticky style + mobile menu ---------- */
  var header = doc.querySelector(".site-header");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 24); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var menuBtn = doc.querySelector(".menu-btn");
  var navLinks = doc.getElementById("primary-nav");
  function setMenu(open) {
    if (!menuBtn || !navLinks) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    navLinks.classList.toggle("open", open);
    doc.body.style.overflow = open ? "hidden" : "";
    doc.body.classList.toggle("menu-open", open);
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
    navLinks.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") { setMenu(false); menuBtn.focus(); } });
    window.matchMedia("(min-width: 901px)").addEventListener("change", function () { setMenu(false); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = doc.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Photo slots: hide broken images, keep brand-pattern fallback ---------- */
  doc.querySelectorAll(".frame img").forEach(function (img) {
    function miss() { img.classList.add("missing"); }
    img.addEventListener("error", miss);
    if (img.complete && img.naturalWidth === 0) miss();
  });

  /* ---------- Footer year ---------- */
  doc.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Logos (use supplied assets only; never recreated) ---------- */
  doc.querySelectorAll("[data-logo]").forEach(function (slot) {
    var src = slot.getAttribute("data-logo") === "light" ? CFG.logoLight : CFG.logoDark;
    if (!src) return;
    var img = new Image();
    img.alt = "Solvera Media Africa";
    img.onload = function () {
      var fallback = slot.querySelector(".wordmark");
      if (fallback) fallback.hidden = true;
      slot.prepend(img);
    };
    img.src = src;
  });

  /* ---------- Configurable contact details & social links ---------- */
  var anyDetail = false;
  doc.querySelectorAll("[data-cfg]").forEach(function (el) {
    var key = el.getAttribute("data-cfg");
    var val = CFG[key];
    if (!val) return;
    anyDetail = true;
    var link = el.querySelector("a");
    if (link) {
      link.textContent = val;
      link.href = key === "email" ? "mailto:" + val : key === "phone" ? "tel:" + val.replace(/[^+\d]/g, "") : "#";
    } else {
      var v = el.querySelector(".v"); if (v) v.textContent = val;
    }
    el.hidden = false;
  });

  var labels = { instagram: "Instagram", linkedin: "LinkedIn", facebook: "Facebook", x: "X", youtube: "YouTube", tiktok: "TikTok" };
  doc.querySelectorAll("[data-social]").forEach(function (box) {
    var social = CFG.social || {};
    Object.keys(labels).forEach(function (k) {
      if (!social[k]) return;
      anyDetail = true;
      var a = doc.createElement("a");
      a.href = social[k]; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.textContent = labels[k];
      if (box.tagName === "UL") { var li = doc.createElement("li"); li.appendChild(a); box.appendChild(li); }
      else box.appendChild(a);
    });
    if (box.children.length) box.hidden = false;
    var group = box.closest("[data-social-group]"); if (group && box.children.length) group.hidden = false;
  });
  doc.querySelectorAll("[data-needs-config]").forEach(function (n) { n.hidden = !!CFG.formEndpoint; });

  /* ---------- Contact form ---------- */
  var form = doc.getElementById("enquiry-form");
  if (!form) return;
  var status = doc.getElementById("form-status");
  var submitBtn = form.querySelector('button[type="submit"]');
  var btnText = submitBtn.querySelector(".t");
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var rules = {
    name: function (v) { return v.trim().length < 2 ? "Please enter your full name." : ""; },
    email: function (v) { return !v.trim() ? "Please enter your business email." : !emailRe.test(v.trim()) ? "That email address doesn’t look right. Please check it." : ""; },
    company: function (v) { return v.trim().length < 2 ? "Please tell us your company or brand name." : ""; },
    service: function (v) { return !v ? "Please choose the service you’re interested in." : ""; },
    message: function (v) { return v.trim().length < 20 ? "Please share a little more (at least 20 characters) so we can respond usefully." : ""; }
  };

  function validateField(input) {
    var rule = rules[input.name]; if (!rule) return true;
    var msg = rule(input.value);
    var field = input.closest(".field");
    var err = field.querySelector(".err");
    field.classList.toggle("invalid", !!msg);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    err.textContent = msg;
    return !msg;
  }
  form.querySelectorAll("input, select, textarea").forEach(function (inp) {
    inp.addEventListener("blur", function () { validateField(inp); });
    inp.addEventListener("input", function () { if (inp.closest(".field").classList.contains("invalid")) validateField(inp); });
  });

  function show(type, html) {
    status.className = "form-status show " + type;
    status.innerHTML = html;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.className = "form-status";
    var firstBad = null;
    form.querySelectorAll("input, select, textarea").forEach(function (inp) {
      if (!validateField(inp) && !firstBad) firstBad = inp;
    });
    if (firstBad) { firstBad.focus(); show("error", "Please fix the highlighted fields and try again."); return; }

    if (form.elements["website"] && form.elements["website"].value) return; // honeypot

    if (!CFG.formEndpoint) {
      show("info", "<strong>Form not connected yet.</strong> Your message was not sent. The site owner needs to add a form endpoint in <code>config.js</code> (<code>formEndpoint</code>). Until then, please use the contact details on this page if shown.");
      return;
    }

    submitBtn.disabled = true; submitBtn.classList.add("loading"); btnText.textContent = "Sending…";
    var data = new FormData(form);
    data.delete("website");

    fetch(CFG.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        form.reset();
        show("success", "<strong>Thank you.</strong> Your enquiry has been sent. We’ll review it and get back to you.");
        status.setAttribute("tabindex", "-1"); status.focus();
      })
      .catch(function () {
        show("error", "<strong>Something went wrong.</strong> Your enquiry could not be sent. Please try again in a moment.");
      })
      .finally(function () {
        submitBtn.disabled = false; submitBtn.classList.remove("loading"); btnText.textContent = "Send Project Enquiry";
      });
  });
  }
  if (window.SOLVERA_CONTENT_READY) initSite();
  else document.addEventListener("solvera:content-ready", initSite, { once: true });
})();
