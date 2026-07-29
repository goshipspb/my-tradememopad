import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
import { calcProfit } from '@/lib/calc'
import { formatCurrency, formatDate, formatPercent } from '@/lib/format'
import { prisma } from '@/lib/prisma'

export default async function Home() {
  const trades = await prisma.trade.findMany({
    orderBy: { buyDate: 'desc' },
  })

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold">주식매매일지</h1>
        <Button render={<Link href="/trades/new" />} nativeButton={false}>
          새 기록
        </Button>
      </div>

      {trades.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">
          아직 등록된 매매 기록이 없어요. &quot;새 기록&quot; 버튼으로 첫 기록을
          남겨보세요.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>종목명</TableHead>
                <TableHead>수량</TableHead>
                <TableHead>매수가</TableHead>
                <TableHead>매도가</TableHead>
                <TableHead>감정</TableHead>
                <TableHead>수익금</TableHead>
                <TableHead>수익률</TableHead>
                <TableHead className="text-right">관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trades.map((trade) => {
                const profit = calcProfit({
                  quantity: trade.quantity,
                  buyPrice: trade.buyPrice,
                  sellPrice: trade.sellPrice,
                })
                const emotion = trade.emotion as Emotion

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
                    <TableCell
                      className={
                        profit.profitAmount === null
                          ? 'text-muted-foreground'
                          : profit.profitAmount >= 0
                            ? 'text-red-600'
                            : 'text-blue-600'
                      }
                    >
                      {profit.profitAmount === null
                        ? '-'
                        : formatCurrency(profit.profitAmount)}
                    </TableCell>
                    <TableCell
                      className={
                        profit.profitRate === null
                          ? 'text-muted-foreground'
                          : profit.profitRate >= 0
                            ? 'text-red-600'
                            : 'text-blue-600'
                      }
                    >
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
      )}
    </main>
  )
}
