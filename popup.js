/**
 * YouTube Trackpad Navigator - Popup Logic
 * 
 * Manages options configuration, updates storage values, and updates
 * the popup UI states dynamically.
 */

document.addEventListener('DOMContentLoaded', async () => {
  // Elements
  const enabledToggle = document.getElementById('enabled-toggle');
  const seekStepInput = document.getElementById('seek-step');
  const sensitivityInput = document.getElementById('sensitivity');
  const cooldownInput = document.getElementById('cooldown');

  const seekStepValue = document.getElementById('seek-step-value');
  const sensitivityValue = document.getElementById('sensitivity-value');
  const cooldownValue = document.getElementById('cooldown-value');

  const panelBody = document.querySelector('.panel-body');
  const helpCard = document.querySelector('.help-card');
  const statusText = document.getElementById('status-text');

  // Default values mapping
  const DEFAULTS = {
    enabled: true,
    seekStep: 5,
    sensitivity: 100,
    cooldown: 250
  };

  // --- INITIALIZATION ---
  async function loadSettings() {
    try {
      const settings = await chrome.storage.local.get(['enabled', 'seekStep', 'sensitivity', 'cooldown']);
      
      const enabled = settings.enabled !== undefined ? settings.enabled : DEFAULTS.enabled;
      const seekStep = settings.seekStep !== undefined ? settings.seekStep : DEFAULTS.seekStep;
      const sensitivity = settings.sensitivity !== undefined ? settings.sensitivity : DEFAULTS.sensitivity;
      const cooldown = settings.cooldown !== undefined ? settings.cooldown : DEFAULTS.cooldown;

      // Update inputs
      enabledToggle.checked = enabled;
      seekStepInput.value = seekStep;
      sensitivityInput.value = sensitivity;
      cooldownInput.value = cooldown;

      // Update Labels
      updateSeekStepLabel(seekStep);
      updateSensitivityLabel(sensitivity);
      updateCooldownLabel(cooldown);
      updateActiveState(enabled);
    } catch (err) {
      console.error('Failed to load settings in popup:', err);
    }
  }

  // --- UI UPDATERS ---

  function updateSeekStepLabel(value) {
    seekStepValue.textContent = `${value}s`;
  }

  function updateSensitivityLabel(value) {
    // Translate raw threshold pixel values into human-readable sensitivity tiers
    const val = Number(value);
    let label = 'Balanced';
    
    if (val <= 80) {
      label = 'Sensitive (Short)';
    } else if (val > 80 && val <= 120) {
      label = 'Balanced';
    } else if (val > 120 && val <= 180) {
      label = 'Moderate';
    } else {
      label = 'Firm (Long Swipe)';
    }
    
    sensitivityValue.textContent = label;
  }

  function updateCooldownLabel(value) {
    cooldownValue.textContent = `${value}ms`;
  }

  function updateActiveState(enabled) {
    if (enabled) {
      panelBody.classList.remove('disabled');
      helpCard.classList.remove('disabled');
      statusText.textContent = 'Active';
      statusText.className = 'status-active';
    } else {
      panelBody.classList.add('disabled');
      helpCard.classList.add('disabled');
      statusText.textContent = 'Disabled';
      statusText.className = 'status-disabled';
    }
  }

  // --- EVENT LISTENERS (REALTIME SAVING) ---

  enabledToggle.addEventListener('change', async (e) => {
    const enabled = e.target.checked;
    updateActiveState(enabled);
    await chrome.storage.local.set({ enabled });
  });

  seekStepInput.addEventListener('input', async (e) => {
    const seekStep = Number(e.target.value);
    updateSeekStepLabel(seekStep);
    await chrome.storage.local.set({ seekStep });
  });

  sensitivityInput.addEventListener('input', async (e) => {
    const sensitivity = Number(e.target.value);
    updateSensitivityLabel(sensitivity);
    await chrome.storage.local.set({ sensitivity });
  });

  cooldownInput.addEventListener('input', async (e) => {
    const cooldown = Number(e.target.value);
    updateCooldownLabel(cooldown);
    await chrome.storage.local.set({ cooldown });
  });

  // Run load
  await loadSettings();
});
