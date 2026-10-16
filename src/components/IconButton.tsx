"use client";

import { useIconHover, type IconHandle } from "@animateicons/react";

type AnimatedIcon = React.ForwardRefExoticComponent<
  { size?: number; className?: string } & React.RefAttributes<IconHandle>
>;

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: AnimatedIcon;
  /** 화면에 보이는 라벨. 없으면 aria-label로만 쓴다. */
  label?: string;
  variant?: "primary" | "accent" | "soft";
}

/** 버튼에 마우스를 올리면 아이콘이 움직인다 (animateicons) */
export default function IconButton({
  icon: Icon,
  label,
  variant = "soft",
  className = "",
  ...rest
}: Props) {
  const { ref, triggerProps } = useIconHover();
  return (
    <button
      type="button"
      {...rest}
      onMouseEnter={triggerProps.onMouseEnter}
      onMouseLeave={triggerProps.onMouseLeave}
      className={`btn btn-${variant} ${label ? "" : "btn-icon"} ${className}`}
    >
      <Icon ref={ref} size={18} />
      {label && <span>{label}</span>}
    </button>
  );
}
