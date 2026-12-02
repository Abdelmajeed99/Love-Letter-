(function () {
  const cfg = window.LOVE_CONFIG || {};

  // Ambient floating hearts
  const heartsContainer = document.getElementById("ambientHearts");
  const symbols = ["♥", "♡", "💕"];
  for (let i = 0; i < 16; i++) {
    const span = document.createElement("span");
    span.className = "ambient-heart";
    span.textContent = symbols[i % symbols.length];
    span.style.left = `${Math.random() * 100}%`;
    span.style.fontSize = `${14 + Math.random() * 18}px`;
    span.style.animationDuration = `${10 + Math.random() * 10}s`;
    span.style.animationDelay = `${-Math.random() * 14}s`;
    heartsContainer.appendChild(span);
  }

  // Hero copy
  const celebrationTitle = document.getElementById("celebrationTitle");
  const celebrationSubtitle = document.getElementById("celebrationSubtitle");
  const footerPromise = document.getElementById("footerPromise");

  if (cfg.celebrationTitle) celebrationTitle.textContent = cfg.celebrationTitle;
  if (cfg.celebrationSubtitle) celebrationSubtitle.textContent = cfg.celebrationSubtitle;
  if (cfg.herName && cfg.yourName) {
    footerPromise.textContent = `Made with all my love for ${cfg.herName} — ${cfg.yourName}`;
  }

  // Heart / Confetti burst celebration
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

  function launchCelebration() {
    const colors = ["#e11d48", "#fb7185", "#fda4af", "#f59e0b", "#f43f5e", "#fecdd3"];
    for (let i = 0; i < 110; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 4.5,
        vy: 2.6 + Math.random() * 4.2,
        size: 6 + Math.random() * 7,
        color: colors[i % colors.length],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.14,
        isHeart: i % 3 === 0,
        opacity: 1
      });
    }

    if (!animationId) {
      animateConfetti();
    }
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
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.y < canvas.height + 40 && p.opacity > 0.02);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.rotation += p.rotationSpeed;
      if (p.y > canvas.height * 0.8) {
        p.opacity -= 0.025;
      }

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

  launchCelebration();
  document.getElementById("replayConfettiBtn").addEventListener("click", launchCelebration);

  // Virtual Hug counter
  const hugBtn = document.getElementById("hugBtn");
  const hugFeedback = document.getElementById("hugFeedback");
  const hugReplies = [
    "Sending the warmest squeeze right now 🤍",
    "Hug received! Multiplier unlocked: x100 kisses 💕",
    "You owe me a real one next time I see you 😌",
    "That one felt extra cozy ❤️"
  ];
  let hugsSent = 0;

  hugBtn.addEventListener("click", function () {
    hugsSent += 1;
    hugFeedback.textContent = `${hugReplies[(hugsSent - 1) % hugReplies.length]} (${hugsSent} sent)`;
    hugFeedback.classList.add("visible");
    if (hugsSent % 3 === 0) launchCelebration();
  });

  // 1. Interactive Sealed Love Letter
  const toggleLetterBtn = document.getElementById("toggleLetterBtn");
  const toggleLetterLabel = document.getElementById("toggleLetterLabel");
  const letterPaper = document.getElementById("letterPaper");
  const letterHeading = document.getElementById("letterHeading");
  const letterBody = document.getElementById("letterBody");
  const letterSignature = document.getElementById("letterSignature");

  letterHeading.textContent = cfg.herName
    ? `${cfg.letterHeading || "For You"}, ${cfg.herName}`
    : cfg.letterHeading || "For You, Always";

  const paragraphs = Array.isArray(cfg.letterParagraphs) ? cfg.letterParagraphs : [];
  paragraphs.forEach(function (text) {
    const p = document.createElement("p");
    p.textContent = text;
    letterBody.appendChild(p);
  });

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

    openWhenGrid.appendChild(card);
  });

  // 4. Redeemable Love Coupons (persisted in localStorage)
  const couponsGrid = document.getElementById("couponsGrid");
  const coupons = Array.isArray(cfg.coupons) ? cfg.coupons : [];
  const storageKey = "love_website_claimed_coupons";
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
    couponsGrid.appendChild(card);
  });
})();
