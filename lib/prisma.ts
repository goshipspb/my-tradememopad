import { PrismaClient } from '@prisma/client'

// 개발 모드에서는 파일이 저장될 때마다 이 모듈이 다시 실행되는데,
// 그때마다 새 PrismaClient를 만들면 DB 연결이 계속 쌓여서 경고가 뜬다.
// 그래서 global 객체에 인스턴스를 하나만 저장해두고 재사용한다.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
