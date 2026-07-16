/** 닉네임+PIN을 SHA-256으로 해시한다. 해시는 클라이언트에서 계산되어 DB에는 원문 PIN이 저장되지 않는다. */
export async function hashPin(name: string, pin: string): Promise<string> {
  const data = new TextEncoder().encode(`cyberplay:${name}:${pin}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}
