import http from 'node:http'
import fs from 'node:fs'
http.createServer((req,res)=>{
 res.setHeader('Content-Type','text/html; charset=utf-8')
 res.end(fs.readFileSync(new URL('../preview.html',import.meta.url)))
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'))
