"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useIconHover } from "@animateicons/react";
import { ArrowRightIcon, PlusIcon, UsersIcon } from "@animateicons/react/lucide";
import AdSlot from "@/components/AdSlot";
import UsageStats from "@/components/UsageStats";
import IconButton from "@/components/IconButton";
import MyCalendar from "@/components/MyCalendar";
import NicknameGate from "@/components/NicknameGate";
import ProfileButton from "@/components/ProfileButton";
import ProfileModal from "@/components/ProfileModal";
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
  const { member, loaded, register, logout, updateAvatar } = useMember();
  const { groups, loading, createGroup } = useMyGroups(member?.id);
  const [newName, setNewName] = useState("");
  const [invite, setInvite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showProfile, setShowProfile] = useState(false);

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
        <span className="text-2xl font-bold">CyberPlay</span>
        <ProfileButton member={member} onClick={() => setShowProfile(true)} />
      </header>

      <section className="stagger mt-4 grid gap-3 sm:grid-cols-2">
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

      {groups.length > 0 && (
        <div className="rise mt-6">
          <MyCalendar memberId={member.id} groups={groups} />
        </div>
      )}

      <section className="mt-8" aria-label="내 모임">
        {loading ? (
          <ul className="grid grid-cols-2 gap-3" aria-hidden>
            {[0, 1].map((i) => (
              <li key={i} className="skeleton h-28 rounded-[28px]" />
            ))}
          </ul>
        ) : groups.length === 0 ? (
          <p className="rise max-w-md text-lg text-muted">
            아직 참여한 모임이 없어요. 위에서 새로 만들거나 친구에게 받은 초대 링크를 붙여넣어
            보세요.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3">
            {groups.map((g, i) => (
              <li key={g.id} className="rise min-w-0" style={{ animationDelay: `${120 + i * 70}ms` }}>
                <GroupCard group={g} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <UsageStats />

      <div className="mt-10">
        <AdSlot />
      </div>

      {showProfile && (
        <ProfileModal
          member={member}
          onUpdateAvatar={updateAvatar}
          onLogout={logout}
          onClose={() => setShowProfile(false)}
        />
      )}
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
      className="group panel flex h-full items-center gap-3 p-4 transition-[translate,box-shadow,border-color] duration-500 ease-expo hover:-translate-y-1 hover:border-brand/40 hover:shadow-lg active:scale-[0.99] sm:gap-4 sm:p-6"
    >
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 block break-keep text-xl leading-tight font-bold tracking-tight sm:text-3xl">
          {group.name}
        </span>
        {group.memberCount != null && (
          <span
            className="mt-1 inline-flex items-center gap-1 text-muted"
            title={`멤버 ${group.memberCount}명`}
            aria-label={`멤버 ${group.memberCount}명`}
          >
            <UsersIcon size={18} />
            {group.memberCount}
          </span>
        )}
      </span>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border sm:h-12 sm:w-12 border-on-accent/15 bg-accent text-on-accent transition-[background-color,color,scale] duration-500 ease-expo group-hover:scale-110 group-hover:bg-brand group-hover:text-on-brand">
        <ArrowRightIcon ref={ref} size={22} />
      </span>
    </Link>
  );
}
