import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  EMOTION_BADGE_CLASS,
  EMOTION_LABELS,
  type Emotion,
} from '@/lib/constants'
import { calcProfit, profitColorClass } from '@/lib/calc'
import { formatCurrency, formatDate, formatPercent } from '@/lib/format'
import { prisma } from '@/lib/prisma'

type StatusFilter = 'all' | 'holding' | 'closed'

type HomePageProps = {
  searchParams: Promise<{ q?: string; status?: string }>
}

export default async function Home({ searchParams }: HomePageProps) {
  const { q: rawQ = '', status: rawStatus = 'all' } = await searchParams
  const q = rawQ.trim()
  const status: StatusFilter =
    rawStatus === 'holding' || rawStatus === 'closed' ? rawStatus : 'all'

  const trades = await prisma.trade.findMany({
    where: {
      symbol: q ? { contains: q } : undefined,
      sellPrice:
        status === 'holding' ? null : status === 'closed' ? { not: null } : undefined,
    },
    orderBy: { buyDate: 'desc' },
  })

  // 손익 계산과 감정 코드 캐스팅을 한 번만 해두고 모바일 카드/데스크탑 표에서
  // 그대로 재사용한다. (렌더링 갈래마다 따로 계산하면 중복 계산도 생기고,
  // 나중에 계산 방식이 바뀔 때 한쪽만 고치는 실수가 나기 쉽다.)
  const displayTrades = trades.map((trade) => ({
    ...trade,
    profit: calcProfit({
      quantity: trade.quantity,
      buyPrice: trade.buyPrice,
      sellPrice: trade.sellPrice,
    }),
    emotion: trade.emotion as Emotion,
  }))

  // 화면에 보이는(필터링된) 기록 기준으로 요약 통계를 계산한다.
  const closedTrades = displayTrades.filter(
    (trade) => trade.profit.profitAmount !== null
  )
  const totalProfit = closedTrades.reduce(
    (sum, trade) => sum + (trade.profit.profitAmount ?? 0),
    0
  )
  const winCount = closedTrades.filter(
    (trade) => (trade.profit.profitAmount ?? 0) > 0
  ).length
  const winRate =
    closedTrades.length > 0 ? (winCount / closedTrades.length) * 100 : null
  const holdingCount = displayTrades.length - closedTrades.length

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold">주식매매일지</h1>
        <Button render={<Link href="/trades/new" />} nativeButton={false}>
          새 기록
        </Button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card>
          <CardContent className="py-4">
            <p className="text-xs text-muted-foreground">총 손익 (종료된 기록)</p>
            <p className={`text-lg font-semibold ${profitColorClass(totalProfit)}`}>
              {closedTrades.length > 0 ? formatCurrency(totalProfit) : '-'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-xs text-muted-foreground">승률 (종료된 기록)</p>
            <p className="text-lg font-semibold">
              {winRate === null ? '-' : `${winRate.toFixed(1)}%`}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-xs text-muted-foreground">보유 중인 종목</p>
            <p className="text-lg font-semibold">{holdingCount}건</p>
          </CardContent>
        </Card>
      </div>

      <form className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center">
        <Input
          name="q"
          placeholder="종목명으로 검색"
          defaultValue={q}
          className="sm:max-w-xs"
        />
        <select
          name="status"
          defaultValue={status}
          className="h-8 rounded-lg border border-border bg-background px-2.5 text-sm dark:bg-input/30"
        >
          <option value="all">전체</option>
          <option value="holding">보유 중</option>
          <option value="closed">종료</option>
        </select>
        <Button type="submit" variant="outline">
          검색
        </Button>
      </form>

      {trades.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">
          {q || status !== 'all'
            ? '조건에 맞는 매매 기록이 없어요.'
            : '아직 등록된 매매 기록이 없어요. "새 기록" 버튼으로 첫 기록을 남겨보세요.'}
        </p>
      ) : (
        <>
          {/* 모바일: 핵심 정보 위주 카드형 리스트 */}
          <div className="space-y-3 sm:hidden">
            {displayTrades.map((trade) => {
              const { profit, emotion } = trade

              return (
                <Card key={trade.id}>
                  <CardContent className="space-y-2 py-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">{trade.symbol}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(trade.buyDate)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-semibold ${profitColorClass(profit.profitAmount)}`}
                        >
                          {profit.profitAmount === null
                            ? '보유 중'
                            : formatCurrency(profit.profitAmount)}
                        </p>
                        {profit.profitRate !== null && (
                          <p
                            className={`text-xs ${profitColorClass(profit.profitRate)}`}
                          >
                            {formatPercent(profit.profitRate)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Badge className={EMOTION_BADGE_CLASS[emotion]}>
                        {EMOTION_LABELS[emotion]}
                      </Badge>
                    </div>

                    {trade.memo && (
                      <p className="truncate text-sm text-muted-foreground">
                        {trade.memo}
                      </p>
                    )}

                    <Button
                      render={<Link href={`/trades/${trade.id}/edit`} />}
                      nativeButton={false}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      수정
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* 데스크탑: 표 형태 */}
          <div className="hidden overflow-x-auto rounded-md border sm:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>종목명</TableHead>
                  <TableHead>수량</TableHead>
                  <TableHead>매수가</TableHead>
                  <TableHead>매도가</TableHead>
                  <TableHead>감정</TableHead>
                  <TableHead>메모</TableHead>
                  <TableHead>수익금</TableHead>
                  <TableHead>수익률</TableHead>
                  <TableHead className="text-right">관리</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayTrades.map((trade) => {
                  const { profit, emotion } = trade

                  return (
                    <TableRow key={trade.id}>
                      <TableCell className="font-medium">
                        <div>{trade.symbol}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatDate(trade.buyDate)}
                        </div>
                      </TableCell>
                      <TableCell>
                        {trade.quantity.toLocaleString('ko-KR')}
                      </TableCell>
                      <TableCell>
                        {trade.buyPrice.toLocaleString('ko-KR')}원
                      </TableCell>
                      <TableCell>
                        {trade.sellPrice
                          ? `${trade.sellPrice.toLocaleString('ko-KR')}원`
                          : '보유 중'}
                      </TableCell>
                      <TableCell>
                        <Badge className={EMOTION_BADGE_CLASS[emotion]}>
                          {EMOTION_LABELS[emotion]}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-40 truncate text-muted-foreground">
                        {trade.memo || '-'}
                      </TableCell>
                      <TableCell className={profitColorClass(profit.profitAmount)}>
                        {profit.profitAmount === null
                          ? '-'
                          : formatCurrency(profit.profitAmount)}
                      </TableCell>
                      <TableCell className={profitColorClass(profit.profitRate)}>
                        {profit.profitRate === null
                          ? '-'
                          : formatPercent(profit.profitRate)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          render={<Link href={`/trades/${trade.id}/edit`} />}
                          nativeButton={false}
                          variant="outline"
                          size="sm"
                        >
                          수정
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </main>
  )
}
