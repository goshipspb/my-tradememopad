import { z } from 'zod'
import { EMOTIONS } from '@/lib/constants'

// 매매 기록 하나를 등록/수정할 때 쓰는 검증 규칙.
// 화면의 입력 폼과 서버 액션이 이 스키마를 함께 사용해서
// "검증 규칙이 두 군데 따로 존재해 서로 어긋나는" 문제를 막는다.
export const tradeSchema = z
  .object({
    symbol: z.string().trim().min(1, '종목명을 입력해 주세요.'),
    quantity: z.coerce
      .number({ message: '수량은 숫자로 입력해 주세요.' })
      .int('수량은 정수로 입력해 주세요.')
      .positive('수량은 1 이상이어야 해요.'),
    buyPrice: z.coerce
      .number({ message: '매수가는 숫자로 입력해 주세요.' })
      .positive('매수가는 0보다 커야 해요.'),
    buyDate: z.string().min(1, '매수일을 선택해 주세요.'),
    sellPrice: z.coerce
      .number({ message: '매도가는 숫자로 입력해 주세요.' })
      .positive('매도가는 0보다 커야 해요.')
      .optional()
      .or(z.literal('').transform(() => undefined)),
    sellDate: z
      .string()
      .optional()
      .or(z.literal('').transform(() => undefined)),
    // 정해진 3개 값(EMOTIONS)만 통과시킨다.
    // SQLite가 Prisma의 enum 타입을 지원하지 않기 때문에,
    // DB 대신 여기 Zod가 값의 종류를 강제하는 역할을 맡는다.
    emotion: z.enum(EMOTIONS, {
      message: '매수 당시 감정을 선택해 주세요.',
    }),
    memo: z.string().optional(),
  })
  // 매도가를 입력했는데 매도일이 비어 있는 경우처럼
  // 필드 하나만으로는 판단할 수 없는 규칙은 아래에서 함께 검사한다.
  .refine((data) => !(data.sellPrice && !data.sellDate), {
    message: '매도가를 입력했다면 매도일도 함께 입력해 주세요.',
    path: ['sellDate'],
  })

export type TradeInput = z.infer<typeof tradeSchema>
