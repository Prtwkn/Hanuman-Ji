document.addEventListener("DOMContentLoaded", () => {
    // TABLE OF CONTENTS SMOOTH SCROLL
    const tocLinks = document.querySelectorAll(".toc-group a");
    tocLinks.forEach(link => {
        link.addEventListener("click", function (event) {
            const targetId = this.getAttribute("href");
            const target = document.querySelector(targetId);
            if (!target) return;
            event.preventDefault();
            target.scrollIntoView({ behavior: "smooth", block: "start" });
            history.replaceState(null, "", targetId);
            tocLinks.forEach(item => item.classList.remove("active"));
            this.classList.add("active");
        });
    });
    // ACTIVE LINK WHILE SCROLLING
    const targetSections = document.querySelectorAll(
        "#bhajan-player, #chalisa-doha, #chalisa-chaupai, #chalisa-final-doha, #ashtak-doha, #ashtak-final-doha"
    );
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const currentId = `#${entry.target.id}`;
                tocLinks.forEach(link => {
                    link.classList.toggle("active", link.getAttribute("href") === currentId);
                });
            });
        }, { rootMargin: "-15% 0px -65% 0px" });
        targetSections.forEach(section => observer.observe(section));
    }
    // AUDIO PLAYER (NO AUTOPLAY)
    const audio = document.getElementById("bhajanAudio");
    const playPauseBtn = document.getElementById("playPauseBtn");
    const playIcon = playPauseBtn.querySelector("i");
    const muteBtn = document.getElementById("muteBtn");
    const muteIcon = muteBtn.querySelector("i");
    const progressBar = document.getElementById("progressBar");
    const timeDisplay = document.getElementById("timeDisplay");
    const currentTrackTitle = document.getElementById("currentTrackTitle");
    const trackBtns = document.querySelectorAll(".track-btn");
    const formatTime = seconds => {
        if (!Number.isFinite(seconds)) return "0:00";
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60).toString().padStart(2, "0");
        return `${m}:${s}`;
    };
    const setPlayingUI = isPlaying => {
        playIcon.className = isPlaying ? "ri-pause-fill" : "ri-play-fill";
    };
    const loadTrack = (btn, shouldPlay = false) => {
        trackBtns.forEach(b => {
            b.classList.remove("active");
            b.querySelector(".track-status").textContent = "শুনুন";
        });
        btn.classList.add("active");
        btn.querySelector(".track-status").textContent = shouldPlay ? "চলছে..." : "নির্বাচিত";
        const src = btn.dataset.src;
        if (audio.getAttribute("src") !== src) {
            audio.setAttribute("src", src);
            audio.load();
            progressBar.value = 0;
            timeDisplay.textContent = "0:00 / 0:00";
        }
        currentTrackTitle.textContent = btn.dataset.title;
        if (shouldPlay) {
            audio.play().catch(() => setPlayingUI(false));
        }
    };
    // Load first track silently (no autoplay)
    if (trackBtns.length > 0) {
        loadTrack(trackBtns[0], false);
    }
    // Track click -> select & play
    trackBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const isSameTrack = audio.getAttribute("src") === btn.dataset.src;
            if (isSameTrack) {
                if (audio.paused) {
                    audio.play().catch(() => {});
                } else {
                    audio.pause();
                }
            } else {
                loadTrack(btn, true);
            }
        });
    });
    playPauseBtn.addEventListener("click", () => {
        if (!audio.getAttribute("src") && trackBtns.length > 0) {
            loadTrack(trackBtns[0], true);
            return;
        }
        if (audio.paused) {
            audio.play().catch(() => {});
        } else {
            audio.pause();
        }
    });
    audio.addEventListener("play", () => {
        setPlayingUI(true);
        const activeBtn = document.querySelector(".track-btn.active");
        if (activeBtn) activeBtn.querySelector(".track-status").textContent = "চলছে...";
    });
    audio.addEventListener("pause", () => {
        setPlayingUI(false);
        const activeBtn = document.querySelector(".track-btn.active");
        if (activeBtn) activeBtn.querySelector(".track-status").textContent = "বিরতি";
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
        if (!audio.duration) return;
        audio.currentTime = (progressBar.value / 100) * audio.duration;
    });
    muteBtn.addEventListener("click", () => {
        audio.muted = !audio.muted;
        muteIcon.className = audio.muted ? "ri-volume-mute-line" : "ri-volume-up-line";
    });
    const year = document.getElementById("currentYear");
    if (year) year.textContent = new Date().getFullYear();
    if (window.location.hash) {
        const target = document.querySelector(window.location.hash);
        if (target) {
            setTimeout(() => {
                target.scrollIntoView({ behavior: "instant", block: "start" });
            }, 100);
        }
    }
});