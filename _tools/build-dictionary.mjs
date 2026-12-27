import {readFileSync,writeFileSync} from 'node:fs'
import {normalize} from '../docs/words.mjs'

const source = readFileSync(new URL('../words.dat',import.meta.url),'utf8')
const words = new Set()
for(const line of source.split(/\r?\n/)){
  if(!line) continue
  const fields=line.split('\t')
  if(fields.length!==3) throw Error('Expected Hazm word, frequency and POS columns')
  let word
  try { word=normalize(fields[0]) } catch { continue }
  if(word.length===5) words.add(word)
}
if(!words.size) throw Error('No five-letter words found')
console.log(words.size,'unique Hazm guesses')
// Retain two established Flipdle answers missing from this Hazm release.
for(const word of ['نواری','چشمان']) words.add(word)
const output = new URL('../docs/data/guesses.mjs',import.meta.url)
const lines = [...words].sort().join('\n')
writeFileSync(output, '// Generated from Hazm words.dat. See HAZM-LICENSE.txt.\nexport default new Set(`'+lines+'`.split("\\n"))\n')
console.log(words.size,'total guesses')
