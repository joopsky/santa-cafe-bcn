# Release checks

Passed locally and on public GitHub Pages using Playwright Chromium with a synthetic canvas camera. The test feeds the entire rendered print sign against a coloured scene. It covers startup, Catalan locale, Spanish and English switching, denied permission and retry, portrait tracking, loss and reacquisition, preview, JPEG pixels from both Santa and the scene, download, share fallback, retake, manual positioning, landscape shutter bounds, local calibration save and JSON export. Source marker widths were 60, 42, 26, 32 and 55 pixels in a 720 × 1280 input.

Windows Playwright WebKit passed the same local flow using a direct canvas substitute for unavailable camera APIs. Portrait 390 × 844 and landscape 844 × 390 were inspected. The original noel.png was RGBA 1086 × 1448 with alpha spanning 0–255. The optimized 774 × 1446 PNG retains the seated pose. The A4 PDF was rendered and reviewed. OpenCV decoded the standalone and 300 dpi sign QR to https://joopsky.github.io/santa-cafe-bcn/ .

## Architecture and limits

[MIT js-aruco2](https://github.com/damianofalcioni/js-aruco2) 2.0.0 is bundled locally with its notice. Its square detector and [browser camera API](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) allow a single Canvas composite. [MindAR](https://github.com/hiukim/mind-ar-js) offers natural-image recognition, [AR.js](https://github.com/AR-js-org/AR.js) supports marker scenes and [Three.js](https://github.com/mrdoob/three.js) adds a 3D renderer. This single printed target and flat portrait only need corner detection and uniform scaling. Camera frames and photos stay on the device.

Real Safari and Chrome devices, actual permission prompts, rear lens selection, native share sheets, long-press saving, printed scanning, outdoor performance and the shop's geometry remain untested. Test both orientations in daylight and shade. Glare, blur, occlusion, extreme angles or distance can interrupt recognition. The last pose briefly holds then fades. Manual mode is screen-relative. Depth is approximate. The cutout cannot turn in 3D or disappear behind a person. Keep people to the right. The sign may show around the figure. Guests need internet for initial loading. Hosting depends on the public GitHub Pages repository.

Close-range update: the Chromium simulation measured Santa at 61% of the portrait frame height with a 175 px marker, returning to 44% with a 26 px marker.


Café calibration update supersedes earlier sizes. Fitted height 162, downward offset 18. At 26 px the simulated portrait height is 52%. Chromium and WebKit simulations passed. Local Chromium replay of the supplied 960 × 1280 storefront still detected the reflective marker with a contrast pass and placed the boot anchor at y = 1193 near the base of the left bench leg. Live on-site alignment remains unverified.
