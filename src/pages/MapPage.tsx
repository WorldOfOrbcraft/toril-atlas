import { createDrawMarker } from '@dajiaohuang/orbcraft/view'
// The map of Faerûn on Toril. The default view is the Faerûn regional plane: the azimuthal equidistant projection
// about the plane's anchor, so distances from the centre read true in miles. The globe and other projections show
// the same data on Toril; switching keeps the scale at the centre (matchZoom).
import { useEffect, useMemo, useRef, useState } from 'react'
import { createProjection, matchZoom, type Camera, type ProjectionId } from '@dajiaohuang/orbcraft'
import { type RegionInfo } from '@dajiaohuang/orbcraft/content'
import { graticule } from '@dajiaohuang/orbcraft/guides'
import {
  curvedLineLabelCandidates, drawGlyphs, glyphAdvances, graticuleLabelRequests, layoutLabels, nudgeOffsets, pointLabelCandidates,
  regionLabelAnchors, regionLabelCandidates, type CurvedLabelCandidates, type LabelBox, type LabelRequest,
} from '@dajiaohuang/orbcraft/labels'
import { createRegionPainter, featurePaths, pointInView, type RegionPainter } from '@dajiaohuang/orbcraft/overlays'
import { pickFirst, pointPicker, regionPicker } from '@dajiaohuang/orbcraft/overlays/pick'
import { register as registerAzimuthalEquidistant } from '@dajiaohuang/orbcraft/projections/azimuthal-equidistant'
import {
  azimuthalEqualAreaChoice, azimuthalEquidistantChoice, conicConformalChoice, conicEquidistantChoice, equalEarthChoice,
  equirectangularChoice, mercatorChoice, mollweideChoice, naturalEarthChoice, orthographicChoice, stereographicChoice,
  type ProjectionChoice,
} from '@dajiaohuang/orbcraft/projections/catalog'
import { mountMapView, prepareMapCanvas } from '@dajiaohuang/orbcraft/view'
import type { ContentEntity } from '@dajiaohuang/orbcraft/content'
import { loadOutline, type Outline } from '../content'
import { pick, useLang, useT, type Lang } from '../i18n'
import { Link } from '../link'
import { loadAtlas, type Atlas } from '../map/atlas'
import { FAERUN_ON_TORIL } from '../world/frames'

registerAzimuthalEquidistant()

/**
 * Projections offered, from orbcraft's projection table (0.25.0, ./projections/catalog): names in both languages and
 * loaders that register a catalogue map when chosen. The Faerûn plane and the globe keep the site's own names. Faerûn
 * is a mid-latitude continent running east to west: a conformal conic keeps its local shapes (0.24.0 round).
 */
