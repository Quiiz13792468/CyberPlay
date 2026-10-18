"use client";

import { useEffect, useRef } from "react";
import { XIcon } from "@animateicons/react/lucide";
import IconButton from "./IconButton";

interface Props {
  title: string;
  subtitle?: string;
  onClose: () => void;
  /** 모바일에서 화면 높이를 꽉 채운다. 끌어내리는 손잡이 막대는 없다 */
  tall?: boolean;
  /** 제목 줄 오른쪽 끝에 닫기 아이콘 버튼 */
  closeIcon?: boolean;
  children: React.ReactNode;
}

/** 네이티브 <dialog> 시트. Esc와 배경 클릭으로 닫히고 포커스 가둠은 브라우저가 처리한다. */
export default function Sheet({ title, subtitle, onClose, tall, closeIcon, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`sheet ${tall ? "sheet-tall" : ""}`}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
    >
      <div
        className={`overflow-y-auto overscroll-contain p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-7 ${
          tall
            ? "flex h-full flex-col pt-[max(1.5rem,env(safe-area-inset-top))] sm:max-h-[92dvh]"
            : "max-h-[92dvh]"
        }`}
      >
        {!tall && <div className="mx-auto -mt-2 mb-4 h-1 w-10 rounded-full bg-surface-2 sm:hidden" />}
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
          </div>
          {closeIcon && (
            <IconButton icon={XIcon} aria-label="닫기" onClick={() => ref.current?.close()} />
          )}
        </div>
        {tall ? <div className="flex min-h-0 flex-1 flex-col">{children}</div> : children}
      </div>
    </dialog>
  );
}
