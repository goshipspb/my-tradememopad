// 매수가·매도가·수량만 있으면 언제든 다시 계산할 수 있는 값이라
// DB에는 저장하지 않고, 화면에 보여줄 때 이 함수로만 계산한다.
// (DB에 저장해두면 나중에 매도가를 고쳤을 때 수익금이 안 맞는 문제가 생긴다.)

type ProfitInput = {
  quantity: number
  buyPrice: number
  sellPrice: number | null
}

export type ProfitResult = {
  status: 'holding' | 'closed'
  profitAmount: number | null // 수익금 (원)
  profitRate: number | null // 수익률 (%)
}

export function calcProfit({
  quantity,
  buyPrice,
  sellPrice,
}: ProfitInput): ProfitResult {
  // 매도가가 없으면 아직 보유 중인 매매라 계산할 수 없다.
  if (sellPrice === null) {
    return { status: 'holding', profitAmount: null, profitRate: null }
  }

  const profitAmount = (sellPrice - buyPrice) * quantity
  const profitRate = ((sellPrice - buyPrice) / buyPrice) * 100

  return { status: 'closed', profitAmount, profitRate }
}
