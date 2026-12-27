import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connectors/worldbank.json' with {type:'json'}
import cases from './fixtures/contracts.json' with {type:'json'}

test('host owns the five anonymous, read-only routes', () => {
  assert.equal(manifest.id,'economics')
  assert.equal(manifest.minAidesVersion,'0.8.6')
  assert.deepEqual(Object.keys(connector),['operations'])
  assert.deepEqual(connector.operations.map(op=>op.id),['catalog','economies','compare','favorite','trend'])
  for(const op of connector.operations){
    assert.deepEqual(op.execution,{adapter:'host',version:1,capability:'service',action:'read',profile:{id:'worldbank'}})
    assert.deepEqual(op.effects,['read','outbound'])
    assert.deepEqual(op.availability,op.id==='favorite'?['widget']:op.id==='trend'?['agent']:['view','agent'])
    for(const schema of [op.input,op.output]) assert.equal(schema.additionalProperties,false)
    for(const expected of ['accept','deny']){
      assert.ok(cases.some(c=>c.connector==='worldbank' && c.operation===op.id && c.expect===expected),
        'Missing '+expected+' fixture for '+op.id)
    }
  }
})
test('GDP basis, source and actual year stay explicit', () => {
  const op=connector.operations.find(op=>op.id==='compare')
  assert.deepEqual(op.input.properties.source.enum,['2'])
  assert.deepEqual(op.input.properties.indicators.items.enum,[
    'NY.GDP.PCAP.KD','NY.GDP.PCAP.CD','NY.GDP.PCAP.PP.KD','NY.GDP.MKTP.KD','NY.GDP.MKTP.CD','NY.GDP.MKTP.KD.ZG'
  ])
  assert.deepEqual(op.output.properties.items.items.required,['year','economy','indicator','unit'])
  const skill=readFileSync(new URL('../component/skills/economics/SKILL.md',import.meta.url),'utf8')
  for (const phrase of ['percentage points','common years','aggregate','CC BY 4.0','Blank values','AUS','CHN','USA','NY.GDP.PCAP.KD','缺值']) assert.ok(skill.includes(phrase))
})