const PROJECTIONS: { choice: ProjectionChoice; name?: { en: string; zh: string } }[] = [
  { choice: azimuthalEquidistantChoice, name: { en: 'Faerûn plane (azimuthal equidistant)', zh: '费伦平面（方位等距）' } },
  { choice: orthographicChoice, name: { en: 'Globe of Toril', zh: '托瑞尔球面' } },
  ...[equalEarthChoice, naturalEarthChoice, mercatorChoice, equirectangularChoice, stereographicChoice, azimuthalEqualAreaChoice,
    conicEquidistantChoice, conicConformalChoice, mollweideChoice].map(choice => ({ choice })),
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
/** A label of the map: its text and how it is drawn. */
interface MapText { text: string; font: string; color: string; halo?: string; curved?: { glyphs: string[]; along: CurvedLabelCandidates } }
/**
 * Region and macro-region names first (each has only a few anchors inside its region), then places (eight places
 * round each marker, so they make way), then river and range names along their lines, then the graticule; each label
 * takes the cheapest free place.
 */
const LABEL_ORDER = ['region', 'point', 'line', 'graticule']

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
    const [regionLayer, groupLayer] = atlas!.topology.layers
    const groupIds = groupLayer.regions.map(r => r.id)
    const nameOf = (region: RegionInfo, l: Lang) => pick(region.name as { en: string; zh: string }, l)
    const graticuleLines = graticule({ step: [10, 10], precision: 1 })
    // While the camera moves, graticule labels are found on a coarser copy of the lines (about 4x cheaper); the frame
    // drawn when it settles uses the full lines.
    const graticuleCoarse = graticule({ step: [10, 10], precision: 5 })
    let screenPlaces: { id: string; x: number; y: number; radius: number }[] = []
    // Label widths by font and text: measured once, not on every frame.
    const widths = new Map<string, number>()
    const markDrawn = createDrawMarker()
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
        markDrawn()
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
        })
        painters.groups.outline(ctx, p, groupIds, { stroke: dark ? '#20160c' : '#4a3a2a', strokeWidth: 1.6 })
        // Graticule of Toril (body-fixed degrees, editorial placement).
        ctx.strokeStyle = dark ? '#ffffff22' : '#00000022'
        ctx.lineWidth = 0.6
        for (const line of graticuleLines) ctx.stroke(paths(line))
        // Rivers, roads, ranges.
        for (const line of atlas!.lines) {
          ctx.strokeStyle = line.kind === 'river' ? '#3f79a6' : line.kind === 'road' ? '#8a5a2b' : '#6b5440'
          ctx.lineWidth = line.kind === 'range' ? 3 : line.kind === 'road' ? 1.1 : 1.3
          ctx.setLineDash(line.kind === 'road' ? [4, 3] : line.kind === 'range' ? [1, 4] : [])
          ctx.stroke(paths(line.geometry))
        }
        ctx.setLineDash([])
        // Places, most important first; their markers keep every label off them.
        const visible = pointInView(p)
        const requests: LabelRequest<MapText>[] = []
        const markers: LabelBox[] = []
        const measure = (text: string, font: string) => {
          const key = `${font}|${text}`
          let width = widths.get(key)
          if (width === undefined) { ctx.font = font; widths.set(key, width = ctx.measureText(text).width + 2) }
          return width
        }
        screenPlaces = []
        for (const place of places) {
          if (place.rank > (detailed ? 3 : 1) || !visible(place.position)) continue
          const at = p(place.position)
          if (!at) continue
          const [x, y] = at
          const radius = place.rank === 0 ? 4.2 : place.rank === 3 ? 2.6 : 3.3
          screenPlaces.push({ id: place.entity.id, x, y, radius })
          markers.push([x - radius - 1, y - radius - 1, x + radius + 1, y + radius + 1])
          ctx.beginPath()
          ctx.arc(x, y, radius, 0, Math.PI * 2)
          ctx.fillStyle = s.selected?.id === place.entity.id ? '#b8322a' : place.entity.type === 'ruin' ? '#7d6c5c' : '#1f1a16'
          ctx.fill()
          ctx.strokeStyle = '#fff'
          ctx.lineWidth = 1
          ctx.stroke()
          const text = pick(place.entity.name as { en: string; zh: string }, s.lang)
          const font = `${place.rank === 0 ? '600 ' : ''}${place.rank === 0 ? 12.5 : 11}px system-ui, sans-serif`
          const width = measure(text, font)
          requests.push({
            kind: 'point', priority: 10 - place.rank, width, height: 14, candidates: pointLabelCandidates(x, y, width, 14),
            data: { text, font, color: dark ? '#f1ece4' : '#1f1a16', halo: dark ? '#000000aa' : '#ffffffcc' },
          })
        }
        const labelProjection = p
        // Region names when zoomed in, macro-region names (not the seas) at the overview.
        const named = detailed ? regionLayer.regions : groupLayer.regions.filter(region => region.kind !== 'water')
        const regionFont = detailed ? `${s.lang === 'zh' ? 12 : 11}px system-ui, sans-serif` : `600 ${s.lang === 'zh' ? 13 : 12}px system-ui, sans-serif`
        for (const region of named) {
          const text = nameOf(region, s.lang)
          const width = measure(text, regionFont)
          const candidates = regionLabelCandidates((detailed ? painters.regions : painters.groups).labelAnchors(region.id, regionLabelAnchors), labelProjection, width, 14,
            // More places for the name: a line above and below and a third of the label to either side, at a higher
            // cost, so that a name can step round a city's marker (Orbcraft's nudgeOffsets, 0.24.0).
            { minSize: detailed ? 46 : 60, offsets: nudgeOffsets(width, 13) })
          if (candidates.length) requests.push({ kind: 'region', width, height: 14, candidates, data: { text, font: regionFont, color: '#2b2118' } })
        }
        // River and range names bent along their lines (orbcraft 0.25's curvedLineLabelCandidates), zoomed in and at rest:
        // a drag keeps the straight labels only.
        if (detailed && !frame.interacting) for (const line of atlas!.lines) {
          if (line.kind === 'road') continue
          const text = pick(line.name, s.lang)
          const font = `italic ${s.lang === 'zh' ? 11.5 : 11}px system-ui, sans-serif`
          ctx.font = font
          const { glyphs, advances } = glyphAdvances(line.kind === 'range' && s.lang !== 'zh' ? text.toUpperCase() : text, glyph => ctx.measureText(glyph).width)
          const along = curvedLineLabelCandidates(line.geometry, labelProjection, advances, 13, { offset: line.kind === 'range' ? 9 : 6, maxTurn: Math.PI / 3, spacing: 12 })
          if (!along.candidates.length) continue
          requests.push({ kind: 'line', priority: line.kind === 'range' ? 2 : 1, width: advances.reduce((a, b) => a + b, 0), height: 13,
            candidates: along.candidates, parts: c => along.parts(c),
            data: { text, font, color: line.kind === 'river' ? (dark ? '#8fc3ea' : '#1f5d8c') : (dark ? '#d8c3a8' : '#5b4430'), curved: { glyphs, along } } })
        }
        const graticuleFont = '10px system-ui, sans-serif'
        for (const request of graticuleLabelRequests(frame.interacting ? graticuleCoarse : graticuleLines, labelProjection, {
          measure: text => [measure(text, graticuleFont), 12], extent: [[0, 0], [width, height]], meridianLatitude: 12, parallelLongitude: -44,
        })) requests.push({ ...request, data: { text: request.data!.text, font: graticuleFont, color: dark ? '#cfd6de' : '#3d4650' } })
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        const placed = layoutLabels(requests, { width, height, order: LABEL_ORDER, keepOut: markers })
        canvas.current!.dataset.lineLabels = String(placed.filter(label => label.request.kind === 'line').length)
        for (const { request, x, y, candidate } of placed) {
          const label = request.data!
          ctx.font = label.font
          if (label.curved) {
            ctx.fillStyle = label.color
            drawGlyphs(ctx, label.curved.glyphs, label.curved.along.glyphs(candidate))
            continue
          }
          if (label.halo) {
            ctx.lineWidth = 3
            ctx.strokeStyle = label.halo
            ctx.strokeText(label.text, x, y)
          }
          ctx.fillStyle = label.color
          ctx.fillText(label.text, x, y)
        }
        ctx.textAlign = 'start'
      },
      onPick: pixel => {
        const projection = currentProjection()
        // A place within 9 px (the nearest), else the region under the pointer.
        const hit = projection && pickFirst<{ id: string }>([pointPicker(screenPlaces), regionPicker(painters.regions, projection)], pixel, 9)
        setSelected(hit ? { id: hit.item.id, kind: hit.kind === 'point' ? 'place' : 'region' } : null)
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
    await PROJECTIONS.find(p => p.choice.id === id)!.choice.load()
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
            {PROJECTIONS.map(({ choice, name }) => <option key={choice.id} value={choice.id}>{(name ?? choice.name)[lang === 'zh' ? 'zh' : 'en']}</option>)}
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
