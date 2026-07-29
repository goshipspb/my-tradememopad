import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TradeForm } from '@/components/trade-form'
import { createTrade } from '@/app/trades/actions'

export default function NewTradePage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>새 매매 기록</CardTitle>
        </CardHeader>
        <CardContent>
          <TradeForm action={createTrade} submitLabel="등록" />
        </CardContent>
      </Card>
    </main>
  )
}
