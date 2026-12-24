  (() => {
  const INTRO_ANIMATION_ENABLED = true;
  const RESPECT_REDUCED_MOTION = false;
  const cinematicIntro = document.getElementById('cinematic-intro');
  const cinematicField = document.getElementById('cinematic-hex-field');
  const cinematicEmblem = document.getElementById('cinematic-emblem');
  const cinematicWordmark = document.getElementById('cinematic-wordmark');
  const cinematicWordmarkWrap = document.querySelector('.cinematic-wordmark-wrap');
  const cinematicLockup = document.querySelector('.cinematic-lockup');
  const pageShell = document.querySelector('.shell');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shouldReduceMotion = reducedMotion && RESPECT_REDUCED_MOTION;
  document.documentElement.classList.toggle('respect-reduced-motion', shouldReduceMotion);
  let cinematicSequenceReady = false;
  const hexPulseBaseDelays = [450, 1200, 1950, 2700, 3450, 4200, 4950];
  document.querySelectorAll('.hex-grid-pulse').forEach((pulse, index) => {
    const baseDelay = hexPulseBaseDelays[index] ?? (4950 + ((index - 6) * 750));
    const delayJitter = (Math.random() - 0.5) * 100;
    const pulseScale = 1.035 + (Math.random() * 0.055);
    const echoScale = 1.12 + (Math.random() * 0.06);
    pulse.style.setProperty('--pulse-delay', `${Math.round(baseDelay + delayJitter)}ms`);
    pulse.style.setProperty('--pulse-scale', pulseScale.toFixed(3));
    pulse.style.setProperty('--echo-scale', echoScale.toFixed(3));
    pulse.style.setProperty('--echo-scale-max', (echoScale + 0.03 + (Math.random() * 0.03)).toFixed(3));
  });
  const introStates = Object.freeze({ intro: 'INTRO', reveal: 'LOGIN_REVEAL', ready: 'LOGIN_READY' });
  let introState = introStates.intro;

  function waitForTransition(element, propertyName) {
    return new Promise((resolve) => {
      const finish = (event) => {
        if (event.target !== element || (event.type === 'transitionend' && event.propertyName !== propertyName)) return;
        element.removeEventListener('transitionend', finish);
        element.removeEventListener('transitioncancel', finish);
        resolve();
      };
      element.addEventListener('transitionend', finish);
      element.addEventListener('transitioncancel', finish);
    });
  }

  async function finishCinematicIntro() {
    if (introState !== introStates.intro || !cinematicIntro || !pageShell) return;

    if (!INTRO_ANIMATION_ENABLED || shouldReduceMotion) {
      introState = introStates.ready;
      cinematicSequenceReady = true;
      pageShell.inert = false;
      pageShell.classList.remove('cinema-pending');
      cinematicIntro.classList.remove('is-active');
      cinematicIntro.classList.add('is-gone');
      return;
    }

    introState = introStates.reveal;
    pageShell.classList.remove('cinema-pending');
    pageShell.classList.add('cinema-revealed');
    cinematicIntro.classList.add('is-leaving');
    cinematicSequenceReady = true;

    const introFade = waitForTransition(cinematicIntro, 'opacity');
    const revealTargets = pageShell.querySelectorAll('.form-content, .form-content > *, #login-form > *');
    const revealAnimations = Array.from(revealTargets).flatMap((element) => element.getAnimations());
    const revealComplete = Promise.allSettled(revealAnimations.map((animation) => animation.finished));
    startDividerAnimation();
    await Promise.all([introFade, revealComplete]);

    if (introState !== introStates.reveal) return;
    introState = introStates.ready;
    cinematicIntro.classList.remove('is-active', 'is-leaving');
    cinematicIntro.classList.add('is-gone');
    pageShell.inert = false;
  }

  if (INTRO_ANIMATION_ENABLED && !shouldReduceMotion && cinematicIntro && cinematicField && pageShell) {
    const hexPositions = [
      [-44, -30], [-24, -62], [0, -76], [24, -62], [44, -30],
      [-44, 30], [-24, 62], [0, 76], [24, 62], [44, 30], [-68, 0], [68, 0],
    ];
    pageShell.inert = true;
    const hexagons = hexPositions.map(([x, y], index) => {
      const hexagon = document.createElement('span');
      hexagon.className = 'cinematic-hex';
      hexagon.style.setProperty('--hex-x', `calc(${x}vw - 50%)`);
      hexagon.style.setProperty('--hex-y', `calc(${y}vh - 50%)`);
      const entryDirection = x === 0 ? (index % 2 === 0 ? -1 : 1) : Math.sign(x);
      hexagon.style.setProperty('--entry-x', `${entryDirection * 125}vw`);
      hexagon.style.setProperty('--flight-delay', `${index * 22}ms`);
      hexagon.style.setProperty('--echo-delay', `${2100 + (index * 110)}ms`);
      cinematicField.append(hexagon);
      return hexagon;
    });
    window.requestAnimationFrame(() => {
      const hexAnimations = hexagons.flatMap((element) => element.getAnimations());
      Promise.allSettled(hexAnimations.map((animation) => animation.finished)).then(async () => {
        // Let the completed hexagon motion paint before the shield and wordmark enter.
        await new Promise((resolve) => window.setTimeout(resolve, 180));
        await new Promise((resolve) => window.requestAnimationFrame(resolve));
        if (cinematicLockup && INTRO_ANIMATION_ENABLED && !shouldReduceMotion) {
          cinematicLockup.classList.add('is-arriving');
          const lockupElements = [cinematicLockup, ...cinematicLockup.querySelectorAll('*')];
          const lockupAnimations = lockupElements.flatMap((element) => element.getAnimations());
          await Promise.allSettled(lockupAnimations.map((animation) => animation.finished));
          cinematicLockup.classList.add('is-exiting');
          const exitAnimations = cinematicLockup.getAnimations();
          await Promise.allSettled(exitAnimations.map((animation) => animation.finished));
        }
        await finishCinematicIntro();
      });
    });
  } else {
    finishCinematicIntro();
  }

  const form = document.getElementById('login-form');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const passwordToggle = document.getElementById('password-toggle');
  const forgotPasswordLink = document.getElementById('forgot-link');
  const signInButton = document.getElementById('sign-in');
  const buttonLabel = signInButton.querySelector('.button-label');
  const statusMessage = document.getElementById('form-message');
  const eyeIcon = document.getElementById('eye-icon');
  const brandSvg = document.querySelector('.brand-background');
  const loginWaveSvg = document.querySelector('.login-wave-art');
  const loginWavePaths = {
    back: loginWaveSvg.querySelector('.login-wave-back path'),
    middle: loginWaveSvg.querySelector('.login-wave-middle path'),
    front: loginWaveSvg.querySelector('.login-wave-front > path'),
  };
  const dividerGeometryPath = document.getElementById('brand-divider-geometry');
  const bottomWaveClipUse = document.querySelector('#login-wave-front-clip use');
  let dividerLoadStart = null;
  let dividerAnimationRunning = false;
  let dividerFrameId = null;
  let lastDividerFrame = 0;
  let dividerPausedForTyping = false;
  let dividerPausedForResize = false;
  let dividerPausedAt = null;
  let dividerResumeTimer = null;
  let dividerResizeResumeTimer = null;

  const organicWaveLayers = [
    {
      element: loginWavePaths.back,
      motionGroup: loginWavePaths.back.parentElement,
      start: 0,
      end: 520,
      strength: 20,
      amplitudeScale: 0.8,
      phaseOffset: 0,
      close: ' V250 H0 Z',
      points: [[0, 250], [68, 222], [112, 178], [170, 190], [225, 201], [255, 213], [309, 176], [368, 136], [416, 128], [520, 76]],
    },
    {
      element: loginWavePaths.middle,
      motionGroup: loginWavePaths.middle.parentElement,
      start: 58,
      end: 520,
      strength: 29,
      amplitudeScale: 0.65,
      phaseOffset: Math.PI,
      close: ' V250 Z',
      points: [[58, 250], [112, 220], [147, 181], [202, 180], [261, 178], [289, 210], [341, 173], [397, 134], [442, 108], [520, 49]],
    },
    {
      element: loginWavePaths.front,
      motionGroup: loginWavePaths.front.parentElement,
      start: 120,
      end: 520,
      strength: 42,
      amplitudeScale: 0.32,
      phaseOffset: 0.9,
      close: ' V250 Z',
      points: [[120, 250], [138, 239], [160, 216], [190, 196], [226, 171], [268, 132], [307, 101], [340, 78], [370, 72], [405, 77], [445, 85], [485, 103], [520, 103]],
    },
  ];

  // These values do not change while the waves move, so prepare them once
  // instead of recalculating the same easing for every animation frame.
  organicWaveLayers.forEach((layer) => {
    layer.samples = layer.points.map(([x, y]) => {
      const progress = (x - layer.start) / (layer.end - layer.start);
      const easedAmplitude = progress * progress * (3 - (2 * progress));
      const edgeProgress = Math.max(0, Math.min(1, (progress - 0.4) / 0.6));
      const edgeBlend = edgeProgress * edgeProgress * (3 - (2 * edgeProgress));
      return { x, y, progress, easedAmplitude, edgeBlend };
    });
  });

  const eyeMarkup = {
    visible: '<path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/>',
    hidden: '<path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.1A10.9 10.9 0 0 1 12 4.9c6.1 0 9.5 6 9.5 6a16 16 0 0 1-2.7 3.4M6.2 6.2C3.8 7.8 2.5 10.9 2.5 10.9s3.4 6 9.5 6c1.1 0 2.1-.2 3-.5"/>',
  };

  function showMessage(text, type = '') {
    statusMessage.className = `message${type ? ` ${type}` : ''}`;
    statusMessage.textContent = text;
  }

  function clearMessage() {
    showMessage('');
  }

  function updateOrganicWaveOutline(phase, elapsed) {
    organicWaveLayers.forEach((layer, index) => {
      const entranceDelay = [0, 320, 700][index];
      const entranceDuration = [1100, 1250, 1100][index];
      const entranceProgress = Math.max(0, Math.min(1, (elapsed - entranceDelay) / entranceDuration));
      const entranceEase = entranceProgress * entranceProgress * entranceProgress
        * (entranceProgress * ((entranceProgress * 6) - 15) + 10);
      const entranceOffset = 44 * (1 - entranceEase);
      const groupTransform = `translate(${entranceOffset.toFixed(2)} 0)`;
      layer.motionGroup.setAttribute('transform', groupTransform);
      if (index === 2) bottomWaveClipUse.setAttribute('transform', groupTransform);

      const movePoint = ({ x, y, progress, easedAmplitude, edgeBlend }) => {
        const phaseOffset = layer.phaseOffset * (1 - edgeBlend);
        const crestAndTrough = Math.sin((Math.PI * 2 * progress) - phase + phaseOffset);
        const layerAmplitude = layer.strength * layer.amplitudeScale * easedAmplitude;
        const amplitude = ((layerAmplitude * (1 - edgeBlend)) + (10 * edgeBlend)) * entranceEase;
        return [x, (y + (amplitude * crestAndTrough)).toFixed(2)];
      };
      const [first, ...controls] = layer.samples.map(movePoint);
      let path = `M${first[0]} ${first[1]}`;

      for (let index = 0; index < controls.length; index += 3) {
        const [controlOne, controlTwo, endPoint] = controls.slice(index, index + 3);
        path += ` C${controlOne[0]} ${controlOne[1]} ${controlTwo[0]} ${controlTwo[1]} ${endPoint[0]} ${endPoint[1]}`;
      }

      layer.element.setAttribute('d', `${path}${layer.close}`);
    });
  }

  function togglePasswordVisibility() {
    const shouldShowPassword = passwordInput.type === 'password';
    passwordInput.type = shouldShowPassword ? 'text' : 'password';
    passwordToggle.setAttribute('aria-label', shouldShowPassword ? 'Hide password' : 'Show password');
    passwordToggle.setAttribute('aria-pressed', String(shouldShowPassword));
    eyeIcon.innerHTML = shouldShowPassword ? eyeMarkup.hidden : eyeMarkup.visible;
  }

  function validateRequiredFields() {
    if (!usernameInput.value.trim()) {
      showMessage('Enter your username and password to continue.', 'error');
      usernameInput.focus();
      return false;
    }

    if (!passwordInput.value) {
      showMessage('Enter your username and password to continue.', 'error');
      passwordInput.focus();
      return false;
    }

    return true;
  }

  function showPrototypeResponse() {
    signInButton.disabled = false;
    signInButton.classList.remove('is-loading');
    buttonLabel.textContent = 'Sign In';
    showMessage('This is a UI prototype. Backend authentication is not connected yet.', 'success');
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (signInButton.disabled) return;

    if (!validateRequiredFields()) return;

    clearMessage();
    signInButton.disabled = true;
    signInButton.classList.add('is-loading');
    buttonLabel.textContent = 'Signing in…';

    // Demonstrate a brief loading state; no credentials are sent or stored.
    window.setTimeout(showPrototypeResponse, 900);
  }

  function handleForgotPassword(event) {
    event.preventDefault();
    showMessage('Please contact your system administrator to reset your password.');
  }

  function clearValidationOnInput() {
    if (statusMessage.classList.contains('error')) clearMessage();
  }

  // Build a smooth curve through points that move like a traveling wave.
  function createSmoothDividerPath(points) {
    const curveSegments = createCurveSegments(points);
    return `M0 ${points[0].y.toFixed(4)} H${points[0].x.toFixed(4)} ${curveSegments.join(' ')} H0 Z`;
  }

  function createCurveSegments(points) {
    return points.slice(0, -1).map((point, index) => {
      const nextPoint = points[index + 1];
      const previousPoint = points[index - 1] || point;
      const followingPoint = points[index + 2] || nextPoint;

      const controlOne = {
        x: point.x + (nextPoint.x - previousPoint.x) / 6,
        y: point.y + (nextPoint.y - previousPoint.y) / 6,
      };
      const controlTwo = {
        x: nextPoint.x - (followingPoint.x - point.x) / 6,
        y: nextPoint.y - (followingPoint.y - point.y) / 6,
      };

      return `C${controlOne.x.toFixed(4)} ${controlOne.y.toFixed(4)} ${controlTwo.x.toFixed(4)} ${controlTwo.y.toFixed(4)} ${nextPoint.x.toFixed(4)} ${nextPoint.y.toFixed(4)}`;
    });
  }

  function startDividerAnimation() {
    if (!cinematicSequenceReady || dividerAnimationRunning || dividerPausedForTyping || dividerPausedForResize || document.hidden) return;

    // Start the shared motion clock even when the branding panel is hidden on mobile.
    if (dividerLoadStart === null) {
      dividerLoadStart = performance.now();
    }

    dividerAnimationRunning = true;
    // Draw the entrance state immediately before the first paint.
    animateDivider(performance.now());
  }

  function pauseDividerAnimation() {
    if (dividerPausedAt === null) dividerPausedAt = performance.now();
    dividerPausedForTyping = true;
    dividerAnimationRunning = false;
    if (dividerFrameId !== null) {
      window.cancelAnimationFrame(dividerFrameId);
      dividerFrameId = null;
    }
  }

  function scheduleDividerFrame() {
    if (!dividerPausedForTyping && !dividerPausedForResize && !document.hidden && dividerFrameId === null) {
      dividerFrameId = window.requestAnimationFrame(animateDivider);
    }
  }

  function resumeDividerAnimation() {
    dividerPausedForTyping = false;
    if (document.hidden || dividerPausedForResize) return;

    if (dividerPausedAt !== null && dividerLoadStart !== null) {
      dividerLoadStart += performance.now() - dividerPausedAt;
    }
    dividerPausedAt = null;
    startDividerAnimation();
  }

  function pauseDividerForResize() {
    dividerPausedForResize = true;
    if (dividerPausedAt === null) dividerPausedAt = performance.now();
    dividerAnimationRunning = false;
    if (dividerFrameId !== null) {
      window.cancelAnimationFrame(dividerFrameId);
      dividerFrameId = null;
    }
    if (dividerResizeResumeTimer !== null) window.clearTimeout(dividerResizeResumeTimer);
    dividerResizeResumeTimer = window.setTimeout(() => {
      dividerResizeResumeTimer = null;
      dividerPausedForResize = false;
      if (dividerPausedForTyping || document.hidden) return;
      if (dividerPausedAt !== null && dividerLoadStart !== null) {
        dividerLoadStart += performance.now() - dividerPausedAt;
      }
      dividerPausedAt = null;
      startDividerAnimation();
    }, 240);
  }

  function deferDividerForInteraction() {
    pauseDividerAnimation();
    if (dividerResumeTimer !== null) window.clearTimeout(dividerResumeTimer);
    dividerResumeTimer = window.setTimeout(() => {
      dividerResumeTimer = null;
      resumeDividerAnimation();
    }, 900);
  }

  function animateDivider(timestamp) {
    dividerFrameId = null;
    if (dividerPausedForTyping || dividerPausedForResize || document.hidden) {
      dividerAnimationRunning = false;
      return;
    }

    // Cap SVG path recalculation at 30fps to reduce main-thread work during interaction.
    if (timestamp - lastDividerFrame < (1000 / 30)) {
      scheduleDividerFrame();
      return;
    }
    lastDividerFrame = timestamp;

    const loadProgress = Math.min((timestamp - dividerLoadStart) / 1800, 1);
    const easedLoadProgress = 1 - Math.pow(1 - loadProgress, 3);
    const entranceOffset = -0.16 * (1 - easedLoadProgress);
    // Keep the curve gently animated so its slant remains visually steady.
    const wavePhase = (timestamp - dividerLoadStart) / 2400;
    updateOrganicWaveOutline(wavePhase, timestamp - dividerLoadStart);

    // Keep the organic outline moving on narrow layouts where the left divider is hidden.
    if (!brandSvg.clientWidth) {
      scheduleDividerFrame();
      return;
    }

    const waveAmplitude = 0.012;
    // Include points at both panel edges so the wave meets them evenly.
    const sampleCount = 18;
    const curveStart = -0.15;
    const curveEnd = 1.15;
    const movingPoints = [];

    for (let index = 0; index <= sampleCount; index += 1) {
      const y = curveStart + ((index / sampleCount) * (curveEnd - curveStart));
      // Keep the fuller bow while adding a steady diagonal lean from top to bottom.
      const baselineX = 0.83 + (0.08 * Math.cos(Math.PI * 2 * y)) + (0.02 * Math.sin(Math.PI * y)) - (0.14 * (y - 0.5));
      // Keep a small shared motion at the top and bottom while mirroring the wave.
      const waveEnvelope = 0.32 + (0.68 * (Math.sin(Math.PI * y) ** 2));
      const symmetricWave = Math.cos(Math.PI * 2 * y) * Math.sin(wavePhase) * waveEnvelope;

      movingPoints.push({
        x: (baselineX + entranceOffset + (symmetricWave * waveAmplitude)) * 100,
        y: y * 100,
      });
    }

    const dividerShape = createSmoothDividerPath(movingPoints);
    dividerGeometryPath.setAttribute('d', dividerShape);

    scheduleDividerFrame();
  }

  passwordToggle.addEventListener('click', togglePasswordVisibility);
  forgotPasswordLink.addEventListener('click', handleForgotPassword);
  form.addEventListener('submit', handleSubmit);
  usernameInput.addEventListener('input', clearValidationOnInput);
  passwordInput.addEventListener('input', clearValidationOnInput);
  form.addEventListener('pointerdown', deferDividerForInteraction, { passive: true });
  form.addEventListener('keydown', deferDividerForInteraction);
  form.addEventListener('input', deferDividerForInteraction);
  let logoMotionHiddenState = null;
  function captureLogoMotionTime() {
    if (logoMotionHiddenState) return;
    const logoMotionTargets = [
      document.querySelector('.company-wordmark'),
      document.querySelector('.company-wordmark-shadow')
    ].filter(Boolean);
    logoMotionHiddenState = {
      hiddenAt: performance.now(),
      animations: logoMotionTargets.flatMap((target) => target.getAnimations()
        .filter((animation) => ['company-logo-float', 'company-logo-shadow-glow'].includes(animation.animationName))
        .filter((animation) => typeof animation.currentTime === 'number')
        .map((animation) => ({ target, animationName: animation.animationName, currentTime: animation.currentTime })))
    };
  }
  function resumeLogoMotion() {
    if (!logoMotionHiddenState) return;
    const hiddenState = logoMotionHiddenState;
    logoMotionHiddenState = null;
    window.requestAnimationFrame(() => {
      if (document.hidden) return;
      const elapsedWhileHidden = performance.now() - hiddenState.hiddenAt;
      hiddenState.animations.forEach(({ target, animationName, currentTime }) => {
        const animation = target.getAnimations().find((item) => item.animationName === animationName);
        if (!animation || typeof animation.currentTime !== 'number') return;

        // Catch up only time dropped by background throttling, then refresh the compositor's current frame.
        const elapsedByAnimation = animation.currentTime - currentTime;
        const missingTime = elapsedWhileHidden - elapsedByAnimation;
        animation.currentTime += missingTime > 80 ? missingTime : 1;
        if (animation.playState !== 'running') animation.play();
      });
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      captureLogoMotionTime();
      if (dividerPausedAt === null) dividerPausedAt = performance.now();
      dividerAnimationRunning = false;
      if (dividerFrameId !== null) {
        window.cancelAnimationFrame(dividerFrameId);
        dividerFrameId = null;
      }
      return;
    }

    if (!dividerPausedForTyping && !dividerPausedForResize && dividerPausedAt !== null && dividerLoadStart !== null) {
      dividerLoadStart += performance.now() - dividerPausedAt;
      dividerPausedAt = null;
    }
    resumeLogoMotion();
    startDividerAnimation();
  });
  window.addEventListener('blur', captureLogoMotionTime);
  window.addEventListener('focus', () => {
    if (!document.hidden) resumeLogoMotion();
  });
  window.addEventListener('resize', pauseDividerForResize, { passive: true });
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(startDividerAnimation, { timeout: 1000 });
      else window.setTimeout(startDividerAnimation, 200);
    });
  });
})();

