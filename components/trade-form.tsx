'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { EMOTIONS, EMOTION_LABELS } from '@/lib/constants'
import { tradeSchema } from '@/lib/schemas'
import type { ActionResult } from '@/app/trades/actions'

// 폼 입력값은 <input>이 다루는 값 그대로 전부 문자열로 둔다.
// 숫자로 바꾸는 검증(tradeSchema)은 서버와 똑같은 규칙을 쓰기 위해
// 제출할 때 한 번에 실행한다 (아래 onSubmit 참고).
type FormValues = {
  symbol: string
  quantity: string
  buyPrice: string
  buyDate: string
  sellPrice: string
  sellDate: string
  emotion: string
  memo: string
}

type TradeFormProps = {
  action: (formData: FormData) => Promise<ActionResult>
  defaultValues?: Partial<FormValues>
  submitLabel: string
}

export function TradeForm({
  action,
  defaultValues,
  submitLabel,
}: TradeFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [rootError, setRootError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    setError,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      symbol: '',
      quantity: '',
      buyPrice: '',
      buyDate: '',
      sellPrice: '',
      sellDate: '',
      emotion: '',
      memo: '',
      ...defaultValues,
    },
  })

  // "매도 완료" 체크를 해제하면 매도가/매도일 입력란을 아예 숨겨서,
  // 매도가만 적고 매도일을 깜빡하는 실수를 애초에 만들지 않는다.
  const [isSold, setIsSold] = useState(Boolean(defaultValues?.sellPrice))

  function handleSoldToggle(checked: boolean) {
    setIsSold(checked)
    if (!checked) {
      setValue('sellPrice', '', { shouldDirty: true })
      setValue('sellDate', '', { shouldDirty: true })
    }
  }

  async function onSubmit(values: FormValues) {
    setRootError(null)

    // tradeSchema만으로는 "매도가/매도일 자체를 안 적은 경우"까지는 못 걸러낸다
    // (둘 다 비어 있으면 "보유 중"으로도 유효하기 때문). 그래서 "매도 완료"를
    // 체크했는데 값을 안 채운 경우는 여기서 별도로 막는다.
    if (isSold && (!values.sellPrice || !values.sellDate)) {
      if (!values.sellPrice) {
        setError('sellPrice', { message: '매도 완료 시 매도가를 입력해 주세요.' })
      }
      if (!values.sellDate) {
        setError('sellDate', { message: '매도 완료 시 매도일을 입력해 주세요.' })
      }
      return
    }

    // 화면 폼과 서버 액션이 같은 tradeSchema를 쓰기 때문에,
    // 여기서 미리 걸러지는 오류와 서버에서 걸러지는 오류가 항상 같다.
    const parsed = tradeSchema.safeParse(values)
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FormValues
        setError(field, { message: issue.message })
      }
      return
    }

    setIsSubmitting(true)
    const formData = new FormData()
    for (const [key, value] of Object.entries(values)) {
      formData.set(key, value)
    }

    const result = await action(formData)
    setIsSubmitting(false)

    if (!result.success) {
      setRootError(result.error)
      return
    }

    router.push('/')
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="symbol">종목명</Label>
          <Input
            id="symbol"
            placeholder="예: 삼성전자"
            {...register('symbol')}
          />
          {errors.symbol && (
            <p className="text-sm text-red-600">{errors.symbol.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="quantity">수량(주)</Label>
          <Input
            id="quantity"
            type="number"
            onWheel={(event) => event.currentTarget.blur()}
            {...register('quantity')}
          />
          {errors.quantity && (
            <p className="text-sm text-red-600">{errors.quantity.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="buyPrice">매수가(1주당)</Label>
          <Input
            id="buyPrice"
            type="number"
            step="0.01"
            onWheel={(event) => event.currentTarget.blur()}
            {...register('buyPrice')}
          />
          {errors.buyPrice && (
            <p className="text-sm text-red-600">{errors.buyPrice.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="buyDate">매수일</Label>
          <Input id="buyDate" type="date" {...register('buyDate')} />
          {errors.buyDate && (
            <p className="text-sm text-red-600">{errors.buyDate.message}</p>
          )}
        </div>

        <div className="flex items-center gap-2 sm:col-span-2">
          <input
            id="isSold"
            type="checkbox"
            className="size-4 rounded border-border"
            checked={isSold}
            onChange={(event) => handleSoldToggle(event.target.checked)}
          />
          <Label htmlFor="isSold" className="font-normal">
            매도 완료 (체크 해제 시 보유 중으로 기록돼요)
          </Label>
        </div>

        {isSold && (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="sellPrice">매도가(1주당)</Label>
              <Input
                id="sellPrice"
                type="number"
                step="0.01"
                onWheel={(event) => event.currentTarget.blur()}
                {...register('sellPrice')}
              />
              {errors.sellPrice && (
                <p className="text-sm text-red-600">
                  {errors.sellPrice.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sellDate">매도일</Label>
              <Input id="sellDate" type="date" {...register('sellDate')} />
              {errors.sellDate && (
                <p className="text-sm text-red-600">
                  {errors.sellDate.message}
                </p>
              )}
            </div>
          </>
        )}

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="emotion">매수 당시 감정</Label>
          <Controller
            control={control}
            name="emotion"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="emotion" className="w-full">
                  <SelectValue placeholder="감정을 선택해 주세요" />
                </SelectTrigger>
                <SelectContent>
                  {EMOTIONS.map((emotion) => (
                    <SelectItem key={emotion} value={emotion}>
                      {EMOTION_LABELS[emotion]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.emotion && (
            <p className="text-sm text-red-600">{errors.emotion.message}</p>
          )}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="memo">메모 (매매 이유 / 복기)</Label>
          <Textarea id="memo" rows={4} {...register('memo')} />
        </div>
      </div>

      {rootError && <p className="text-sm text-red-600">{rootError}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? '저장 중...' : submitLabel}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            if (isDirty && !window.confirm('작성한 내용이 사라져요. 취소할까요?')) {
              return
            }
            router.push('/')
          }}
        >
          취소
        </Button>
      </div>
    </form>
  )
}
