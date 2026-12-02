(function () {
  const cfg = window.LOVE_CONFIG || {};

  const landingBadge = document.getElementById("landingBadge");
  const landingTitle = document.getElementById("landingTitle");
  const landingSubtitle = document.getElementById("landingSubtitle");
  const yesBtn = document.getElementById("yesBtn");
  const noBtn = document.getElementById("noBtn");
  const escapeHint = document.getElementById("escapeHint");
  const heartsContainer = document.getElementById("ambientHearts");

  if (cfg.landingBadge) landingBadge.textContent = cfg.landingBadge;
  if (cfg.landingTitle) landingTitle.textContent = cfg.landingTitle;
  if (cfg.landingSubtitle) landingSubtitle.textContent = cfg.landingSubtitle;
  if (cfg.yesButtonText) yesBtn.textContent = cfg.yesButtonText;
  if (cfg.noButtonText) noBtn.textContent = cfg.noButtonText;

  const messages = Array.isArray(cfg.noEscapeMessages) && cfg.noEscapeMessages.length
    ? cfg.noEscapeMessages
    : ["Nice try 😌", "Wrong button, cutie!", "Only Yes works here 💕"];

  // Batched ambient hearts (skipped when reduced motion is preferred)
  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  let escapeCount = 0;
  let lastEscapeAt = 0;

  function moveNoButtonAway(pointerX, pointerY) {
    const now = Date.now();
    if (now - lastEscapeAt < 85) return;
    lastEscapeAt = now;

    if (!noBtn.classList.contains("is-fleeing")) {
      const rect = noBtn.getBoundingClientRect();
      // Detach from backdrop-filtered card so position: fixed stays viewport-relative
      document.body.appendChild(noBtn);
      noBtn.style.left = `${rect.left}px`;
      noBtn.style.top = `${rect.top}px`;
      noBtn.classList.add("is-fleeing");
    }

    const btnRect = noBtn.getBoundingClientRect();
    const yesRect = yesBtn.getBoundingClientRect();
    const yesCenterX = yesRect.left + yesRect.width / 2;
    const yesCenterY = yesRect.top + yesRect.height / 2;

    const margin = 20;
    const maxX = Math.max(margin, window.innerWidth - btnRect.width - margin);
    const maxY = Math.max(margin, window.innerHeight - btnRect.height - margin);

    let bestX = margin;
    let bestY = margin;
    let bestScore = -1;

    for (let i = 0; i < 16; i++) {
      const candidateX = margin + Math.random() * (maxX - margin);
      const candidateY = margin + Math.random() * (maxY - margin);
      const centerX = candidateX + btnRect.width / 2;
      const centerY = candidateY + btnRect.height / 2;

      const distFromYes = Math.hypot(centerX - yesCenterX, centerY - yesCenterY);
      if (distFromYes < 120) continue;

      const distFromPointer = Math.hypot(centerX - pointerX, centerY - pointerY);
      if (distFromPointer > bestScore) {
        bestScore = distFromPointer;
        bestX = candidateX;
        bestY = candidateY;
      }
    }

    noBtn.style.left = `${bestX}px`;
    noBtn.style.top = `${bestY}px`;

    escapeCount += 1;
    const yesScale = Math.min(1 + escapeCount * 0.045, 1.38);
    yesBtn.style.transform = `scale(${yesScale})`;

    escapeHint.textContent = messages[(escapeCount - 1) % messages.length];
    escapeHint.classList.add("visible");
  }

  document.addEventListener("mousemove", function (event) {
    const rect = noBtn.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distance = Math.hypot(event.clientX - centerX, event.clientY - centerY);
    const triggerRadius = Math.max(rect.width, rect.height) / 2 + 75;

    if (distance < triggerRadius) {
      moveNoButtonAway(event.clientX, event.clientY);
    }
  });

  noBtn.addEventListener("mouseenter", function (event) {
    moveNoButtonAway(event.clientX, event.clientY);
  });

  noBtn.addEventListener(
    "touchstart",
    function (event) {
      event.preventDefault();
      const touch = event.touches[0];
      moveNoButtonAway(touch ? touch.clientX : 0, touch ? touch.clientY : 0);
    },
    { passive: false }
  );

  noBtn.addEventListener("click", function (event) {
    event.preventDefault();
    moveNoButtonAway(event.clientX, event.clientY);
  });

  window.addEventListener("resize", function () {
    if (!noBtn.classList.contains("is-fleeing")) return;
    const rect = noBtn.getBoundingClientRect();
    const margin = 16;
    const clampedX = Math.min(Math.max(margin, rect.left), window.innerWidth - rect.width - margin);
    const clampedY = Math.min(Math.max(margin, rect.top), window.innerHeight - rect.height - margin);
    noBtn.style.left = `${clampedX}px`;
    noBtn.style.top = `${clampedY}px`;
  });

  yesBtn.addEventListener("click", function () {
    window.location.href = "yes.html";
  });
})();
