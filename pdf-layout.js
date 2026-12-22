export function getPageScale(pageWidth, availableWidth) {
  return Math.min(1, availableWidth / pageWidth);
}
