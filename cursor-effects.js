(() => {
  "use strict";

  const isTouchDevice =
    window.matchMedia("(pointer: coarse)").matches;

  if (isTouchDevice) return;

  const cursor = document.createElement("div");
  cursor.className = "custom-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.textContent = "✦";
  document.body.appendChild(cursor);

  const style = document.createElement("style");

  style.textContent = `
    body, body * {
      cursor: none !important;
    }

    .custom-cursor {
      position: fixed;
      z-index: 1000;
      left: 0;
      top: 0;
      width: 25px;
      height: 25px;
      display: grid;
      place-items: center;
      color: #ff83bc;
      font-size: 24px;
      pointer-events: none;
      text-shadow:
        0 0 8px #ffb4d8,
        0 0 18px rgba(255, 100, 180, .7);
      transform: translate(-50%, -50%);
      transition: color .2s;
    }

    .cursor-sparkle {
      position: fixed;
      z-index: 999;
      pointer-events: none;
      color: #ff9dca;
      font-size: 9px;
      animation: cursor-sparkle 650ms ease-out forwards;
    }

    @keyframes cursor-sparkle {
      from {
        opacity: .95;
        transform: translate(0, 0) scale(1);
      }
      to {
        opacity: 0;
        transform: translate(var(--dx), var(--dy)) scale(.2);
      }
    }

    @media (pointer: coarse) {
      .custom-cursor,
      .cursor-sparkle {
        display: none !important;
      }
    }
  `;

  document.head.appendChild(style);

  let lastSparkle = 0;

  document.addEventListener("pointermove", event => {
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;

    const now = performance.now();

    if (now - lastSparkle < 45) return;
    lastSparkle = now;

    const sparkle = document.createElement("span");
    sparkle.className = "cursor-sparkle";
    sparkle.textContent = Math.random() > 0.5 ? "✧" : "·";

    sparkle.style.left = `${event.clientX + (Math.random() * 12 - 6)}px`;
    sparkle.style.top = `${event.clientY + (Math.random() * 12 - 6)}px`;
    sparkle.style.setProperty("--dx", `${Math.random() * 30 - 15}px`);
    sparkle.style.setProperty("--dy", `${Math.random() * 30 + 8}px`);

    document.body.appendChild(sparkle);

    sparkle.addEventListener("animationend", () => sparkle.remove());
  });

  document.addEventListener("pointerdown", () => {
    cursor.textContent = "♡";
  });

  document.addEventListener("pointerup", () => {
    cursor.textContent = "✦";
  });
})();