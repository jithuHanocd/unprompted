// Screen sizes for the iOS home-screen launch images (src/app/apple-splash).
// iOS picks the one whose media query matches the device exactly; without a
// match it shows a plain white screen, so a missing size is harmless.
// Portrait CSS pixels and device pixel ratio.
export const APPLE_SPLASH_SCREENS = [
  // iPhones
  { width: 440, height: 956, ratio: 3 }, // 16 Pro Max
  { width: 402, height: 874, ratio: 3 }, // 16 Pro
  { width: 430, height: 932, ratio: 3 }, // 14 Pro Max, 15 Plus / Pro Max, 16 Plus
  { width: 393, height: 852, ratio: 3 }, // 14 Pro, 15, 15 Pro, 16
  { width: 428, height: 926, ratio: 3 }, // 12 / 13 Pro Max, 14 Plus
  { width: 390, height: 844, ratio: 3 }, // 12, 13, 14
  { width: 375, height: 812, ratio: 3 }, // X, XS, 11 Pro, 12 / 13 mini
  { width: 414, height: 896, ratio: 3 }, // XS Max, 11 Pro Max
  { width: 414, height: 896, ratio: 2 }, // XR, 11
  { width: 414, height: 736, ratio: 3 }, // 8 Plus
  { width: 375, height: 667, ratio: 2 }, // 8, SE (2nd / 3rd gen)
  { width: 320, height: 568, ratio: 2 }, // SE (1st gen)
  // iPads
  { width: 1032, height: 1376, ratio: 2 }, // Pro 13" (M4)
  { width: 1024, height: 1366, ratio: 2 }, // Pro 12.9"
  { width: 834, height: 1210, ratio: 2 }, // Pro 11" (M4)
  { width: 834, height: 1194, ratio: 2 }, // Pro 11"
  { width: 820, height: 1180, ratio: 2 }, // Air, 10th gen
  { width: 834, height: 1112, ratio: 2 }, // Air 3rd gen, Pro 10.5"
  { width: 810, height: 1080, ratio: 2 }, // 9th gen
  { width: 768, height: 1024, ratio: 2 }, // mini 5th gen, older iPads
  { width: 744, height: 1133, ratio: 2 }, // mini 6th gen
];

export const appleSplashStartupImages = APPLE_SPLASH_SCREENS.map((s) => ({
  url: `/apple-splash/${s.width * s.ratio}x${s.height * s.ratio}.png`,
  media: `(device-width: ${s.width}px) and (device-height: ${s.height}px) and (-webkit-device-pixel-ratio: ${s.ratio}) and (orientation: portrait)`,
}));
