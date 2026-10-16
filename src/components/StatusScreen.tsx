import Link from "next/link";

interface Props {
  title: React.ReactNode;
  body?: React.ReactNode;
  children?: React.ReactNode;
  /** 홈으로 가는 링크를 붙인다 */
  home?: boolean;
}

/** 불러오는 중 / 없음 / 참여 확인처럼 한 가지만 말하는 전체 화면 */
export default function StatusScreen({ title, body, children, home }: Props) {
  return (
    <main className="flex min-h-dvh items-end p-4 sm:items-center sm:justify-center">
      <div className="panel rise w-full max-w-md p-8">
        <p className="reveal text-3xl leading-tight font-bold tracking-tight">
          <span>{title}</span>
        </p>
        {body && <p className="mt-3 text-muted">{body}</p>}
        {children}
        {home && (
          <Link href="/" className="btn btn-soft mt-6">
            홈으로
          </Link>
        )}
      </div>
    </main>
  );
}

export function Loading() {
  return (
    <p className="py-24 text-center text-sm text-muted" role="status">
      불러오는 중
    </p>
  );
}
