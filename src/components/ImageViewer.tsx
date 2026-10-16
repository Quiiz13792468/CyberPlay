"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  src: string;
  onClose: () => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;
/** 두 번 탭(클릭)하면 이 배율로 확대한다 */
const DOUBLE_TAP_SCALE = 2.5;
const TAP_MOVE_LIMIT = 8;
const TAP_TIME_LIMIT = 300;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * 사이트 안에서 사진을 크게 보는 전체 화면 보기. 새 창을 띄우지 않는다.
 * 핀치와 마우스 휠로 확대, 두 번 탭으로 확대와 원래 크기 전환, 확대 상태에서 끌어서 이동.
 * Esc, 닫기 버튼, 사진 밖 빈 곳을 누르면 닫힌다.
 */
export default function ImageViewer({ src, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  viewRef.current = view;

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; scale: number } | null>(null);
  const tap = useRef({ startX: 0, startY: 0, startAt: 0, lastAt: 0, moved: false });

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  // 마우스 휠 확대. React의 onWheel은 passive라 스크롤을 막을 수 없어서 직접 붙인다.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setView((v) => zoomTo(v, v.scale * Math.exp(-e.deltaY * 0.002)));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const zoomTo = (v: { scale: number; x: number; y: number }, next: number) => {
    const scale = clamp(next, MIN_SCALE, MAX_SCALE);
    // 원래 크기로 돌아오면 이동한 만큼도 되돌린다
    return scale === 1 ? { scale, x: 0, y: 0 } : { ...v, scale };
  };

  const dist = () => {
    const [a, b] = [...pointers.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      pinch.current = { dist: dist(), scale: viewRef.current.scale };
      tap.current.moved = true;
    } else {
      tap.current = { ...tap.current, startX: e.clientX, startY: e.clientY, startAt: Date.now(), moved: false };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.current.size === 2 && pinch.current) {
      const next = pinch.current.scale * (dist() / pinch.current.dist);
      setView((v) => zoomTo(v, next));
      return;
    }
    if (Math.hypot(e.clientX - tap.current.startX, e.clientY - tap.current.startY) > TAP_MOVE_LIMIT) {
      tap.current.moved = true;
    }
    if (viewRef.current.scale > 1) {
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!pointers.current.delete(e.pointerId)) return;
    pinch.current = null;
    const t = tap.current;
    const isTap = !t.moved && Date.now() - t.startAt < TAP_TIME_LIMIT;
    if (!isTap || pointers.current.size > 0) return;
    // 두 번 연달아 탭하면 확대와 원래 크기를 오간다
    if (Date.now() - t.lastAt < TAP_TIME_LIMIT * 1.5) {
      t.lastAt = 0;
      setView((v) => (v.scale > 1 ? { scale: 1, x: 0, y: 0 } : { ...v, scale: DOUBLE_TAP_SCALE }));
    } else {
      t.lastAt = Date.now();
    }
  };

  return (
    <dialog ref={dialogRef} className="viewer" aria-label="사진 크게 보기"
      onClose={(e) => {
        // React는 dialog의 close를 부모 쪽으로도 전달해서, 막지 않으면 바깥 채팅창까지 닫힌다
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        ref={stageRef}
        className="viewer-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={(e) => {
          // 사진 밖 빈 곳을 눌렀을 때만 닫는다(사진 위 탭은 두 번 탭 확대용)
          const r = imgRef.current?.getBoundingClientRect();
          const outside =
            !r || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
          if (outside) dialogRef.current?.close();
        }}
      >
        {/* 올릴 때 이미 줄여 저장한 사진이라 next/image가 필요 없다 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={src}
          alt="올린 사진"
          draggable={false}
          className="viewer-img"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        />
      </div>
      <button
        type="button"
        className="viewer-close"
        aria-label="닫기"
        onClick={() => dialogRef.current?.close()}
      >
        닫기
      </button>
      <p className="viewer-hint" aria-hidden>
        두 번 누르거나 두 손가락으로 벌려서 확대
      </p>
    </dialog>
  );
}
