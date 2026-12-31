import test from 'node:test'
import assert from 'node:assert/strict'
import {reconcile} from './index.mjs'
const run=(a,b='')=>reconcile('\uFEFFSKU\tQty\r\n'+a,'sku\tqty\n'+b)
for(const [a,b,status,delta] of [
 ['001\t١٢','001\t۹','store_higher',3],
 ['A\t-1','A\t1','erp_higher',-2],
 ['A\t0','A\t0','match',0],
 ['A\t0','','missing_erp',null],
 ['','A\t0','missing_store',null],
 ['A\t2\n A \t1','A\t3','duplicate_store',null],
 ['A\t2','A\t1\nA\t1','duplicate_erp',null]
]) test(status,()=>{const [row]=run(a,b);assert.equal(row.status,status);assert.equal(row.delta,delta)})
test('preserve leading zeros',()=>assert.deepEqual(run('01\t1','1\t1').map(r=>r.sku),['01','1']))
for(const bad of ['A\t','\t1','A\t1.2','A\t3\tx','A\t9007199254740992'])
 test('reject '+bad,()=>assert.throws(()=>run(bad)))
test('header',()=>assert.throws(()=>reconcile('bad','')))
test('overflow',()=>assert.throws(()=>run('A\t9007199254740991','A\t-1')))
