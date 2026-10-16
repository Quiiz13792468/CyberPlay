"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import NicknameGate from "@/components/NicknameGate";
import SetupNotice from "@/components/SetupNotice";
import StatusScreen, { Loading } from "@/components/StatusScreen";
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
      .catch(() => setError("모임에 들어가지 못했어요. 잠시 후 다시 시도해주세요."));
  }, [member, group, router]);

  if (!isSupabaseConfigured) return <SetupNotice />;
  if (!loaded || group === "loading") return <Loading />;

  if (!group) {
    return (
      <StatusScreen
        title="초대 링크가 맞지 않아요"
        body="링크를 보낸 친구에게 다시 확인해보세요."
        home
      />
    );
  }

  if (!member) {
    return <NicknameGate onSubmit={register} subtitle={`${group.name} 모임에 초대받았어요.`} />;
  }

  return error ? (
    <StatusScreen title="문제가 생겼어요" body={error} home />
  ) : (
    <StatusScreen title={`${group.name} 들어가는 중`} />
  );
}
