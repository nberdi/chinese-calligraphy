(function () {
  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  window.addEventListener("pageshow", function () {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  });

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const messageSection = document.getElementById("message");
  const typedMessage = document.getElementById("typed-message");
  const fullMessage = typedMessage ? typedMessage.dataset.fullText || "" : "";
  const openMessageButton = document.getElementById("open-message");
  const revealTargets = document.querySelectorAll(".reveal");

  if (revealTargets.length > 0) {
    revealTargets[0].classList.add("is-visible");
  }

  if (openMessageButton && messageSection) {
    openMessageButton.addEventListener("click", function () {
      messageSection.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  }

  let messageTyped = false;

  function runTypewriter() {
    if (!typedMessage || messageTyped) return;
    messageTyped = true;

    if (reduceMotion) {
      typedMessage.textContent = fullMessage;
      return;
    }

    typedMessage.textContent = "";
    typedMessage.classList.add("typing");

    let index = 0;
    const speed = 23;

    const timer = window.setInterval(function () {
      typedMessage.textContent += fullMessage.charAt(index);
      index += 1;

      if (index >= fullMessage.length) {
        window.clearInterval(timer);
        typedMessage.classList.remove("typing");
      }
    }, speed);
  }

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");

            if (entry.target.id === "message") {
              runTypewriter();
            }

            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -8% 0px",
      },
    );

    revealTargets.forEach(function (target) {
      if (!target.classList.contains("is-visible")) {
        revealObserver.observe(target);
      }
    });
  } else {
    revealTargets.forEach(function (target) {
      target.classList.add("is-visible");
    });
    runTypewriter();
  }

  function initInkCanvas() {
    const canvas = document.getElementById("ink-canvas");
    if (!canvas || reduceMotion) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const particles = [];
    const maxParticles = 24;

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticle() {
      return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 2.6 + 0.8,
        vy: Math.random() * 0.22 + 0.05,
        vx: (Math.random() - 0.5) * 0.18,
        alpha: Math.random() * 0.2 + 0.05,
      };
    }

    function fillParticles() {
      particles.length = 0;
      for (let i = 0; i < maxParticles; i += 1) {
        particles.push(createParticle());
      }
    }

    function draw() {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);

      particles.forEach(function (p) {
        context.beginPath();
        context.fillStyle = "rgba(24, 20, 17," + p.alpha.toFixed(3) + ")";
        context.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        context.fill();

        p.x += p.vx;
        p.y -= p.vy;

        if (p.y < -10 || p.x < -10 || p.x > window.innerWidth + 10) {
          p.x = Math.random() * window.innerWidth;
          p.y = window.innerHeight + 12;
          p.r = Math.random() * 2.6 + 0.8;
          p.vy = Math.random() * 0.22 + 0.05;
          p.vx = (Math.random() - 0.5) * 0.18;
          p.alpha = Math.random() * 0.2 + 0.05;
        }
      });

      window.requestAnimationFrame(draw);
    }

    resizeCanvas();
    fillParticles();
    draw();

    window.addEventListener("resize", resizeCanvas);
  }

  initInkCanvas();
})();
