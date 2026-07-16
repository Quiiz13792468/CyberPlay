"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import NicknameGate from "@/components/NicknameGate";
import SetupNotice from "@/components/SetupNotice";
import { fetchGroupByCode, joinGroup } from "@/features/useGroups";
import { useMember } from "@/features/useMember";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { Group } from "@/types/planner";

export default function InvitePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const router = useRouter();
  const { member, loaded, register } = useMember();
  const [group, setGroup] = useState<Group | null | "loading">("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetchGroupByCode(code).then(setGroup);
  }, [code]);

  // 멤버와 모임이 준비되면 자동 참여 후 달력으로 이동
  useEffect(() => {
    if (!member || group === "loading" || !group) return;
    joinGroup(group.id, member.id)
      .then(() => router.replace(`/g/${group.id}`))
      .catch(() => setError("모임 참여에 실패했어요. 잠시 후 다시 시도해주세요."));
  }, [member, group, router]);

  if (!isSupabaseConfigured) return <SetupNotice />;
  if (!loaded || group === "loading") {
    return <p className="py-20 text-center text-sm text-slate-400">불러오는 중...</p>;
  }

  if (!group) {
    return (
      <main className="flex min-h-dvh items-center justify-center p-6">
        <div className="max-w-sm rounded-2xl bg-white p-8 text-center shadow-lg">
          <p className="font-semibold">유효하지 않은 초대 링크예요.</p>
          <p className="mt-2 text-sm text-slate-500">링크를 다시 확인해달라고 요청해보세요.</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            홈으로 이동
          </Link>
        </div>
      </main>
    );
  }

  if (!member) {
    return (
      <NicknameGate
        onSubmit={register}
        subtitle={`"${group.name}" 모임에 초대받았어요!`}
      />
    );
  }

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <div className="max-w-sm rounded-2xl bg-white p-8 text-center shadow-lg">
        {error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : (
          <p className="text-sm text-slate-500">
            <span className="font-semibold text-slate-800">{group.name}</span> 모임에 참여하는
            중...
          </p>
        )}
      </div>
    </main>
  );
}
