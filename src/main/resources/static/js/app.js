/* Lencer Eye Care: navigation, 3D card tilt, 3D brand carousel, cart, and forms posting to the Spring Boot API. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- nav ---------- */
  var nav = $("#nav"), burger = $(".burger", nav);
  function closeMenu() { nav.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); }
  burger.addEventListener("click", function (e) {
    e.stopPropagation();
    var open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$(".links a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("click", function (e) { if (!nav.contains(e.target)) closeMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  $("#year").textContent = new Date().getFullYear();

  // If the 3D module could not load (no WebGL, offline CDN, old browser), keep the photo hero.
  setTimeout(function () {
    var h = $("#hero3d");
    if (h && !h.classList.contains("is-ready")) document.documentElement.classList.add("no-webgl");
  }, 6000);

  if ("IntersectionObserver" in window) {
    var linkFor = {};
    $$(".links a").forEach(function (a) { linkFor[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && linkFor[en.target.id]) {
          $$(".links a").forEach(function (a) { a.classList.remove("is-on"); });
          linkFor[en.target.id].classList.add("is-on");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach(function (s) { spy.observe(s); });

    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); rev.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$(".reveal").forEach(function (el) { rev.observe(el); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- 3D tilt on cards ---------- */
  if (finePointer && !reduceMotion) {
    $$("[data-tilt]").forEach(function (card) {
      var max = parseFloat(card.getAttribute("data-tilt-max")) || 10;
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.classList.add("is-tilting");
        card.style.transform = "rotateX(" + ((0.5 - py) * max).toFixed(2) + "deg) rotateY(" + ((px - 0.5) * max).toFixed(2) + "deg) translateZ(6px)";
        card.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", function () {
        card.classList.remove("is-tilting");
        card.style.transform = "";
      });
    });
  }

  /* ---------- 3D brand carousel (CSS 3D ring) ---------- */
  (function () {
    var box = $("#carousel"), ring = $("#ring");
    if (!box || !ring) return;
    var cards = $$(".bcard", ring), n = cards.length, step = 360 / n;
    var supports3d = window.CSS && CSS.supports && CSS.supports("transform-style", "preserve-3d");
    if (reduceMotion || !supports3d) { box.classList.add("is-flat"); return; }
    var radius = 0, angle = 0, target = 0, dragging = false, lastX = 0, paused = false, visible = true;
    function layout() {
      var w = Math.min(box.clientWidth, 1000);
      var cardW = w < 560 ? 140 : 180;
      cards.forEach(function (c) { c.style.width = cardW + "px"; c.style.left = -cardW / 2 + "px"; });
      radius = Math.round((cardW / 2) / Math.tan(Math.PI / n)) + 40;
      cards.forEach(function (c, i) { c.style.transform = "rotateY(" + i * step + "deg) translateZ(" + radius + "px)"; });
    }
    layout();
    window.addEventListener("resize", layout);
    box.addEventListener("pointerenter", function () { paused = true; });
    box.addEventListener("pointerleave", function () { paused = false; dragging = false; });
    box.addEventListener("pointerdown", function (e) { dragging = true; lastX = e.clientX; });
    window.addEventListener("pointerup", function () {
      if (dragging) { dragging = false; target = Math.round(target / step) * step; }
    });
    box.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      target += (e.clientX - lastX) * 0.35; lastX = e.clientX;
    });
    $$("[data-spin]").forEach(function (b) {
      b.addEventListener("click", function () { target = Math.round(target / step) * step - Number(b.getAttribute("data-spin")) * step; });
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(box);
    }
    (function tick() {
      if (visible) {
        if (!paused && !dragging) target -= 0.12;
        angle += (target - angle) * 0.08;
        ring.style.transform = "translateZ(" + -radius + "px) rotateX(-6deg) rotateY(" + angle.toFixed(2) + "deg)";
      }
      requestAnimationFrame(tick);
    })();
  })();

  /* ---------- helpers for forms ---------- */
  function toggleSet(set, on) { set.hidden = !on; set.disabled = !on; }

  function clearErrors(form) {
    $$(".field.is-bad", form).forEach(function (f) { f.classList.remove("is-bad"); var e = $(".err", f); if (e) e.remove(); });
  }
  function markField(form, name, msg) {
    var input = form.elements[name];
    if (!input || !input.closest) return false;
    var f = input.closest(".field");
    if (!f) return false;
    f.classList.add("is-bad");
    var e = document.createElement("span");
    e.className = "err"; e.textContent = msg;
    f.appendChild(e);
    return true;
  }
  /** Client-side check using the browser's constraint validation. Returns true if valid. */
  function validate(form) {
    clearErrors(form);
    var first = null;
    $$("input, select, textarea", form).forEach(function (el) {
      if (el.disabled || el.type === "radio" || el.type === "file") return;
      if (!el.checkValidity()) {
        var msg = el.validity.valueMissing ? "Required" :
          el.validity.patternMismatch ? (el.name === "pincode" ? "Enter a 6-digit pincode" : "Enter a valid 10-digit number") :
          el.validationMessage || "Please check this";
        markField(form, el.name, msg);
        first = first || el;
      }
    });
    if (first) first.focus();
    return !first;
  }
  /** Turns a form into a plain object, skipping empty values and file inputs. */
  function formObject(form) {
    var o = {};
    new FormData(form).forEach(function (v, k) {
      if (v instanceof File) return;
      v = String(v).trim();
      if (v !== "") o[k] = v;
    });
    ["latitude", "longitude", "age"].forEach(function (k) { if (k in o) o[k] = Number(o[k]); });
    return o;
  }
  function showError(box, form, res) {
    var msg = (res && res.error) || "Something went wrong. Please try again, or call 74117 90360.";
    if (res && res.fields) {
      Object.keys(res.fields).forEach(function (k) { markField(form, k, res.fields[k]); });
    }
    box.textContent = msg;
    box.hidden = false;
  }
  function send(url, opts) {
    return fetch(url, opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (body) {
        if (!r.ok) { body = body || {}; body.status = r.status; throw body; }
        return body;
      });
    }, function () { throw { error: "Couldn't reach the server. Check your connection and try again." }; });
  }

  /* ---------- geolocation ---------- */
  $$("[data-locate]").forEach(function (box) {
    var btn = $("[data-locbtn]", box), lat = $("[data-lat]", box), lng = $("[data-lng]", box), link = $("[data-loclink]", box), msg = $("[data-locmsg]", box);
    btn.addEventListener("click", function () {
      if (!navigator.geolocation) { msg.textContent = "Location isn't available on this device. Please type your address."; return; }
      msg.textContent = "Finding your location…";
      navigator.geolocation.getCurrentPosition(function (p) {
        lat.value = p.coords.latitude.toFixed(6);
        lng.value = p.coords.longitude.toFixed(6);
        link.href = "https://www.google.com/maps?q=" + lat.value + "," + lng.value;
        link.hidden = false;
        msg.textContent = "Location added.";
      }, function () {
        msg.textContent = "Couldn't get your location. Please allow access or type your address.";
      }, { enableHighAccuracy: true, timeout: 12000 });
    });
  });
  function resetLocate(form) {
    $$("[data-locate]", form).forEach(function (b) { $("[data-loclink]", b).hidden = true; $("[data-locmsg]", b).textContent = ""; });
  }

  /* ---------- cart ---------- */
  var cart = []; // [{id, name, qty}]
  var list = $("#cartlist"), empty = $("#cartempty"), count = $("#cartcount"), navcount = $("#navcount");
  function totalQty() { return cart.reduce(function (s, i) { return s + i.qty; }, 0); }
  function renderCart() {
    list.innerHTML = "";
    cart.forEach(function (item) {
      var li = document.createElement("li");
      var name = document.createElement("b"); name.textContent = item.name;
      var q = document.createElement("span"); q.className = "muted"; q.textContent = "× " + item.qty;
      var x = document.createElement("button"); x.type = "button"; x.className = "x"; x.textContent = "✕";
      x.setAttribute("aria-label", "Remove " + item.name);
      x.addEventListener("click", function () {
        cart = cart.filter(function (c) { return c.id !== item.id; });
        var card = $('.prod[data-id="' + item.id + '"]'); if (card) card.classList.remove("is-added");
        renderCart();
      });
      li.appendChild(name); li.appendChild(q); li.appendChild(x);
      list.appendChild(li);
    });
    var t = totalQty();
    empty.hidden = t > 0;
    count.textContent = t;
    navcount.textContent = t;
    navcount.hidden = t === 0;
  }
  $$(".prod").forEach(function (card) {
    var out = $("output", card);
    $$("[data-step]", card).forEach(function (b) {
      b.addEventListener("click", function () {
        out.value = Math.max(1, Math.min(20, Number(out.value) + Number(b.getAttribute("data-step"))));
      });
    });
    $("[data-add]", card).addEventListener("click", function () {
      var id = card.getAttribute("data-id"), qty = Number(out.value);
      var existing = cart.filter(function (c) { return c.id === id; })[0];
      if (existing) existing.qty = Math.min(20, existing.qty + qty);
      else cart.push({ id: id, name: card.getAttribute("data-name"), qty: qty });
      card.classList.add("is-added");
      out.value = 1;
      $("#carterr").hidden = true;
      renderCart();
    });
  });
  renderCart();

  /* ---------- checkout ---------- */
  var details = $("#orderdetails"), pay = $("#orderpay"), done = $("#orderdone"), orderErr = $("#ordererr");
  var orderAddr = $("#orderaddr"), rxFile = $("#rxfile");
  function setStep(n) {
    $$("[data-stepper]").forEach(function (li) {
      var s = Number(li.getAttribute("data-stepper"));
      li.classList.toggle("is-on", s === n);
      li.classList.toggle("is-done", s < n);
    });
    details.hidden = n !== 1; pay.hidden = n !== 2; done.hidden = n !== 3;
    $("#checkout").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }
  details.addEventListener("change", function (e) {
    if (e.target.name === "deliveryMode") toggleSet(orderAddr, e.target.value === "Home delivery");
    if (e.target.name === "prescriptionOption") rxFile.hidden = e.target.value !== "Upload prescription";
  });
  details.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = validate(details);
    if (!cart.length) { $("#carterr").textContent = "Please add at least one frame or lens to your order first."; $("#carterr").hidden = false; $("#carterr").scrollIntoView({ block: "center" }); return; }
    if (ok) { orderErr.hidden = true; setStep(2); }
  });
  $("#orderback").addEventListener("click", function () { setStep(1); });
  pay.addEventListener("submit", function (e) {
    e.preventDefault();
    var btn = $('button[type="submit"]', pay);
    var order = formObject(details);
    order.paymentMethod = formObject(pay).paymentMethod;
    order.items = cart.map(function (c) { return { productName: c.name, quantity: c.qty }; });
    var fd = new FormData();
    fd.append("order", new Blob([JSON.stringify(order)], { type: "application/json" }));
    var file = details.elements.prescription.files[0];
    if (file && order.prescriptionOption === "Upload prescription") {
      if (file.size > 10 * 1024 * 1024) { showError(orderErr, details, { error: "Prescription file is too large (max 10 MB)." }); return; }
      fd.append("prescription", file);
    }
    btn.disabled = true; orderErr.hidden = true;
    send("/api/orders", { method: "POST", body: fd }).then(function (res) {
      $("#orderref").textContent = res.reference;
      $("#ordersummary").textContent = totalQty() + " item(s) · " + order.deliveryMode + " · " + order.paymentMethod + " (demo, nothing charged)";
      setStep(3);
      done.focus();
    }).catch(function (err) {
      if (err && err.fields) { setStep(1); showError($("#carterr"), details, err); }
      else showError(orderErr, details, err);
    }).then(function () { btn.disabled = false; });
  });
  $("#neworder").addEventListener("click", function () {
    cart = []; renderCart();
    $$(".prod").forEach(function (c) { c.classList.remove("is-added"); });
    details.reset(); pay.reset(); clearErrors(details); resetLocate(details);
    $("#carterr").textContent = "Please add at least one frame or lens to your order first.";
    $("#carterr").hidden = true;
    toggleSet(orderAddr, true); rxFile.hidden = false;
    setStep(1);
  });

  /* ---------- eye-test booking ---------- */
  var booking = $("#booking"), bookAddr = $("#bookaddr"), bookErr = $("#bookerr");
  var d = new Date(), pad = function (x) { return String(x).padStart(2, "0"); };
  $("#bookdate").min = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  booking.addEventListener("change", function (e) {
    if (e.target.name === "visitType") toggleSet(bookAddr, e.target.value === "Home visit");
  });
  booking.addEventListener("submit", function (e) {
    e.preventDefault();
    bookErr.hidden = true;
    if (!validate(booking)) return;
    var body = formObject(booking), btn = $('button[type="submit"]', booking);
    btn.disabled = true;
    send("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (res) {
        $("#bookref").textContent = res.reference;
        $("#booksummary").textContent = body.name + " · " + body.date + " · " + body.timeSlot + " · " + body.visitType;
        booking.hidden = true; $("#booked").hidden = false; $("#booked").focus();
      })
      .catch(function (err) { showError(bookErr, booking, err); })
      .then(function () { btn.disabled = false; });
  });
  $("#rebook").addEventListener("click", function () {
    booking.reset(); clearErrors(booking); resetLocate(booking); toggleSet(bookAddr, false);
    $("#booked").hidden = true; booking.hidden = false;
  });

  /* ---------- contact ---------- */
  var contact = $("#contactform"), contactErr = $("#contacterr");
  contact.addEventListener("submit", function (e) {
    e.preventDefault();
    contactErr.hidden = true;
    if (!validate(contact)) return;
    var body = formObject(contact), btn = $('button[type="submit"]', contact);
    btn.disabled = true;
    send("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function () {
        $("#sentmsg").textContent = "Thanks, " + body.name + ". We'll get back to you on " + body.phone + ".";
        contact.hidden = true; $("#sent").hidden = false; $("#sent").focus();
      })
      .catch(function (err) { showError(contactErr, contact, err); })
      .then(function () { btn.disabled = false; });
  });
})();
