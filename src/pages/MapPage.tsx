// The map of Faerûn on Toril. The default view is the Faerûn regional plane: the azimuthal equidistant projection
// about the plane's anchor, so distances from the centre read true in miles. The globe and other projections show
// the same data on Toril; switching keeps the scale at the centre (matchZoom).
import { useEffect, useMemo, useRef, useState } from 'react'
import { createProjection, matchZoom, type Camera, type ProjectionId } from '@dajiaohuang/orbcraft'
import type { RegionInfo } from '@dajiaohuang/orbcraft/content'
import { graticule, graticuleLabels } from '@dajiaohuang/orbcraft/guides'
import { createRegionPainter, featurePaths, pointInView, type RegionPainter } from '@dajiaohuang/orbcraft/overlays'
import { register as registerAzimuthalEquidistant } from '@dajiaohuang/orbcraft/projections/azimuthal-equidistant'
import { mountMapView, prepareMapCanvas } from '@dajiaohuang/orbcraft/view'
import type { ContentEntity } from '@dajiaohuang/orbcraft/content'
import { loadOutline, type Outline } from '../content'
import { pick, useLang, useT, type Lang } from '../i18n'
import { Link } from '../link'
import { loadAtlas, type Atlas } from '../map/atlas'
import { FAERUN_ON_TORIL } from '../world/frames'

registerAzimuthalEquidistant()

/** Projections offered; the extended ones are registered when chosen. */
const PROJECTIONS: { id: ProjectionId; en: string; zh: string; load?: () => Promise<{ register(): void }> }[] = [
  { id: 'azimuthal-equidistant', en: 'Faerûn plane (azimuthal equidistant)', zh: '费伦平面（方位等距）' },
  { id: 'orthographic', en: 'Globe of Toril', zh: '托瑞尔球面' },
  { id: 'equal-earth', en: 'Equal Earth', zh: '等地球' },
  { id: 'natural-earth', en: 'Natural Earth', zh: '自然地球' },
  { id: 'mercator', en: 'Mercator', zh: '墨卡托' },
  { id: 'equirectangular', en: 'Plate carrée', zh: '等距圆柱' },
  { id: 'stereographic', en: 'Stereographic', zh: '球极平面', load: () => import('@dajiaohuang/orbcraft/projections/stereographic') },
  { id: 'azimuthal-equal-area', en: 'Azimuthal equal-area', zh: '方位等积', load: () => import('@dajiaohuang/orbcraft/projections/azimuthal-equal-area') },
  { id: 'conic-equidistant', en: 'Conic equidistant', zh: '等距圆锥', load: () => import('@dajiaohuang/orbcraft/projections/conic-equidistant') },
  { id: 'mollweide', en: 'Mollweide', zh: '摩尔威德', load: () => import('@dajiaohuang/orbcraft/projections/mollweide') },
]

// Fills by macro-region (muted, distinct in light and dark), seas in blues.
const GROUP_FILL: Record<string, string> = {
  north: '#c9c2a4', 'sword-coast': '#d7b98e', heartlands: '#b9c79a', 'cold-lands': '#d9dfe4', 'unapproachable-east': '#c7a6a0',
  'old-empires': '#dcc58c', vilhon: '#a9c3a2', 'lands-of-intrigue': '#d6a97f', 'shining-south': '#d8cf93', 'south-shore': '#9fbf8f',
  'far-east': '#cdbb99', isles: '#b5c9a5', seas: '#8fb3cc',
}
const shade = (hex: string, id: string) => {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0
  const k = ((h >>> 0) % 7 - 3) * 6
  const n = parseInt(hex.slice(1), 16)
  const ch = (v: number) => Math.max(0, Math.min(255, v + k)).toString(16).padStart(2, '0')
  return `#${ch(n >> 16)}${ch((n >> 8) & 255)}${ch(n & 255)}`
}

