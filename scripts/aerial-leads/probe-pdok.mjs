// Research only. No candidate detection, parcel lookup, storage, mail or billing.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

const ENDPOINT = 'https://service.pdok.nl/hwh/luchtfotorgb/wms/v1_0'
const LAYERS = Object.freeze(['2025_orthoHR', '2026_orthoHR'])
const PIXELS = 512
const HALF_SIZE_IN_PROJECTED_METERS = 100

export function museumpleinProbeRequests() {
  // Fixed public-square sample in Amsterdam. Do not accept customer addresses.
  const radians = (value) => value * Math.PI / 180
  const x = 6378137 * radians(4.881)
  const y = 6378137 * Math.log(Math.tan(Math.PI / 4 + radians(52.358) / 2))
  const d = HALF_SIZE_IN_PROJECTED_METERS
  const bbox = [x - d, y - d, x + d, y + d].map((v) => v.toFixed(3)).join(',')
  return LAYERS.map((layer) => {
    const url = new URL(ENDPOINT)
    url.search = new URLSearchParams({
      service: 'WMS', version: '1.3.0', request: 'GetMap', layers: layer, styles: '',
      bbox, crs: 'EPSG:3857', width: String(PIXELS), height: String(PIXELS),
      format: 'image/png', transparent: 'false'
    }).toString()
    return url
  })
}

export async function probePair(fetcher = fetch) {
  return Promise.all(museumpleinProbeRequests().map(async (url) => {
    const layer = url.searchParams.get('layers')
    const response = await fetcher(url, { redirect: 'error', signal: AbortSignal.timeout(20000) })
    const type = response.headers.get('content-type')?.split(';')[0]?.trim()
    if (!response.ok || !['image/png', 'image/jpeg'].includes(type)) {
      // Discard error details: some WMS services return XML with 200.
      throw new Error(layer + ': expected a successful PNG or JPEG response')
    }
    // Never store imagery or make an unbounded download.
    if (!response.body) throw new Error(layer + ': missing response body')
    let total = 0
    const head = []
    for await (const chunk of response.body) {
      total += chunk.length
      if (total > 2_000_000) throw new Error(layer + ': imagery response exceeded 2MB')
      for (let i = 0; i < chunk.length && head.length < 8; i++) head.push(chunk[i])
    }
    const png = [137, 80, 78, 71, 13, 10, 26, 10]
    const magicMatches = type === 'image/png'
      ? png.every((byte, i) => head[i] === byte)
      : head[0] === 255 && head[1] === 216 && head[2] === 255
    if (total < 16 || !magicMatches) throw new Error(layer + ': invalid image signature')
    return { layer, type, bytes: total }
  }))
}

async function selfTest() {
  const requests = museumpleinProbeRequests()
  assert.deepEqual(requests.map((url) => url.searchParams.get('layers')), LAYERS)
  assert.equal(requests[0].searchParams.get('bbox'), requests[1].searchParams.get('bbox'))
  assert.ok(requests.every((url) => url.protocol === 'https:' && url.hostname === 'service.pdok.nl'))
  const jpg = Uint8Array.from([255, 216, 255, ...new Uint8Array(50)])
  const rows = await probePair(() => Promise.resolve(new Response(jpg, { headers: { 'content-type': 'image/jpeg' } })))
  assert.deepEqual(rows.map((row) => row.bytes), [53, 53])
  await assert.rejects(probePair(() => Promise.resolve(new Response('<xml/>', { headers: { 'content-type': 'text/xml' } }))), /expected/)
  await assert.rejects(probePair(() => Promise.resolve(new Response('bad', { headers: { 'content-type': 'image/jpeg' } }))), /signature/)
  console.log('6 assertions passed; no network used.')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === '--live') console.log(JSON.stringify(await probePair(), null, 2))
  else if (process.argv.length === 2) await selfTest()
  else throw new Error('Run with no arguments for offline tests, or --live for the fixed public-square sample.')
}
