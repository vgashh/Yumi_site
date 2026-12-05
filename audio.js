(() => {
  "use strict";

  let audioContext = null;
  let masterGain = null;
  let enabled = false;

  const toggleButton = document.getElementById("sound-toggle");
  const soundIcon = document.getElementById("sound-icon");
  const soundLabel = document.getElementById("sound-label");
  const soundNotice = document.getElementById("sound-notice");

  function initializeAudio() {
    if (audioContext) return;

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    audioContext = new AudioContextClass();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.45;
    masterGain.connect(audioContext.destination);
  }

  async function unlockAudio() {
    initializeAudio();

    if (audioContext && audioContext.state === "suspended") {
      try {
        await audioContext.resume();
      } catch (error) {
        console.warn("Не удалось включить аудио:", error);
      }
    }
  }

  function updateButton() {
    if (!toggleButton) return;

    toggleButton.setAttribute("aria-pressed", String(enabled));
    toggleButton.setAttribute(
      "aria-label",
      enabled ? "Выключить звук" : "Включить звук"
    );

    soundIcon.textContent = enabled ? "♫" : "♪";
    soundLabel.textContent = enabled ? "Звук вкл." : "Звук выкл.";

    if (soundNotice) {
      soundNotice.textContent = enabled
        ? "Звуки включены ♡"
        : "Нажми на ♫, чтобы включить звуки";
    }
  }

  function playTone(frequency, duration, type = "sine",
                    volume = 0.2, endFrequency = null) {
    if (!enabled || !audioContext || !masterGain) return;

    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);

    if (endFrequency !== null) {
      oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(1, endFrequency),
        now + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0002, volume),
      now + 0.015
    );
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + duration
    );

    oscillator.connect(gain);
    gain.connect(masterGain);

    oscillator.start(now);
    oscillator.stop(now + duration + 0.03);
  }

  function playBubble() {
    if (!enabled || !audioContext) return;

    playTone(680, 0.12, "sine", 0.12, 340);
    playTone(260, 0.18, "sine", 0.08, 170);
  }

  function playCandy() {
    if (!enabled || !audioContext) return;

    playTone(950, 0.12, "sine", 0.13, 1350);
    playTone(1250, 0.2, "triangle", 0.09, 700);

    setTimeout(() => {
      playTone(1600, 0.18, "sine", 0.07, 1100);
    }, 40);
  }

  function playPurr() {
    if (!enabled || !audioContext) return;

    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const lfo = audioContext.createOscillator();
    const lfoGain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 58;

    lfo.type = "sine";
    lfo.frequency.value = 24;
    lfoGain.gain.value = 0.018;

    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.12);

    oscillator.connect(gain);
    gain.connect(masterGain);

    oscillator.start(now);
    lfo.start(now);

    oscillator.stop(now + 0.3);
    lfo.stop(now + 0.3);

    gain.gain.setTargetAtTime(0.0001, now + 0.18, 0.04);
  }

  function playMeow() {
    if (!enabled || !audioContext) return;

    playTone(480, 0.16, "triangle", 0.11, 720);

    setTimeout(() => {
      playTone(720, 0.2, "sine", 0.09, 390);
    }, 90);
  }

  function playPet() {
    if (!enabled || !audioContext) return;

    playTone(540, 0.13, "sine", 0.045, 610);
  }

  toggleButton.addEventListener("click", async () => {
    await unlockAudio();

    enabled = !enabled;

    if (enabled) {
      playTone(660, 0.12, "sine", 0.08, 880);
    }

    updateButton();
  });

  // Разблокировка аудио при первом пользовательском действии.
  document.addEventListener("pointerdown", unlockAudio, {
    once: true,
    passive: true
  });

  window.AudioFX = {
    unlock: unlockAudio,
    bubble: playBubble,
    candy: playCandy,
    purr: playPurr,
    meow: playMeow,
    pet: playPet,
    get enabled() {
      return enabled;
    }
  };

  updateButton();
})();