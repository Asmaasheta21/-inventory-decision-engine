import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

function parse(source, label) {
  const [header,...rows] = source.replace(/^\uFEFF/,'').split(/\r?\n/)
  if (header.trim().toLowerCase() !== 'sku\tqty') throw Error(label+' expected SKU and Qty separated by a tab')
  const items = new Map()
  rows.forEach((line,i)=>{
    if (!line.trim()) return
    const fields = line.split('\t').map(s=>s.trim())
    const [sku,raw] = fields
    const qty = raw?.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16))
    if (fields.length!==2 || !sku || !/^-?\d+$/.test(qty) || !Number.isSafeInteger(Number(qty)))
      throw Error(label+' invalid row '+(i+2))
    items.set(sku,items.has(sku)?null:Number(qty))
  })
  return items
}

export function reconcile(storeText,erpText) {
  const store=parse(storeText,'store'), erp=parse(erpText,'ERP')
  return [...new Set([...store.keys(),...erp.keys()])].sort().map(sku=>{
    const a=store.get(sku), b=erp.get(sku)
    const issues=[]
    if (a===null) issues.push('duplicate_store')
    if (b===null) issues.push('duplicate_erp')
    if (a===undefined) issues.push('missing_store')
    if (b===undefined) issues.push('missing_erp')
    const delta=issues.length?null:a-b
    if (delta!==null && !Number.isSafeInteger(delta)) throw Error('Difference exceeds safe integer range')
    return {sku,store:a??null,erp:b??null,delta,
      status:issues.join('+') || (delta===0?'match':delta>0?'store_higher':'erp_higher')}
  })
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length!==4) throw Error('Usage: node index.mjs store.tsv erp.tsv')
    const inputs=process.argv.slice(2).map(p=>readFileSync(p,'utf8'))
    console.log(JSON.stringify(reconcile(...inputs),null,2))
  } catch(error) {
    console.error(error.message)
    process.exitCode=1
  }
}