const PLACE_RANK: Record<string, number> = { metropolis: 0, city: 1, fortress: 2, ruin: 2, town: 3, landmark: 3 }
const fitZoom = (width: number, height: number) => Math.max(1.5, Math.min(Math.log2(width * 0.92 / 64), Math.log2(height * 0.92 / 31)))

interface Selection { id: string; kind: 'region' | 'place' }

export default function MapPage() {
  const lang = useLang()
  const t = useT()
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [atlas, setAtlas] = useState<Atlas | null>(null)
  const [outline, setOutline] = useState<Outline | null>(null)
  const [projection, setProjection] = useState<ProjectionId>('azimuthal-equidistant')
  const [selected, setSelected] = useState<Selection | null>(null)
  const [error, setError] = useState<string | null>(null)
  const state = useRef({ lang, projection, selected, hovered: null as string | null, camera: null as Camera | null })
  const view = useRef<ReturnType<typeof mountMapView> | null>(null)
  state.current.lang = lang
  state.current.selected = selected

  useEffect(() => {
    loadAtlas().then(setAtlas, e => setError(String(e)))
    loadOutline().then(setOutline, e => setError(String(e)))
  }, [])

  const painters = useMemo(() => atlas && {
    regions: createRegionPainter(atlas.topology, { layer: 0, detail: atlas.detail }),
    groups: createRegionPainter(atlas.topology, { layer: 1, detail: atlas.detail }),
  }, [atlas])

  const places = useMemo(() => (outline?.pack.entities ?? [])
    .filter(e => e.type in PLACE_RANK && e.places?.[0])
    .map(e => ({ entity: e, position: e.places![0].position as [number, number], rank: PLACE_RANK[e.type] }))
    .sort((a, b) => a.rank - b.rank), [outline])

  useEffect(() => {
    if (!painters || !outline || !host.current || !canvas.current) return
    const groupIds = painters ? (atlas!.topology.layers[1].regions.map(r => r.id)) : []
    const nameOf = (region: RegionInfo, l: Lang) => pick(region.name as { en: string; zh: string }, l)
    const graticuleLines = graticule({ step: [10, 10], precision: 1 })
    let screenPlaces: { id: string; x: number; y: number }[] = []
    let drawn = false
    const mounted = view.current = mountMapView(host.current, {
      input: canvas.current,
      getState: () => {
        const s = state.current
        if (!s.camera) {
          const rect = host.current!.getBoundingClientRect()
          const zoom = fitZoom(rect.width, rect.height)
          const focus = new URLSearchParams(location.search).get('focus')
          const at = focus ? outline?.byId.get(focus)?.places?.[0]?.position : undefined
          s.camera = at ? { longitude: at[0], latitude: at[1], zoom: zoom + 1.4 } : { longitude: FAERUN_ON_TORIL[0], latitude: FAERUN_ON_TORIL[1] - 1, zoom }
        }
        return { camera: s.camera, projection: s.projection, zoomLimits: { min: 0.5, max: 10 } }
      },
      onCameraChange: camera => { state.current.camera = camera },
      render(frame) {
        const s = state.current, p = frame.projection, { width, height } = frame.viewport
        if (!drawn) { drawn = true; performance.mark('map-drawn') }
        const ctx = prepareMapCanvas(canvas.current!, frame)
        const dark = matchMedia('(prefers-color-scheme: dark)').matches
        ctx.fillStyle = dark ? '#101319' : '#e9ecef'
        ctx.fillRect(0, 0, width, height)
        const paths = featurePaths(p)
        ctx.fillStyle = dark ? '#1d2a36' : '#a9c4d8'
        ctx.fill(paths({ type: 'Sphere' }))
        const zoom = frame.camera.zoom
        const detailed = zoom > fitZoom(width, height) + 0.6
        painters.regions.draw(ctx, p, {
          fill: region => shade(GROUP_FILL[String(region.attributes?.group ?? 'seas')] ?? '#ccc', region.id),
          stroke: dark ? '#00000066' : '#5a4a3a55', strokeWidth: 0.7,
          selected: s.selected?.kind === 'region' ? s.selected.id : null, hovered: s.hovered, selectedStroke: '#b8322a',
          label: detailed ? region => nameOf(region, s.lang) : () => null,
          labelMinSize: 46, font: `${s.lang === 'zh' ? 12 : 11}px system-ui, sans-serif`, labelColor: '#2b2118',
        })
        painters.groups.outline(ctx, p, groupIds, { stroke: dark ? '#20160c' : '#4a3a2a', strokeWidth: 1.6 })
        if (!detailed) painters.groups.draw(ctx, p, {
          fill: () => null, strokeWidth: 0, label: region => region.kind === 'water' ? null : nameOf(region, s.lang),
          labelMinSize: 60, font: `600 ${s.lang === 'zh' ? 13 : 12}px system-ui, sans-serif`, labelColor: '#2b2118',
        })
        // Graticule of Toril (body-fixed degrees, editorial placement).
        ctx.strokeStyle = dark ? '#ffffff22' : '#00000022'
        ctx.lineWidth = 0.6
        for (const line of graticuleLines) ctx.stroke(paths(line))
        ctx.fillStyle = dark ? '#cfd6de' : '#3d4650'
        ctx.font = '10px system-ui, sans-serif'
        for (const label of graticuleLabels(graticuleLines, { projection: p, minSpacingPx: 40, meridianLatitude: 12, parallelLongitude: -44 })) {
          const at = p(label.position as [number, number])
          if (at) ctx.fillText(label.text, at[0] + 2, at[1] - 2)
        }
        // Rivers, roads, ranges.
        for (const line of atlas!.lines) {
          ctx.strokeStyle = line.kind === 'river' ? '#3f79a6' : line.kind === 'road' ? '#8a5a2b' : '#6b5440'
          ctx.lineWidth = line.kind === 'range' ? 3 : line.kind === 'road' ? 1.1 : 1.3
          ctx.setLineDash(line.kind === 'road' ? [4, 3] : line.kind === 'range' ? [1, 4] : [])
          ctx.stroke(paths(line.geometry))
        }
        ctx.setLineDash([])
        // Places, most important first; a label is left out where it would cover one placed before.
        const visible = pointInView(p)
        const boxes: number[][] = []
        screenPlaces = []
        ctx.textBaseline = 'middle'
        for (const place of places) {
          if (place.rank > (detailed ? 3 : 1) || !visible(place.position)) continue
          const at = p(place.position)
          if (!at) continue
          const [x, y] = at
          screenPlaces.push({ id: place.entity.id, x, y })
          const sel = s.selected?.id === place.entity.id
          ctx.beginPath()
          ctx.arc(x, y, place.rank === 0 ? 4.2 : place.rank === 3 ? 2.6 : 3.3, 0, Math.PI * 2)
          ctx.fillStyle = sel ? '#b8322a' : place.entity.type === 'ruin' ? '#7d6c5c' : '#1f1a16'
          ctx.fill()
          ctx.strokeStyle = '#fff'
          ctx.lineWidth = 1
          ctx.stroke()
          const text = pick(place.entity.name as { en: string; zh: string }, s.lang)
          ctx.font = `${place.rank === 0 ? '600 ' : ''}${place.rank === 0 ? 12.5 : 11}px system-ui, sans-serif`
          const w = ctx.measureText(text).width, box = [x + 6, y - 7, x + 8 + w, y + 7]
          if (boxes.some(b => b[0] < box[2] && box[0] < b[2] && b[1] < box[3] && box[1] < b[3])) continue
          boxes.push(box)
          ctx.lineWidth = 3
          ctx.strokeStyle = dark ? '#000000aa' : '#ffffffcc'
          ctx.strokeText(text, x + 7, y)
          ctx.fillStyle = dark ? '#f1ece4' : '#1f1a16'
          ctx.fillText(text, x + 7, y)
        }
      },
      onPick: ([x, y]) => {
        const near = screenPlaces.find(place => Math.hypot(place.x - x, place.y - y) < 9)
        if (near) { setSelected({ id: near.id, kind: 'place' }); return }
        const projection = currentProjection()
        const region = projection && painters.regions.pick(projection, [x, y])
        setSelected(region ? { id: region.id, kind: 'region' } : null)
      },
      onHover: pixel => {
        const projection = pixel && currentProjection()
        const id = projection ? painters.regions.pick(projection, pixel!)?.id ?? null : null
        if (id !== state.current.hovered) { state.current.hovered = id; mounted.invalidate() }
      },
    })
    const currentProjection = () => {
      const rect = host.current?.getBoundingClientRect()
      const camera = state.current.camera
      return rect && camera ? createProjection(state.current.projection, camera, { width: rect.width, height: rect.height }) : null
    }
    return () => { mounted.dispose(); view.current = null; (painters as { regions: RegionPainter }).regions.clear() }
  }, [painters, places, atlas, outline])

  useEffect(() => { view.current?.invalidate() }, [lang, selected])
  useEffect(() => {
    const focus = new URLSearchParams(location.search).get('focus')
    if (focus && outline?.byId.has(focus)) setSelected({ id: focus, kind: outline.byId.get(focus)!.type === 'region' || outline.byId.get(focus)!.type === 'sea' ? 'region' : 'place' })
  }, [outline])

  async function chooseProjection(id: ProjectionId) {
    const option = PROJECTIONS.find(p => p.id === id)!
    if (option.load) (await option.load()).register()
    const s = state.current
    if (s.camera) {
      const zoom = matchZoom(s.projection, id, s.camera)
      s.camera = { ...s.camera, zoom }
      view.current?.setCamera(s.camera)
    }
    s.projection = id
    setProjection(id)
    view.current?.invalidate()
  }

  const entity: ContentEntity | undefined = selected ? outline?.byId.get(selected.id) : undefined
  return (
    <div className="map-page">
      <div className="map-host" ref={host}>
        <canvas ref={canvas} tabIndex={0} aria-label={t('Map of Faerûn. Drag to pan, scroll or pinch to zoom, click a region or place.', '费伦地图。拖动平移，滚轮或双指缩放，点击地区或地点。')} />
        {(!atlas || !outline) && !error && <p className="map-wait">{t('Loading the atlas…', '地图载入中…')}</p>}
        {error && <p className="map-wait">{error}</p>}
      </div>
      <div className="map-tools">
        <label>{t('Projection', '投影')}{' '}
          <select value={projection} onChange={event => void chooseProjection(event.target.value as ProjectionId)}>
            {PROJECTIONS.map(p => <option key={p.id} value={p.id}>{lang === 'zh' ? p.zh : p.en}</option>)}
          </select>
        </label>
        <p className="map-note">{t('Borders and positions are the editors’ drawing, not traced from official maps. Placement on Toril and the graticule are editorial.', '边界与位置为编者自绘，非描摹官方地图；在托瑞尔上的定位与经纬网为编者设定。')}</p>
      </div>
      {entity && (
        <aside className="map-card">
          <button className="close" onClick={() => setSelected(null)} aria-label={t('Close', '关闭')}>×</button>
          <h2>{pick(entity.name as { en: string; zh: string }, lang)}</h2>
          <p className="sub">{pick(entity.name as { en: string; zh: string }, lang === 'zh' ? 'en' : 'zh')}</p>
          {entity.summary && <p>{pick(entity.summary as { en: string; zh: string }, lang)}</p>}
          <Link to={`/entries/${entity.id}`}>{t('Read the entry →', '阅读条目 →')}</Link>
        </aside>
      )}
    </div>
  )
}
