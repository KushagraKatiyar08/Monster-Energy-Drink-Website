/* ==========================================================================
   MONSTER ENERGY - HTML5 CANVAS SCROLL ENGINE
   ========================================================================== */

(function () {
  'use strict';

  // Configuration Constants
  const TOTAL_FRAMES = 240;
  const FRAME_DIR = './frames/';
  const FRAME_PREFIX = 'ezgif-frame-';
  const FRAME_EXT = '.jpg';

  // DOM Elements
  const preloader = document.getElementById('preloader');
  const progressBar = document.getElementById('progress-bar');
  const progressPercent = document.getElementById('progress-percent');
  const progressCount = document.getElementById('progress-count');
  const canvas = document.getElementById('animation-canvas');
  const ctx = canvas.getContext('2d');
  const scrollTrack = document.getElementById('experience');
  const storyCards = document.querySelectorAll('.story-card');
  const currentFrameNum = document.getElementById('current-frame-num');
  const frameScrubber = document.getElementById('frame-scrubber');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const fitModeBtn = document.getElementById('fit-mode-btn');
  const lerpBtn = document.getElementById('lerp-btn');
  const soundBtn = document.getElementById('sound-btn');
  const fullscreenBtn = document.getElementById('fullscreen-btn');
  const replayBtn = document.getElementById('replay-btn');
  const scrollHint = document.getElementById('scroll-hint');
  const heroTextOverlay = document.getElementById('hero-text-overlay');

  // Animation State
  const images = [];
  let loadedCount = 0;
  let currentFrameFloat = 0;
  let targetFrameInt = 0;
  let isAutoPlaying = false;
  let autoPlayTimer = null;
  let fitMode = 'cover'; // 'cover' or 'contain'
  let useLerp = true;
  let isSoundOn = false;
  let audioCtx = null;
  let ambientOsc = null;

  // Initialize Application
  function init() {
    setupCanvasDimensions();
    window.addEventListener('resize', setupCanvasDimensions);
    preloadFrames();
  }

  // Preload all 240 frames into memory
  function preloadFrames() {
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      const frameNumStr = String(i).padStart(3, '0');
      img.src = `${FRAME_DIR}${FRAME_PREFIX}${frameNumStr}${FRAME_EXT}`;
      
      img.onload = onFrameLoaded;
      img.onerror = () => {
        console.warn(`Failed to load frame ${i}, retrying...`);
        onFrameLoaded(); // continue progress
      };
      
      images.push(img);
    }
  }

  function onFrameLoaded() {
    loadedCount++;
    const percent = Math.floor((loadedCount / TOTAL_FRAMES) * 100);
    
    if (progressBar) progressBar.style.width = `${percent}%`;
    if (progressPercent) progressPercent.textContent = `${percent}%`;
    if (progressCount) progressCount.textContent = `${loadedCount} / ${TOTAL_FRAMES} FRAMES`;

    if (loadedCount >= TOTAL_FRAMES) {
      onAllFramesLoaded();
    }
  }

  function onAllFramesLoaded() {
    setTimeout(() => {
      if (preloader) preloader.classList.add('hidden');
      renderCanvas();
      bindEvents();
      requestAnimationFrame(animationLoop);
    }, 400);
  }

  // Setup crisp 1:1 pixel canvas sizing matching physical display pixels
  function setupCanvasDimensions() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    renderCanvas();
  }

  // Draw exact frame razor-sharp on canvas
  function renderCanvas() {
    const frameIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(currentFrameFloat)));
    const img = images[frameIndex];

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const imgWidth = img.naturalWidth;
    const imgHeight = img.naturalHeight;

    const imgAspect = imgWidth / imgHeight;
    const canvasAspect = canvasWidth / canvasHeight;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (fitMode === 'cover') {
      if (canvasAspect > imgAspect) {
        drawWidth = canvasWidth;
        drawHeight = canvasWidth / imgAspect;
      } else {
        drawHeight = canvasHeight;
        drawWidth = canvasHeight * imgAspect;
      }
    } else {
      // contain mode
      if (canvasAspect > imgAspect) {
        drawHeight = canvasHeight;
        drawWidth = canvasHeight * imgAspect;
      } else {
        drawWidth = canvasWidth;
        drawHeight = canvasWidth / imgAspect;
      }
    }

    offsetX = (canvasWidth - drawWidth) / 2;
    offsetY = (canvasHeight - drawHeight) / 2;

    // High quality bicubic image smoothing
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

    // Update UI elements
    const displayFrame = frameIndex + 1;
    if (currentFrameNum) {
      currentFrameNum.textContent = String(displayFrame).padStart(3, '0');
    }
    if (frameScrubber && document.activeElement !== frameScrubber) {
      frameScrubber.value = displayFrame;
    }

    updateStoryOverlays(displayFrame);
  }

  // Sync storytelling cards to current frame range
  function updateStoryOverlays(frameNum) {
    storyCards.forEach(card => {
      const start = parseInt(card.getAttribute('data-start-frame'), 10);
      const end = parseInt(card.getAttribute('data-end-frame'), 10);

      if (frameNum >= start && frameNum <= end) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });

    // Hide scroll hint once scrolled past frame 10
    if (scrollHint) {
      if (frameNum > 10) {
        scrollHint.style.opacity = '0';
      } else {
        scrollHint.style.opacity = '1';
      }
    }
  }

  // Smooth RAF loop for lerping scroll frame state
  function animationLoop() {
    if (!isAutoPlaying) {
      calculateTargetFrameFromScroll();
    }

    if (useLerp) {
      const delta = targetFrameInt - currentFrameFloat;
      currentFrameFloat += delta * 0.08; // ultra liquid lerp smoothing factor
    } else {
      currentFrameFloat = targetFrameInt;
    }

    renderCanvas();
    requestAnimationFrame(animationLoop);
  }

  // Map scroll distance to 0 - (TOTAL_FRAMES - 1)
  function calculateTargetFrameFromScroll() {
    if (!scrollTrack) return;
    const rect = scrollTrack.getBoundingClientRect();
    const scrollableDistance = rect.height - window.innerHeight;
    
    if (scrollableDistance <= 0) return;

    const scrolled = -rect.top;
    const scrollFraction = Math.max(0, Math.min(1, scrolled / scrollableDistance));
    targetFrameInt = Math.floor(scrollFraction * (TOTAL_FRAMES - 1));

    // Fade hero text overlay out after 30% scroll progress
    if (heroTextOverlay) {
      if (scrollFraction >= 0.30) {
        heroTextOverlay.classList.add('faded');
      } else {
        heroTextOverlay.classList.remove('faded');
      }
    }
  }

  // Event Listeners
  function bindEvents() {
    window.addEventListener('scroll', () => {
      if (isAutoPlaying) {
        stopAutoPlay();
      }
    });

    // Scrubber input
    if (frameScrubber) {
      frameScrubber.addEventListener('input', (e) => {
        if (isAutoPlaying) stopAutoPlay();
        targetFrameInt = parseInt(e.target.value, 10) - 1;
        if (!useLerp) currentFrameFloat = targetFrameInt;
      });
    }

    // Play / Pause Toggle
    if (playPauseBtn) {
      playPauseBtn.addEventListener('click', toggleAutoPlay);
    }

    // Replay Buttons
    const replayNav = document.getElementById('replay-btn-nav');
    const handleReplay = () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      targetFrameInt = 0;
      currentFrameFloat = 0;
      startAutoPlay();
    };

    if (replayBtn) replayBtn.addEventListener('click', handleReplay);
    if (replayNav) replayNav.addEventListener('click', handleReplay);

    // Fit / Cover Mode Toggle
    if (fitModeBtn) {
      fitModeBtn.addEventListener('click', () => {
        fitMode = fitMode === 'cover' ? 'contain' : 'cover';
        const label = fitModeBtn.querySelector('.mode-label');
        if (label) label.textContent = fitMode === 'cover' ? 'Cover' : 'Contain';
        fitModeBtn.classList.toggle('active', fitMode === 'cover');
        renderCanvas();
      });
    }

    // Lerp Toggle
    if (lerpBtn) {
      lerpBtn.addEventListener('click', () => {
        useLerp = !useLerp;
        lerpBtn.classList.toggle('active', useLerp);
        const label = lerpBtn.querySelector('.mode-label');
        if (label) label.textContent = useLerp ? 'Smooth' : 'Direct';
      });
    }

    // Fullscreen Toggle
    if (fullscreenBtn) {
      fullscreenBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(err => console.warn(err));
        } else {
          document.exitFullscreen().catch(err => console.warn(err));
        }
      });
    }

    // Audio FX Toggle
    if (soundBtn) {
      soundBtn.addEventListener('click', toggleAudio);
    }
  }

  // Auto-play Animation Functions
  function toggleAutoPlay() {
    if (isAutoPlaying) {
      stopAutoPlay();
    } else {
      startAutoPlay();
    }
  }

  function startAutoPlay() {
    isAutoPlaying = true;
    if (playPauseBtn) {
      playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
      playPauseBtn.classList.add('active');
    }

    autoPlayTimer = setInterval(() => {
      targetFrameInt = (targetFrameInt + 1) % TOTAL_FRAMES;
      if (targetFrameInt === 0) {
        // Stop at end
        stopAutoPlay();
      }
    }, 1000 / 30); // 30 FPS playback speed
  }

  function stopAutoPlay() {
    isAutoPlaying = false;
    if (autoPlayTimer) clearInterval(autoPlayTimer);
    if (playPauseBtn) {
      playPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
      playPauseBtn.classList.remove('active');
    }
  }

  // Web Audio API Synthesizer for Energy Ambient Sound
  function toggleAudio() {
    isSoundOn = !isSoundOn;
    const icon = soundBtn.querySelector('i');

    if (isSoundOn) {
      if (icon) icon.className = 'fa-solid fa-volume-high';
      soundBtn.classList.add('active');
      startEnergySound();
    } else {
      if (icon) icon.className = 'fa-solid fa-volume-xmark';
      soundBtn.classList.remove('active');
      stopEnergySound();
    }
  }

  function startEnergySound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!audioCtx) audioCtx = new AudioCtx();

      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      // Create low ambient energy hum oscillator
      ambientOsc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      ambientOsc.type = 'sine';
      ambientOsc.frequency.setValueAtTime(55, audioCtx.currentTime); // Low 55Hz hum
      
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);

      ambientOsc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      ambientOsc.start();
    } catch (e) {
      console.warn('Web Audio initialization error:', e);
    }
  }

  function stopEnergySound() {
    if (ambientOsc) {
      try {
        ambientOsc.stop();
        ambientOsc.disconnect();
      } catch (e) {}
      ambientOsc = null;
    }
  }

  // Start app on DOMReady
  document.addEventListener('DOMContentLoaded', init);

})();
