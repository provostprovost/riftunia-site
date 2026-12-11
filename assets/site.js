// Riftunia site script. Stores nothing, sends nothing.
// 1. Whole-pixel sizing: every piece of pixel art is drawn at a whole number of device pixels
//    per art pixel (data-art = file pixels per art pixel), never stretched.
// 2. The header: the art/marketing "At the Gate" layers (wide on desktop, portrait on phones) at a
//    whole-number scale, the wordmark in the sky band, and a parallax drift with scroll and pointer
//    in whole art pixels. prefers-reduced-motion: nothing moves and the clip doesn't autoplay.
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var portraitQuery = window.matchMedia("(max-aspect-ratio: 7/10)");
  function dpr() { return window.devicePixelRatio || 1; }
  function natural(img) { return { w: img.naturalWidth, h: img.naturalHeight }; }
  function artSize(img) {
    var k = parseFloat(img.getAttribute("data-art")) || 1, n = natural(img);
    return { w: n.w / k, h: n.h / k };
  }
  function setSize(el, w, h) { el.style.width = w + "px"; el.style.height = h + "px"; }

  // ---------- 1. Whole-pixel sizing ----------
  // data-fit="contain": the largest whole scale that fits the parent's width.
  // data-fit="best": contain, or one step larger when that crops no more than 8% (parent clips).
  function fitOne(img) {
    if (!img.naturalWidth) return;
    var host = img.getAttribute("data-box") ? img.closest(img.getAttribute("data-box")) : img.parentElement;
    // Sprites scale in whole CSS pixels (so whole device pixels on every screen); the 2x
    // illustration files (data-hires) in whole device pixels.
    var a = artSize(img), d = img.hasAttribute("data-hires") ? dpr() : 1, box = host.clientWidth * d;
    var mode = img.getAttribute("data-fit");
    // "realm": one banner per row across the content width, at most 1100 px (owner review 4).
    if (mode === "realm") {
      box = Math.min(1100 * d, img.closest(".realms").clientWidth * d); mode = "best";
    }
    var s = Math.max(1, Math.floor(box / a.w + 1e-6));
    if (mode === "best" && s * a.w < box) {
      var up = s + 1;
      if ((up * a.w - box) / (up * a.w) <= 0.08) s = up;
    }
    setSize(img, a.w * s / d, a.h * s / d);
    img.setAttribute("data-scale", s);
  }
  function fitAll() { Array.prototype.forEach.call(document.querySelectorAll("img[data-fit]"), fitOne); }

  // ---------- 2. The header ----------
  var hero = document.querySelector(".hero");
  var stage = hero && hero.querySelector(".stage");
  var mark = document.querySelector(".top .wordmark");
  // Art boxes in art pixels (file pixels / 2). band: the sky the wordmark may use; gapW: the
  // widest wordmark that clears the bosses; feet: the lowest row that must stay in view.
  var ART = {
    wide: { w: 960, h: 540, band: 148, gapW: 324, feet: 450, cover: true },
    portrait: { w: 540, h: 960, band: 170, gapW: 480, feet: 770, cover: true }
  };
  var state = { s: 1, art: ART.wide, px: 0, py: 0, slack: Infinity };
  var layers = hero ? Array.prototype.slice.call(hero.querySelectorAll("[data-depth]")).map(function (el) {
    return { el: el, depth: parseFloat(el.getAttribute("data-depth")) || 0 };
  }) : [];

  function layoutHero() {
    if (!hero) return;
    var d = dpr(), top = hero.parentElement, intro = document.querySelector(".intro");
    var tw = top.clientWidth;
    if (intro) { intro.style.marginTop = ""; intro.classList.remove("over"); }
    var mh = 0;
    if (portraitQuery.matches) {
      // Phones (owner review 5): the portrait art at the largest whole scale that keeps all three
      // heroes and both bosses in frame (all 540 art px of width) and takes about 55% of the
      // screen's height, its rows cropped to the sky band above the bosses (where the wordmark
      // sits) down to the heroes' feet; the headline and badge follow on the first screen.
      var art = ART.portrait, rowTop = 45, rowBottom = art.feet, rows = rowBottom - rowTop;
      var screenH = (window.screen && window.screen.height) || window.innerHeight;
      var s = Math.max(1, Math.min(Math.floor(tw * d / art.w + 1e-6), Math.round(0.55 * screenH * d / rows)));
      var css = s / d, W = art.w * css, H = art.h * css;
      state.s = s; state.art = art; state.slack = rowTop * css;
      hero.classList.add("framed");
      hero.style.setProperty("--art", css + "px");
      setSize(stage, W, H);
      stage.style.left = "0px"; stage.style.top = -Math.round(rowTop * css * d) / d + "px";
      Array.prototype.forEach.call(stage.querySelectorAll("img"), function (img) { setSize(img, W, H); });
      hero.style.width = W + "px";
      hero.style.height = Math.round(rows * css * d) / d + "px";
      top.style.paddingTop = "";
      // The wordmark in the sky band above the bosses, at whole device pixels like the art it sits on.
      if (mark && mark.naturalWidth) {
        var band = 165 - rowTop;                                   // art rows of clear sky
        var k = Math.max(1, Math.floor(Math.min(0.9 * W * d / 360, band * s / 120)));
        var mw = 360 * k / d; mh = 120 * k / d;
        mark.setAttribute("data-hires", "");
        setSize(mark, mw, mh);
        mark.style.top = Math.round((band * css - mh) / 2 * d) / d + "px";
      }
      queue();
      return;
    }
    if (mark) mark.removeAttribute("data-hires");
    // Wide (desktop, tablets): every layer covers the full width at a whole scale (the sides crop).
    var wart = ART.wide, ws = Math.ceil(tw * d / wart.w - 1e-6);
    var wcss = ws / d, WW = wart.w * wcss, WH = wart.h * wcss;
    state.s = ws; state.art = wart; state.slack = Infinity;
    hero.classList.remove("framed");
    hero.style.width = "";
    hero.style.setProperty("--art", wcss + "px");
    setSize(stage, WW, WH);
    stage.style.top = "0px";
    stage.style.left = Math.round((tw - WW) / 2 * d) / d + "px";
    Array.prototype.forEach.call(stage.querySelectorAll("img"), function (img) { setSize(img, WW, WH); });
    // Height: the whole art if it fits above the intro lines; else crop the cliffs below the
    // heroes' feet. If the headline and badge still don't fit on the first screen, they rise over
    // the art's lower part on a dark gradient (owner review 4: 1440 x 900, 1280 x 800).
    var introH = intro ? intro.offsetHeight : 0;
    var heroH = Math.round(Math.min(WH, Math.max(wart.feet * wcss, window.innerHeight - introH)) * d) / d;
    hero.style.height = heroH + "px";
    var overlap = Math.max(0, Math.ceil(heroH + introH - window.innerHeight));
    if (intro && overlap > 0) {
      intro.classList.add("over");                     // its gradient padding makes it taller
      overlap = Math.ceil(heroH + intro.offsetHeight - window.innerHeight);
      intro.style.marginTop = -overlap + "px";
    }
    // Wordmark (360 x 120 art px, a sprite): the largest whole CSS scale that fits the sky band
    // and the gap between the bosses, at least 1x.
    if (mark && mark.naturalWidth) {
      var wk = Math.max(1, Math.min(Math.floor(wart.gapW * wcss / 360), Math.floor((wart.band - 16) * wcss / 120),
                                    Math.floor(0.9 * tw / 360)));
      setSize(mark, 360 * wk, 120 * wk);
      mark.style.top = Math.max(8, Math.round((wart.band * wcss - 120 * wk) / 2 * d) / d) + "px";
    }
    queue();
  }

  var queued = false;
  function render() {
    queued = false;
    if (!hero) return;
    var art = state.s / dpr(), y = Math.min(window.scrollY || 0, hero.offsetHeight);
    layers.forEach(function (l) {
      if (reduce.matches) { l.el.style.transform = ""; return; }
      // Pointer: up to 6 art px sideways and 3 up/down for the nearest layers (the sky only
      // moves with scroll). Scroll: far layers lag behind the page.
      var side = l.depth > 0.2 ? 1 : 0;
      var dx = Math.round(state.px * 6 * l.depth * side);
      var dy = Math.round(state.py * 3 * l.depth * side + (y * (1 - l.depth) * 0.35) / art);
      dy = Math.min(dy, Math.floor(state.slack / art));   // never past the art's cropped top edge
      l.el.style.transform = "translate3d(" + dx * art + "px," + dy * art + "px,0)";
    });
  }
  function queue() { if (!queued) { queued = true; window.requestAnimationFrame(render); } }

  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("pointermove", function (e) {
    if (!fine.matches || reduce.matches) return;
    state.px = (e.clientX / window.innerWidth) * 2 - 1;
    state.py = (e.clientY / window.innerHeight) * 2 - 1;
    queue();
  }, { passive: true });

  // ---------- 3. The clips and their sound ----------
  // Clips autoplay muted (browsers block autoplay with sound). Each clip with data-sound gets a
  // button: "Tap for sound", then a speaker to mute again. One clip plays sound at a time, and a
  // clip goes quiet when it scrolls out of view or the page is hidden.
  var clips = Array.prototype.slice.call(document.querySelectorAll("video[data-autoplay]"));
  var px = function (x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>'; };
  var SPEAKER = px(2, 6, 3, 4) + px(5, 5, 1, 6) + px(6, 4, 1, 8) + px(7, 3, 1, 10);
  var WAVES = px(9, 6, 1, 4) + px(11, 4, 1, 8) + px(13, 2, 1, 12);
  var CROSS = px(10, 5, 1, 1) + px(11, 6, 1, 1) + px(12, 7, 1, 1) + px(13, 8, 1, 1) + px(14, 9, 1, 1) +
              px(14, 5, 1, 1) + px(13, 6, 1, 1) + px(11, 8, 1, 1) + px(10, 9, 1, 1);
  function icon(on) {
    return '<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true" focusable="false">' +
      SPEAKER + (on ? WAVES : CROSS) + "</svg>";
  }
  function caption(v) {
    var li = v.closest("li"), cap = li && li.querySelector(".cap");
    return cap ? cap.textContent.trim() : "this clip";
  }
  function paint(v) {
    var b = v._soundButton, on = !v.muted;
    if (!b) return;
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.setAttribute("aria-label", on ? "Mute: " + caption(v) : "Play with sound: " + caption(v));
    b.classList.toggle("on", on);
    b.innerHTML = icon(on) + (on ? "" : '<span>Tap for sound</span>');
  }
  // Songs (<audio>): one sound at a time, songs and clips together.
  var songs = Array.prototype.slice.call(document.querySelectorAll("audio"));
  songs.forEach(function (a) {
    a.addEventListener("play", function () {
      songs.forEach(function (o) { if (o !== a) o.pause(); });
      clips.forEach(function (v) { if (!v.muted) setSound(v, false); });
    });
  });
  function setSound(v, on) {
    if (on) {
      clips.forEach(function (o) { if (o !== v && !o.muted) setSound(o, false); });
      songs.forEach(function (a) { a.pause(); });
      v.muted = false; v.volume = 1;
      var p = v.play(); if (p && p.catch) p.catch(function () { v.muted = true; paint(v); });
    } else {
      v.muted = true;
      if (reduce.matches) v.pause();
    }
    paint(v);
  }
  clips.forEach(function (v) {
    if (!v.hasAttribute("data-sound")) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "sound-btn";
    b.addEventListener("click", function () { setSound(v, v.muted); });
    v.parentElement.appendChild(b);
    v._soundButton = b;
    v.addEventListener("volumechange", function () { paint(v); });
    paint(v);
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if ((!e.isIntersecting || e.intersectionRatio < 0.35) && !v.muted) setSound(v, false);
      });
    }, { threshold: [0, 0.35] });
    clips.forEach(function (v) { io.observe(v); });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) clips.forEach(function (v) { if (!v.muted) setSound(v, false); });
  });
  function clipMotion() {
    clips.forEach(function (v) {
      v.controls = false;
      if (reduce.matches) { if (v.muted) v.pause(); }        // still until someone asks for sound
      else { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
  }

  function all() { fitAll(); layoutHero(); }
  var resizeTimer;
  window.addEventListener("resize", function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(all, 60); });
  if (portraitQuery.addEventListener) portraitQuery.addEventListener("change", function () { setTimeout(all, 0); });
  if (reduce.addEventListener) reduce.addEventListener("change", function () { clipMotion(); queue(); });
  // Re-fit each image as it loads (natural sizes are needed), then everything once.
  Array.prototype.forEach.call(document.images, function (img) {
    if (!img.complete) img.addEventListener("load", function () { if (img.hasAttribute("data-fit")) fitOne(img); else all(); });
  });
  document.documentElement.classList.add("js");
  all(); clipMotion();
  window.addEventListener("load", all);
  window.riftuniaLayout = all; // for tools/check_site_images.mjs
})();
