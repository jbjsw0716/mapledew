// 서비스 홈으로 이동하는 공통 로고를 표시한다.
export function Brand() {
  return (
    <a className="brand" href="/" aria-label="MapleDew 서비스 홈">
      <span className="brand-lockup"><img src="/brand/mapledew-wordmark.webp" alt="MapleDew" width="720" height="153" /></span>
    </a>
  );
}
export function MapleMark({ size = 24, className = '' }) {
  return <img className={`maple-mark ${className}`} src="/brand/mapledew-leaf.png" alt="" width={size} height={size} />;
}

