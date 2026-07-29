'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { tradeSchema } from '@/lib/schemas'

// 폼에서 넘어오는 값은 전부 문자열이므로, 서버 액션에서 받는 타입도
// FormData 기준으로 느슨하게 잡고 tradeSchema가 실제 형변환/검증을 담당한다.
export type ActionResult = { success: true } | { success: false; error: string }

// 브라우저에서 입력을 아무리 막아도 요청은 조작해서 보낼 수 있으므로,
// 클라이언트 검증과 별개로 서버에서도 반드시 다시 검증한다.
function parseTradeForm(formData: FormData) {
  return tradeSchema.safeParse({
    symbol: formData.get('symbol'),
    quantity: formData.get('quantity'),
    buyPrice: formData.get('buyPrice'),
    buyDate: formData.get('buyDate'),
    sellPrice: formData.get('sellPrice'),
    sellDate: formData.get('sellDate'),
    emotion: formData.get('emotion'),
    memo: formData.get('memo'),
  })
}

export async function createTrade(formData: FormData): Promise<ActionResult> {
  const parsed = parseTradeForm(formData)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message }
  }

  const data = parsed.data
  try {
    await prisma.trade.create({
      data: {
        symbol: data.symbol,
        quantity: data.quantity,
        buyPrice: data.buyPrice,
        buyDate: new Date(data.buyDate),
        sellPrice: data.sellPrice ?? null,
        sellDate: data.sellDate ? new Date(data.sellDate) : null,
        emotion: data.emotion,
        memo: data.memo || null,
      },
    })
  } catch {
    return {
      success: false,
      error: '저장 중 오류가 발생했어요. 다시 시도해 주세요.',
    }
  }

  revalidatePath('/')
  return { success: true }
}

export async function updateTrade(
  id: number,
  formData: FormData
): Promise<ActionResult> {
  const parsed = parseTradeForm(formData)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message }
  }

  const data = parsed.data
  try {
    await prisma.trade.update({
      where: { id },
      data: {
        symbol: data.symbol,
        quantity: data.quantity,
        buyPrice: data.buyPrice,
        buyDate: new Date(data.buyDate),
        sellPrice: data.sellPrice ?? null,
        sellDate: data.sellDate ? new Date(data.sellDate) : null,
        emotion: data.emotion,
        memo: data.memo || null,
      },
    })
  } catch {
    return {
      success: false,
      error: '수정 중 오류가 발생했어요. 다시 시도해 주세요.',
    }
  }

  revalidatePath('/')
  return { success: true }
}

export async function deleteTrade(id: number): Promise<ActionResult> {
  try {
    await prisma.trade.delete({ where: { id } })
  } catch {
    return {
      success: false,
      error: '삭제 중 오류가 발생했어요. 다시 시도해 주세요.',
    }
  }

  // 삭제는 목록 화면(app/page.tsx)의 <form>에서 바로 호출되고,
  // 폼으로 서버 액션을 호출하면 완료 후 Next.js가 알아서 화면을 새로고침해준다.
  // 그래서 여기서는 이동(redirect) 없이 데이터만 최신화하면 된다.
  revalidatePath('/')
  return { success: true }
}
