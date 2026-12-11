(() => {
  "use strict";

  const canvas = document.getElementById("background");
  const ctx = canvas.getContext("2d");

  if (!ctx) return;

  const bubbleCounter = document.getElementById("bubble-count");
  const candyCounter = document.getElementById("candy-count");
  const petCounter = document.getElementById("pet-count");

  const kitty = document.getElementById("kitty");
  const catArea = document.getElementById("cat-area");
  const avatar = document.getElementById("avatar");

  const toast = document.getElementById("toast");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const TAU = Math.PI * 2;

  let width = 0;
  let height = 0;
  let dpr = 1;

  let bubblesPopped = 0;
  let candiesPopped = 0;
  let pets = 0;

  let objects = [];
  let particles = [];

  let lastTime = 0;
  let spawnTimer = 0;
  let toastTimer = 0;
  let petTimer = 0;

  const random = (min, max) => Math.random() * (max - min) + min;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.min(
      45,
      Math.max(14, Math.floor(width * height / 30000))
    );

    while (objects.length < targetCount) {
      objects.push(createObject(true));
    }

    if (objects.length > targetCount) {
      objects.length = targetCount;
    }
  }

  function createObject(initial = false) {
    const candy = Math.random() > 0.57;

    const size = candy
      ? random(12, 23)
      : random(9, 25);

    return {
      type: candy ? "candy" : "bubble",
      x: random(0, width),
      y: initial ? random(0, height) : height + size * 2,
      size,
      speed: random(12, 35),
      drift: random(8, 24),
      phase: random(0, TAU),
      rotation: random(0, TAU),
      spin: random(-0.4, 0.4),
      color: candy
        ? randomCandyColor()
        : randomBubbleColor()
    };
  }

  function randomBubbleColor() {
    const colors = [
      "rgba(255, 173, 211, .65)",
      "rgba(255, 205, 229, .7)",
      "rgba(255, 150, 203, .5)",
      "rgba(255, 226, 241, .75)"
    ];

    return colors[Math.floor(Math.random() * colors.length)];
  }

  function randomCandyColor() {
    const colors = [
      "#ff8fc2",
      "#ffb2d8",
      "#ff6eaa",
      "#ffc5e2",
      "#e9a4ff",
      "#ff9f9f"
    ];

    return colors[Math.floor(Math.random() * colors.length)];
  }

  function drawBubble(object) {
    const { x, y, size } = object;

    const gradient = ctx.createRadialGradient(
      x - size * 0.3,
      y - size * 0.35,
      1,
      x,
      y,
      size
    );

    gradient.addColorStop(0, "rgba(255,255,255,.55)");
    gradient.addColorStop(0.55, object.color);
    gradient.addColorStop(1, "rgba(255,255,255,.12)");

    ctx.save();

    ctx.beginPath();
    ctx.arc(x, y, size, 0, TAU);

    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,.8)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(
      x - size * 0.32,
      y - size * 0.4,
      size * 0.22,
      size * 0.12,
      -0.5,
      0,
      TAU
    );

    ctx.fillStyle = "rgba(255,255,255,.9)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(
      x + size * 0.35,
      y + size * 0.25,
      size * 0.12,
      0,
      TAU
    );

    ctx.fillStyle = "rgba(255,255,255,.45)";
    ctx.fill();

    ctx.restore();
  }

  function drawCandy(object) {
    ctx.save();

    ctx.translate(object.x, object.y);
    ctx.rotate(object.rotation);

    const size = object.size;

    if (Math.floor(object.phase * 10) % 3 === 0) {
      // Леденец на палочке.
      ctx.strokeStyle = "#fff4fb";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(0, size * 0.45);
      ctx.lineTo(0, size * 1.4);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, size * 0.85, 0, TAU);

      ctx.fillStyle = object.color;
      ctx.fill();

      ctx.strokeStyle = "#fff3fa";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, size * 0.56, 0, TAU);

      ctx.strokeStyle = "#fff7fb";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, size * 0.27, 0, TAU);

      ctx.fillStyle = "#fff7fb";
      ctx.fill();
    } else {
      // Конфетка в фантике.
      ctx.beginPath();

      ctx.moveTo(-size * 1.5, 0);
      ctx.lineTo(-size * 0.8, -size * 0.7);
      ctx.lineTo(-size * 0.8, size * 0.7);

      ctx.closePath();
      ctx.fillStyle = "#ffd1e7";
      ctx.fill();

      ctx.beginPath();

      ctx.moveTo(size * 1.5, 0);
      ctx.lineTo(size * 0.8, -size * 0.7);
      ctx.lineTo(size * 0.8, size * 0.7);

      ctx.closePath();
      ctx.fillStyle = "#ffd1e7";
      ctx.fill();

      ctx.beginPath();
      ctx.roundRect(
        -size * 0.9,
        -size * 0.6,
        size * 1.8,
        size * 1.2,
        size * 0.35
      );

      ctx.fillStyle = object.color;
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,.8)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-size * 0.45, -size * 0.5);
      ctx.lineTo(size * 0.45, size * 0.5);

      ctx.moveTo(size * 0.45, -size * 0.5);
      ctx.lineTo(-size * 0.45, size * 0.5);

      ctx.strokeStyle = "rgba(255,255,255,.65)";
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawHeart(x, y, size, color) {
    ctx.save();

    ctx.translate(x, y);
    ctx.scale(size / 18, size / 18);

    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.bezierCurveTo(-15, -3, -9, -13, 0, -6);
    ctx.bezierCurveTo(9, -13, 15, -3, 0, 7);

    ctx.fillStyle = color;
    ctx.fill();

    ctx.restore();
  }

  function drawStar(x, y, size, color, rotation = 0) {
    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(rotation);

    ctx.beginPath();

    for (let i = 0; i < 10; i++) {
      const radius = i % 2 === 0 ? size : size * 0.42;
      const angle = -Math.PI / 2 + i * Math.PI / 5;

      const px = Math.cos(angle) * radius;
      const py = Math.sin(angle) * radius;

      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }

    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    ctx.restore();
  }

  function createParticles(x, y, type) {
    const count = type === "bubble" ? 14 : 22;

    for (let i = 0; i < count; i++) {
      const angle = random(0, TAU);
      const speed = type === "bubble"
        ? random(25, 100)
        : random(50, 190);

      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: random(2, type === "bubble" ? 5 : 7),
        life: random(0.45, 1),
        maxLife: 1,
        rotation: random(0, TAU),
        spin: random(-5, 5),
        type: type === "bubble"
          ? "bubble-spark"
          : Math.random() > 0.5 ? "heart" : "star",
        color: randomCandyColor()
      });
    }
  }

  function createBubbleRing(x, y) {
    particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 2,
      life: 0.5,
      maxLife: 0.5,
      type: "ring",
      color: "rgba(255,255,255,.9)"
    });
  }

  function drawParticles(delta) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const particle = particles[i];

      particle.life -= delta;

      if (particle.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      const progress = particle.life / particle.maxLife;

      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;

      particle.vy += 15 * delta;

      if (particle.spin) {
        particle.rotation += particle.spin * delta;
      }

      ctx.save();
      ctx.globalAlpha = clamp(progress, 0, 1);

      if (particle.type === "ring") {
        const radius = (1 - progress) * 28 + 2;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, radius, 0, TAU);

        ctx.strokeStyle = particle.color;
        ctx.lineWidth = 2 * progress;
        ctx.stroke();
      } else if (particle.type === "bubble-spark") {
        ctx.beginPath();
        ctx.arc(
          particle.x,
          particle.y,
          particle.size * progress,
          0,
          TAU
        );

        ctx.strokeStyle = "rgba(255,255,255,.9)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (particle.type === "heart") {
        drawHeart(
          particle.x,
          particle.y,
          particle.size * progress,
          particle.color
        );
      } else {
        drawStar(
          particle.x,
          particle.y,
          particle.size * progress,
          particle.color,
          particle.rotation
        );
      }

      ctx.restore();
    }
  }

  function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("visible");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove("visible");
    }, 2200);
  }

  function popObject(object, index) {
    if (object.type === "bubble") {
      bubblesPopped++;

      bubbleCounter.textContent = bubblesPopped;

      createParticles(object.x, object.y, "bubble");
      createBubbleRing(object.x, object.y);

      if (window.AudioFX) {
        window.AudioFX.bubble();
      }
    } else {
      candiesPopped++;

      candyCounter.textContent = candiesPopped;

      createParticles(object.x, object.y, "candy");

      if (window.AudioFX) {
        window.AudioFX.candy();
      }
    }

    objects.splice(index, 1);
    objects.push(createObject());
  }

  function updateObjects(delta, time) {
    for (let i = 0; i < objects.length; i++) {
      const object = objects[i];

      object.phase += delta;
      object.rotation += object.spin * delta;

      object.y -= object.speed * delta;

      object.x += Math.sin(object.phase * 1.2) * object.drift * delta;

      if (object.y < -object.size * 3) {
        objects[i] = createObject();
      }

      object.x = clamp(object.x, -object.size * 2, width + object.size * 2);
    }
  }

  function drawObjects(time) {
    for (const object of objects) {
      const sway = Math.sin(time * 0.001 + object.phase) * 5;

      ctx.save();
      ctx.translate(sway, 0);

      if (object.type === "bubble") {
        drawBubble(object);
      } else {
        drawCandy(object);
      }

      ctx.restore();
    }
  }

  function animate(time) {
    const delta = Math.min((time - lastTime) / 1000 || 0, 0.04);
    lastTime = time;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!reducedMotion) {
      updateObjects(delta, time);
    }

    drawObjects(time);
    drawParticles(delta);

    requestAnimationFrame(animate);
  }

  function getCanvasPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }

  canvas.addEventListener("pointerdown", event => {
    const position = getCanvasPosition(event);

    for (let i = objects.length - 1; i >= 0; i--) {
      const object = objects[i];

      const dx = position.x - object.x;
      const dy = position.y - object.y;

      const hitRadius = object.type === "bubble"
        ? object.size + 8
        : object.size * 1.6 + 8;

      if (dx * dx + dy * dy <= hitRadius * hitRadius) {
        popObject(object, i);
        return;
      }
    }
  });

  function spawnHeart() {
    const rect = kitty.getBoundingClientRect();

    const heart = document.createElement("span");

    heart.className = "heart-particle";
    heart.textContent = Math.random() > 0.5 ? "♡" : "♥";

    heart.style.left = `${rect.left + rect.width * random(.3, .7)}px`;
    heart.style.top = `${rect.top + rect.height * random(.2, .5)}px`;

    heart.style.setProperty("--drift", `${random(-30, 30)}px`);

    document.body.appendChild(heart);

    heart.addEventListener("animationend", () => heart.remove());
  }

  function startPetting() {
    if (petTimer) return;

    kitty.classList.add("is-petting");

    pets++;
    petCounter.textContent = pets;

    if (window.AudioFX) {
      window.AudioFX.pet();
    }

    spawnHeart();

    petTimer = setTimeout(() => {
      kitty.classList.remove("is-petting");
      petTimer = 0;
    }, 400);
  }

  let lastPetX = 0;
  let lastPetY = 0;

  kitty.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;

    if (event.buttons === 0) return;

    const dx = event.clientX - lastPetX;
    const dy = event.clientY - lastPetY;

    if (Math.abs(dx) + Math.abs(dy) < 3) return;

    lastPetX = event.clientX;
    lastPetY = event.clientY;

    startPetting();
  });

  kitty.addEventListener("pointerenter", event => {
    lastPetX = event.clientX;
    lastPetY = event.clientY;
  });

  kitty.addEventListener("pointerdown", event => {
    event.stopPropagation();

    if (window.AudioFX) {
      window.AudioFX.meow();
    }

    kitty.classList.remove("is-jumping");

    // Перезапуск анимации прыжка.
    void kitty.offsetWidth;
    kitty.classList.add("is-jumping");

    for (let i = 0; i < 4; i++) {
      spawnHeart();
    }
  });

  kitty.addEventListener("animationend", event => {
    if (event.animationName === "kitty-jump") {
      kitty.classList.remove("is-jumping");
    }
  });

  kitty.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      if (window.AudioFX) {
        window.AudioFX.meow();
      }

      kitty.classList.remove("is-jumping");
      void kitty.offsetWidth;
      kitty.classList.add("is-jumping");

      spawnHeart();
    }
  });

  // Заглушка аватарки с кошачьими ушками, если avatar.png отсутствует.
  avatar.addEventListener("error", () => {
    avatar.onerror = null;

    const fallback = document.createElement("div");

    fallback.className = "avatar-fallback";
    fallback.setAttribute("aria-label", "Милая кошачья заглушка");

    fallback.innerHTML = `
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d="M18 45 L12 10 L42 30
                 M82 45 L88 10 L58 30"
              fill="#fff0f8" stroke="#eaa9cb" stroke-width="3"/>
        <path d="M20 39 L18 19 L36 32
                 M80 39 L82 19 L64 32"
              fill="#f6a9c9"/>
        <circle cx="50" cy="52" r="37" fill="#fff8fc"/>
        <ellipse cx="34" cy="56" rx="4" ry="6" fill="#76506b"/>
        <ellipse cx="66" cy="56" rx="4" ry="6" fill="#76506b"/>
        <ellipse cx="50" cy="66" rx="5" ry="3" fill="#f08eb8"/>
        <path d="M50 69 Q43 77 37 71 M50 69 Q57 77 63 71"
              fill="none" stroke="#b77b9b" stroke-width="2"
              stroke-linecap="round"/>
        <ellipse cx="28" cy="69" rx="9" ry="5" fill="#ffb5d3"/>
        <ellipse cx="72" cy="69" rx="9" ry="5" fill="#ffb5d3"/>
      </svg>
    `;

    avatar.replaceWith(fallback);
  });

  window.addEventListener("resize", resize);

  resize();

  requestAnimationFrame(animate);

  // Небольшой стартовый эффект.
  if (!reducedMotion) {
    setTimeout(() => {
      const centerX = width / 2;
      const centerY = height / 2;

      createParticles(centerX, centerY, "candy");
    }, 800);
  }

  window.YumiEffects = {
    getStats() {
      return {
        bubbles: bubblesPopped,
        candies: candiesPopped,
        pets
      };
    }
  };
})();