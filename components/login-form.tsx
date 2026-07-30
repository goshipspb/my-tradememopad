import Link from 'next/link'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

// UI만 담당하는 폼입니다. 실제 로그인 요청(API 연동)은 아직 연결돼 있지 않아요.
// 나중에 인증 로직을 붙일 때는 이 <form>에 onSubmit 핸들러를 추가하면 됩니다.
export function LoginForm() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>로그인</CardTitle>
        <CardDescription>이메일과 비밀번호를 입력해 주세요.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">이메일</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">비밀번호</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>

          {/* 실제 로그인 로직을 붙일 때 type="submit"과 onSubmit 핸들러를 추가하세요.
              지금은 <form>에 onSubmit이 없어서 type="submit"이면 브라우저가 기본 GET
              제출을 실행해 비밀번호가 주소창에 노출되므로 type="button"으로 막아둡니다. */}
          <Button type="button" className="w-full">
            로그인하기
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center">
        {/* TODO: /signup 페이지가 아직 없어서 지금은 클릭하면 404로 이동합니다. */}
        <p className="text-sm text-muted-foreground">
          계정이 없으신가요?{' '}
          <Link
            href="/signup"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            회원가입
          </Link>
        </p>
      </CardFooter>
    </Card>
  )
}
