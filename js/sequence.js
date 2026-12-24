const TOTAL_FRAMES = 192;
const LAST_FRAME_INDEX = TOTAL_FRAMES - 1;
const SEQUENCE_END_PROGRESS = 0.88;
const DAMPING = 12;
const SETTLE_EPSILON = 0.002;
const MAX_DPR = 2;
const MAX_DT_SECONDS = 0.05;
const MAX_FETCH_RETRIES = 2;
const SUPPORTS_IMAGE_BITMAP = typeof window.createImageBitmap === 'function';

const FRAME_URLS = Array.from({ length: TOTAL_FRAMES }, (_, index) => {
  const frameNumber = String(index + 1).padStart(3, '0');
  return `./ezgif-frame-${frameNumber}.jpg`;
});

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function isConstrainedDevice() {
  const memory = navigator.deviceMemory;
  if (typeof memory === 'number' && memory <= 4) {
    return true;
  }
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  return coarsePointer && Math.min(window.innerWidth, window.innerHeight) < 768;
}

function buildAnchorSet(step) {
  const anchors = new Set([0, LAST_FRAME_INDEX]);
  for (let i = step; i < LAST_FRAME_INDEX; i += step) {
    anchors.add(i);
  }
  return anchors;
}

function buildProgressiveOrder(startIndex, anchors) {
  const order = [];
  const seen = new Set();

  const push = (index) => {
    if (index < 0 || index > LAST_FRAME_INDEX || seen.has(index)) {
      return;
    }
    seen.add(index);
    order.push(index);
  };

  push(startIndex);
  push(0);
  push(LAST_FRAME_INDEX);

  const sortedAnchors = Array.from(anchors).sort(
    (a, b) => Math.abs(a - startIndex) - Math.abs(b - startIndex),
  );
  for (const anchor of sortedAnchors) {
    push(anchor);
  }

  for (const stride of [16, 8, 4, 2, 1]) {
    for (let i = 0; i < TOTAL_FRAMES; i += stride) {
      push(i);
    }
  }

  return order;
}

