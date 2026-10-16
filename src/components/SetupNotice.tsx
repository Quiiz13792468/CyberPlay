import StatusScreen from "./StatusScreen";

export default function SetupNotice() {
  return (
    <StatusScreen
      title="설정이 필요해요"
      body={
        <>
          프로젝트 루트의 <code>.env.local</code>에 <code>NEXT_PUBLIC_SUPABASE_URL</code>과{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>를 넣어주세요. 자세한 방법은 README.md에
          있어요.
        </>
      }
    />
  );
}
