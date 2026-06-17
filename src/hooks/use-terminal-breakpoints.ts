import { useMemo } from 'react'
import { useTerminalDimensions } from '@opentui/react'

const WIDTH_BREAKPOINTS = { narrow: 60, medium: 100 } as const
const HEIGHT_BREAKPOINTS = { verySmall: 15, small: 20, medium: 25 } as const

export interface TerminalBreakpoints {
  width: number
  height: number
  // Width
  isNarrow: boolean   // < 60 cols
  isMediumWidth: boolean // 60-99
  isWide: boolean     // >= 100
  // Height
  isVerySmall: boolean // < 15 rows
  isSmall: boolean    // 15-19
  isMedium: boolean   // 20-24
  isLarge: boolean    // >= 25
}

export function useTerminalBreakpoints(): TerminalBreakpoints {
  const { width, height } = useTerminalDimensions()
  const w = width ?? 80
  const h = height ?? 24

  return useMemo(() => ({
    width: w,
    height: h,
    isNarrow: w < WIDTH_BREAKPOINTS.narrow,
    isMediumWidth: w >= WIDTH_BREAKPOINTS.narrow && w < WIDTH_BREAKPOINTS.medium,
    isWide: w >= WIDTH_BREAKPOINTS.medium,
    isVerySmall: h < HEIGHT_BREAKPOINTS.verySmall,
    isSmall: h >= HEIGHT_BREAKPOINTS.verySmall && h < HEIGHT_BREAKPOINTS.small,
    isMedium: h >= HEIGHT_BREAKPOINTS.small && h < HEIGHT_BREAKPOINTS.medium,
    isLarge: h >= HEIGHT_BREAKPOINTS.medium,
  }), [w, h])
}
