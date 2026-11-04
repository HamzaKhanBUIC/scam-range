import type { Day } from '@/game/types'

export interface WeekSlot {
  time: string
  title: string
  place: string
}

export interface WeekDay {
  day: Day
  name: string
  /** Day of November 2026. */
  date: number
  /** A fictional class or exam so the week feels real. */
  slot: WeekSlot
}

/** Mid-term week at AU: Mon 2 Nov to Fri 6 Nov 2026. */
export const WEEK: WeekDay[] = [
  {
    day: 'Mon',
    name: 'Monday',
    date: 2,
    slot: { time: '9:00', title: 'Calculus mid-term', place: 'Block A' },
  },
  {
    day: 'Tue',
    name: 'Tuesday',
    date: 3,
    slot: { time: '9:00', title: 'Data Structures mid-term', place: 'Block B' },
  },
  {
    day: 'Wed',
    name: 'Wednesday',
    date: 4,
    slot: { time: '8:30', title: 'Digital Logic quiz', place: 'Block C' },
  },
  {
    day: 'Thu',
    name: 'Thursday',
    date: 5,
    slot: { time: '14:00', title: 'Operating Systems mid-term', place: 'Block C' },
  },
  {
    day: 'Fri',
    name: 'Friday',
    date: 6,
    slot: { time: '9:00', title: 'Networks mid-term', place: 'Block B' },
  },
]

/** Second slot on days with no mission. */
export const STUDY: WeekSlot = {
  time: '15:00',
  title: 'Study group',
  place: 'Library, ground floor',
}

export const dayInfo = (d: Day) => WEEK.find((w) => w.day === d) ?? WEEK[0]
