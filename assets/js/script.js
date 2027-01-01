document.addEventListener("DOMContentLoaded", () => {
  const tocLinks = document.querySelectorAll(".toc-group a");
  const openTocBtn = document.getElementById("openTocBtn");
  const closeTocBtn = document.getElementById("closeTocBtn");
  const tocBackdrop = document.getElementById("tocBackdrop");
  const mobileTocCurrent = document.getElementById("mobileTocCurrent");

  const setTocOpen = (open) => document.body.classList.toggle("toc-open", open);
  openTocBtn?.addEventListener("click", () => setTocOpen(true));
  closeTocBtn?.addEventListener("click", () => setTocOpen(false));
  tocBackdrop?.addEventListener("click", () => setTocOpen(false));

  tocLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", link.getAttribute("href"));
      tocLinks.forEach((item) => item.classList.remove("active"));
      link.classList.add("active");
      if (mobileTocCurrent) mobileTocCurrent.textContent = link.textContent;
      setTocOpen(false);
    });
  });

  const sections = document.querySelectorAll(
    "#bhajan-player, #chalisa-doha, #chalisa-chaupai, #chalisa-final-doha, #ashtak-doha, #ashtak-final-doha",
  );
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          tocLinks.forEach((link) => {
            const match = link.getAttribute("href") === id;
            link.classList.toggle("active", match);
            if (match && mobileTocCurrent)
              mobileTocCurrent.textContent = link.textContent;
          });
        });
      },
      { rootMargin: "-15% 0px -65% 0px" },
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  const FONT_KEY = "hanuman_font_scale";
  let fontScale = parseFloat(localStorage.getItem(FONT_KEY)) || 1;
  const dockFontLabel = document.getElementById("dockFontLabel");
  const dockFontReset = document.getElementById("dockFontReset");

  const applyFontScale = (val) => {
    fontScale = Math.min(1.45, Math.max(0.85, Number(val.toFixed(2))));
    document.documentElement.style.setProperty("--font-scale", fontScale);
    localStorage.setItem(FONT_KEY, String(fontScale));
    dockFontLabel.textContent = `${Math.round(fontScale * 100)}%`;
    dockFontReset.classList.toggle("active", fontScale === 1);
  };
  applyFontScale(fontScale);

  document
    .getElementById("dockFontDec")
    .addEventListener("click", () => applyFontScale(fontScale - 0.1));
  document
    .getElementById("dockFontInc")
    .addEventListener("click", () => applyFontScale(fontScale + 0.1));
  dockFontReset.addEventListener("click", () => applyFontScale(1));

  const THEME_KEY = "hanuman_theme";
  const dockThemeBtn = document.getElementById("dockThemeBtn");
  const dockThemeIcon = dockThemeBtn.querySelector("i");

  const applyTheme = (isDark) => {
    document.body.classList.toggle("dark-mode", isDark);
    dockThemeBtn.classList.toggle("active", isDark);
    dockThemeIcon.className = isDark ? "ri-sun-line" : "ri-moon-line";
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  };
  const savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme ? savedTheme === "dark" : false);
  dockThemeBtn.addEventListener("click", () =>
    applyTheme(!document.body.classList.contains("dark-mode")),
  );

  const audio = document.getElementById("bhajanAudio");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const playIcon = playPauseBtn.querySelector("i");
  const muteBtn = document.getElementById("muteBtn");
  const muteIcon = muteBtn.querySelector("i");
  const progressBar = document.getElementById("progressBar");
  const timeDisplay = document.getElementById("timeDisplay");
  const currentTrackTitle = document.getElementById("currentTrackTitle");
  const trackBtns = document.querySelectorAll(".track-btn");

  const formatTime = (s) =>
    !Number.isFinite(s)
      ? "0:00"
      : `${Math.floor(s / 60)}:${Math.floor(s % 60)
          .toString()
          .padStart(2, "0")}`;

  const loadTrack = (btn, shouldPlay = false) => {
    trackBtns.forEach((b) => {
      b.classList.remove("active");
      b.querySelector(".track-status").textContent = "শুনুন";
    });
    btn.classList.add("active");
    btn.querySelector(".track-status").textContent = shouldPlay
      ? "চলছে..."
      : "নির্বাচিত";
    const src = btn.dataset.src;
    if (audio.getAttribute("src") !== src) {
      audio.setAttribute("src", src);
      audio.load();
      progressBar.value = 0;
      timeDisplay.textContent = "0:00 / 0:00";
    }
    currentTrackTitle.textContent = btn.dataset.title;
    if (shouldPlay) audio.play().catch(() => {});
  };

  if (trackBtns.length) loadTrack(trackBtns[0], false);

  trackBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (audio.getAttribute("src") === btn.dataset.src) {
        audio.paused ? audio.play().catch(() => {}) : audio.pause();
      } else {
        loadTrack(btn, true);
      }
    });
  });

  playPauseBtn.addEventListener("click", () => {
    if (!audio.getAttribute("src") && trackBtns.length)
      return loadTrack(trackBtns[0], true);
    audio.paused ? audio.play().catch(() => {}) : audio.pause();
  });

  audio.addEventListener("play", () => {
    playIcon.className = "ri-pause-fill";
    const active = document.querySelector(".track-btn.active");
    if (active) active.querySelector(".track-status").textContent = "চলছে...";
  });

  audio.addEventListener("pause", () => {
    playIcon.className = "ri-play-fill";
    const active = document.querySelector(".track-btn.active");
    if (active) active.querySelector(".track-status").textContent = "বিরতি";
  });

  audio.addEventListener("loadedmetadata", () => {
    timeDisplay.textContent = `0:00 / ${formatTime(audio.duration)}`;
  });

  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    progressBar.value = (audio.currentTime / audio.duration) * 100;
    timeDisplay.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
  });

  progressBar.addEventListener("input", () => {
    if (audio.duration)
      audio.currentTime = (progressBar.value / 100) * audio.duration;
  });

  muteBtn.addEventListener("click", () => {
    audio.muted = !audio.muted;
    muteIcon.className = audio.muted
      ? "ri-volume-mute-line"
      : "ri-volume-up-line";
  });

  const year = document.getElementById("currentYear");
  if (year) year.textContent = new Date().getFullYear();
});
