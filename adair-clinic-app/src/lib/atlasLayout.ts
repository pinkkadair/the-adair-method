import { Image, type ImageSourcePropType } from 'react-native';

export const ATLAS_VIEW_W = 800;
export const ATLAS_VIEW_H = 1450;

export type AtlasContainLayout = {
  drawW: number;
  drawH: number;
  offsetX: number;
  offsetY: number;
  intrinsicW: number;
  intrinsicH: number;
};

/** `contain` rectangle for an image inside a box (same logic as RN Image resizeMode="contain"). */
export function computeContainRect(
  boxW: number,
  boxH: number,
  intrinsicW: number,
  intrinsicH: number,
): Pick<AtlasContainLayout, 'drawW' | 'drawH' | 'offsetX' | 'offsetY'> {
  if (boxW <= 0 || boxH <= 0 || intrinsicW <= 0 || intrinsicH <= 0) {
    return { drawW: 0, drawH: 0, offsetX: 0, offsetY: 0 };
  }
  const scale = Math.min(boxW / intrinsicW, boxH / intrinsicH);
  const drawW = intrinsicW * scale;
  const drawH = intrinsicH * scale;
  return {
    drawW,
    drawH,
    offsetX: (boxW - drawW) / 2,
    offsetY: (boxH - drawH) / 2,
  };
}

export function resolveAtlasImageSize(source: ImageSourcePropType): { w: number; h: number } {
  const src = Image.resolveAssetSource(source);
  return { w: src?.width ?? ATLAS_VIEW_W, h: src?.height ?? ATLAS_VIEW_H };
}

export function getAtlasContainLayout(
  source: ImageSourcePropType,
  boxW: number,
  boxH: number,
): AtlasContainLayout {
  const { w: intrinsicW, h: intrinsicH } = resolveAtlasImageSize(source);
  const r = computeContainRect(boxW, boxH, intrinsicW, intrinsicH);
  return { ...r, intrinsicW, intrinsicH };
}

/** Map logical atlas coordinates (0…800 × 0…1450) to stage pixels inside the letterboxed image. */
export function atlasCoordToScreen(
  cx: number,
  cy: number,
  layout: AtlasContainLayout,
  viewW = ATLAS_VIEW_W,
  viewH = ATLAS_VIEW_H,
): { x: number; y: number } {
  return {
    x: layout.offsetX + (cx / viewW) * layout.drawW,
    y: layout.offsetY + (cy / viewH) * layout.drawH,
  };
}

/** Position/size for a zoomed atlas image so logical point (focusX, focusY) stays stable (pathway panel). */
export function zoomedAtlasImageStyle(
  layout: AtlasContainLayout,
  viewW: number,
  viewH: number,
  focusX: number,
  focusY: number,
  zoom: number,
  atlasW = ATLAS_VIEW_W,
  atlasH = ATLAS_VIEW_H,
): { left: number; top: number; width: number; height: number } {
  const fx = layout.offsetX + (focusX / atlasW) * layout.drawW;
  const fy = layout.offsetY + (focusY / atlasH) * layout.drawH;
  const width = layout.drawW * zoom;
  const height = layout.drawH * zoom;
  const left = fx - (focusX / atlasW) * layout.drawW * zoom;
  const top = fy - (focusY / atlasH) * layout.drawH * zoom;
  return { left, top, width, height };
}

/** Screen position for an atlas point when using the same zoom transform as `zoomedAtlasImageStyle`. */
export function atlasCoordToScreenZoomed(
  cx: number,
  cy: number,
  layout: AtlasContainLayout,
  viewW: number,
  viewH: number,
  focusX: number,
  focusY: number,
  zoom: number,
  atlasW = ATLAS_VIEW_W,
  atlasH = ATLAS_VIEW_H,
): { x: number; y: number } {
  const img = zoomedAtlasImageStyle(layout, viewW, viewH, focusX, focusY, zoom, atlasW, atlasH);
  return {
    x: img.left + (cx / atlasW) * img.width,
    y: img.top + (cy / atlasH) * img.height,
  };
}
