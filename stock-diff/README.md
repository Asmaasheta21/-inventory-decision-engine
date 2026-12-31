# Stock Diff • مطابقة المخزون

Compare two inventory snapshots locally. No dependencies, network access or inventory writes. Tested with Node.js 24.

من داخل مجلد الأداة شغّلي المثال التالي. استخدمي ملفين لنفس المخزن والتوقيت ونوع الرصيد، واحتفظي بأكواد المنتجات كنصوص عشان الأصفار في أول الكود تفضل موجودة.

```sh
node index.mjs store.tsv erp.tsv
node --test index.test.mjs
```

Use UTF-8 tab-separated plain text with two columns (SKU and Qty), one row per code. No quoted fields or embedded tabs. SKU matching is case-sensitive and trims surrounding spaces. Quantities are signed whole units in ASCII, Arabic-Indic or Persian digits. Invalid input exits with code 1. Convert spreadsheets first. Never commit real exports.

الفرق = رصيد المتجر ناقص رصيد النظام. في المثال، الصنف 001 أعلى في المتجر بـ3 وحدات، و002 متطابق. الصنف 003 مكرر في المتجر و004 غائب عنه، فالأداة بتسيب الفرق فاضي لحد ما تراجعي البيانات.

JSON output uses null for missing or ambiguous values. Check status for the affected source. Duplicate rows are never silently added. A missing row is distinct from zero.

## Library usage
```js
import { reconcile } from './index.mjs'
const rows = reconcile('SKU\tQty\n001\t١٢', 'SKU\tQty\n001\t9')
console.log(rows[0].delta) // 3
```

## Contributing
Include a minimal synthetic input, expected output and a regression test. Useful additions include localized header mapping and per-location comparison. Keep the default comparison strict and offline.

MIT applies only to the contents of this stock-diff directory.
