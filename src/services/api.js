let networkMode = 'normal'

export function setNetworkMode(mode) {
  networkMode = mode
}

export function getNetworkMode() {
  return networkMode
}

export async function sendMutation(queueItem, force = false) {
  const response = await fetch('/api/mutations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-demo-mode': force ? 'normal' : networkMode,
      'x-force-local': force ? 'true' : 'false',
    },
    body: JSON.stringify({
      id: queueItem.id,
      mutation: queueItem.mutation,
      entityType: queueItem.entityType,
      entityId: queueItem.entityId,
    }),
  })

  const data = await response.json().catch(() => ({}))
  if (response.status === 409) return { status: 409, data }
  if (!response.ok) throw new Error(data.message || 'The change could not be saved.')
  return { status: 200, data }
}
