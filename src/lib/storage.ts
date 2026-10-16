import { supabase } from "@/lib/supabase";

/** 줄인 사진을 Storage 버킷에 올리고 공개 URL을 돌려준다. 같은 경로를 덮어쓰지 않도록 호출 쪽에서 유일한 이름을 준다. */
export async function uploadImage(
  bucket: "avatars" | "chat",
  pathWithoutExt: string,
  blob: Blob
): Promise<string> {
  if (!supabase) throw new Error("Supabase가 설정되지 않았습니다.");
  const path = `${pathWithoutExt}.${blob.type === "image/jpeg" ? "jpg" : "webp"}`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
  if (error) throw error;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
