import test from 'node:test'
import assert from 'node:assert/strict'
import { createInitialState, createDay, tripReducer } from '../src/context/tripReducer.js'

let testSequence = 0

function mutate(state, mutation) {
  testSequence += 1
  return tripReducer(state, {
    type: 'MUTATE',
    mutation,
    queueItem: { id: `test-${testSequence}`, mutation },
  })
}

test('adding a day updates the trip and can be undone and redone', () => {
  const initial = createInitialState()
  const day = createDay('Day 2')
  const added = mutate(initial, { type: 'ADD_DAY', payload: day })
  assert.equal(added.trip.days.length, initial.trip.days.length + 1)

  const undone = tripReducer(added, { type: 'UNDO' })
  assert.equal(undone.trip.days.length, initial.trip.days.length)

  const redone = tripReducer(undone, { type: 'REDO' })
  assert.equal(redone.trip.days.length, initial.trip.days.length + 1)
})

test('a failed optimistic mutation restores the previous trip snapshot', () => {
  const initial = createInitialState()
  const day = createDay('Temporary day')
  const mutation = { type: 'ADD_DAY', payload: day }
  const added = mutate(initial, mutation)
  const queueId = added.sync.queue[0].id
  const rolledBack = tripReducer(added, { type: 'ROLLBACK', id: queueId })
  assert.equal(rolledBack.trip.days.some((item) => item.id === day.id), false)
  assert.equal(rolledBack.sync.queue.length, 0)
})

test('moving an activity to another day preserves both day groups', () => {
  const initial = createInitialState()
  const secondDay = createDay('Day 2')
  const withDay = mutate(initial, { type: 'ADD_DAY', payload: secondDay })
  const activity = withDay.trip.activities[0]
  const moved = mutate(withDay, {
    type: 'MOVE_ACTIVITY',
    payload: { id: activity.id, dayId: secondDay.id, order: 0 },
  })
  const movedActivity = moved.trip.activities.find((item) => item.id === activity.id)
  assert.equal(movedActivity.dayId, secondDay.id)
  assert.equal(moved.trip.activities.length, initial.trip.activities.length)
})

test('rollback keeps later optimistic mutations in the queue', () => {
  const initial = createInitialState()
  const firstDay = createDay('Failed day')
  const secondDay = createDay('Later day')
  const first = mutate(initial, { type: 'ADD_DAY', payload: firstDay })
  const firstId = first.sync.queue[0].id
  const second = mutate(first, { type: 'ADD_DAY', payload: secondDay })
  const rolledBack = tripReducer(second, { type: 'ROLLBACK', id: firstId })

  assert.equal(rolledBack.trip.days.some((day) => day.id === firstDay.id), false)
  assert.equal(rolledBack.trip.days.some((day) => day.id === secondDay.id), true)
  assert.equal(rolledBack.sync.queue.length, 1)
})

test('moving a card within a day changes its order', () => {
  const initial = createInitialState()
  const [first, second] = initial.trip.activities
  const reordered = mutate(initial, {
    type: 'MOVE_ACTIVITY',
    payload: { id: second.id, dayId: first.dayId, order: 0 },
  })
  const dayActivities = reordered.trip.activities
    .filter((activity) => activity.dayId === first.dayId)
    .sort((a, b) => a.order - b.order)

  assert.equal(dayActivities[0].id, second.id)
  assert.equal(dayActivities[1].id, first.id)
})
