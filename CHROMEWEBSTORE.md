# Chrome Web Store Listing — YouTube Trackpad Navigator

> Last Updated: 2026-05-29

## Store Listing

**Extension Name**
YouTube Trackpad Navigator

**Short Description**
Seek forward and backward in YouTube videos using horizontal trackpad swipe gestures with a premium macOS-style HUD.

**Detailed Description**
YouTube Trackpad Navigator brings the natural, intuitive horizontal swipe gestures of macOS trackpads directly to your YouTube video viewing experience. 

Tired of using the keyboard left/right arrow keys or J/L shortcuts to skip around in a video? Now you can simply swipe with two fingers horizontally on your trackpad to instantly seek forward and backward through any YouTube video.

Key Features:
- Natural Touchpad Gestures: Swiping two fingers horizontally triggers video seeking.
- Gorgeous Glassmorphic HUD: A sleek, translucent, centered screen overlay displays your seek actions (e.g. +5s, -10s) with premium macOS-inspired animations.
- Smart Accumulation HUD: Swiping consecutively compiles the seek times in real-time (+5s, +10s, +15s), fading out only when you stop.
- Accidental Trigger Prevention: Built-in intelligent detection ignores normal vertical page scrolls and lets default horizontal scrolls pass through when hovering over scrollable YouTube items (like category tag chips).
- Full Customizability: An elegant dark-theme control panel popup lets you toggle the gestures, adjust seek step durations (2s to 30s), set swipe sensitivity thresholds, and manage momentum scroll cooldowns.

How to Use:
1. Load any YouTube video in Chrome on macOS.
2. Swipe left with two fingers on your trackpad to seek forward.
3. Swipe right with two fingers on your trackpad to seek backward.
4. Click the extension icon to open the configuration panel and customize seek intervals or gesture sensitivity to match your natural swiping speed.

Privacy Note:
This extension operates 100% locally on your computer. It does not collect, store, or transmit any user data, search histories, or personal communications. Your configurations are saved locally via safe Chrome storage APIs.

**Category**
Productivity

**Single Purpose**
Enables horizontal two-finger trackpad gestures for seeking in YouTube videos with centered visual feedback.

**Primary Language**
English

---

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon | 128×128 PNG | ✅ Ready | `icons/icon-128.png` |
| Screenshot 1 | 1280×800 or 640×400 | ⬜ Not created | |
| Screenshot 2 | 1280×800 or 640×400 | ⬜ Not created | |
| Small Promo Tile | 440×280 | ⬜ Not created | |

### Screenshot Notes
- **Screenshot 1**: Showing a active YouTube video player in fullscreen with the glassmorphic HUD centered overlay indicating "→ +15s" during a trackpad swipe.
- **Screenshot 2**: Showing the gorgeous, glassmorphic dark-theme options panel popup overlayed on top of the browser to highlight custom slider capabilities.

---

## Permissions Justification

Every permission in `manifest.json` is strictly required to deliver the extension's core user-facing features locally on-device.

| Permission | Type | Justification |
|------------|------|---------------|
| `storage` | permissions | Required to save user options (enabled status, custom seek step, gesture sensitivity, scroll cooldown) locally on-device so they persist across sessions. |

---

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

This extension has a **zero-data footprint**. No analytics, tracking, or network requests are executed. All calculations, state storage, and rendering are done strictly in the user's local browser sandbox.

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

---

## Privacy Policy

**Privacy Policy URL**
This extension does not collect or transmit any data. A static zero-data privacy policy is hosted in the official source code.

---

## Distribution

**Visibility**: Public
**Regions**: All regions
**Pricing**: Free

---

## Developer Info

**Publisher Name**
YouTube Trackpad Navigator Developer

**Contact Email**
developer@example.com

---

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.0.0 | 2026-05-29 | Initial release with Manifest V3, trackpad swipe seeking, glassmorphic HUD, and custom options panel. | Draft |

---

## Review Notes

### Known Issues / Limitations
- Trackpad horizontal swipes will trigger the HUD seeking only on active video nodes.
- Horizontal page scrolls are fully preserved when swiping specifically over scrollable elements (e.g. YouTube category chips under the video).
