/**
 * 사진을 브라우저에서 줄여 WebP로 만든다. 서버와 DB에 올라가는 용량을 줄이려고
 * 원본(수 MB)을 그대로 보내지 않는다. square면 가운데를 정사각형으로 잘라낸다(프로필용).
 */
export async function resizeImage(
  file: File,
  maxSide: number,
  { square = false, quality = 0.8 }: { square?: boolean; quality?: number } = {}
): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  let sx = 0;
  let sy = 0;
  let sw = bitmap.width;
  let sh = bitmap.height;
  if (square) {
    const side = Math.min(sw, sh);
    sx = (sw - side) / 2;
    sy = (sh - side) / 2;
    sw = sh = side;
  }
  const scale = Math.min(1, maxSide / Math.max(sw, sh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);
  canvas.getContext("2d")?.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const toBlob = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  // WebP를 못 만드는 브라우저(일부 Safari)는 PNG로 돌아오므로 JPEG로 다시 만든다
  const webp = await toBlob("image/webp");
  const blob = webp?.type === "image/webp" ? webp : await toBlob("image/jpeg");
  if (!blob) throw new Error("사진을 변환하지 못했습니다.");
  return blob;
}
