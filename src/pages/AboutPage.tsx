import { NOTICE, pick, useLang, useT } from '../i18n'

export default function AboutPage() {
  const lang = useLang(), t = useT()
  return (
    <article className="page">
      <h1>{t('About this atlas', '关于本图集')}</h1>
      <p className="lede">{pick(NOTICE, lang)}</p>
      <h2>{t('What is what', '各类内容的性质')}</h2>
      <ul>
        <li>{t('Setting lore (names, histories, the calendar) belongs to Wizards of the Coast; the entries summarise it in the editors’ own words and cite the books it comes from.', '设定内容（名称、历史、历法）归威世智所有；条目由编者以自己的话概述，并注明出处。')}</li>
        <li>{t('The map is the editors’ drawing: coastlines, borders and positions follow published descriptions and are not traced from any official map. Region borders are generated from editor-placed seed points and refined deterministically.', '地图为编者自绘：海岸线、边界和位置依据已出版的描述绘制，未描摹任何官方地图。地区边界由编者放置的种子点生成，并经确定性细化。')}</li>
        <li>{t('Toril’s radius (taken as Earth’s mean radius), Faerûn’s placement on the globe and the graticule are editorial assumptions, not canon.', '托瑞尔半径（取地球平均半径）、费伦在球面上的位置及经纬网均为编者假定，并非官方设定。')}</li>
        <li>{t('The Realmspace diagram keeps only the order of the bodies; it is not to scale.', '国度空间示意图只保留天体次序，不按比例。')}</li>
        <li>{t('Entries were drafted with the help of AI writing tools and checked by the editors; statements the writers were unsure of were left out. Corrections are welcome.', '条目在 AI 写作工具协助下起草，并经编者核对；起草时没有把握的内容已删去。欢迎指正。')}</li>
      </ul>
      <h2>{t('Not included', '未收录的内容')}</h2>
      <p>{t('No official art, logos, fonts, maps, game rules or text are hosted here. The site is free to use, has no advertising and sells nothing.', '本站不托管任何官方美术、标志、字体、地图、游戏规则或原文。本站免费、无广告、不出售任何东西。')}</p>
      <h2>{t('Built with', '技术')}</h2>
      <p>{t('Orbcraft (regions, refinement, topology, encoding, drawing, search, time systems), React and Vite.', 'Orbcraft（分区、细化、拓扑、编码、绘制、搜索、时间系统）、React 与 Vite。')}</p>
    </article>
  )
}
