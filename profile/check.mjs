import fs from 'node:fs'
import {XMLValidator} from 'fast-xml-parser'
import assert from 'node:assert/strict'
const files=Array.from(fs.readFileSync('README.md','utf8').matchAll(/(?:srcset|src)="([^"]+)"/g),m=>m[1])
assert(files.length)
for(const file of files){
 const svg=fs.readFileSync(file,'utf8')
 assert.equal(XMLValidator.validate(svg),true,file)
 assert(!/<script|NaN|undefined|Infinity/.test(svg.replace(/base64,[A-Za-z0-9+\/=]+/g,'')),file)
 assert(svg.includes('prefers-reduced-motion')&&svg.includes('data:font/woff2'),file)
}
for(const [,file] of fs.readFileSync('README.md','utf8').matchAll(/(?:srcset|src)="([^"]+)"/g))assert(fs.existsSync(file),file)
console.log(files.length+' SVGs verified')
