export type Hub = { x: number; y: number; scale: number };
export type Box = { left: number; top?: number; bottom?: number; width: number; maxHeight: number };
export type Placement =
  | { mode: "float"; hub: Hub; box: Box; origin: string }
  | { mode: "sheet"; hub: Hub };

export const BREAKPOINTS = { tablet: 768, desktop: 1024 };
export const IDLE_HUB: Hub = { x: 0, y: 0, scale: 1 };

type Input = {
  vw: number;
  vh: number;
  /** The orbit region in viewport coordinates. */
  region: { left: number; top: number; width: number; height: number };
  /** Horizontal radius of the orbit (unscaled). */
  rx: number;
  /** Position of the clicked icon inside the region (unscaled), if known. */
  icon: { x: number; y: number } | null;
  panelWidth: number;
};

const HUB_SCALE = 0.86;
const MASCOT_HALF = 170;
const MIN_POPUP = 340;
const EDGE = 16;

/**
 * Decides where a popup lives and how the hub (mascot + orbit) should move so
 * both stay visible. Wide screens get a floating card beside the icon; tablets
 * and phones get a bottom sheet.
 */
export function computePlacement({ vw, vh, region, rx, icon, panelWidth }: Input): Placement {
  if (vw < BREAKPOINTS.tablet) return { mode: "sheet", hub: IDLE_HUB };

  if (vw < BREAKPOINTS.desktop) {
    const freeBottom = vh * 0.46;
    const scale = Math.max(0.45, Math.min(0.7, (freeBottom - 56) / region.height));
    const targetY = 56 + (freeBottom - 56) / 2;
    return { mode: "sheet", hub: { x: 0, y: targetY - (region.top + region.height / 2), scale } };
  }

  const k = HUB_SCALE;
  const cx = region.left + region.width / 2;
  const cy = region.top + region.height / 2;
  const dx = icon ? icon.x - region.width / 2 : 1;
  const dy = icon ? icon.y - region.height / 2 : 0;
  const right = dx >= 0;

  const inner = Math.max(Math.abs(dx) * k + 52, MASCOT_HALF * k + 28);
  const hubHalf = rx * k + 44;
  let width = Math.min(panelWidth, vw - EDGE * 2);

  // Solve for the hub centre so [hub | popup] fits on screen.
  let hubX = cx;
  if (right) {
    hubX = Math.min(cx, vw - EDGE - width - inner);
    hubX = Math.max(hubX, hubHalf);
    width = Math.max(MIN_POPUP, Math.min(width, vw - EDGE - (hubX + inner)));
  } else {
    hubX = Math.max(cx, EDGE + width + inner);
    hubX = Math.min(hubX, vw - hubHalf);
    width = Math.max(MIN_POPUP, Math.min(width, hubX - inner - EDGE));
  }

  const left = right ? Math.min(hubX + inner, vw - EDGE - width) : Math.max(hubX - inner - width, EDGE);
  const iconY = cy + dy * k;

  const maxCap = 720;
  let box: Box;
  let originY: string;
  if (iconY <= vh / 2) {
    const top = Math.min(Math.max(72, iconY - 40), vh * 0.2);
    box = { left, top, width, maxHeight: Math.min(maxCap, vh - top - EDGE) };
    originY = `${Math.max(24, iconY - top)}px`;
  } else {
    const edge = Math.max(Math.min(vh - EDGE, iconY + 40), vh * 0.8);
    box = { left, bottom: vh - edge, width, maxHeight: Math.min(maxCap, edge - 72) };
    originY = `calc(100% - ${Math.max(24, edge - iconY)}px)`;
  }

  return {
    mode: "float",
    hub: { x: hubX - cx, y: 0, scale: k },
    box,
    origin: `${right ? "0%" : "100%"} ${originY}`,
  };
}
