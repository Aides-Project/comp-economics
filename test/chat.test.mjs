import { test } from 'node:test'
import assert from 'node:assert/strict'
import view from '../component/views/series.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}

// ChatCardProjection visits fields in declaration order. Header scalars
// share one row, and all fields under the same items index share another.
// Exercise just that row budget here. Server tests cover byte limits and policy.
function boundedRows(fields, count) {
  const groups = new Map()
  for (const field of fields) {
    const item = field.startsWith('items.')
    for (let i = 0; i < (item ? count : 1); ++i) {
      const key = item ? i : 'metadata'
      if (!groups.has(key)) {
        if (groups.size === 48) break
        groups.set(key, [])
      }
      groups.get(key).push(field)
    }
  }
  return groups
}

const provenance=['source','updated','retrieved','url','attribution','license']
test('metadata precedes observations even at the Chat row boundary', () => {
  const compare = view.chat.find(card => card.operation === 'compare')
  const details=['items.year','items.economy','items.indicator','items.value','items.unit']
  const demoCount = (view.state.end - view.state.start + 1) * view.state.economies.length
  assert.equal(demoCount, 60)
  for (const n of [1, 47, 48, demoCount, 90]) {
    const rows = boundedRows(compare.fields,n)
    assert.deepEqual(rows.get('metadata'), [...provenance,'common'])
    assert.equal(rows.keys().next().value, 'metadata')
    assert.equal(rows.size, Math.min(48,n+1))
    for (let i=0;i<Math.min(47,n);++i) assert.deepEqual(rows.get(i),details)
    assert.ok(!rows.has(47))
  }
})
test('trend keeps all 40 annual categories with source context first', () => {
  const trend = view.chat.find(card => card.operation === 'trend')
  const rows = boundedRows(trend.fields,40)
  assert.deepEqual(rows.get('metadata'), [...provenance,'coverage','definitions'])
  assert.equal(rows.keys().next().value,'metadata')
  assert.equal(rows.size,41)
  assert.deepEqual(rows.get(39),['items.period','items.unit','items.value'])
})
test('both languages direct readers to the full View when the card is partial', () => {
  for (const copy of [en,zh]) {
    assert.ok(copy['field.common'].includes(copy['view.series.name']))
    assert.ok(copy['field.common'].includes('47'))
  }
})
