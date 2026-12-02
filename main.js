(function () {
  const cfg = window.LOVE_CONFIG || {};

  const landingBadge = document.getElementById("landingBadge");
  const landingTitle = document.getElementById("landingTitle");
  const landingSubtitle = document.getElementById("landingSubtitle");
  const yesBtn = document.getElementById("yesBtn");
  const noBtn = document.getElementById("noBtn");
  const escapeHint = document.getElementById("escapeHint");
  const heartsContainer = document.getElementById("ambientHearts");

  // Populate customizable copy
  if (cfg.landingBadge) landingBadge.textContent = cfg.landingBadge;
  if (cfg.landingTitle) landingTitle.textContent = cfg.landingTitle;
  if (cfg.landingSubtitle) landingSubtitle.textContent = cfg.landingSubtitle;
  if (cfg.yesButtonText) yesBtn.textContent = cfg.yesButtonText;
  if (cfg.noButtonText) noBtn.textContent = cfg.noButtonText;

  const messages = Array.isArray(cfg.noEscapeMessages) && cfg.noEscapeMessages.length
    ? cfg.noEscapeMessages
    : ["Nice try 😌", "Wrong button, cutie!", "Only Yes works here 💕"];

  // Ambient floating hearts
  function spawnAmbientHearts() {
    const symbols = ["♥", "♡", "💕"];
    for (let i = 0; i < 14; i++) {
      const span = document.createElement("span");
      span.className = "ambient-heart";
      span.textContent = symbols[i % symbols.length];
      span.style.left = `${Math.random() * 100}%`;
      span.style.fontSize = `${14 + Math.random() * 18}px`;
      span.style.animationDuration = `${9 + Math.random() * 10}s`;
      span.style.animationDelay = `${-Math.random() * 14}s`;
      heartsContainer.appendChild(span);
    }
  }
  spawnAmbientHearts();

  let escapeCount = 0;
  let lastEscapeAt = 0;

  function moveNoButtonAway(pointerX, pointerY) {
    const now = Date.now();
    if (now - lastEscapeAt < 90) return;
    lastEscapeAt = now;

    if (!noBtn.classList.contains("is-fleeing")) {
      const rect = noBtn.getBoundingClientRect();
      // Move to document.body so backdrop-filter on .landing-card doesn't trap fixed positioning
      document.body.appendChild(noBtn);
      noBtn.style.left = `${rect.left}px`;
      noBtn.style.top = `${rect.top}px`;
      noBtn.classList.add("is-fleeing");
    }

    const btnRect = noBtn.getBoundingClientRect();
    const yesRect = yesBtn.getBoundingClientRect();
    const margin = 20;
    const maxX = Math.max(margin, window.innerWidth - btnRect.width - margin);
    const maxY = Math.max(margin, window.innerHeight - btnRect.height - margin);

    let bestX = margin;
    let bestY = margin;
    let bestScore = -1;

    // Pick a spot well away from both the cursor and the Yes button
    for (let i = 0; i < 18; i++) {
      const candidateX = margin + Math.random() * (maxX - margin);
      const candidateY = margin + Math.random() * (maxY - margin);
      const centerX = candidateX + btnRect.width / 2;
      const centerY = candidateY + btnRect.height / 2;

      const distFromPointer = Math.hypot(centerX - pointerX, centerY - pointerY);
      const yesCenterX = yesRect.left + yesRect.width / 2;
      const yesCenterY = yesRect.top + yesRect.height / 2;
      const distFromYes = Math.hypot(centerX - yesCenterX, centerY - yesCenterY);

      if (distFromYes < 120) continue;

      if (distFromPointer > bestScore) {
        bestScore = distFromPointer;
        bestX = candidateX;
        bestY = candidateY;
      }
    }

    noBtn.style.left = `${bestX}px`;
    noBtn.style.top = `${bestY}px`;

    // Gently nudge attention toward the Yes button
    escapeCount += 1;
    const yesScale = Math.min(1 + escapeCount * 0.045, 1.38);
    yesBtn.style.transform = `scale(${yesScale})`;

    escapeHint.textContent = messages[(escapeCount - 1) % messages.length];
    escapeHint.classList.add("visible");
  }

  // Trigger runaway when mouse gets close to the No button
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

  // Also evade direct hover, touch, or keyboard focus attempts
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

  // Keep fleeing button inside viewport on window resize
  window.addEventListener("resize", function () {
    if (!noBtn.classList.contains("is-fleeing")) return;
    const rect = noBtn.getBoundingClientRect();
    const margin = 16;
    const clampedX = Math.min(Math.max(margin, rect.left), window.innerWidth - rect.width - margin);
    const clampedY = Math.min(Math.max(margin, rect.top), window.innerHeight - rect.height - margin);
    noBtn.style.left = `${clampedX}px`;
    noBtn.style.top = `${clampedY}px`;
  });

  // Navigate to the second page when she clicks Yes
  yesBtn.addEventListener("click", function () {
    window.location.href = "yes.html";
  });
})();
