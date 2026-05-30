/**
 * YouTube Trackpad Navigator - Content Script
 * 
 * Intercepts two-finger horizontal swipes (wheel events) on YouTube pages,
 * prevents browser back/forward history navigation, and performs smooth
 * video seeking with a gorgeous macOS-style glassmorphic HUD.
 */

(function () {
  // --- CONFIGURATION & STATE ---
  let config = {
    enabled: true,
    seekStep: 5,        // seconds per seek step
    sensitivity: 100,   // px of horizontal scroll required to trigger a seek
    cooldown: 250       // ms lock between consecutive seeks
  };

  let accumulatorX = 0;
  let lastWheelTime = 0;
  let lastSeekTime = 0;
  let accumulatedSeekDuration = 0;
  
  let hudElement = null;
  let hudTimeout = null;
  let pulseTimeout = null;

  // SVG Icons for the HUD
  const SVG_ICONS = {
    forward: `
      <svg class="hud-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="5 4 15 12 5 20 5 4"></polygon>
        <polygon points="14 4 24 12 14 20 14 4"></polygon>
      </svg>
    `,
    backward: `
      <svg class="hud-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="19 20 9 12 19 4 19 20"></polygon>
        <polygon points="10 20 0 12 10 4 10 20"></polygon>
      </svg>
    `
  };

  // --- INITIALIZE & FETCH CONFIG ---
  async function init() {
    try {
      const stored = await chrome.storage.local.get(['enabled', 'seekStep', 'sensitivity', 'cooldown']);
      
      if (stored.enabled !== undefined) config.enabled = stored.enabled;
      if (stored.seekStep !== undefined) config.seekStep = Number(stored.seekStep);
      if (stored.sensitivity !== undefined) config.sensitivity = Number(stored.sensitivity);
      if (stored.cooldown !== undefined) config.cooldown = Number(stored.cooldown);
      
      console.log('YouTube Trackpad Navigator initialized with configuration:', config);
    } catch (err) {
      console.error('Failed to load YouTube Trackpad Navigator settings:', err);
    }
  }
  init();

  // Listen to live configuration updates from the popup
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.enabled) config.enabled = changes.enabled.newValue;
    if (changes.seekStep) config.seekStep = Number(changes.seekStep.newValue);
    if (changes.sensitivity) config.sensitivity = Number(changes.sensitivity.newValue);
    if (changes.cooldown) config.cooldown = Number(changes.cooldown.newValue);
    
    // Clear state when settings change or disabled
    if (!config.enabled) {
      removeHUD();
    }
  });

  // --- HELPER UTILITIES ---

  /**
   * Traverse up the DOM to verify if any element is scrollable horizontally.
   * If the user is swiping over a tag list or comment chip that actually
   * supports horizontal scrolling, we let the default behavior happen.
   */
  function isOverHorizontallyScrollable(element) {
    let current = element;
    while (current && current !== document.body && current !== document.documentElement) {
      const style = window.getComputedStyle(current);
      const overflowX = style.overflowX;
      const isScrollableStyle = overflowX === 'auto' || overflowX === 'scroll';
      const hasScrollableWidth = current.scrollWidth > current.clientWidth;
      
      if (isScrollableStyle && hasScrollableWidth) {
        return true;
      }
      current = current.parentElement;
    }
    return false;
  }

  /**
   * Find the active video element. Supports YouTube main player,
   * embedded players, and Shorts.
   */
  function getActiveVideo() {
    // 1. Check main watch page video
    const video = document.querySelector('video.html5-main-video');
    if (video && video.src) return video;

    // 2. Fallback to any active video element
    const videos = document.querySelectorAll('video');
    for (const v of videos) {
      // Return the first video that has a valid source and is visible/playing
      if (v.src && v.offsetWidth > 0 && v.offsetHeight > 0) {
        return v;
      }
    }
    return null;
  }

  /**
   * Find the correct player container to overlay our visual HUD.
   * Placing inside the player keeps it centered during fullscreen.
   */
  function getPlayerContainer() {
    // 1. YouTube main watch page player container
    const mainPlayer = document.querySelector('#movie_player');
    if (mainPlayer) return mainPlayer;

    // 2. Embedded video players
    const embedPlayer = document.querySelector('.html5-video-player');
    if (embedPlayer) return embedPlayer;

    // 3. Fallback to video parent or body
    const video = getActiveVideo();
    return video ? video.parentElement : document.body;
  }

  // --- CORE GESTURE & SEEK LOGIC ---

  window.addEventListener('wheel', (e) => {
    if (!config.enabled) return;

    const deltaX = e.deltaX;
    const deltaY = e.deltaY;

    // 1. Is this a dominant horizontal swipe?
    if (Math.abs(deltaX) <= Math.abs(deltaY) || deltaX === 0) {
      accumulatorX = 0;
      return; // Let vertical scrolls pass through for page scrolling
    }

    const video = getActiveVideo();
    if (!video) {
      accumulatorX = 0;
      return; // No active video to seek
    }

    // 2. Prevent standard browser back/forward page history swipe everywhere on the page
    e.preventDefault();

    const now = Date.now();
    // Reset accumulator on inertia gaps (new gestures)
    if (now - lastWheelTime > 150) {
      accumulatorX = 0;
    }
    lastWheelTime = now;

    // Accumulate horizontal swipe velocity
    accumulatorX += deltaX;

    // 3. Check if threshold is met
    if (Math.abs(accumulatorX) >= config.sensitivity) {
      if (now - lastSeekTime >= config.cooldown) {
        // Inverted swipe direction:
        // Swiping fingers right (scroll left = negative deltaX) = Seek Forward
        // Swiping fingers left (scroll right = positive deltaX) = Seek Backward
        const isForward = accumulatorX < 0;
        const seekDirection = isForward ? 1 : -1;
        
        triggerSeek(video, seekDirection);
        lastSeekTime = now;
      }
      accumulatorX = 0; // Reset step accumulator
    }
  }, { passive: false });

  /**
   * Executes the seek on the video element and triggers the visual HUD.
   */
  function triggerSeek(video, direction) {
    const step = config.seekStep;
    const seekDuration = direction * step;
    
    // Calculate and clamp new time
    let newTime = video.currentTime + seekDuration;
    if (newTime < 0) newTime = 0;
    if (newTime > video.duration) newTime = video.duration;

    // Apply the seek
    video.currentTime = newTime;

    // Manage seek accumulation for the HUD
    const now = Date.now();
    // If the last seek was within 1.5 seconds, accumulate the value in the HUD
    if (now - lastSeekTime < 1500) {
      // Check if direction changed (e.g., swiping forward then immediately back)
      // If it changed, reset the accumulator to the new direction step
      const isSameDirection = (seekDuration > 0 && accumulatedSeekDuration > 0) || 
                              (seekDuration < 0 && accumulatedSeekDuration < 0);
      
      if (isSameDirection) {
        accumulatedSeekDuration += seekDuration;
      } else {
        accumulatedSeekDuration = seekDuration;
      }
    } else {
      accumulatedSeekDuration = seekDuration;
    }

    // Display / Update the visual HUD
    showHUD(direction > 0 ? 'forward' : 'backward', accumulatedSeekDuration);
  }

  // --- GLASSMORPHIC HUD PRESENTATION ---

  /**
   * Creates or updates the centering HUD on the active video container.
   */
  function showHUD(type, totalSeconds) {
    const container = getPlayerContainer();
    if (!container) return;

    // Create HUD element if it doesn't exist
    if (!hudElement || !document.body.contains(hudElement)) {
      hudElement = document.createElement('div');
      hudElement.className = 'yt-trackpad-navigator-hud';
      
      // Create inner structure
      hudElement.innerHTML = `
        <div class="hud-icon-container"></div>
        <div class="hud-text"></div>
        <div class="hud-label"></div>
      `;
    }

    // Ensure it is appended to the correct player container
    if (hudElement.parentElement !== container) {
      container.appendChild(hudElement);
    }

    // Set seek direction classes for animations
    hudElement.classList.remove('seek-forward', 'seek-backward');
    hudElement.classList.add(`seek-${type}`);

    // Update HUD Contents
    const iconContainer = hudElement.querySelector('.hud-icon-container');
    const textElement = hudElement.querySelector('.hud-text');
    const labelElement = hudElement.querySelector('.hud-label');

    iconContainer.innerHTML = SVG_ICONS[type];
    
    // Formatting: e.g., "+15s" or "-10s"
    const sign = totalSeconds > 0 ? '+' : '';
    textElement.textContent = `${sign}${totalSeconds}s`;
    labelElement.textContent = type === 'forward' ? 'Seek Forward' : 'Seek Backward';

    // Show HUD
    hudElement.classList.add('visible');

    // Trigger dynamic scale-pop animation
    hudElement.classList.remove('pulse');
    void hudElement.offsetWidth; // Force CSS reflow
    hudElement.classList.add('pulse');

    // Clean up pulse class after animation completes
    if (pulseTimeout) clearTimeout(pulseTimeout);
    pulseTimeout = setTimeout(() => {
      if (hudElement) hudElement.classList.remove('pulse');
    }, 200);

    // Fade out HUD after 800ms of inactivity
    if (hudTimeout) clearTimeout(hudTimeout);
    hudTimeout = setTimeout(() => {
      if (hudElement) {
        hudElement.classList.remove('visible');
        accumulatedSeekDuration = 0; // Reset accumulated seek counter
      }
    }, 850);
  }

  /**
   * Forcefully removes the HUD from the DOM and clears timers.
   */
  function removeHUD() {
    if (hudTimeout) clearTimeout(hudTimeout);
    if (pulseTimeout) clearTimeout(pulseTimeout);
    if (hudElement && hudElement.parentNode) {
      hudElement.parentNode.removeChild(hudElement);
    }
    hudElement = null;
    accumulatedSeekDuration = 0;
  }
})();
