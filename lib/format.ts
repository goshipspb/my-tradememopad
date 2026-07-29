// 화면 곳곳에서 금액/날짜 표시 형식이 제각각이 되지 않도록
// 여기 두 함수로만 통일해서 사용한다.

export function formatCurrency(amount: number): string {
  const sign = amount > 0 ? '+' : ''
  return `${sign}${Math.round(amount).toLocaleString('ko-KR')}원`
}

export function formatPercent(rate: number): string {
  const sign = rate > 0 ? '+' : ''
  return `${sign}${rate.toFixed(2)}%`
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

// <input type="date"> 에 넣을 수 있는 YYYY-MM-DD 형태로 변환.
// 수정 화면에서 DB의 DateTime 값을 폼 기본값으로 채울 때 사용.
export function toDateInputValue(date: Date | string | null): string {
  if (!date) return ''
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toISOString().slice(0, 10)
}
