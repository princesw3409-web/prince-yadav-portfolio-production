const TOTAL_FRAMES = 192;
const LAST_FRAME_INDEX = TOTAL_FRAMES - 1;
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

const stageEl = document.querySelector('.stage');
const posterEl = document.querySelector('.poster');
const canvasEl = document.querySelector('.frame-canvas');
const ctx = canvasEl ? canvasEl.getContext('2d', { alpha: false }) : null;
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!stageEl || !posterEl || !canvasEl || !ctx) {
  throw new Error('Required rendering elements are missing.');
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

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getMaxScroll() {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function getScrollTop() {
  return window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
}

function normalizeWheelDelta(delta, deltaMode) {
  if (deltaMode === 1) {
    return delta * 32;
  }
  if (deltaMode === 2) {
    return delta * window.innerHeight;
  }
  return delta;
}

function getTargetFrameFromScroll() {
  const maxScroll = getMaxScroll();
  if (maxScroll <= 0) {
    return 0;
  }
  const progress = clamp(getScrollTop() / maxScroll, 0, 1);
  return progress * LAST_FRAME_INDEX;
}

function createController() {
  const constrained = isConstrainedDevice();
  const maxDecoded = constrained ? 20 : 52;
  const maxFetchConcurrency = constrained ? 4 : 6;
  const maxDecodeConcurrency = constrained ? 2 : 4;
  const anchorSet = buildAnchorSet(constrained ? 48 : 24);
  const windowAhead = constrained ? 10 : 28;
  const windowBehind = constrained ? 5 : 12;

  const blobs = new Map();
  const fetching = new Set();
  const failedPermanent = new Set();
  const decoded = new Map();
  const decoding = new Set();

  let fetchOrder = [];
  let fetchCursor = 0;
  let activeFetches = 0;
  let activeDecodes = 0;

  let currentFrame = 0;
  let targetFrame = 0;
  let scrollDirection = 1;
  let lastDrawnIndex = -1;
  let usageCounter = 0;
  let hasPaintedCanvas = false;

  let rafId = 0;
  let lastTickTime = 0;
  let resizeRafId = 0;
  let isActive = false;
  let epoch = 0;
  let abortController = null;
  let dprMediaQuery = null;

  let virtualScrollTop = 0;
  let lastVirtualSyncTime = 0;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchLastX = 0;
  let touchAxis = null;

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

    if (viewRatio > imgRatio) {
      drawW = canvasW;
      drawH = Math.max(canvasH, canvasW / imgRatio);
      offsetX = 0;
      offsetY = (canvasH - drawH) * 0.5;
    } else {
      drawH = canvasH;
      drawW = Math.max(canvasW, canvasH * imgRatio);
      offsetX = (canvasW - drawW) * 0.5;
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

  async function decodeBlob(index, blob, runEpoch) {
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

      decodeBlob(index, blob, runEpoch)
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
          // Keep existing nearest decoded frame visible if a single decode fails.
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

    const diff = targetFrame - currentFrame;
    if (Math.abs(diff) <= SETTLE_EPSILON) {
      currentFrame = targetFrame;
    } else {
      const alpha = 1 - Math.exp(-DAMPING * dt);
      currentFrame += diff * alpha;
    }

    renderDesiredFrame(false);
    pumpDecodes();
    pumpFetches();

    if (Math.abs(targetFrame - currentFrame) > SETTLE_EPSILON) {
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

  function applyTargetFrame(nextTarget) {
    if (Math.abs(nextTarget - currentFrame) > 0.0001) {
      scrollDirection = nextTarget >= currentFrame ? 1 : -1;
    }
    targetFrame = clamp(nextTarget, 0, LAST_FRAME_INDEX);
    pumpDecodes();
    pumpFetches();
    startLoop();
  }

  function advanceScrollBy(deltaPx) {
    const maxScroll = getMaxScroll();
    if (maxScroll <= 0 || deltaPx === 0) {
      return;
    }

    const now = performance.now();
    const actualTop = getScrollTop();
    if (now - lastVirtualSyncTime > 180 || Math.abs(actualTop - virtualScrollTop) > 2) {
      virtualScrollTop = actualTop;
    }

    virtualScrollTop = clamp(virtualScrollTop + deltaPx, 0, maxScroll);
    lastVirtualSyncTime = now;

    applyTargetFrame((virtualScrollTop / maxScroll) * LAST_FRAME_INDEX);
    window.scrollTo(0, virtualScrollTop);
  }

  function handleScroll() {
    if (!isActive) {
      return;
    }
    const maxScroll = getMaxScroll();
    const actualTop = getScrollTop();
    const now = performance.now();

    if (now - lastVirtualSyncTime <= 180 && Math.abs(actualTop - virtualScrollTop) <= 2) {
      return;
    }

    virtualScrollTop = actualTop;
    const nextTarget = maxScroll > 0 ? (actualTop / maxScroll) * LAST_FRAME_INDEX : 0;
    applyTargetFrame(nextTarget);
  }

  function handleWheel(event) {
    if (!isActive || event.ctrlKey || event.metaKey) {
      return;
    }

    const rawX = normalizeWheelDelta(event.deltaX, event.deltaMode);
    const rawY = normalizeWheelDelta(event.deltaY, event.deltaMode);
    const isHorizontal = Math.abs(rawX) > Math.abs(rawY) || (event.shiftKey && rawY !== 0);
    if (!isHorizontal) {
      return;
    }

    event.preventDefault();
    const delta = Math.abs(rawX) >= Math.abs(rawY) ? rawX : rawY;
    advanceScrollBy(delta);
  }

  function handleKeyDown(event) {
    if (!isActive || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      advanceScrollBy(120);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      advanceScrollBy(-120);
    }
  }

  function handleTouchStart(event) {
    if (!isActive || event.touches.length !== 1) {
      touchAxis = null;
      return;
    }
    const touch = event.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    touchLastX = touch.clientX;
    touchAxis = null;
  }

  function handleTouchMove(event) {
    if (!isActive || event.touches.length !== 1) {
      touchAxis = null;
      return;
    }

    const touch = event.touches[0];
    const totalDx = touch.clientX - touchStartX;
    const totalDy = touch.clientY - touchStartY;

    if (touchAxis === null && (Math.abs(totalDx) > 4 || Math.abs(totalDy) > 4)) {
      touchAxis = Math.abs(totalDx) > Math.abs(totalDy) ? 'x' : 'y';
    }

    if (touchAxis === 'x') {
      event.preventDefault();
      const stepDx = touchLastX - touch.clientX;
      touchLastX = touch.clientX;
      advanceScrollBy(stepDx);
    }
  }

  function handleTouchEnd() {
    touchAxis = null;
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
      virtualScrollTop = getScrollTop();
      targetFrame = getTargetFrameFromScroll();
      if (changed) {
        renderDesiredFrame(true);
      }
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
    virtualScrollTop = getScrollTop();
    targetFrame = getTargetFrameFromScroll();
    renderDesiredFrame(true);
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
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });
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
    window.removeEventListener('wheel', handleWheel);
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('touchstart', handleTouchStart);
    window.removeEventListener('touchmove', handleTouchMove);
    window.removeEventListener('touchend', handleTouchEnd);
    window.removeEventListener('touchcancel', handleTouchEnd);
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

    const initialFrame = getTargetFrameFromScroll();
    virtualScrollTop = getScrollTop();
    lastVirtualSyncTime = 0;
    touchAxis = null;
    currentFrame = initialFrame;
    targetFrame = initialFrame;
    lastTickTime = 0;

    fetchOrder = buildProgressiveOrder(Math.round(initialFrame), anchorSet);
    fetchCursor = 0;

    syncCanvasSize();
    attachListeners();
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
      hasPaintedCanvas = false;
      canvasEl.classList.remove('is-ready');
      posterEl.classList.remove('is-hidden');
      blobs.clear();
    }
  }

  return { start, stop };
}

const controller = createController();

function applyMotionPreference() {
  if (reducedMotionQuery.matches) {
    controller.stop(true);
  } else {
    controller.start();
  }
}

function handleReducedMotionChange() {
  applyMotionPreference();
}

function handlePageHide() {
  controller.stop(false);
}

function handlePageShow(event) {
  if (event.persisted) {
    applyMotionPreference();
  }
}

reducedMotionQuery.addEventListener('change', handleReducedMotionChange);
window.addEventListener('pagehide', handlePageHide);
window.addEventListener('pageshow', handlePageShow);

applyMotionPreference();
