const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelectorAll(".site-nav a");
const year = document.querySelector("#year");
const scrollReadout = document.querySelector("#scroll-readout");
const focusReadout = document.querySelector("#focus-readout");
const revealItems = document.querySelectorAll(".reveal");
const interestCards = document.querySelectorAll(".interest-card");
const canvas = document.querySelector(".experience-canvas");

if (year) {
  year.textContent = new Date().getFullYear();
}

if (header && menuButton) {
  menuButton.addEventListener("click", () => {
    const isOpen = header.classList.toggle("nav-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    header?.classList.remove("nav-open");
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Open navigation");
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  },
  { threshold: 0.2 }
);

revealItems.forEach((item) => revealObserver.observe(item));

const interestObserver = new IntersectionObserver(
  (entries) => {
    const visibleEntries = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

    if (!visibleEntries.length) {
      return;
    }

    const activeCard = visibleEntries[0].target;
    interestCards.forEach((card) => {
      card.classList.toggle("is-active", card === activeCard);
    });

    if (focusReadout) {
      focusReadout.textContent = activeCard.dataset.focus || "Creative coding";
    }
  },
  {
    threshold: [0.3, 0.5, 0.75],
    rootMargin: "-10% 0px -10% 0px"
  }
);

interestCards.forEach((card) => interestObserver.observe(card));

const updateScrollReadout = () => {
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollHeight > 0 ? (window.scrollY / scrollHeight) * 100 : 0;

  if (scrollReadout) {
    scrollReadout.textContent = Math.round(progress);
  }
};

updateScrollReadout();
window.addEventListener("scroll", updateScrollReadout, { passive: true });

if (canvas) {
  const context = canvas.getContext("2d");
  const pointer = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.35,
    strength: 0
  };
  const stars = [];
  const anchors = [];
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0;
  let height = 0;
  let animationFrame = 0;
  let drift = 0;

  const buildSky = () => {
    stars.length = 0;
    anchors.length = 0;
    const starCount = Math.max(80, Math.min(170, Math.floor((width * height) / 9000)));
    const anchorCount = Math.max(7, Math.min(12, Math.floor(width / 150)));

    for (let index = 0; index < starCount; index += 1) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        originX: Math.random() * width,
        originY: Math.random() * height,
        radius: Math.random() * 1.8 + 0.35,
        depth: Math.random() * 0.8 + 0.2,
        twinkle: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.025 + 0.005,
        hue: Math.random() > 0.84 ? "mint" : "blue"
      });
    }

    for (let index = 0; index < anchorCount; index += 1) {
      anchors.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.8 + 1.6,
        twinkle: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.02 + 0.01
      });
    }
  };

  const resizeCanvas = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    buildSky();
  };

  const drawConstellations = () => {
    for (let first = 0; first < anchors.length; first += 1) {
      let nearest = null;
      let nearestDistance = Infinity;

      for (let second = 0; second < anchors.length; second += 1) {
        if (first === second) {
          continue;
        }

        const starA = anchors[first];
        const starB = anchors[second];
        const dx = starA.x - starB.x;
        const dy = starA.y - starB.y;
        const distance = Math.hypot(dx, dy);

        if (distance < nearestDistance && distance < 240) {
          nearest = starB;
          nearestDistance = distance;
        }
      }

      if (!nearest) {
        continue;
      }

      const activeDistance = Math.hypot(
        pointer.x - anchors[first].x,
        pointer.y - anchors[first].y
      );
      const pointerGlow = Math.max(0, 1 - activeDistance / 220) * (0.18 + pointer.strength * 0.45);
      const lineAlpha = Math.max(0.04, 1 - nearestDistance / 240) * 0.18 + pointerGlow;

      context.strokeStyle = `rgba(154, 189, 255, ${lineAlpha})`;
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(anchors[first].x, anchors[first].y);
      context.lineTo(nearest.x, nearest.y);
      context.stroke();
    }
  };

  const drawStars = (isStatic = false) => {
    stars.forEach((star) => {
      const dx = pointer.x - star.originX;
      const dy = pointer.y - star.originY;
      const distance = Math.hypot(dx, dy);
      const influence = Math.max(0, 1 - distance / 180);
      const parallaxX = (pointer.x - width * 0.5) * 0.008 * star.depth;
      const parallaxY = (pointer.y - height * 0.5) * 0.008 * star.depth;
      const driftX = isStatic ? 0 : Math.cos(drift + star.twinkle) * 0.28 * star.depth;
      const driftY = isStatic ? 0 : Math.sin(drift + star.twinkle * 1.4) * 0.22 * star.depth;
      const repelStrength = influence * (12 + pointer.strength * 16) * star.depth;

      star.x = star.originX + parallaxX + driftX - (dx / Math.max(distance, 1)) * repelStrength;
      star.y = star.originY + parallaxY + driftY - (dy / Math.max(distance, 1)) * repelStrength;

      const twinkle = 0.55 + Math.sin(drift * 1.8 + star.twinkle) * 0.25;
      const glowSize = star.radius * (4 + influence * 6);
      const alpha = 0.35 + twinkle * 0.45 + influence * 0.25;

      context.beginPath();
      context.fillStyle = star.hue === "mint"
        ? `rgba(124, 242, 200, ${alpha * 0.55})`
        : `rgba(196, 218, 255, ${alpha * 0.45})`;
      context.arc(star.x, star.y, glowSize, 0, Math.PI * 2);
      context.fill();

      context.beginPath();
      context.fillStyle = star.hue === "mint"
        ? `rgba(196, 255, 236, ${alpha})`
        : `rgba(245, 249, 255, ${alpha})`;
      context.arc(star.x, star.y, star.radius + influence * 0.4, 0, Math.PI * 2);
      context.fill();
    });

    anchors.forEach((star, index) => {
      const twinkle = 0.7 + Math.sin(drift * 1.5 + star.twinkle + index) * 0.3;
      const dx = pointer.x - star.x;
      const dy = pointer.y - star.y;
      const distance = Math.hypot(dx, dy);
      const influence = Math.max(0, 1 - distance / 240);

      context.beginPath();
      context.fillStyle = `rgba(123, 168, 255, ${(0.12 + influence * 0.18) * twinkle})`;
      context.arc(star.x, star.y, star.radius * (4.8 + influence * 2.6), 0, Math.PI * 2);
      context.fill();

      context.beginPath();
      context.fillStyle = `rgba(250, 252, 255, ${0.7 + influence * 0.3})`;
      context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      context.fill();
    });
  };

  const render = () => {
    pointer.strength *= 0.96;

    context.clearRect(0, 0, width, height);

    const halo = context.createRadialGradient(
      pointer.x,
      pointer.y,
      0,
      pointer.x,
      pointer.y,
      Math.max(width, height) * 0.24
    );

    halo.addColorStop(0, `rgba(124, 242, 200, ${0.12 + pointer.strength * 0.08})`);
    halo.addColorStop(0.3, `rgba(123, 168, 255, ${0.12 + pointer.strength * 0.08})`);
    halo.addColorStop(1, "rgba(3, 8, 18, 0)");
    context.fillStyle = halo;
    context.fillRect(0, 0, width, height);

    if (prefersReducedMotion.matches) {
      drawConstellations();
      drawStars(true);
      return;
    }

    drift += 0.004 + window.scrollY * 0.000002;

    const nebula = context.createRadialGradient(
      width * 0.68,
      height * 0.18,
      20,
      width * 0.68,
      height * 0.18,
      Math.max(width, height) * 0.38
    );

    nebula.addColorStop(0, "rgba(95, 133, 255, 0.08)");
    nebula.addColorStop(0.45, "rgba(124, 242, 200, 0.04)");
    nebula.addColorStop(1, "rgba(3, 8, 18, 0)");
    context.fillStyle = nebula;
    context.fillRect(0, 0, width, height);

    drawConstellations();
    drawStars();
    animationFrame = window.requestAnimationFrame(render);
  };

  resizeCanvas();
  render();

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("pointermove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.strength = Math.min(1, pointer.strength + 0.22);
  });

  window.addEventListener("pointerdown", () => {
    pointer.strength = 1;
  });

  prefersReducedMotion.addEventListener("change", () => {
    window.cancelAnimationFrame(animationFrame);
    resizeCanvas();
    render();
  });
}
