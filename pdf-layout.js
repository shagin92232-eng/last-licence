export function getPageScale(pageWidth, availableWidth) {
  return Math.min(1, availableWidth / pageWidth);
}

export function getOutputScale(devicePixelRatio = 1) {
  return Math.max(devicePixelRatio || 1, 1);
}
