import { createContext, useContext } from 'react'
import { localized, type LocalizedText } from '@dajiaohuang/orbcraft/content'

export type Lang = 'zh' | 'en'
export interface Text { en: string; zh: string }
export const LangContext = createContext<Lang>('zh')
export const useLang = () => useContext(LangContext)
/** Text in the reader's language, else English, else the first non-empty text (localized of orbcraft/content). */
export const pick = (text: Partial<Text> | undefined, lang: Lang): string => localized(text as LocalizedText | undefined, lang)
export const useT = () => {
  const lang = useLang()
  return (en: string, zh: string) => (lang === 'zh' ? zh : en)
}

export const NOTICE: Text = {
  en: 'Atlas of Toril is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.',
  zh: '“托瑞尔地图集”为依据《粉丝内容政策》（Fan Content Policy）许可的非官方粉丝内容，未经威世智（Wizards of the Coast）批准或认可。所用材料部分归威世智所有。©Wizards of the Coast LLC。本站非商业、免费访问。',
}
