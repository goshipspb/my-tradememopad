// 매수 당시 감정 코드 목록.
// 이 배열 하나에 값을 추가/삭제하면 드롭다운 선택지, 입력 검증(Zod),
// 목록 화면의 배지가 전부 자동으로 따라온다.
export const EMOTIONS = ['CONVICTION', 'FOMO', 'IMPULSE'] as const

export type Emotion = (typeof EMOTIONS)[number]

// DB에는 영어 코드로 저장하고, 화면에는 이 한글 라벨을 보여준다.
// 라벨 문구를 바꾸고 싶을 때 이미 저장된 데이터는 건드릴 필요가 없다.
export const EMOTION_LABELS: Record<Emotion, string> = {
  CONVICTION: '확신',
  FOMO: '포모',
  IMPULSE: '무지성',
}

// 목록 화면에서 감정 배지 색을 구분하기 위한 Tailwind 클래스.
// 무지성(IMPULSE)은 보라색으로 눈에 띄게 하되, 손익 표시에 쓰는 빨강/파랑과는
// 겹치지 않게 해서 "감정 배지"와 "수익/손실 색"을 헷갈리지 않도록 한다.
export const EMOTION_BADGE_CLASS: Record<Emotion, string> = {
  CONVICTION:
    'bg-blue-100 text-blue-700 hover:bg-blue-100 dark:bg-blue-500/20 dark:text-blue-300 dark:hover:bg-blue-500/20',
  FOMO: 'bg-orange-100 text-orange-700 hover:bg-orange-100 dark:bg-orange-500/20 dark:text-orange-300 dark:hover:bg-orange-500/20',
  IMPULSE:
    'bg-violet-100 text-violet-700 hover:bg-violet-100 dark:bg-violet-500/20 dark:text-violet-300 dark:hover:bg-violet-500/20',
}
