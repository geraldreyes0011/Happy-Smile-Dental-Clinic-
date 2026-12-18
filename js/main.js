(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");
  var CLINIC_PHONE_INTL = "639621209573";   // 0962 120 9573 (call / WhatsApp)
  var CLINIC_PHONE_LOCAL = "09621209573";

  /* Header shadow on scroll */
  var header = document.querySelector(".site-header");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 10); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = document.getElementById("menuToggle");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); toggle.focus(); } });

  /* Active nav link */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav ul a"));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  function markActive() {
    var y = window.scrollY + 140, idx = 0;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top + window.scrollY <= y) idx = i; });
    links.forEach(function (a, i) { a.classList.toggle("active", i === idx); });
  }
  window.addEventListener("scroll", markActive, { passive: true });
  markActive();

  /* Open / closed status, Manila time (Mon–Sat 9:00–17:00) */
  var status = document.getElementById("openStatus");
  try {
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var get = function (t) { return (parts.find(function (p) { return p.type === t; }) || {}).value; };
    var day = get("weekday"), mins = (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10);
    var isOpen = day !== "Sun" && mins >= 540 && mins < 1020;
    status.classList.add(isOpen ? "open" : "closed");
    status.textContent = isOpen ? "Open now · until 5:00pm" : "Closed now · Mon–Sat 9:00am–5:00pm";
  } catch (e) { /* keep default text */ }

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* Gallery lightbox */
  var items = Array.prototype.slice.call(document.querySelectorAll(".g-item[data-full]"));
  var lb = document.getElementById("lightbox");
  var lbImg = lb.querySelector("img"), lbCap = lb.querySelector("figcaption");
  var current = 0, lastFocus = null;
  function show(i) {
    current = (i + items.length) % items.length;
    var it = items[current];
    lbImg.src = it.dataset.full;
    lbImg.alt = it.querySelector("img").alt;
    lbCap.textContent = it.dataset.caption;
  }
  function openLb(i) { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = "hidden"; lb.querySelector(".lb-close").focus(); }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
  items.forEach(function (it, i) { it.addEventListener("click", function () { openLb(i); }); });
  lb.querySelector(".lb-close").addEventListener("click", closeLb);
  lb.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "Tab") { // keep focus inside
      var f = lb.querySelectorAll("button"), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* Appointment form */
  var form = document.getElementById("bookForm");
  var statusEl = document.getElementById("formStatus");
  var dateInput = document.getElementById("f-date");
  function manilaToday() {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date()); // YYYY-MM-DD
  }
  dateInput.min = manilaToday();

  function setErr(input, msg) {
    var field = input.closest(".field");
    field.classList.toggle("invalid", !!msg);
    field.querySelector(".err").textContent = msg || "";
    input.setAttribute("aria-invalid", msg ? "true" : "false");
  }
  function validate() {
    var ok = true, first = null;
    function check(input, msg) { setErr(input, msg); if (msg) { ok = false; first = first || input; } }
    var name = form.name.value.trim();
    check(form.name, name.length < 2 ? "Please enter your name." : "");
    var phone = form.phone.value.replace(/[\s()-]/g, "");
    check(form.phone, !/^(\+?63|0)9\d{9}$/.test(phone) ? "Please enter a valid mobile number, e.g. 0917 123 4567." : "");
    var d = form.date.value, dMsg = "";
    if (!d) dMsg = "Please choose a date.";
    else if (d < manilaToday()) dMsg = "Please choose today or a later date.";
    else if (new Date(d + "T12:00:00").getDay() === 0) dMsg = "The clinic is closed on Sundays. Please pick Monday to Saturday.";
    check(form.date, dMsg);
    check(form.time, !form.time.value ? "Please choose a time." : "");
    check(form.service, !form.service.value ? "Please choose a service." : "");
    if (first) first.focus();
    return ok;
  }
  ["name", "phone", "date", "time", "service"].forEach(function (n) {
    form[n].addEventListener("change", function () { if (form[n].closest(".field").classList.contains("invalid")) validate(); });
  });

  function buildMessage() {
    var d = new Date(form.date.value + "T12:00:00");
    var nice = d.toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    var lines = [
      "Hello Happy Smile Dental Clinic! I'd like to request an appointment.",
      "Name: " + form.name.value.trim(),
      "Mobile: " + form.phone.value.trim(),
      "Preferred date: " + nice,
      "Preferred time: " + form.time.value,
      "Service: " + form.service.value
    ];
    var msg = form.message.value.trim();
    if (msg) lines.push("Message: " + msg);
    return lines.join("\n");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    statusEl.className = "form-status";
    statusEl.textContent = "";
    if (!validate()) {
      statusEl.classList.add("bad");
      statusEl.textContent = "Please check the highlighted fields.";
      return;
    }
    var via = (e.submitter && e.submitter.dataset.via) || "whatsapp";
    var text = encodeURIComponent(buildMessage());
    var url = via === "sms"
      ? "sms:" + CLINIC_PHONE_LOCAL + "?&body=" + text
      : "https://wa.me/" + CLINIC_PHONE_INTL + "?text=" + text;
    if (via === "sms") { window.location.href = url; }
    else { window.open(url, "_blank", "noopener"); }
    statusEl.classList.add("ok");
    statusEl.textContent = via === "sms"
      ? "Your messaging app should open with your request filled in. Press send to deliver it to the clinic. If nothing opened, text or call 0962 120 9573."
      : "WhatsApp should open with your request filled in. Press send to deliver it to the clinic. If nothing opened, call or text 0962 120 9573.";
  });

  /* Year */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
