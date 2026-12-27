import {createInterface} from 'node:readline'
import {normalize, score} from '../docs/words.mjs'

const versions = ['2025-11-25','2025-06-18','2025-03-26','2024-11-05']
function tool(name,description,required,run) {
  const properties = Object.fromEntries(required.map(key => [key,{type:'string'}]))
  return {name,description,inputSchema:{type:'object',properties,required,additionalProperties:false},run}
}
const tools = [
  tool('normalize_word','Validate Persian spelling characters and return normalized tile count. No dictionary lookup.', ['word'], ({word}) => {
    const normalized = normalize(word)
    return {normalized,length:normalized.length}
  }),
  tool('score_guess','Compare two supplied Persian words in reading order. Count exact matches first.', ['answer','guess'], ({answer,guess}) => score(answer,guess))
]
function handle(req) {
  const {id,method,params} = req ?? {}
  const fail = (code,message) => ({id:id ?? null,error:{code,message}})
  if (req?.jsonrpc !== '2.0' || typeof method !== 'string') return fail(-32600,'Invalid request')
  if (id === undefined) return
  const ok = result => ({id,result})
  switch (method) {
    case 'initialize':
      if (typeof params?.protocolVersion !== 'string') return fail(-32602,'Missing protocol version')
      return ok({protocolVersion:versions.includes(params.protocolVersion) ? params.protocolVersion : versions[0],
        capabilities:{tools:{}},serverInfo:{name:'flipdle',version:'0.1.0'}})
    case 'ping': return ok({})
    case 'tools/list': return ok({tools:tools.map(({run,...schema}) => schema)})
    case 'tools/call': {
      const t = tools.find(item => item.name === params?.name)
      if (!t) return fail(-32602,'Unknown tool')
      const args = params.arguments
      const keys = t.inputSchema.required
      if (!args || Object.keys(args).length !== keys.length || keys.some(k => typeof args[k] !== 'string'))
        return fail(-32602,'Expected string arguments: ' + keys.join(', '))
      try {
        return ok({content:[{type:'text',text:JSON.stringify(t.run(args))}]})
      } catch (error) {
        return ok({isError:true,content:[{type:'text',text:error.message}]})
      }
    }
    default: return fail(-32601,'Method not found')
  }
}
for await (const line of createInterface({input:process.stdin})) {
  let response
  try { response = handle(JSON.parse(line)) }
  catch { response = {id:null,error:{code:-32700,message:'Parse error'}} }
  if (response) console.log(JSON.stringify({jsonrpc:'2.0',...response}))
}
