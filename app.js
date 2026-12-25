// Full-page Apple-style mouse-move interactions:
// 1. Ambient cursor-following spotlight glow (lerped)
// 2. Bento card radial border & surface spotlight tracking (--mx / --my)
// 3. Subtle 3D perspective tilt on cards & hero showcase
// 4. Magnetic pull micro-interaction on primary/secondary buttons
// 5. Mobile menu toggle, copy email button, dynamic year

(function () {
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Mobile menu toggle
  var menuToggle = document.getElementById("menu-toggle");
  var mobileMenu = document.getElementById("mobile-menu");
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      var expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileMenu.hidden = expanded;
    });
    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileMenu.hidden = true;
      });
    });
  }

  // Copy email helper
  var copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "hyb@hybdigitalstudio.onmicrosoft.com";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          function () {
            var orig = copyBtn.textContent;
            copyBtn.textContent = "Copied";
            setTimeout(function () {
              copyBtn.textContent = orig;
            }, 1800);
          },
          function () {
            copyBtn.textContent = email;
          }
        );
      } else {
        copyBtn.textContent = email;
      }
    });
  }

  var reduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  // 1. Full-viewport lerped ambient cursor glow
  var glow = document.getElementById("cursor-glow");
  if (glow) {
    var gx = window.innerWidth * 0.5;
    var gy = window.innerHeight * 0.3;
    var tx = gx;
    var ty = gy;

    window.addEventListener(
      "pointermove",
      function (e) {
        tx = e.clientX;
        ty = e.clientY;
      },
      { passive: true }
    );

    function animateGlow() {
      gx += (tx - gx) * 0.085;
      gy += (ty - gy) * 0.085;
      glow.style.transform =
        "translate3d(" + gx.toFixed(1) + "px, " + gy.toFixed(1) + "px, 0)";
      requestAnimationFrame(animateGlow);
    }
    animateGlow();
  }

  // 2. Spotlight radial tracking on cards
  var spotlightCards = document.querySelectorAll(".spotlight-card");
  spotlightCards.forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var rect = card.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      card.style.setProperty("--mx", x.toFixed(1) + "px");
      card.style.setProperty("--my", y.toFixed(1) + "px");
    });
  });

  // 3. Subtle 3D perspective tilt
  var tiltCards = document.querySelectorAll(".tilt-card");
  tiltCards.forEach(function (card) {
    var maxTilt = parseFloat(card.getAttribute("data-tilt-max") || "5");
    card.addEventListener("pointermove", function (e) {
      var rect = card.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width - 0.5;
      var py = (e.clientY - rect.top) / rect.height - 0.5;
      var rx = (-py * maxTilt).toFixed(2);
      var ry = (px * maxTilt).toFixed(2);
      card.style.transform =
        "perspective(1100px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-2px)";
    });
    card.addEventListener("pointerleave", function () {
      card.style.transform = "";
    });
  });

  // 4. Magnetic button pull micro-interaction
  var magBtns = document.querySelectorAll(".magnetic");
  magBtns.forEach(function (btn) {
    btn.addEventListener("pointermove", function (e) {
      var rect = btn.getBoundingClientRect();
      var dx = (e.clientX - (rect.left + rect.width * 0.5)) * 0.16;
      var dy = (e.clientY - (rect.top + rect.height * 0.5)) * 0.2;
      btn.style.transform =
        "translate3d(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px, 0)";
    });
    btn.addEventListener("pointerleave", function () {
      btn.style.transform = "";
    });
  });
})();
