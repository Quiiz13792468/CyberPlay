interface Props {
  name: string;
  /** 프로필 사진 URL. 없으면 이름 첫 글자 */
  url?: string | null;
  /** 사진이 없을 때의 배경색. 기본은 테마 색 */
  color?: string;
  size?: number;
  className?: string;
}

export default function Avatar({ name, url, color, size = 36, className = "" }: Props) {
  const box = { width: size, height: size, fontSize: size * 0.45 };
  if (url) {
    return (
      // 128px로 줄여 올린 작은 정사각 사진이라 next/image 최적화가 필요 없다
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        className={`shrink-0 rounded-full border-2 border-pencil object-cover ${className}`}
        style={box}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full font-bold ${className}`}
      style={{
        ...box,
        backgroundColor: color ?? "var(--brand)",
        color: color ? "#fff" : "var(--on-brand)",
      }}
    >
      {name.slice(0, 1)}
    </span>
  );
}
