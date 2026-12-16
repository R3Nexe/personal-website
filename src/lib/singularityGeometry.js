export const SUBPAGE_SINGULARITY = { xRatio: 0.78, yRatio: 0.24, radiusRatio: 0.095 };
export const HOME_SINGULARITY = { xRatio: 0.5, yRatio: 0.5, radiusRatio: 0.14 };

let galleryDomeAnchor = null;

export function setGalleryDomeAnchor(anchor) {
  galleryDomeAnchor = anchor;
}

export function clearGalleryDomeAnchor() {
  galleryDomeAnchor = null;
}

const anchorFromRatios = ({ xRatio, yRatio, radiusRatio }, width, height) => ({
  x: width * xRatio,
  y: height * yRatio,
  radius: Math.min(width, height) * radiusRatio,
});

const liveCoreAnchor = (width, height) => {
  const core = document.querySelector("[data-black-hole-core]");
  if (!core) return null;
  const rect = core.getBoundingClientRect();
  const isVisible =
    rect.width > 0 &&
    rect.bottom > 0 &&
    rect.top < height &&
    rect.right > 0 &&
    rect.left < width;
  if (!isVisible) return null;
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    radius: rect.width / 2,
  };
};

export function getSingularityAnchor(pathname, width, height, { preferLiveCore = false } = {}) {
  if (pathname === "/gallery" && galleryDomeAnchor) {
    return galleryDomeAnchor;
  }
  if (pathname !== "/") return anchorFromRatios(SUBPAGE_SINGULARITY, width, height);
  return (
    (preferLiveCore && liveCoreAnchor(width, height)) ||
    anchorFromRatios(HOME_SINGULARITY, width, height)
  );
}
