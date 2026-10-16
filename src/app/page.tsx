"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useIconHover } from "@animateicons/react";
import { ArrowRightIcon, PlusIcon, UserRoundIcon } from "@animateicons/react/lucide";
import AdSlot from "@/components/AdSlot";
import IconButton from "@/components/IconButton";
import NicknameGate from "@/components/NicknameGate";
import SetupNotice from "@/components/SetupNotice";
import { useMyGroups } from "@/features/useGroups";
import type { Group } from "@/types/planner";
import { useMember } from "@/features/useMember";
import { isSupabaseConfigured } from "@/lib/supabase";

/** 초대 링크 전체나 코드만 붙여넣어도 코드만 뽑는다 */
function parseInviteCode(input: string): string {
  const trimmed = input.trim();
  return trimmed.match(/invite\/([^/?#\s]+)/)?.[1] ?? trimmed;
}

export default function HomePage() {
  const router = useRouter();
  const { member, loaded, register, logout } = useMember();
  const { groups, loading, createGroup } = useMyGroups(member?.id);
  const [newName, setNewName] = useState("");
  const [invite, setInvite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isSupabaseConfigured) return <SetupNotice />;
  if (!loaded) return null;
  if (!member) return <NicknameGate onSubmit={register} />;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (name.length < 1 || name.length > 20) {
      setError("모임 이름은 1~20자로 입력해주세요.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const g = await createGroup(name);
      router.push(`/g/${g.id}`);
    } catch {
      setError("모임을 만들지 못했어요. 잠시 후 다시 시도해주세요.");
      setBusy(false);
    }
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const code = parseInviteCode(invite);
    if (code) router.push(`/invite/${encodeURIComponent(code)}`);
  };

  return (
    <div className="mx-auto min-h-dvh max-w-5xl px-4 pb-16 sm:px-8">
      <header className="flex items-center justify-between py-5">
        <span className="text-lg font-bold">CyberPlay</span>
        <IconButton
          icon={UserRoundIcon}
          label={member.name}
          title="닉네임 바꾸기"
          onClick={() => {
            if (window.confirm("닉네임을 바꿀까요? 올린 일정은 그대로 남아요.")) logout();
          }}
        />
      </header>

      <h1 className="mt-8 text-[clamp(2.75rem,8vw,6rem)] leading-[0.95] font-bold tracking-[-0.04em] sm:mt-14">
        <span className="reveal">
          <span>{member.name}님의</span>
        </span>
        <span className="reveal">
          <span style={{ animationDelay: "90ms" }}>
            모임<span className="text-brand">.</span>
          </span>
        </span>
      </h1>

      <section className="mt-10 sm:mt-14" aria-label="내 모임">
        {loading ? (
          <p className="text-muted">불러오는 중</p>
        ) : groups.length === 0 ? (
          <p className="max-w-md text-lg text-muted">
            아직 참여한 모임이 없어요. 아래에서 새로 만들거나 친구에게 받은 초대 링크를 붙여넣어
            보세요.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {groups.map((g, i) => (
              <li key={g.id} className="rise" style={{ animationDelay: `${120 + i * 70}ms` }}>
                <GroupCard group={g} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10 grid gap-3 sm:grid-cols-2">
        <form onSubmit={handleCreate} className="panel flex flex-col gap-3 p-6">
          <h2 className="text-xl font-bold">새 모임 만들기</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="예: 롤 5인방"
              maxLength={20}
              aria-label="모임 이름"
              className="field"
            />
            <IconButton icon={PlusIcon} type="submit" variant="primary" disabled={busy} aria-label="만들기" />
          </div>
          {error && (
            <p className="text-danger" role="alert">
              {error}
            </p>
          )}
        </form>

        <form onSubmit={handleJoin} className="panel flex flex-col gap-3 p-6">
          <h2 className="text-xl font-bold">초대받은 모임 들어가기</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={invite}
              onChange={(e) => setInvite(e.target.value)}
              placeholder="초대 링크나 코드"
              aria-label="초대 링크나 코드"
              className="field"
            />
            <IconButton icon={ArrowRightIcon} type="submit" variant="primary" disabled={!invite.trim()} aria-label="들어가기" />
          </div>
        </form>
      </section>

      <div className="mt-10">
        <AdSlot />
      </div>
    </div>
  );
}

/** 마우스를 올리면 카드가 떠오르고, 화살표 배지가 청록으로 번지며 화살표가 움직인다 */
function GroupCard({ group }: { group: Group }) {
  const { ref, triggerProps } = useIconHover();
  return (
    <Link
      href={`/g/${group.id}`}
      {...triggerProps}
      className="group panel flex items-center gap-4 p-5 transition-[translate,box-shadow,border-color] duration-500 ease-expo hover:-translate-y-1 hover:border-brand/40 hover:shadow-lg active:scale-[0.99] sm:p-7"
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate text-2xl font-bold tracking-tight sm:text-4xl">
          {group.name}
        </span>
        {group.memberCount != null && (
          <span className="mt-1 block text-muted">멤버 {group.memberCount}명</span>
        )}
      </span>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-on-accent/15 bg-accent text-on-accent transition-[background-color,color,scale] duration-500 ease-expo group-hover:scale-110 group-hover:bg-brand group-hover:text-on-brand">
        <ArrowRightIcon ref={ref} size={22} />
      </span>
    </Link>
  );
}
