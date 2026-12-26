/** Recorte das fotos do "Metade código, metade música", em pixels da imagem original. */
export interface Crop {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface Size {
  width: number;
  height: number;
}

/** Largura sobre altura da moldura na landing. */
export const FRAME = 4 / 5;
/** Menos pixels que isso aparece borrado em tela cheia. */
const SHARP_WIDTH = 480;
const MAX_ZOOM = 4;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

/** O maior recorte 4:5 que cabe na foto, no meio. */
export function fullCrop({ width, height }: Size): Crop {
  const w = Math.round(Math.min(width, height * FRAME));
  const h = Math.min(height, Math.round(w / FRAME));
  return { x: Math.round((width - w) / 2), y: Math.round((height - h) / 2), width: w, height: h };
}

/** Até onde dá para aproximar sem perder nitidez. */
export const maxZoom = (size: Size) => clamp(fullCrop(size).width / SHARP_WIDTH, 1, MAX_ZOOM);
export const zoomOf = (crop: Crop, size: Size) => fullCrop(size).width / crop.width;

/** Desloca o recorte sem sair da foto. */
export const panCrop = (crop: Crop, size: Size, dx: number, dy: number): Crop => ({
  ...crop,
  x: Math.round(clamp(crop.x + dx, 0, size.width - crop.width)),
  y: Math.round(clamp(crop.y + dy, 0, size.height - crop.height)),
});

/** Aproxima ou afasta mantendo o centro. */
export function zoomCrop(crop: Crop, size: Size, zoom: number): Crop {
  const full = fullCrop(size);
  const level = clamp(zoom, 1, maxZoom(size));
  const width = Math.round(full.width / level);
  const height = Math.round(full.height / level);
  return panCrop({ x: crop.x + (crop.width - width) / 2, y: crop.y + (crop.height - height) / 2, width, height }, size, 0, 0);
}
