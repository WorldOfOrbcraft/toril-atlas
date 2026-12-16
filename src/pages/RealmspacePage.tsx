// Realmspace: the outermost of the three nested frames. The diagram keeps only the order of the bodies from the
// sun; spacing and sizes are ranks, not distances (frame `realmspace`, nature illustrative).
import { useEffect, useState } from 'react'
import { REALMSPACE } from '../../data/realmspace'
import { loadOutline, type Outline } from '../content'
import { pick, useLang, useT } from '../i18n'
import { Link } from '@dajiaohuang/orbcraft/react/shell'
import { navigate } from '@dajiaohuang/orbcraft/react/shell'

const SIZE = 520, C = SIZE / 2, STEP = 27
const COLORS: Record<string, string> = {
  'the-sun': '#f2c14e', anadia: '#c98b5a', coliar: '#d6c08e', toril: '#4f86b8', karpri: '#5fa3a8', chandos: '#5b7fb0',
  glyth: '#8c7aa8', garden: '#6c9b5a', hcatha: '#7aa6c2', selune: '#e8e6df',
}

export default function RealmspacePage() {
  const lang = useLang(), t = useT()
  const [outline, setOutline] = useState<Outline | null>(null)
  useEffect(() => { loadOutline().then(setOutline, () => undefined) }, [])
  const planets = REALMSPACE.filter(b => b.kind === 'planet')
  const name = (id: string) => {
    const body = REALMSPACE.find(b => b.id === id)!
    return lang === 'zh' ? body.zh : body.en
  }
  return (
    <article className="page">
      <h1>{t('Realmspace', '国度空间')}</h1>
      <p className="lede">{t(
        'The atlas nests three frames: Realmspace, the crystal sphere around Toril’s sun; Toril, a globe with body-fixed longitude and latitude; and the Faerûn regional plane, measured in miles from its centre. This diagram shows the outermost frame.',
        '本图集嵌套三层坐标系：国度空间——包裹托瑞尔太阳的水晶天球；托瑞尔——以固连经纬度表示的球体；以及费伦区域平面——以距中心的英里数计量。本图展示最外层。')}</p>
      <div className="realmspace">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={t('Order of the bodies of Realmspace (not to scale)', '国度空间天体次序示意（不按比例）')}>
          <circle cx={C} cy={C} r={C - 6} className="sphere-shell" />
          {planets.map((planet, i) => {
            const r = STEP * planet.orbit + 6, angle = -Math.PI / 2 + i * 0.83
            const x = C + r * Math.cos(angle), y = C + r * Math.sin(angle)
            return (
              <g key={planet.id} className="body" onClick={() => navigate(`/entries/${planet.id}`)}>
                <circle cx={C} cy={C} r={r} className="orbit" />
                <circle cx={x} cy={y} r={planet.id === 'toril' ? 8 : 6} fill={COLORS[planet.id]} />
                {planet.id === 'toril' && <>
                  <circle cx={x} cy={y} r={16} className="orbit" />
                  <circle cx={x + 16} cy={y} r={3} fill={COLORS.selune} />
                  {Array.from({ length: 9 }, (_, k) => <circle key={k} cx={x - 6 + Math.cos(k) * 20} cy={y + 14 + Math.sin(k * 2) * 5} r={1} className="tears" />)}
                </>}
                <text x={x} y={y - 12} textAnchor="middle">{name(planet.id)}</text>
              </g>
            )
          })}
          <circle cx={C} cy={C} r={11} fill={COLORS['the-sun']} />
        </svg>
        <ol className="bodies">
          {REALMSPACE.filter(b => b.kind !== 'sphere').map(body => {
            const entity = outline?.byId.get(body.id)
            return (
              <li key={body.id}>
                <Link to={`/entries/${body.id}`}>{lang === 'zh' ? body.zh : body.en}</Link>
                <span className="sub"> · {lang === 'zh' ? body.en : body.zh}</span>
                {entity?.summary && <p>{pick(entity.summary as { en: string; zh: string }, lang)}</p>}
              </li>
            )
          })}
        </ol>
      </div>
      <p className="note">{t('Order from the Spelljammer material (Realmspace, 1991); distances and sizes are not to scale. Toril’s radius on the globe is an editorial assumption (Earth’s mean radius).',
        '次序依据《魔法太空》资料（Realmspace，1991）；距离与大小不按比例。托瑞尔球面半径为编者假定（取地球平均半径）。')}</p>
    </article>
  )
}
