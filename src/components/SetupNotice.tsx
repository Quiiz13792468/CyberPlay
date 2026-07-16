export default function SetupNotice() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <div className="max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-xl font-bold">⚙️ 설정이 필요해요</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Supabase 환경변수가 설정되지 않았습니다. 프로젝트 루트에{" "}
          <code className="rounded bg-slate-100 px-1">.env.local</code> 파일을 만들고{" "}
          <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
          <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>를
          입력해주세요. 자세한 방법은 README.md를 참고하세요.
        </p>
      </div>
    </main>
  );
}
