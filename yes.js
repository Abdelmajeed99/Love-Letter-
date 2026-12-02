(function () {
  const cfg = window.LOVE_CONFIG || {};
  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Batched ambient floating hearts
  const heartsContainer = document.getElementById("ambientHearts");
  if (!prefersReducedMotion && heartsContainer) {
    const fragment = document.createDocumentFragment();
    const symbols = ["♥", "♡", "💕"];
    for (let i = 0; i < 12; i++) {
      const span = document.createElement("span");
      span.className = "ambient-heart";
      span.textContent = symbols[i % symbols.length];
      span.style.left = `${(i / 12) * 100 + Math.random() * 6}%`;
      span.style.fontSize = `${14 + Math.random() * 16}px`;
      span.style.animationDuration = `${10 + Math.random() * 9}s`;
      span.style.animationDelay = `${-Math.random() * 14}s`;
      fragment.appendChild(span);
    }
    heartsContainer.appendChild(fragment);
  }

  // Hero & footer copy
  const czechBadge = document.getElementById("czechBadge");
  const celebrationTitle = document.getElementById("celebrationTitle");
  const celebrationSubtitle = document.getElementById("celebrationSubtitle");
  const footerPromise = document.getElementById("footerPromise");

  if (cfg.originCountry && cfg.czechPhrase && czechBadge) {
    czechBadge.textContent = `${cfg.originCountry} • ${cfg.czechPhrase}`;
  }
  if (cfg.celebrationTitle) celebrationTitle.textContent = cfg.celebrationTitle;
  if (cfg.celebrationSubtitle) celebrationSubtitle.textContent = cfg.celebrationSubtitle;
  if (cfg.herName && cfg.yourName) {
    footerPromise.textContent = `Made with all my love for ${cfg.herName} — ${cfg.yourName}`;
  }

  // Heart & confetti celebration canvas
  const canvas = document.getElementById("confettiCanvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let animationId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function launchCelebration(count) {
    if (prefersReducedMotion) return;
    const total = count || 90;
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#e11d48";
    const colors = [accent, "#e11d74", "#1e3a8a", "#7f1d3a", "#4d6b3c", "#fda4af"];
    for (let i = 0; i < total; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 110,
        vx: (Math.random() - 0.5) * 4.2,
        vy: 2.5 + Math.random() * 4,
        size: 6 + Math.random() * 6,
        color: colors[i % colors.length],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.14,
        isHeart: i % 3 === 0,
        opacity: 1
      });
    }
    if (!animationId) animateConfetti();
  }

  function drawHeart(x, y, size, rotation, color, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size * 0.6;
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(0, -s * 0.4, -s, -s * 0.4, -s, s * 0.25);
    ctx.bezierCurveTo(-s, s * 0.8, 0, s * 1.15, 0, s * 1.45);
    ctx.bezierCurveTo(0, s * 1.15, s, s * 0.8, s, s * 0.25);
    ctx.bezierCurveTo(s, -s * 0.4, 0, -s * 0.4, 0, s * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function animateConfetti() {
    if (document.hidden) {
      animationId = null;
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.y < canvas.height + 40 && p.opacity > 0.02);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.rotation += p.rotationSpeed;
      if (p.y > canvas.height * 0.8) p.opacity -= 0.025;

      if (p.isHeart) {
        drawHeart(p.x, p.y, p.size, p.rotation, p.color, p.opacity);
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }
    }

    if (particles.length > 0) {
      animationId = requestAnimationFrame(animateConfetti);
    } else {
      animationId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && particles.length > 0 && !animationId) {
      animateConfetti();
    }
  });

  launchCelebration(90);
  document.getElementById("replayConfettiBtn").addEventListener("click", function () {
    launchCelebration(90);
  });

  // Virtual Hug counter
  const hugBtn = document.getElementById("hugBtn");
  const hugFeedback = document.getElementById("hugFeedback");
  const hugReplies = [
    "Sending the warmest squeeze right now 🤍",
    "Hug received! Multiplier unlocked: x100 kisses 💕",
    "You owe me a real one next time I see you 😌",
    "Miluju tě — that one felt extra cozy ❤️"
  ];
  let hugsSent = 0;

  hugBtn.addEventListener("click", function () {
    hugsSent += 1;
    hugFeedback.textContent = `${hugReplies[(hugsSent - 1) % hugReplies.length]} (${hugsSent} sent)`;
    hugFeedback.classList.add("visible");
    if (hugsSent % 3 === 0) launchCelebration(50);
  });

  // March 5th Birthday Countdown
  const bdayHeading = document.getElementById("bdayHeading");
  const bdaySubtitle = document.getElementById("bdaySubtitle");
  const bdayDays = document.getElementById("bdayDays");
  const bdayHours = document.getElementById("bdayHours");
  const bdayMinutes = document.getElementById("bdayMinutes");

  function updateBirthdayCountdown() {
    const month = (cfg.birthdayMonth || 3) - 1;
    const day = cfg.birthdayDay || 5;
    const now = new Date();

    if (now.getMonth() === month && now.getDate() === day) {
      bdayHeading.textContent = `Happy Birthday, ${cfg.herName || "My Love"}! 🎂`;
      bdaySubtitle.textContent = "Today is March 5th — your special day belongs completely to you!";
      bdayDays.textContent = "0";
      bdayHours.textContent = "0";
      bdayMinutes.textContent = "0";
      return;
    }

    let target = new Date(now.getFullYear(), month, day, 0, 0, 0);
    if (target <= now) {
      target = new Date(now.getFullYear() + 1, month, day, 0, 0, 0);
    }

    const diffMs = target - now;
    const totalMinutes = Math.floor(diffMs / 60000);
    const days = Math.floor(totalMinutes / (60 * 24));
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
    const minutes = totalMinutes % 60;

    bdayDays.textContent = String(days);
    bdayHours.textContent = String(hours);
    bdayMinutes.textContent = String(minutes);
  }
  updateBirthdayCountdown();
  setInterval(updateBirthdayCountdown, 30000);

  // Valorant Ascendant Promise
  const valCfg = cfg.valorantPromise || {};
  const valTitle = document.getElementById("valTitle");
  const valSubtitle = document.getElementById("valSubtitle");
  const valDescription = document.getElementById("valDescription");
  const valTarget = document.getElementById("valTarget");
  const valCheerBtn = document.getElementById("valCheerBtn");
  const valFeedback = document.getElementById("valFeedback");

  if (valCfg.title) valTitle.textContent = valCfg.title;
  if (valCfg.subtitle) valSubtitle.textContent = valCfg.subtitle;
  if (valCfg.description) valDescription.textContent = valCfg.description;
  if (valCfg.targetRank) valTarget.textContent = valCfg.targetRank;

  const cheers = Array.isArray(valCfg.cheers) && valCfg.cheers.length
    ? valCfg.cheers
    : ["Locked in for Ascendant 🎯"];
  let cheerCount = 0;

  valCheerBtn.addEventListener("click", function () {
    cheerCount += 1;
    valFeedback.textContent = cheers[(cheerCount - 1) % cheers.length];
    valFeedback.classList.add("visible");
    if (cheerCount === 1 || cheerCount % 4 === 0) launchCelebration(40);
  });

  // Her Favorite Colors Interactive Palette
  const colorsGrid = document.getElementById("colorsGrid");
  const activeColorLabel = document.getElementById("activeColorLabel");
  const resetColorBtn = document.getElementById("resetColorBtn");
  const lovedColors = Array.isArray(cfg.lovedColors) ? cfg.lovedColors : [];
  const rootStyle = document.documentElement.style;
  let activeColorCard = null;

  function applyColorTheme(colorObj, cardEl) {
    if (activeColorCard) activeColorCard.classList.remove("active");
    activeColorCard = cardEl;
    if (cardEl) cardEl.classList.add("active");

    rootStyle.setProperty("--accent", colorObj.hex);
    rootStyle.setProperty("--accent-dark", colorObj.accentDark || colorObj.hex);
    rootStyle.setProperty("--accent-tint", colorObj.softBg || "#fff1f2");
    rootStyle.setProperty("--accent-soft", colorObj.hex);
    rootStyle.setProperty("--border-soft", `${colorObj.hex}29`);

    activeColorLabel.textContent = `Theme tinted in ${colorObj.name}`;
    resetColorBtn.hidden = false;
  }

  function resetColorTheme() {
    if (activeColorCard) activeColorCard.classList.remove("active");
    activeColorCard = null;
    rootStyle.removeProperty("--accent");
    rootStyle.removeProperty("--accent-dark");
    rootStyle.removeProperty("--accent-tint");
    rootStyle.removeProperty("--accent-soft");
    rootStyle.removeProperty("--border-soft");
    activeColorLabel.textContent = "Default Rose Theme";
    resetColorBtn.hidden = true;
  }

  resetColorBtn.addEventListener("click", resetColorTheme);

  const colorFragment = document.createDocumentFragment();
  lovedColors.forEach(function (colorObj) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "color-card";

    const swatch = document.createElement("span");
    swatch.className = "color-swatch";
    swatch.style.background = colorObj.hex;

    const meta = document.createElement("span");
    meta.className = "color-meta";

    const name = document.createElement("span");
    name.className = "color-name";
    name.textContent = colorObj.name;

    const note = document.createElement("span");
    note.className = "color-note";
    note.textContent = colorObj.note;

    meta.append(name, note);
    card.append(swatch, meta);
    card.addEventListener("click", function () {
      applyColorTheme(colorObj, card);
    });

    colorFragment.appendChild(card);
  });
  colorsGrid.appendChild(colorFragment);

  // 1. Interactive Sealed Love Letter
  const toggleLetterBtn = document.getElementById("toggleLetterBtn");
  const toggleLetterLabel = document.getElementById("toggleLetterLabel");
  const letterPaper = document.getElementById("letterPaper");
  const letterHeading = document.getElementById("letterHeading");
  const letterBody = document.getElementById("letterBody");
  const letterSignature = document.getElementById("letterSignature");

  letterHeading.textContent = cfg.herName
    ? `${cfg.letterHeading || "My Dearest"}, ${cfg.herName}`
    : cfg.letterHeading || "My Dearest";

  const letterFragment = document.createDocumentFragment();
  const paragraphs = Array.isArray(cfg.letterParagraphs) ? cfg.letterParagraphs : [];
  paragraphs.forEach(function (text) {
    const p = document.createElement("p");
    p.textContent = text;
    letterFragment.appendChild(p);
  });
  letterBody.appendChild(letterFragment);

  letterSignature.textContent = `${cfg.letterSignOff || "Forever yours,"} ${cfg.yourName || ""}`.trim();

  toggleLetterBtn.addEventListener("click", function () {
    const isOpen = letterPaper.classList.toggle("open");
    toggleLetterBtn.setAttribute("aria-expanded", String(isOpen));
    toggleLetterLabel.textContent = isOpen ? "Close Letter" : "Open My Letter";
  });

  // 2. Reasons I Love You Deck
  const reasons = Array.isArray(cfg.reasons) && cfg.reasons.length
    ? cfg.reasons
    : ["Everything about you."];
  let reasonIndex = 0;

  const reasonCard = document.getElementById("reasonCard");
  const reasonCount = document.getElementById("reasonCount");
  const reasonText = document.getElementById("reasonText");
  const nextReasonBtn = document.getElementById("nextReasonBtn");

  function renderReason() {
    reasonCount.textContent = `Reason ${reasonIndex + 1} of ${reasons.length}`;
    reasonText.textContent = `"${reasons[reasonIndex]}"`;
    reasonCard.classList.add("pop");
    setTimeout(function () {
      reasonCard.classList.remove("pop");
    }, 180);
  }
  renderReason();

  nextReasonBtn.addEventListener("click", function () {
    reasonIndex = (reasonIndex + 1) % reasons.length;
    renderReason();
  });

  // 3. "Open When..." Envelopes
  const openWhenGrid = document.getElementById("openWhenGrid");
  const openWhenNotes = Array.isArray(cfg.openWhenNotes) ? cfg.openWhenNotes : [];
  const openWhenFragment = document.createDocumentFragment();

  openWhenNotes.forEach(function (note) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "open-when-card";
    card.setAttribute("aria-expanded", "false");

    const emoji = document.createElement("span");
    emoji.className = "open-when-emoji";
    emoji.textContent = note.emoji || "💌";

    const label = document.createElement("span");
    label.className = "open-when-label";
    label.textContent = note.label;

    const cta = document.createElement("span");
    cta.className = "open-when-cta";
    cta.textContent = "Tap to open →";

    const message = document.createElement("div");
    message.className = "open-when-message";
    message.textContent = note.message;

    card.append(emoji, label, cta, message);
    card.addEventListener("click", function () {
      const opened = card.classList.toggle("opened");
      card.setAttribute("aria-expanded", String(opened));
    });

    openWhenFragment.appendChild(card);
  });
  openWhenGrid.appendChild(openWhenFragment);

  // 4. Redeemable Love Coupons (persisted in localStorage)
  const couponsGrid = document.getElementById("couponsGrid");
  const coupons = Array.isArray(cfg.coupons) ? cfg.coupons : [];
  const storageKey = "viktorie_love_claimed_coupons";
  let claimedSet = new Set();

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(saved)) claimedSet = new Set(saved);
  } catch (e) {
    claimedSet = new Set();
  }

  function saveClaimed() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(Array.from(claimedSet)));
    } catch (e) {
      // Ignore storage failures in restricted browsers
    }
  }

  const couponFragment = document.createDocumentFragment();
  coupons.forEach(function (coupon, idx) {
    const card = document.createElement("div");
    card.className = "coupon-card";
    if (claimedSet.has(idx)) card.classList.add("claimed");

    const top = document.createElement("div");
    const tag = document.createElement("span");
    tag.className = "coupon-tag";
    tag.textContent = coupon.tag || "Love Pass";

    const title = document.createElement("h3");
    title.className = "coupon-title";
    title.textContent = coupon.title;

    const detail = document.createElement("p");
    detail.className = "coupon-detail";
    detail.textContent = coupon.detail;

    top.append(tag, title, detail);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "coupon-btn";
    btn.textContent = claimedSet.has(idx) ? "Claimed ❤️ (Tap to undo)" : "Claim Coupon";

    btn.addEventListener("click", function () {
      if (claimedSet.has(idx)) {
        claimedSet.delete(idx);
        card.classList.remove("claimed");
        btn.textContent = "Claim Coupon";
      } else {
        claimedSet.add(idx);
        card.classList.add("claimed");
        btn.textContent = "Claimed ❤️ (Tap to undo)";
      }
      saveClaimed();
    });

    card.append(top, btn);
    couponFragment.appendChild(card);
  });
  couponsGrid.appendChild(couponFragment);
})();
