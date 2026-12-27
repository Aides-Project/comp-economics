import { test } from 'node:test'
import assert from 'node:assert/strict'
import view from '../component/views/series.json' with {type:'json'}
import widget from '../component/widgets/favorite.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import connector from '../component/connectors/worldbank.json' with {type:'json'}

test('no automatic comparison, reusable selection and explicit export projection',()=>{
  assert.equal(view.presentationVersion,4)
  assert.deepEqual(view.dataSources.map(s=>s.operation),['catalog','economies'])
  assert.deepEqual(view.state.economies,['AUS','CHN','USA'])
  assert.equal(view.state.end-view.state.start,19)
  assert.deepEqual(view.state.indicators,['NY.GDP.PCAP.KD'])
  assert.equal(view.state.includeAggregates,false)
  const action=view.actions[0],op=connector.operations.find(op=>op.id==='compare')
  assert.equal(action.id,'compare')
  assert.equal(action.operation,'compare')
  for(const key of Object.keys(op.input.properties)) {
    assert.equal(action.input[key],'$state.'+key)
    if(key!=='source') assert.deepEqual(view.configuration.properties[key].default,view.state[key])
  }
  const result=view.layout.find(node=>node.type==='result')
  assert.equal(result.itemsKey,'items')
  assert.deepEqual(result.fields,['year','economy','indicator','value','unit','yoy','points'])
  assert.ok(result.accessibility)
  const controls=view.layout.flatMap(node=>node.children??[])
  for(const field of controls.filter(node=>node.type==='multiselect')){
    const source=view.dataSources.find(s=>s.id===field.source)
    assert.equal(source.input.pinned,'$state.'+field.id)
  }
})
test('temporary Chat views preserve source and dates, graphing only the measurement',()=>{
  assert.deepEqual(view.chat.map(c=>c.layout),['table','chart'])
  for(const card of view.chat){
    assert.equal(card.mode,'temporary')
    assert.equal(card.connector,'worldbank')
    for(const key of ['items.unit','items.value','source','updated','retrieved','url','license','attribution']) assert.ok(card.fields.includes(key))
  }
  const chart=view.chat[1],trend=connector.operations.find(op=>op.id===chart.operation)
  assert.ok(chart.fields.includes('items.period') && !chart.fields.includes('items.year'))
  assert.equal(trend.input.properties.economies.maxItems,1)
  assert.equal(trend.input.properties.indicators.maxItems,1)
  assert.equal(trend.output.properties.items.maxItems,40)
})
test('favorite has no preselected economy, mutations or background polling',()=>{
  assert.equal(widget.target,'series')
  assert.deepEqual(widget.state,{economy:'',indicator:''})
  assert.deepEqual(widget.actions,[])
  assert.equal(widget.refresh,undefined)
  assert.deepEqual(widget.dataSources[0].input,{economy:'$state.economy',indicator:'$state.indicator'})
})
test('favorite preview keeps one signed growth rate and adds dates in larger sizes', () => {
  const {version,variants,sample}=widget.widgetPresentation
  assert.equal(version,1)
  assert.equal(widget.size,'medium')
  assert.deepEqual(variants,{small:{maxRows:1},medium:{maxRows:3},large:{maxRows:6}})
  assert.equal(sample.rows.length,3)
  const [growth,revision,retrieval]=sample.rows
  assert.equal(revision.title,'@l10n:field.updated')
  assert.equal(retrieval.title,'@l10n:field.retrieved')
  for(const copy of [en,zh]){
    const label=key=>copy[key.slice('@l10n:'.length)]
    assert.match(label(growth.title),/2024/)
    assert.match(label(growth.title),/GDP/)
    assert.equal(label(growth.value),'+2.4%')
    for(const date of [revision,retrieval]) assert.match(label(date.value),/2025/)
  }
  const {widgetPresentation,...live}=widget
  assert.doesNotMatch(JSON.stringify(live),/widget\.favorite\.sample\./)
})
test('both languages cover every native field and explain export consent',()=>{
  assert.deepEqual(Object.keys(en).sort(),Object.keys(zh).sort())
  for(const [,key] of JSON.stringify([view,widget]).matchAll(/@l10n:([\w.]+)/g)) {
    assert.ok(en[key]?.trim() && zh[key]?.trim(),key)
  }
  assert.match(en['result.help'],/storage permission/)
  assert.match(zh['result.help'],/存储许可/)
})

test('offline preview includes every initial selection and only one favorite row',async()=>{
  const {default:fixture}=await import('./fixtures/preview.json',{with:{type:'json'}})
  for(const [lookup,selected] of [['catalog','indicators'],['economies','economies']]) {
    const ids=fixture[lookup].items.map(row=>row.id)
    for(const id of view.state[selected]) assert.ok(ids.includes(id))
  }
  assert.equal(fixture.favorite.items.length,1)
})
