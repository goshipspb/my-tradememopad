'use client'

import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'

// 삭제처럼 되돌릴 수 없는 서버 액션 폼 제출 버튼에 붙여서 쓴다.
// 확인창에서 취소를 누르면 폼 제출 자체를 막는다.
type ConfirmSubmitButtonProps = ComponentProps<typeof Button> & {
  confirmMessage: string
}

export function ConfirmSubmitButton({
  confirmMessage,
  onClick,
  ...props
}: ConfirmSubmitButtonProps) {
  return (
    <Button
      {...props}
      type="submit"
      onClick={(event) => {
        if (!window.confirm(confirmMessage)) {
          event.preventDefault()
          return
        }
        onClick?.(event)
      }}
    />
  )
}
