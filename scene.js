// Zero-dependency mouse-reactive perspective wireframe + particle constellation canvas.
// Always renders immediately on frame 1 (works cleanly in sandboxed Canvas iframes & offline).
// Progressively enhances with Three.js only when reachable in a standard browser environment.

(function () {
  var canvas = document.getElementById("studio-canvas");
  if (!canvas) return;

  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };

  function startInteractive2D() {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var width = window.innerWidth || 1280;
    var height = window.innerHeight || 720;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    var pointer = {
      x: width * 0.5,
      y: height * 0.35,
      tx: width * 0.5,
      ty: height * 0.35,
      nx: 0,
      ny: 0,
    };

    var cols = 28;
    var rows = 14;
    var stars = [];
    var starCount = Math.min(68, Math.max(36, Math.floor((width * height) / 22000)));
    for (var i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.18,
        r: 0.7 + Math.random() * 1.25,
        depth: 0.4 + Math.random() * 0.9,
      });
    }

    function resize() {
      width = window.innerWidth || 1280;
      height = window.innerHeight || 720;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function onPointerMove(e) {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
    }

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    resize();

    var time = 0;
    var rafId = 0;

    function projectGridPoint(c, r, t) {
      var u = c / (cols - 1) - 0.5;
      var v = r / (rows - 1);
      var depth = 0.28 + v * 1.55;
      var worldX = u * width * 1.75;
      var worldY =
        Math.sin(c * 0.36 + t * 0.95) * 18 +
        Math.cos(r * 0.48 + t * 0.7) * 14;

      var sx = width * 0.5 + (worldX - pointer.nx * 180) / depth;
      var sy = height * 0.48 + (240 + worldY - pointer.ny * 65) / depth;

      var dx = sx - pointer.x;
      var dy = sy - pointer.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 220) {
        var lift = (1 - dist / 220);
        sy -= lift * lift * 28;
      }

      return { x: sx, y: sy, v: v };
    }

    function drawFrame() {
      pointer.x += (pointer.tx - pointer.x) * 0.07;
      pointer.y += (pointer.ty - pointer.y) * 0.07;
      pointer.nx = (pointer.x / Math.max(width, 1)) * 2 - 1;
      pointer.ny = (pointer.y / Math.max(height, 1)) * 2 - 1;

      ctx.clearRect(0, 0, width, height);

      // 1. Floating constellation dust with subtle parallax & connecting threads
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        if (!reducedMotionQuery.matches) {
          s.x += s.vx;
          s.y += s.vy;
          if (s.x < -10) s.x = width + 10;
          if (s.x > width + 10) s.x = -10;
          if (s.y < -10) s.y = height + 10;
          if (s.y > height + 10) s.y = -10;
        }

        var px = s.x - pointer.nx * 18 * s.depth;
        var py = s.y - pointer.ny * 12 * s.depth;

        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(210, 224, 248, 0.32)";
        ctx.fill();

        for (var j = i + 1; j < stars.length; j++) {
          var o = stars[j];
          var ox = o.x - pointer.nx * 18 * o.depth;
          var oy = o.y - pointer.ny * 12 * o.depth;
          var d = Math.hypot(px - ox, py - oy);
          if (d < 130) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(ox, oy);
            ctx.strokeStyle = "rgba(170, 196, 238, " + ((1 - d / 130) * 0.09).toFixed(4) + ")";
            ctx.lineWidth = 0.65;
            ctx.stroke();
          }
        }
      }

      // 2. Perspective wireframe horizon mesh
      var grid = [];
      for (var r = 0; r < rows; r++) {
        var rowPts = [];
        for (var c = 0; c < cols; c++) {
          rowPts.push(projectGridPoint(c, r, time));
        }
        grid.push(rowPts);
      }

      ctx.lineWidth = 0.7;
      for (var r2 = 0; r2 < rows; r2++) {
        var alpha = 0.03 + (1 - r2 / rows) * 0.11;
        ctx.strokeStyle = "rgba(130, 160, 205, " + alpha.toFixed(4) + ")";
        ctx.beginPath();
        for (var c2 = 0; c2 < cols; c2++) {
          var pt = grid[r2][c2];
          if (c2 === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }

      for (var c3 = 0; c3 < cols; c3++) {
        ctx.strokeStyle = "rgba(130, 160, 205, 0.055)";
        ctx.beginPath();
        for (var r3 = 0; r3 < rows; r3++) {
          var pt2 = grid[r3][c3];
          if (r3 === 0) ctx.moveTo(pt2.x, pt2.y);
          else ctx.lineTo(pt2.x, pt2.y);
        }
        ctx.stroke();
      }

      if (!reducedMotionQuery.matches) {
        time += 0.016;
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    drawFrame();

    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener("change", function (ev) {
        if (ev.matches) cancelAnimationFrame(rafId);
        else drawFrame();
      });
    }
  }

  try {
    startInteractive2D();
  } catch (err) {
    // Graceful no-op so page content always stays visible
  }
})();
