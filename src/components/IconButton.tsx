"use client";

import { useIconHover, type IconHandle } from "@animateicons/react";

export type AnimatedIcon = React.ForwardRefExoticComponent<
  { size?: number; className?: string } & React.RefAttributes<IconHandle>
>;

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: AnimatedIcon;
  /** 화면에 보이는 라벨. 없으면 aria-label로만 쓴다. */
  label?: string;
  variant?: "primary" | "accent" | "soft" | "ghost";
}

/**
 * 마우스를 올리면 배경이 번지고(Dot Bloom) 라벨이 굴러 바뀌며(Slide Arrow) 아이콘이 움직인다.
 * 터치 화면엔 hover가 없으니 누르는 순간에도 아이콘을 움직인다.
 */
export default function IconButton({
  icon: Icon,
  label,
  variant = "soft",
  className = "",
  onPointerDown,
  ...rest
}: Props) {
  const { ref, triggerProps } = useIconHover();
  return (
    <button
      type="button"
      {...rest}
      onMouseEnter={triggerProps.onMouseEnter}
      onMouseLeave={triggerProps.onMouseLeave}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") ref.current?.startAnimation();
        onPointerDown?.(e);
      }}
      className={`btn btn-${variant} ${label ? "" : "btn-icon"} ${className}`}
    >
      {variant !== "ghost" && <span className="bloom" aria-hidden />}
      <Icon ref={ref} size={18} />
      {label && <RollLabel>{label}</RollLabel>}
    </button>
  );
}

/** 같은 글자를 두 줄 겹쳐 두고 hover 때 위로 굴린다 */
export function RollLabel({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden>{children}</span>
    </span>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: string;
  variant?: "primary" | "accent" | "soft";
}

/** 아이콘 없는 글자 버튼. 번짐과 구르는 라벨은 IconButton과 같다 */
export function Button({ children, variant = "soft", className = "", ...rest }: ButtonProps) {
  return (
    <button type="button" {...rest} className={`btn btn-${variant} ${className}`}>
      <span className="bloom" aria-hidden />
      <RollLabel>{children}</RollLabel>
    </button>
  );
}
