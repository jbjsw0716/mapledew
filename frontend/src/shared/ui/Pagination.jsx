// 숫자, 이전, 다음 버튼으로 예시 목록의 페이지를 이동한다.
export function Pagination({ page, count, onChange, label, groupSize = count }) {
  if (count < 2) return null;

  const start = Math.floor(page / groupSize) * groupSize;
  const visible = Math.min(count - start, groupSize);

  return (
    <nav className="home-pagination" aria-label={label}>
      <button type="button" disabled={page === 0} onClick={() => onChange(page - 1)}>이전</button>
      {Array.from({ length: visible }, (_, position) => start + position).map((index) => (
        <button type="button" key={index} aria-current={page === index ? 'page' : undefined}
          aria-label={`${index + 1}페이지`} onClick={() => onChange(index)}>{index + 1}</button>
      ))}
      <button type="button" disabled={page === count - 1} onClick={() => onChange(page + 1)}>다음</button>
    </nav>
  );
}
