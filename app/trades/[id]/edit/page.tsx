import { notFound, redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ConfirmSubmitButton } from '@/components/confirm-submit-button'
import { TradeForm } from '@/components/trade-form'
import { deleteTrade, updateTrade } from '@/app/trades/actions'
import { prisma } from '@/lib/prisma'
import { toDateInputValue } from '@/lib/format'

type EditTradePageProps = {
  params: Promise<{ id: string }>
}

export default async function EditTradePage({ params }: EditTradePageProps) {
  const { id } = await params
  const tradeId = Number(id)

  const trade = await prisma.trade.findUnique({ where: { id: tradeId } })
  if (!trade) {
    notFound()
  }

  // 이 삭제 버튼은 수정 화면(현재 페이지) 위에 있다.
  // deleteTrade는 목록 새로고침(revalidatePath)까지만 하고 이동은 안 하므로,
  // 여기서 명시적으로 목록('/')으로 돌아가지 않으면 삭제된 기록의 수정 화면에
  // 그대로 남아 "찾을 수 없음" 화면을 보게 된다.
  async function handleDelete() {
    'use server'
    await deleteTrade(trade!.id)
    redirect('/')
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>매매 기록 수정</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <TradeForm
            action={updateTrade.bind(null, trade.id)}
            submitLabel="수정 저장"
            defaultValues={{
              symbol: trade.symbol,
              quantity: String(trade.quantity),
              buyPrice: String(trade.buyPrice),
              buyDate: toDateInputValue(trade.buyDate),
              sellPrice: trade.sellPrice ? String(trade.sellPrice) : '',
              sellDate: toDateInputValue(trade.sellDate),
              emotion: trade.emotion,
              memo: trade.memo ?? '',
            }}
          />

          <form action={handleDelete} className="border-t pt-4">
            <ConfirmSubmitButton
              variant="destructive"
              confirmMessage="정말 이 매매 기록을 삭제할까요? 삭제하면 되돌릴 수 없어요."
            >
              이 기록 삭제
            </ConfirmSubmitButton>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
