import { delay, http, HttpResponse } from 'msw'

const serverRecords = new Map()

function makeServerVersion(entity) {
  const next = { ...entity }
  if (typeof next.title === 'string') next.title = `${next.title} (server edit)`
  if (typeof next.cost === 'number') next.cost += 25
  if (typeof next.budget === 'number') next.budget += 100
  next.version = Number(next.version || 0) + 1
  next.lastModifiedAt = new Date().toISOString()
  return next
}

export const handlers = [
  http.post('/api/mutations', async ({ request }) => {
    await delay(500)
    const mode = request.headers.get('x-demo-mode') || 'normal'
    const payload = await request.json()
    const rawEntity = payload.mutation?.payload || {}
    const entity = rawEntity.trip
      ? { ...rawEntity.trip }
      : rawEntity.changes
        ? { ...rawEntity, ...rawEntity.changes }
        : { ...rawEntity }
    const recordKey = `${payload.entityType || 'trip'}:${payload.entityId || payload.id}`

    if (mode === '500') {
      return HttpResponse.json({ message: 'The mock server returned HTTP 500.' }, { status: 500 })
    }

    if (mode === '409') {
      const serverEntity = makeServerVersion(entity)
      serverRecords.set(recordKey, serverEntity)
      return HttpResponse.json({
        message: 'A newer server version is available.',
        serverEntity,
        entityType: payload.entityType,
        entityId: payload.entityId,
      }, { status: 409 })
    }

    const existing = serverRecords.get(recordKey)
    const incomingTime = Date.parse(entity.lastModifiedAt || '') || Date.now()
    const serverTime = Date.parse(existing?.lastModifiedAt || '') || 0
    if (existing && serverTime > incomingTime && request.headers.get('x-force-local') !== 'true') {
      return HttpResponse.json({
        resolution: 'server-wins',
        serverEntity: existing,
        entityType: payload.entityType,
        entityId: payload.entityId,
      })
    }

    serverRecords.set(recordKey, { ...entity, lastModifiedAt: entity.lastModifiedAt || new Date(incomingTime).toISOString() })
    return HttpResponse.json({ ok: true, resolution: 'local-wins', savedAt: new Date().toISOString() })
  }),
]
