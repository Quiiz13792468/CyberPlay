/** layout과 달리 라우트가 바뀔 때마다 새로 마운트되어 진입 애니메이션이 다시 재생된다 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
