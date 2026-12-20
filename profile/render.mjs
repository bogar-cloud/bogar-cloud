import fs from 'node:fs'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import subset from 'subset-font'
import * as icons from 'simple-icons'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')), c=read('profile/config.json')
const sample=!fs.existsSync('profile/data/github.json')
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const rand=i=>Math.abs(Math.sin(i*37.719+12.345)*43758.5453)%1
const data=sample?{stats:{commits:584,prs:32,issues:17,stars:128,repos:14},languages:{Python:{size:64},'Jupyter Notebook':{size:21},TypeScript:{size:8},Shell:{size:5},Other:{size:2}},contributions:{days:Array.from({length:365},(_,i)=>({date:new Date(Date.UTC(2025,0,1+i)).toISOString().slice(0,10),contributionCount:i>=226&&i<247?4:Math.floor(rand(i)**2*7)}))}}:read('profile/data/github.json')
const photo=await sharp('profile/avatar.jpg').rotate().resize(40,40).sharpen({sigma:0.75,m1:1.6,m2:1.8}).greyscale().raw().toBuffer()
const font=fs.readFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2')
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const letters={A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,14],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31]}
const css=`
text{font-family:JB,monospace}
@keyframes pop{0%,1%{opacity:0;transform:scale(.1)}4%{opacity:1;transform:scale(1.09)}6%,80%{opacity:1;transform:none}85%,100%{opacity:0;transform:scale(.15)}}
@keyframes noise{0%,1%{opacity:0}4%,12%{opacity:1}15%,100%{opacity:0}}
@keyframes letter{0%,12%{opacity:0}15%,24%{opacity:1;filter:none}27%{opacity:1;filter:brightness(1.9)}31%,81%{opacity:1;filter:none}85%,100%{opacity:0}}
@keyframes flip{0%{opacity:0;transform:scaleX(0)}5%,81%{opacity:1;transform:none}86%,100%{opacity:0;transform:scaleX(0)}}
@keyframes drop{0%{opacity:0;transform:translateY(-42px)}4%,81%{opacity:1;transform:none}85%,100%{opacity:0}}
@keyframes draw{0%{transform:scaleY(0)}14%,81%{transform:scaleY(1)}85%,100%{transform:scaleY(0)}}
@media(prefers-reduced-motion:no-preference){.a{transform-box:fill-box;transform-origin:center;animation:var(--k) 12s var(--d) ease-in-out infinite backwards}.line{transform-origin:top}.noise{opacity:1}}
.noise{opacity:0}
`
const anim=(k,d)=>'class="a '+(k==='noise'?'noise':k==='draw'?'line':'')+'" style="--k:'+k+';--d:'+Math.round(d)+'ms"'
const group=(s,d=0,k='drop')=>'<g '+anim(k,d)+'>'+s+'</g>'
const rect=(x,y,w,h,f,r=3,attr='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${attr}/>`
const tile=(x,y,w,f,d=0,k='pop')=>rect(x,y,w,w,f,Math.min(3,w*.13),anim(k,d))
const paths={layers:'M2 7 12 2 22 7 12 12Z M2 12 12 17 22 12 M2 17 12 22 22 17',transformer:'M2 6H21L17 2M22 18H3L7 22M6 10V14M12 9V15M18 10V14',qdrant:'M12 2 21 7 21 17 12 22 3 17 3 7Z M12 7 17 10 17 15 12 18 7 15 7 10Z M13 13 22 22',peft:'M2 5H22M2 12H22M2 19H22M7 2V8M16 9V15M10 16V22',bits:'M3 3H10V10H3Z M14 3H21V10H14Z M3 14H10V21H3Z M14 14H21V21H14Z',rocket:'M7 14Q10 3 22 2Q21 14 10 17ZM8 10 3 11 2 15 7 14M14 16 13 21 9 22 10 17M6 18 2 22M15 8 16 9',code:'M8 5 1 12 8 19M16 5 23 12 16 19M14 2 10 22',repo:'M4 20V4Q4 2 6 2H20V18H6Q4 18 4 20Q4 22 6 22H20 M9 2V10L12 8 15 10V2'}
const logo=(id,x,y,s,color)=>`<g transform="translate(${x} ${y}) scale(${s/24})">${icons['si'+id]?`<path fill="${color}" d="${icons['si'+id].path}"/>`:`<path stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" d="${paths[id]||paths.code}"/>`}</g>`
const cards=new Map()
for(const dark of [true,false]){
 const theme=dark?'dark':'light'
 const [bg,border,fg,muted,...sq]=(dark?'140A0B 2E1A1C FBF3EC A98F8B 24100F 5A0D12 9A1218 E1141A FF5A5E':'FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10').split(' ').map(v=>'#'+v)
 const red=sq[4], panel=dark?'#201214':'#f5e8e2'
 const t=(x,y,str,size=18,color=fg,anchor='start',bold=false)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}" font-weight="${bold?700:500}">${escape(str)}</text>`
 const heading=(name,meta='',w=1280,usesData=false)=>rect(39,31,12,12,red,2)+t(63,44,name,20,fg,'start',true)+t(78+name.length*12,44,meta,15,muted)+(usesData&&sample?t(w-34,44,'Sample data',15,red,'end'):'')
 async function save(id,w,h,body,alt,url){
 const chars=Array.from(new Set(body.replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replaceAll('&gt;','>').replaceAll('&lt;','<')+' ')).join('')
 const b64=(await subset(font,chars,{targetFormat:'woff2'})).toString('base64')
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${escape(alt)}</title><style>@font-face{font-family:JB;src:url(data:font/woff2;base64,${b64}) format('woff2')}${css}</style>${rect(1,1,w-2,h-2,bg,18,'stroke="'+border+'" stroke-width="2"')}${body}</svg>`
 const file='profile/cards/'+id+'-'+theme+'.svg'
 fs.writeFileSync(file,svg)
 if(!cards.has(id))cards.set(id,{alt,url,width:w===1280?100:w===630?49:23})
 cards.get(id)[theme]=file
 }
 const shades=(dark?'590b10 760c11 9b1017 c8141c e82931 ff5358 ff8181':'780810 990b10 bd1017 e1141a f0635b f89b94 fcc1b5').split(' ').map(s=>'#'+s)
 let header=seq(1600,i=>{
 const x=i%40,y=Math.floor(i/40),v=photo[i]
 return tile(43+x*9,30+y*9,8,v>=248?sq[0]:shades[Math.min(6,Math.floor(v/36))],rand(i)*1000+3*y)
 })
 const name=c.name.toUpperCase(), cols=name.length*6+3, step=Math.min(25,752/cols), ox=469+(752-step*cols)/2
 header+=seq(cols*9,i=>{
 const x=i%cols,y=Math.floor(i/cols),j=x-2,letter=letters[name[Math.floor(j/6)]],on=letter&&y>0&&y<8&&j%6<5&&(letter[y-1]&(16>>(j%6)))
 const px=+(ox+x*step).toFixed(2),py=+(143+(y-4.5)*step).toFixed(2),s=+(step*.86).toFixed(2),d=x*1300/cols
 return rect(px,py,s,s,sq[0],3)+(rand(i+9)>.52?tile(px,py,s,sq[1+Math.floor(rand(i+100)*3)],d*.65+rand(i)*240,'noise'):'')+(on?tile(px,py,s,sq[3],d,'letter'):'')
 })
 header+=group(t(469,302,c.role,25,fg,'start',true)+rect(470,334,11,11,red,1)+t(494,346,c.location||'@'+c.username,18,muted)+t(1217,346,c.tagline,16,muted,'end'),500)
 await save('header',1280,420,header,name+' · '+c.role)
 let about=heading('about','git log --graph')+group(rect(56,96,3,(c.about.length-1)*47,red,1),30,'draw')
 c.about.forEach(({message,date},i)=>{
 const y=98+47*i,hash=createHash('sha1').update(message).digest('hex').slice(0,7)
 about+=group(rect(50,y-8,15,15,i?red:bg,3,'stroke="'+red+'" stroke-width="3"')+t(91,y+6,hash,17,muted)+(i?'':t(185,y+6,'(HEAD → main)',17,red))+t(i?185:340,y+6,message,18)+t(1231,y+6,date,16,muted,'end'),i*290)
 })
 await save('about',1280,106+c.about.length*47,about,c.about.map(a=>a.message).join(' · '))
 let stack=heading('stack','tools on my roadmap')
 c.stack.forEach(({name,icon},i)=>{
 const x=48+i%8*149,y=76+Math.floor(i/8)*149
 const color=({Python:'#438ace',Numpy:'#51a6cf',Github:fg,Huggingface:'#ffbb28',Jupyter:'#f47b20',Qdrant:'#e84b69'})[icon]|| (icons['si'+icon]?'#'+icons['si'+icon].hex:['#e85873','#699de3','#a981e4','#e99d49'][i%4])
 stack+=group(rect(x,y,137,137,panel,13,'stroke="'+border+'"')+logo(icon,x+44,y+25,49,color)+t(x+68.5,y+111,name,Math.min(16,190/name.length),fg,'middle'),95*i,'flip')
 })
 await save('stack',1280,103+149*Math.ceil(c.stack.length/8),stack,c.stack.map(x=>x.name).join(', '))
 const stats=['commits','prs','issues','stars','repos'].map(k=>data.stats[k])
 let towers=heading('stats','github',630,true)
 stats.forEach((v,i)=>{
 const n=Math.ceil(Math.log1p(v)/Math.log1p(Math.max(1,...stats))*12),x=76+i*119
 towers+=seq(n*5,j=>tile(x-39+j%5*16,310-Math.floor(j/5)*17,14,sq[2+Math.floor(j/5)%2],60*i+Math.floor(j/5)*93+j%5*18,'drop'))
 towers+=group(t(x,310-n*17,String(v),22,fg,'middle',true),n*93+i*60)+t(x,365,['Commits','PRs','Issues','Stars','Repos'][i],17,muted,'middle')
 })
 await save('stats',630,399,towers,sample?'Sample GitHub stats':'GitHub stats · '+stats.join(' / '))
 let langs=heading('languages','by bytes',630,true)
 const ranked=Object.entries(data.languages).map(([k,v])=>[k,v.size]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])
 if(ranked.length>5)ranked.push(['Other',ranked.splice(4).reduce((a,b)=>a+b[1],0)])
 const total=ranked.reduce((a,b)=>a+b[1],0)
 let cells=0,bytes=0
 if(!total)langs+=t(40,203,'No public language data',19,muted)
 ranked.forEach(([label,size],i)=>{
 bytes+=size
 const end=Math.round(100*bytes/total),color=[sq[3],red,dark?'#ff9b94':'#f59088',dark?'#8f373e':'#bf6157',muted][i]
 langs+=rect(350,131+i*44,14,14,color)+t(375,145+i*44,label,Math.min(16,250/label.length))+t(598,145+i*44,(end-cells)+'%',16,muted,'end')
 for(;cells<end;cells++)langs+=tile(38+cells%10*28,86+Math.floor(cells/10)*28,25,color,15*cells)
 })
 await save('languages',630,399,langs,sample?'Sample language distribution':'Public repository languages by size')
 const days=data.contributions.days,offset=new Date(days[0].date).getUTCDay(),pitch=Math.min(16,849/Math.ceil((offset+days.length)/7))
 let best=[],run=[]
 days.forEach((day,i)=>{if(day.contributionCount){run.push(i);if(run.length>best.length)best=run.slice()}else if(i!==days.length-1)run=[]})
 const range=arr=>arr.length?days[arr[0]].date+' / '+days[arr.at(-1)].date:'—'
 let streak=heading('streak','contributions in the last year',1280,true)
 let last=-5
 days.forEach(({date,contributionCount:v,contributionLevel:l},i)=>{
 const j=i+offset,col=Math.floor(j/7),x=40+col*pitch,y=107+j%7*16
 if((date.endsWith('-01')||i===0)&&col-last>=4&&col<52){streak+=t(x,90,new Date(date).toLocaleString('en',{month:'short',timeZone:'UTC'}),15,muted);last=col}
 const level=({NONE:0,FIRST_QUARTILE:1,SECOND_QUARTILE:2,THIRD_QUARTILE:3,FOURTH_QUARTILE:4})[l]??Math.min(4,v)
 streak+=tile(x,y,13,sq[level],col*19+j%7*14)
 if(best.includes(i))streak+=rect(x,y,13,13,red,2,anim('pop',1100+best.indexOf(i)*850/best.length)+' stroke="'+fg+'" stroke-width="1"')
 })
 streak+=rect(923,72,2,165,border)+group(t(960,91,(data.contributions.total??days.reduce((a,d)=>a+d.contributionCount,0))+' contributions',20,fg,'start',true)+t(960,133,run.length+' days · current',18,red)+t(960,158,range(run),15,muted)+t(960,199,best.length+' days · longest',18,red)+t(960,224,range(best),15,muted),490)
 await save('streak',1280,270,streak,sample?'Sample contribution graph':'Contributions and longest streak of '+best.length+' days')
 let road=heading('roadmap','ML / LLM engineering')
 const done=c.roadmap.filter(x=>x.state==='done').length
 road+=t(1237,44,done+' / '+c.roadmap.length+' complete',17,red,'end')
 c.roadmap.forEach(({title,state},i)=>{
 const x=43+Math.floor(i/7)*613,y=94+(i%7)*37
 const color=state==='done'?red:state==='next'?fg:muted
 road+=group(rect(x,y-14,15,15,state==='done'?red:bg,3,'stroke="'+color+'" stroke-width="2"')+t(x+32,y,String(i+1).padStart(2,'0'),16,muted)+t(x+73,y,title,18,state==='planned'?muted:fg)+(state==='next'?t(x+445,y,'next',16,red):''),i*115)
 })
 await save('roadmap',1280,355,road,'ML roadmap · '+done+' of '+c.roadmap.length+' complete')
 await save('projects',1280,74,group(heading('projects','git remote -v')),'Projects')
 for(const [i,p] of c.projects.entries()){
 const repo=data.repos?.find(r=>r.name===p.name)
 let body=logo('repo',34,32,28,red)+t(77,54,p.name,22,fg,'start',true)
 const lines=p.description.match(/.{1,49}(?:\s|$)/g)||[]
 lines.slice(0,2).forEach((line,j)=>body+=t(39,99+28*j,line.trim(),18,muted))
 const lang=repo?.language||p.language
 body+=rect(39,164,13,13,red)+t(63,177,lang,16)
 let x=88+lang.length*10
 for(const tag of p.tags){const w=tag.length*10+24;body+=rect(x,154,w,32,panel,8)+t(x+12,176,tag,16,muted);x+=w+9}
 await save('project-'+i,630,217,group(body,i*190),p.name+' · '+p.description,p.url)
 }
 for(const [i,l] of c.links.entries()){
 await save('link-'+i,300,88,group(logo(l.icon,24,28,32,red)+t(74,38,l.name,19,fg,'start',true)+t(74,63,l.caption,15,muted),150*i,'flip'),l.name+' · '+l.caption,l.url)
 }
 await save('footer',1280,102,t(39,59,'›',28,red)+t(66,59,'git push origin main',19)+seq(42,i=>tile(333+i*15,46,12,sq[3],i*44))+group(t(1002,59,'✓',22,red)+t(1037,59,'Everything up-to-date',16),1820),'git push origin main · Everything up-to-date')
}
const rows=[]
for(const item of cards.values()){
 let row=rows.at(-1)
 if(!row||row[0].width!==item.width||row.length*item.width+item.width>100)rows.push(row=[])
 row.push(item)
}
const html=theme=>rows.map(row=>'<p align="center">'+row.map(({dark,light,width,alt,url})=>{
 const src=theme?'data:image/svg+xml;base64,'+fs.readFileSync(theme==='dark'?dark:light).toString('base64'):light
 const img=`<img width="${width}%" alt="${escape(alt)}" src="${src}">`
 const pic=theme?img:`<picture><source media="(prefers-color-scheme: dark)" srcset="${dark}">${img}</picture>`
 return url?'<a href="'+escape(url)+'">'+pic+'</a>':pic
}).join(' ')+'</p>').join('\n\n')
fs.writeFileSync('README.md',html()+'\n')
fs.writeFileSync('preview.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BOGAR · README</title><style>body{margin:0;background:#0d1117;color:white;font:15px monospace}main,nav{max-width:846px;margin:auto;padding:0 12px}nav{display:flex;align-items:center;gap:14px;padding-block:18px}strong{margin-right:auto}label{cursor:pointer}body:has(#light:checked){background:white;color:#140a0b}body:has(#light:checked) .dark,body:has(#dark:checked) .light{display:none}p{margin:0 0 9px;font-size:0;display:flex;justify-content:space-between}a{display:contents}img{display:block;height:auto;align-self:start}</style><nav><strong>BOGAR / README.md</strong><label><input id="dark" type="radio" name="theme" checked> Dark</label><label><input id="light" type="radio" name="theme"> Light</label></nav><main class="dark">${html('dark')}</main><main class="light">${html('light')}</main>`)
