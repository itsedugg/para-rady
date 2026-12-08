"use strict";

// Medianoche en Panamá equivale al 7 de diciembre a las 23:00 en Ciudad de México.
const birthday = Date.parse("2026-12-08T00:00:00-05:00");
const countdown = document.getElementById("countdown");
const midnight = document.getElementById("midnight");
const clockNumbers = ["hours", "minutes", "seconds"].map((id) => document.getElementById(id));

function updateCountdown() {
  const remaining = Math.max(0, Math.ceil((birthday - Date.now()) / 1000));
  if (remaining === 0) {
    countdown.hidden = true;
    midnight.hidden = false;
    return false;
  }

  const time = [
    Math.floor(remaining / 3600),
    Math.floor(remaining / 60) % 60,
    remaining % 60,
  ];
  time.forEach((value, index) => {
    clockNumbers[index].textContent = String(value).padStart(2, "0");
  });
  countdown.hidden = false;
  return true;
}

if (updateCountdown()) {
  const clockInterval = window.setInterval(() => {
    if (!updateCountdown()) window.clearInterval(clockInterval);
  }, 1000);
}

const letter = document.getElementById("letter");
const music = document.getElementById("music");
const songAudio = document.getElementById("song-audio");
const songLine = document.getElementById("song-line");
const songNext = document.getElementById("song-next");
const songError = document.getElementById("song-error");
let songStarted = false;
let shownLyric = -1;

function updateLyrics() {
  const time = songAudio.currentTime;
  const active = songLyrics.findIndex(([start, end]) => start <= time && time < end);
  if (active === shownLyric) return;

  shownLyric = active;
  songLine.textContent = songLyrics[active]?.[2] ?? "♪";
  const next = active >= 0 && songLyrics[active + 1];
  songNext.textContent = next && next[0] - songLyrics[active][1] < 3 ? next[2] : "";
}

songAudio.addEventListener("timeupdate", updateLyrics);
songAudio.addEventListener("seeked", updateLyrics);
songAudio.addEventListener("error", () => {
  songError.hidden = false;
});

document.querySelectorAll("[data-open]").forEach((button) => {
  button.addEventListener("click", () => {
    const panel = button.dataset.open === "letter" ? letter : music;
    document.querySelector("dialog[open]")?.close();
    panel.showModal();
    if (!songStarted) {
      songStarted = true;
      songAudio.play().catch(() => {});
    }
    if (panel === music) updateLyrics();
  });
});

for (const panel of [letter, music]) {
  panel.addEventListener("click", (event) => {
    if (event.target !== panel) return;
    const box = panel.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right
      && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) panel.close();
  });
}

const cake = document.getElementById("cake");
const blow = document.getElementById("blow");
const wishMessage = document.getElementById("wish-message");
const originalWishText = wishMessage.textContent;
const confetti = document.getElementById("confetti");
const confettiColors = ["#a72a59", "#ea87a8", "#d4507f", "#e7a149"];
let cleanupConfetti;

function celebrate() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const hearts = document.createDocumentFragment();
  for (let index = 0; index < 34; index += 1) {
    const piece = document.createElement("span");
    piece.textContent = index % 3 ? "♥" : "✦";
    piece.style.setProperty("--x", `${Math.random() * 100}%`);
    piece.style.setProperty("--color", confettiColors[index % confettiColors.length]);
    piece.style.setProperty("--size", `${.65 + Math.random() * .8}rem`);
    piece.style.setProperty("--duration", `${1.85 + Math.random() * 1.3}s`);
    piece.style.setProperty("--delay", `${Math.random() * .47}s`);
    piece.style.setProperty("--drift", `${(Math.random() - .5) * 120}px`);
    piece.style.setProperty("--spin", `${(Math.random() - .5) * 620}deg`);
    hearts.append(piece);
  }
  confetti.replaceChildren(hearts);
  window.clearTimeout(cleanupConfetti);
  cleanupConfetti = window.setTimeout(() => confetti.replaceChildren(), 3700);
}

blow.addEventListener("click", () => {
  const candlesOut = cake.classList.toggle("candles-out");
  blow.textContent = candlesOut ? "Volver a encender" : "Soplar las velitas";
  wishMessage.textContent = candlesOut ? "¡Que se te cumpla, mi amor!" : originalWishText;

  if (candlesOut) {
    celebrate();
  } else {
    window.clearTimeout(cleanupConfetti);
    confetti.replaceChildren();
  }
});
