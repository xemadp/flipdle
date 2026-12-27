import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {score,normalize} from '../docs/words.mjs'

test('Persian input policy', () => {
  assert.equal(normalize(' كِـي‌ان '),'کیان')
  for (const word of ['','۱۲','a','دو کلمه']) assert.throws(()=>normalize(word))
  assert.throws(()=>score('باد','باران'))
  assert.equal(score('کیان','كيان').solved,true)
})
test('exact matches reserve duplicate letters', () => {
  assert.deepEqual(score('باران','بابار').marks,['exact','exact','absent','exact','present'])
})
test('stdio handshake, discovery, calls and errors', () => {
  const call = (name,args) => ['tools/call',{name,arguments:args}]
  const input = [
    ['initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'test',version:'1'}}],
    ['notifications/initialized'],['tools/list'],
    call('normalize_word',{word:'كيان'}),call('score_guess',{answer:'باران',guess:'باران'}),
    call('normalize_word',{word:'!'}),call('missing',{}),['ping']
  ].map(([method,params],i)=>JSON.stringify({jsonrpc:'2.0',method,params,id:i===1?undefined:i})).join('\n')+'\n'
  const output = execFileSync(process.execPath,[fileURLToPath(new URL('./main.mjs',import.meta.url))],{input,encoding:'utf8'})
  const rows = output.trim().split('\n').map(line=>JSON.parse(line))
  assert.deepEqual(rows.map(r=>r.id),[0,2,3,4,5,6,7])
  assert.equal(rows[0].result.protocolVersion,'2025-06-18')
  assert.equal(rows[1].result.tools.length,2)
  assert.deepEqual(JSON.parse(rows[2].result.content[0].text),{normalized:'کیان',length:4})
  assert.equal(JSON.parse(rows[3].result.content[0].text).solved,true)
  assert.ok(rows[4].result.isError)
  assert.equal(rows[5].error.code,-32602)
  assert.deepEqual(rows[6].result,{})
})
