export type Lang = 'ta' | 'te' | 'en'
export type Genre = 'drama' | 'comedy' | 'romance' | 'thriller' | 'power' | 'grief' | 'classic'

export interface Line {
  /** true when this is the line you perform */
  you: boolean
  /** native script (or English) */
  n: string
  /** romanised, absent for English */
  r?: string
  /** English meaning, absent for English */
  e?: string
  /** the playable action for this line */
  play?: string
}

export interface Script {
  id: string
  lang: Lang
  genre: Genre
  title: string
  roman?: string
  english?: string
  /** given circumstances */
  setup: string
  /** what you want from the other person */
  want: string
  /** what to try the second time around */
  twist: string
  source?: string
  /** screen style, for the English big-scene set */
  style?: string
  /** who you are talking to */
  partner?: string
  lines: Line[]
}
