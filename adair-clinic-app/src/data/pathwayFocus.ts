import type { OrganKey } from './organInfo';
import { ORGAN_MAP } from './generated/organAtlas';

const VIEW_W = 800;
const VIEW_H = 1450;

type Box = { cx: number; cy: number; rx: number; ry: number };

export function getOrganBox(organ: OrganKey): Box {
  const m = ORGAN_MAP[organ as keyof typeof ORGAN_MAP];
  if (m && m.cx && m.rx) {
    return { cx: m.cx, cy: m.cy, rx: m.rx, ry: m.ry ?? m.rx * 0.65 };
  }
  return { cx: 400, cy: 700, rx: 70, ry: 90 };
}

/** Pixel layout for a zoomed, clipped atlas region (same math as PathwayAtlasZoom). */
export function getPathwayZoomLayout(
  source: OrganKey,
  target: OrganKey | null,
  viewW: number,
  viewH: number,
  /** Pixels per atlas X/Y unit from letterboxed layout (drawW/VIEW_W, drawH/VIEW_H). */
  atlasUnitX?: number,
  atlasUnitY?: number,
): {
  focusX: number;
  focusY: number;
  zoom: number;
  lineFrom: { x: number; y: number };
  lineTo: { x: number; y: number };
} {
  const a = getOrganBox(source);
  const b = target ? getOrganBox(target) : a;
  const pad = 72;
  const minX = Math.min(a.cx - a.rx, b.cx - b.rx) - pad;
  const maxX = Math.max(a.cx + a.rx, b.cx + b.rx) + pad;
  const minY = Math.min(a.cy - a.ry, b.cy - b.ry) - pad;
  const maxY = Math.max(a.cy + a.ry, b.cy + b.ry) + pad;
  const bw = Math.max(120, maxX - minX);
  const bh = Math.max(160, maxY - minY);
  const focusX = (minX + maxX) / 2;
  const focusY = (minY + maxY) / 2;
  const ux = atlasUnitX ?? viewW / VIEW_W;
  const uy = atlasUnitY ?? viewH / VIEW_H;
  const zoomW = (0.84 * viewW) / (bw * ux);
  const zoomH = (0.84 * viewH) / (bh * uy);
  let zoom = Math.min(zoomW, zoomH);
  zoom = Math.min(Math.max(zoom, 1.15), 3.1);
  return {
    focusX,
    focusY,
    zoom,
    lineFrom: { x: a.cx, y: a.cy },
    lineTo: { x: b.cx, y: b.cy },
  };
}

export { VIEW_W as PATHWAY_VIEW_W, VIEW_H as PATHWAY_VIEW_H };