export function initHeroSequence({
  sectionEl,
  stageEl,
  posterEl,
  canvasEl,
  onProgress,
}) {
  if (!sectionEl || !stageEl || !posterEl || !canvasEl) {
    return { destroy() {} };
  }

  const ctx = canvasEl.getContext('2d', { alpha: false });
  if (!ctx) {
    return { destroy() {} };
  }

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const constrained = isConstrainedDevice();
  const maxDecoded = constrained ? 20 : 48;
  const maxFetchConcurrency = constrained ? 4 : 6;
  const maxDecodeConcurrency = constrained ? 2 : 4;
  const anchorSet = buildAnchorSet(constrained ? 48 : 24);
  const windowAhead = constrained ? 10 : 24;
  const windowBehind = constrained ? 5 : 10;

  const blobs = new Map();
  const fetching = new Set();
  const failedPermanent = new Set();
  const decoded = new Map();
  const decoding = new Set();

  let fetchOrder = [];
  let fetchCursor = 0;
  let activeFetches = 0;
  let activeDecodes = 0;

  let currentHeroProgress = 0;
  let targetHeroProgress = 0;
  let currentFrame = 0;
  let targetFrame = 0;
  let scrollDirection = 1;
  let lastDrawnIndex = -1;
  let usageCounter = 0;
  let hasPaintedCanvas = false;
  let lastReportedHeroProgress = -1;
  let lastReportedSeqProgress = -1;

  let rafId = 0;
  let lastTickTime = 0;
  let resizeRafId = 0;
  let isActive = false;
  let epoch = 0;
  let abortController = null;
  let dprMediaQuery = null;

  function getHeroProgress() {
    const rect = sectionEl.getBoundingClientRect();
    const scrollable = Math.max(0, rect.height - window.innerHeight);
    if (scrollable <= 0) {
      return 0;
    }
    return clamp(-rect.top / scrollable, 0, 1);
  }

  function heroToSequenceProgress(heroProgress) {
    return clamp(heroProgress / SEQUENCE_END_PROGRESS, 0, 1);
  }

  function reportProgress(heroProgress, sequenceProgress) {
    if (typeof onProgress !== 'function') {
      return;
    }
    if (
      Math.abs(heroProgress - lastReportedHeroProgress) < 0.0004 &&
      Math.abs(sequenceProgress - lastReportedSeqProgress) < 0.0004
    ) {
      return;
    }
    lastReportedHeroProgress = heroProgress;
    lastReportedSeqProgress = sequenceProgress;
    const frameNumber = clamp(Math.round(sequenceProgress * LAST_FRAME_INDEX) + 1, 1, TOTAL_FRAMES);
    onProgress({
      heroProgress,
      sequenceProgress,
      frameNumber,
      totalFrames: TOTAL_FRAMES,
      isHoldingFinal: heroProgress >= SEQUENCE_END_PROGRESS,
    });
  }

  function showPosterFallback() {
    hasPaintedCanvas = false;
    canvasEl.classList.remove('is-ready');
    posterEl.classList.remove('is-hidden');
  }

  function disposeEntry(entry) {
    if (entry.isBitmap && typeof entry.source.close === 'function') {
      entry.source.close();
    } else if (entry.objectUrl) {
      URL.revokeObjectURL(entry.objectUrl);
    }
  }

  function clearDecoded() {
    for (const entry of decoded.values()) {
      disposeEntry(entry);
    }
    decoded.clear();
    decoding.clear();
    lastDrawnIndex = -1;
  }

  function syncCanvasSize() {
    const rect = stageEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    const nextWidth = Math.max(1, Math.round(rect.width * dpr));
    const nextHeight = Math.max(1, Math.round(rect.height * dpr));

    if (canvasEl.width !== nextWidth || canvasEl.height !== nextHeight) {
      canvasEl.width = nextWidth;
      canvasEl.height = nextHeight;
      return true;
    }
    return false;
  }

  function drawEntry(entry) {
    const canvasW = canvasEl.width;
    const canvasH = canvasEl.height;
    if (canvasW === 0 || canvasH === 0 || entry.width <= 0 || entry.height <= 0) {
      return false;
    }

    const imgRatio = entry.width / entry.height;
    const viewRatio = canvasW / canvasH;

    let drawW;
    let drawH;
    let offsetX;
    let offsetY;

    // Subtle right-biased framing on desktop so the portrait breathes beside editorial copy
    const focalX = viewRatio >= 1.1 ? 0.42 : 0.5;
    const focalY = 0.28;

    if (viewRatio > imgRatio) {
      drawW = canvasW;
      drawH = Math.max(canvasH, canvasW / imgRatio);
      offsetX = 0;
      offsetY = (canvasH - drawH) * focalY;
    } else {
      drawH = canvasH;
      drawW = Math.max(canvasW, canvasH * imgRatio);
      offsetX = (canvasW - drawW) * focalX;
      offsetY = 0;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(entry.source, offsetX, offsetY, drawW, drawH);

    if (!hasPaintedCanvas) {
      hasPaintedCanvas = true;
      canvasEl.classList.add('is-ready');
      posterEl.classList.add('is-hidden');
    }

    return true;
  }

  function findBestCandidate(desiredIndex) {
    const exact = decoded.get(desiredIndex);
    if (exact) {
      return { index: desiredIndex, entry: exact };
    }

    for (let delta = 1; delta < TOTAL_FRAMES; delta += 1) {
      const behind = desiredIndex - delta;
      const ahead = desiredIndex + delta;

      if (scrollDirection >= 0) {
        if (ahead <= LAST_FRAME_INDEX && decoded.has(ahead)) {
          return { index: ahead, entry: decoded.get(ahead) };
        }
        if (behind >= 0 && decoded.has(behind)) {
          return { index: behind, entry: decoded.get(behind) };
        }
      } else {
        if (behind >= 0 && decoded.has(behind)) {
          return { index: behind, entry: decoded.get(behind) };
        }
        if (ahead <= LAST_FRAME_INDEX && decoded.has(ahead)) {
          return { index: ahead, entry: decoded.get(ahead) };
        }
      }
    }

    return null;
  }

  function renderDesiredFrame(forceRedraw = false) {
    const desiredIndex = clamp(Math.round(currentFrame), 0, LAST_FRAME_INDEX);
    const candidate = findBestCandidate(desiredIndex);
    if (!candidate) {
      return false;
    }

    if (!forceRedraw && lastDrawnIndex !== -1) {
      if (candidate.index === lastDrawnIndex) {
        return true;
      }
      const currentDist = Math.abs(lastDrawnIndex - desiredIndex);
      const nextDist = Math.abs(candidate.index - desiredIndex);
      if (nextDist > currentDist) {
        return false;
      }
    }

    usageCounter += 1;
    candidate.entry.lastUsed = usageCounter;

    if (drawEntry(candidate.entry)) {
      lastDrawnIndex = candidate.index;
      return true;
    }
    return false;
  }

  function evictIfNeeded(focusIndex) {
    while (decoded.size > maxDecoded) {
      let victimIndex = -1;
      let victimScore = -1;
      let victimLastUsed = Infinity;

      for (const [index, entry] of decoded.entries()) {
        if (anchorSet.has(index) || index === lastDrawnIndex || index === focusIndex) {
          continue;
        }
        const delta = index - focusIndex;
        const movingAway = (scrollDirection >= 0 && delta < 0) || (scrollDirection < 0 && delta > 0);
        const weightedDist = Math.abs(delta) * (movingAway ? 1.6 : 1);

        if (
          weightedDist > victimScore ||
          (weightedDist === victimScore && entry.lastUsed < victimLastUsed)
        ) {
          victimIndex = index;
          victimScore = weightedDist;
          victimLastUsed = entry.lastUsed;
        }
      }

      if (victimIndex === -1) {
        break;
      }

      const victim = decoded.get(victimIndex);
      decoded.delete(victimIndex);
      if (victim) {
        disposeEntry(victim);
      }
    }
  }

  function getDesiredDecodeList() {
    const focus = clamp(Math.round(targetFrame), 0, LAST_FRAME_INDEX);
    const display = clamp(Math.round(currentFrame), 0, LAST_FRAME_INDEX);
    const candidates = [];
    const seen = new Set();

    const add = (index) => {
      if (index < 0 || index > LAST_FRAME_INDEX || seen.has(index)) {
        return;
      }
      seen.add(index);
      candidates.push(index);
    };

    add(display);
    add(focus);

    for (let step = 1; step <= windowAhead; step += 1) {
      add(focus + scrollDirection * step);
    }

    for (let step = 1; step <= windowBehind; step += 1) {
      add(focus - scrollDirection * step);
    }

    if (display !== focus) {
      const low = Math.min(display, focus);
      const high = Math.max(display, focus);
      for (let index = low; index <= high; index += 1) {
        add(index);
      }
    }

    for (const anchor of anchorSet) {
      add(anchor);
    }

    return candidates;
  }

  async function decodeBlob(blob, runEpoch) {
    if (SUPPORTS_IMAGE_BITMAP) {
      const bitmap = await createImageBitmap(blob);
      if (runEpoch !== epoch || !isActive) {
        bitmap.close();
        return null;
      }
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        lastUsed: ++usageCounter,
        isBitmap: true,
        objectUrl: null,
      };
    }

    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.decoding = 'async';
    img.src = objectUrl;
    try {
      await img.decode();
    } catch (error) {
      URL.revokeObjectURL(objectUrl);
      throw error;
    }

    if (runEpoch !== epoch || !isActive) {
      URL.revokeObjectURL(objectUrl);
      return null;
    }

    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      lastUsed: ++usageCounter,
      isBitmap: false,
      objectUrl,
    };
  }

  function pumpDecodes() {
    if (!isActive || activeDecodes >= maxDecodeConcurrency) {
      return;
    }

    const wanted = getDesiredDecodeList();
    for (const index of wanted) {
      if (activeDecodes >= maxDecodeConcurrency) {
        break;
      }
      if (decoded.has(index) || decoding.has(index) || !blobs.has(index)) {
        continue;
      }

      const blob = blobs.get(index);
      const runEpoch = epoch;
      decoding.add(index);
      activeDecodes += 1;

      decodeBlob(blob, runEpoch)
        .then((entry) => {
          if (runEpoch !== epoch || !isActive || !entry) {
            return;
          }

          const existing = decoded.get(index);
          if (existing) {
            disposeEntry(existing);
          }

          decoded.set(index, entry);
          const focus = clamp(Math.round(targetFrame), 0, LAST_FRAME_INDEX);
          evictIfNeeded(focus);

          const desired = clamp(Math.round(currentFrame), 0, LAST_FRAME_INDEX);
          const currentDist = lastDrawnIndex === -1 ? Infinity : Math.abs(lastDrawnIndex - desired);
          const nextDist = Math.abs(index - desired);
          if (nextDist <= currentDist) {
            renderDesiredFrame(nextDist === 0 && lastDrawnIndex !== index);
          }
        })
        .catch(() => {
          // Keep nearest decoded frame visible if a single decode fails.
        })
        .finally(() => {
          if (runEpoch === epoch) {
            decoding.delete(index);
            activeDecodes = Math.max(0, activeDecodes - 1);
            if (isActive) {
              pumpDecodes();
            }
          }
        });
    }
  }

  function pickNextFetchIndex() {
    const focus = clamp(Math.round(targetFrame), 0, LAST_FRAME_INDEX);
    const display = clamp(Math.round(currentFrame), 0, LAST_FRAME_INDEX);

    const priorityChecks = [display, focus];
    for (let step = 1; step <= 12; step += 1) {
      priorityChecks.push(focus + scrollDirection * step);
    }
    for (const index of priorityChecks) {
      if (
        index >= 0 &&
        index <= LAST_FRAME_INDEX &&
        !blobs.has(index) &&
        !fetching.has(index) &&
        !failedPermanent.has(index)
      ) {
        return index;
      }
    }

    while (fetchCursor < fetchOrder.length) {
      const candidate = fetchOrder[fetchCursor];
      fetchCursor += 1;
      if (!blobs.has(candidate) && !fetching.has(candidate) && !failedPermanent.has(candidate)) {
        return candidate;
      }
    }

    return -1;
  }

  async function fetchFrameWithRetry(index, signal) {
    let lastError = null;
    for (let attempt = 0; attempt <= MAX_FETCH_RETRIES; attempt += 1) {
      try {
        const response = await fetch(FRAME_URLS[index], {
          signal,
          priority: index === Math.round(targetFrame) ? 'high' : 'auto',
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return await response.blob();
      } catch (error) {
        if (signal.aborted) {
          throw error;
        }
        lastError = error;
        if (attempt < MAX_FETCH_RETRIES) {
          await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
        }
      }
    }
    throw lastError;
  }

  function pumpFetches() {
    if (!isActive || !abortController || abortController.signal.aborted) {
      return;
    }

    while (activeFetches < maxFetchConcurrency) {
      const index = pickNextFetchIndex();
      if (index === -1) {
        break;
      }

      const runEpoch = epoch;
      fetching.add(index);
      activeFetches += 1;

      fetchFrameWithRetry(index, abortController.signal)
        .then((blob) => {
          if (runEpoch !== epoch || !isActive) {
            return;
          }
          blobs.set(index, blob);
          pumpDecodes();
        })
        .catch(() => {
          if (runEpoch === epoch && isActive && !abortController?.signal.aborted) {
            failedPermanent.add(index);
          }
        })
        .finally(() => {
          if (runEpoch === epoch) {
            fetching.delete(index);
            activeFetches = Math.max(0, activeFetches - 1);
            if (isActive) {
              pumpFetches();
            }
          }
        });
    }
  }

  function tick(now) {
    rafId = 0;
    if (!isActive) {
      return;
    }

    const dt =
      lastTickTime === 0
        ? 1 / 60
        : clamp((now - lastTickTime) / 1000, 0.001, MAX_DT_SECONDS);
    lastTickTime = now;

    const diffHero = targetHeroProgress - currentHeroProgress;
    if (Math.abs(diffHero) <= 0.0005) {
      currentHeroProgress = targetHeroProgress;
    } else {
      const alphaHero = 1 - Math.exp(-DAMPING * dt);
      currentHeroProgress += diffHero * alphaHero;
    }

    const diff = targetFrame - currentFrame;
    if (Math.abs(diff) <= SETTLE_EPSILON) {
      currentFrame = targetFrame;
    } else {
      const alpha = 1 - Math.exp(-DAMPING * dt);
      currentFrame += diff * alpha;
    }

    renderDesiredFrame(false);
    reportProgress(currentHeroProgress, currentFrame / LAST_FRAME_INDEX);
    pumpDecodes();
    pumpFetches();

    if (
      Math.abs(targetFrame - currentFrame) > SETTLE_EPSILON ||
      Math.abs(targetHeroProgress - currentHeroProgress) > 0.0005
    ) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      lastTickTime = 0;
    }
  }

  function startLoop() {
    if (!isActive || rafId !== 0) {
      return;
    }
    rafId = window.requestAnimationFrame(tick);
  }

  function handleScroll() {
    if (!isActive) {
      return;
    }
    const nextHeroProgress = getHeroProgress();
    targetHeroProgress = nextHeroProgress;
    const nextSeqProgress = heroToSequenceProgress(nextHeroProgress);
    const nextTarget = nextSeqProgress * LAST_FRAME_INDEX;
    if (Math.abs(nextTarget - currentFrame) > 0.0001) {
      scrollDirection = nextTarget >= currentFrame ? 1 : -1;
    }
    targetFrame = nextTarget;
    pumpDecodes();
    pumpFetches();
    startLoop();
  }

  function handleResize() {
    if (!isActive || resizeRafId !== 0) {
      return;
    }
    resizeRafId = window.requestAnimationFrame(() => {
      resizeRafId = 0;
      if (!isActive) {
        return;
      }
      const changed = syncCanvasSize();
      const nextHero = getHeroProgress();
      targetHeroProgress = nextHero;
      currentHeroProgress = nextHero;
      targetFrame = heroToSequenceProgress(nextHero) * LAST_FRAME_INDEX;
      if (changed) {
        const painted = renderDesiredFrame(true);
        if (!painted) {
          showPosterFallback();
        }
      }
      reportProgress(currentHeroProgress, currentFrame / LAST_FRAME_INDEX);
      bindDprListener();
      startLoop();
    });
  }

  function handleVisibilityChange() {
    if (!isActive || document.hidden) {
      return;
    }
    lastTickTime = 0;
    syncCanvasSize();
    const nextHero = getHeroProgress();
    targetHeroProgress = nextHero;
    targetFrame = heroToSequenceProgress(nextHero) * LAST_FRAME_INDEX;
    const painted = renderDesiredFrame(true);
    if (!painted) {
      showPosterFallback();
    }
    pumpDecodes();
    pumpFetches();
    startLoop();
  }

  function bindDprListener() {
    if (dprMediaQuery) {
      dprMediaQuery.removeEventListener('change', handleResize);
    }
    dprMediaQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    dprMediaQuery.addEventListener('change', handleResize);
  }

  function attachListeners() {
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize, { passive: true });
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);
    bindDprListener();
  }

  function detachListeners() {
    window.removeEventListener('scroll', handleScroll);
    window.removeEventListener('resize', handleResize);
    window.removeEventListener('orientationchange', handleResize);
    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', handleResize);
    }
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    if (dprMediaQuery) {
      dprMediaQuery.removeEventListener('change', handleResize);
      dprMediaQuery = null;
    }
  }

  function start() {
    if (isActive) {
      return;
    }
    isActive = true;
    epoch += 1;
    abortController = new AbortController();

    const initialHeroProgress = getHeroProgress();
    const initialSeqProgress = heroToSequenceProgress(initialHeroProgress);
    currentHeroProgress = initialHeroProgress;
    targetHeroProgress = initialHeroProgress;
    currentFrame = initialSeqProgress * LAST_FRAME_INDEX;
    targetFrame = currentFrame;
    lastTickTime = 0;

    fetchOrder = buildProgressiveOrder(Math.round(currentFrame), anchorSet);
    fetchCursor = 0;

    syncCanvasSize();
    attachListeners();
    reportProgress(initialHeroProgress, initialSeqProgress);
    pumpFetches();
    pumpDecodes();
  }

  function stop(showPoster = true) {
    if (!isActive) {
      return;
    }
    isActive = false;
    epoch += 1;

    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (resizeRafId !== 0) {
      window.cancelAnimationFrame(resizeRafId);
      resizeRafId = 0;
    }
    lastTickTime = 0;

    detachListeners();

    if (abortController) {
      abortController.abort();
      abortController = null;
    }

    fetching.clear();
    failedPermanent.clear();
    activeFetches = 0;
    activeDecodes = 0;
    clearDecoded();

    if (showPoster) {
      showPosterFallback();
      blobs.clear();
      reportProgress(0, 0);
    }
  }

  function applyMotionPreference() {
    if (reducedMotionQuery.matches) {
      stop(true);
    } else {
      start();
    }
  }

  function handlePageHide() {
    stop(false);
  }

  function handlePageShow(event) {
    if (event.persisted) {
      applyMotionPreference();
    }
  }

  reducedMotionQuery.addEventListener('change', applyMotionPreference);
  window.addEventListener('pagehide', handlePageHide);
  window.addEventListener('pageshow', handlePageShow);

  applyMotionPreference();

  return {
    sync() {
      if (!isActive) {
        return;
      }
      const nextHero = getHeroProgress();
      targetHeroProgress = nextHero;
      const nextSeq = heroToSequenceProgress(nextHero);
      targetFrame = nextSeq * LAST_FRAME_INDEX;
      if (Math.abs(targetFrame - currentFrame) > 0.0001) {
        scrollDirection = targetFrame >= currentFrame ? 1 : -1;
      }
      pumpDecodes();
      pumpFetches();
      startLoop();
    },
    destroy() {
      reducedMotionQuery.removeEventListener('change', applyMotionPreference);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('pageshow', handlePageShow);
      stop(true);
    },
  };
}
