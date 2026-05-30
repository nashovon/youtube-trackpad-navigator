# YouTube Trackpad Navigator

YouTube Trackpad Navigator is a lightweight, zero-privilege Manifest V3 Chrome Extension designed for macOS. It adds intuitive, trackpad-based horizontal swipe gestures to easily seek forward and backward through YouTube videos, complete with a compact, translucent overlay HUD modeled directly after YouTube's native player style.

---

> [!WARNING]
> ### ⚠️ Browser Page Navigation Behavior Note
> To enable seamless seeking and prevent highly disruptive accidental page exits while watching a video, **this extension disables Google Chrome's standard horizontal two-finger history swipes (Swipe Left/Right to go Back/Forward in history) globally across the entire YouTube tab.** 
>
> Normal vertical scrolling (scrolling up/down) is 100% unaffected and operates naturally. History swiping will continue to work normally on all other non-YouTube websites.

---

## Features

* **Natural Trackpad Seeking**:
  * **Swipe Right** (two fingers moving right, natural content scroll left) $\rightarrow$ Seeks **Forward** ($+5\text{s}$ by default).
  * **Swipe Left** (two fingers moving left, natural content scroll right) $\rightarrow$ Seeks **Backward** ($-5\text{s}$ by default).
* **Translucent Compact HUD**: Shows a small, neutral translucent player indicator overlay (e.g. `+10s` or `-5s`) directly centered inside the active player container. It accumulates consecutive seeking adjustments dynamically and is fully supported in default, theater, and fullscreen modes.
* **Accidental Trigger Prevention**: Smart velocity filters and momentum decay algorithms prevent accidental diagonal scrolls from triggering seeking actions.
* **Control Panel Settings**: An elegant dark-theme control panel popup allows you to:
  * Toggle the extension on or off.
  * Adjust seek interval steps (from 2 seconds to 30 seconds).
  * Fine-tune swipe sensitivity limits.
  * Configure trackpad momentum scroll cooldowns.
* **Zero Data Footprint**: Runs 100% locally inside the browser. It collects, tracks, or transmits no user data or search history.

---

## Installation (Developer Mode)

Since this extension is custom-built, you can load it directly into Google Chrome as an unpacked package:

### Step 1: Download/Clone the Files
Ensure all extension files are placed in a single directory on your macOS machine (e.g., `youtube-trackpad-navigator`).

### Step 2: Open Chrome Extensions Manager
1. Launch Google Chrome.
2. In the URL address bar, type **`chrome://extensions/`** and press **Enter**.

### Step 3: Enable Developer Mode
1. In the top-right corner of the Extensions board, toggle the **Developer mode** switch to **ON**.

### Step 4: Load the Unpacked Extension
1. Click the **Load unpacked** button in the top-left corner of the page.
2. Select the `youtube-trackpad-navigator` directory.
3. Click **Select / Open**.

The extension is now loaded and will run automatically on all YouTube watch pages.

---

## Development & Assets
The visual PNG icons loaded in the manifest were generated locally. If you ever need to recreate or modify them, ensure you have the `Pillow` library installed and run the local asset generator:

```bash
python3 -m venv venv
source venv/bin/activate
pip install pillow
python generate_icons.py
```

## License
Free and open-source software under the MIT License.
