/* SleepTrack — "Moonphase Night Sky" motion personality.
   Calm and slow, like drifting off: long sine-eased fades, a slight
   upward drift, the crescent moon breathing in place. No bounce,
   no magnetic buttons, no scroll-jacking.
   Safe by design:
   - No GSAP (CDN fail / offline)  -> does nothing, site works as before.
   - prefers-reduced-motion        -> does nothing.
   - Never hides content via CSS; initial states are set by GSAP only
     and always cleared when the entrance finishes.
   - Transform/opacity only. Never touches inputs, forms, the chart,
     or dynamically rendered lists (cycles, history, wind-down).
   - Idempotent: a second run is a no-op. */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  if (window.__moonphaseDone) return;
  window.__moonphaseDone = true;

  var gsap = window.gsap;
  if (!gsap) return; // CDN failed: leave the page exactly as it was.
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  function visible(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function run() {
    /* ---------- 1. Hero settles in like moonrise ----------
       Brand, headline, sub and the four stat plaques fade up slowly,
       one after another. 1.2s sine ease — deliberately unhurried. */
    var bits = [];
    [".brand", ".hero h1", ".hero .sub"].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (visible(el)) bits.push(el);
    });
    var stats = document.querySelectorAll(".stats .stat");
    for (var i = 0; i < stats.length; i++) if (visible(stats[i])) bits.push(stats[i]);
    var note = document.querySelector(".sample-note");
    if (visible(note)) bits.push(note);

    if (bits.length) {
      gsap.from(bits, {
        y: 12,
        autoAlpha: 0,
        duration: 1.2,
        stagger: 0.14,
        ease: "sine.out",
        delay: 0.1,
        clearProps: "transform,opacity,visibility"
      });
    }

    /* ---------- 2. The crescent moon drifts, very gently ----------
       A slow 3.4s sine breath, transform only. If GSAP is absent the
       moon simply sits still — nothing depends on this. */
    var moon = document.querySelector(".sky .moon");
    if (visible(moon)) {
      gsap.to(moon, {
        y: 9,
        duration: 3.4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1
      });
    }

    /* ---------- 3. Stars twinkle out of phase ----------
       Opacity only, long staggered sine fades layered over the CSS
       twinkle so no two stars pulse together. */
    var stars = document.querySelectorAll(".sky i");
    if (stars.length) {
      gsap.to(stars, {
        opacity: 0.25,
        duration: 2.6,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        stagger: { each: 0.45, from: "random" }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
