import fs from 'node:fs';
const config=JSON.parse(fs.readFileSync('profile/config.json'));
let data=null;try{data=JSON.parse(fs.readFileSync('profile/data/github.json'))}catch{}
const render=function render(cfg,data){
const files={},blocks=[],preview=[];
const glyph={B:["11110","10001","10001","11110","10001","10001","11110"],O:["01110","10001","10001","10001","10001","10001","01110"],G:["01111","10000","10000","10111","10001","10001","01111"],A:["01110","10001","10001","11111","10001","10001","10001"],R:["11110","10001","10001","11110","10100","10010","10001"]};
const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
function card(id,w,h,draw,opt={}){
for(const mode of ["dark","light"]){
const dark=mode==="dark",p=dark?["#24100F","#5A0D12","#9A1218","#E1141A","#FF5A5E"]:["#F1E2DD","#F7C6BF","#F08A80","#E1141A","#9A0B10"],fg=dark?"#FBF3EC":"#1E0B0C",mut=dark?"#A98F8B":"#7A5E5A";let a=[];
const sq=(x,y,bw,bh,fill,delay=-1,r=3)=>a.push('<rect x="'+x+'" y="'+y+'" width="'+bw+'" height="'+bh+'" rx="'+r+'" fill="'+fill+'"'+(delay>=0?' class="pop" style="--d:'+((delay%2.2).toFixed(2))+'s"':'')+'/>');
const t=(x,y,s,size=22,color=fg)=>a.push('<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'">'+esc(s)+'</text>');
draw({sq,t,p,fg,mut,dark});
files["profile/cards/"+id+"-"+mode+".svg"]='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><style>text{font-family:ui-monospace,Consolas,monospace}.pop{animation:appear 12s infinite;animation-delay:var(--d);opacity:0;transform-origin:center;transform-box:fill-box}@keyframes appear{0%{opacity:0;transform:scale(.6)}18%,78%{opacity:1;transform:scale(1)}96%,100%{opacity:0}}@media(prefers-reduced-motion:reduce){.pop{animation:none;opacity:1;transform:none}}</style><rect x="1" y="1" width="'+(w-2)+'" height="'+(h-2)+'" rx="17" fill="'+(dark?"#140A0B":"#FBF3EC")+'" stroke="'+(dark?"#432025":"#EAD3CC")+'" stroke-width="2"/>'+a.join("")+'</svg>';
}
const width=w===630?"49%":w===290?"23%":"100%";
const pic='<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/'+id+'-dark.svg"><img src="profile/cards/'+id+'-light.svg" width="'+width+'" alt="'+esc(opt.alt||id)+'"></picture>';
blocks.push(opt.url?'<a href="'+opt.url+'">'+pic+'</a>':pic);preview.push({id,w});
}
card("header",1280,420,({sq,t,p,mut})=>{
for(let y=0;y<40;y++)for(let x=0;x<40;x++){
const hood=((x-19.5)/17)**2+((y-23)/19)**2<1,face=((x-20)/11.5)**2+((y-22)/12.5)**2<1;
let c=hood?1:0;if(hood&&y>31)c=2;if(face)c=x<17?2:3;
if(face&&y<13+2*Math.sin(x/4))c=1;
if(face&&y>=20&&y<=23&&x>10&&x<31)c=4;
if((x===8||x===32)&&y>=13&&y<=26)c=4;
sq(20+x*9.15,20+y*9.15,7.6,7.6,p[c],c?x*.012+y*.025:-1,1.5)}
[...cfg.name.toUpperCase()].slice(0,8).forEach((ch,k)=>(glyph[ch]||glyph.B).forEach((row,y)=>[...row].forEach((bit,x)=>sq(443+k*151+x*24,62+y*25,20,20,p[bit==="1"?4:0],bit==="1"?k*.19+x*.08+y*.025:-1))));
t(441,293,cfg.role,31);t(441,346,cfg.subtitle,23,mut);t(441,391,cfg.username,18,mut);
},{alt:"BOGAR animated pixel portrait banner"});
card("about",1280,275,({sq,t,p,mut})=>{t(28,42,"> git log --graph --oneline",28,p[4]);["HEAD -> main  Exploring neural networks","Learning ML / LLM engineering","Studied autograd and gradient descent","PyTorch tensors, CUDA, NumPy"].forEach((s,i)=>{sq(39,70+i*48,6,47,p[1]);sq(33,76+i*48,18,18,p[4],i*.15,9);t(79,94+i*48,s,24,i?p[3]:undefined)})},{alt:"Git log about BOGAR"});
card("stack",1280,316,({sq,t,p,mut})=>{t(28,42,"> stack / learning path",28,p[4]);cfg.stack.forEach((s,i)=>{const x=22+i%8*155,y=63+Math.floor(i/8)*120;sq(x,y,145,107,p[0],-1,12);sq(x+14,y+16,27,27,p[3],i*.12,5);t(x+12,y+82,s,Math.min(18,245/s.length),mut)})},{alt:"Technology stack"});
card("stats",630,345,({sq,t,p,mut})=>{t(25,42,"> stats",27,p[4]);["Commits","PRs","Issues","Stars","Repos"].forEach((s,i)=>{const x=22+i*121,v=data?.stats?.[i],n=v==null?0:Math.min(10,Math.ceil(Math.log10(v+1)*3));t(x,85,v==null?"—":v,23);for(let z=0;z<10;z++)sq(x,262-z*16,79,12,p[z<n?3:0],z<n?z*.12:-1,2);t(x,305,s,18,mut)});if(!data)t(25,335,"Awaiting live GitHub data",16,mut)},{alt:"GitHub live statistics"});
card("languages",630,345,({sq,t,p,mut})=>{t(25,42,"> languages",27,p[4]);const ls=data?.languages||[],sum=ls.reduce((a,x)=>a+x[1],0);let end=0;const boundaries=ls.map(x=>(end+=x[1])/sum*100);for(let i=0;i<100;i++){const j=boundaries.findIndex(x=>i+.5<=x);sq(25+i%10*24,67+Math.floor(i/10)*24,20,20,p[j<0?0:1+j%4],j<0?-1:i*.015,3)}if(!sum)t(300,106,"Awaiting data",19,mut);else ls.slice(0,8).forEach((x,i)=>t(299,86+i*29,x[0]+" "+Math.round(x[1]/sum*100)+"%",18,p[1+i%4]))},{alt:"Programming language contribution grid"});
card("roadmap",1280,500,({sq,t,p,mut})=>{t(25,42,"> ML / LLM ENGINEERING ROADMAP",28,p[4]);t(1080,42,cfg.completed+" / 13",23,mut);cfg.roadmap.forEach((s,i)=>{const x=i<7?24:650,y=94+i%7*54,done=i<cfg.completed;sq(x,y-20,25,25,p[done?4:i===cfg.completed?2:0],done?i*.12:-1,3);t(x+39,y,("0"+(i+1)).slice(-2)+" · "+s,Math.min(21,420/s.length),done?p[4]:mut);for(let n=0;n<10;n++)sq(x+445+n*14,y-15,11,11,p[n<(done?10:i===cfg.completed?3:0)?3:0],done?n*.08:-1,2)})},{alt:"13 step ML LLM engineering learning roadmap"});
card("streak",1280,245,({sq,t,p,mut})=>{t(25,40,"> contributions / last year",27,p[4]);for(let x=0;x<53;x++)for(let y=0;y<7;y++){const v=data?.weeks?.[x]?.contributionDays?.find(d=>d.weekday===y)?.contributionCount||0;sq(25+x*16.15,67+y*16.5,13,13,p[v===0?0:v===1?1:v<4?2:v<8?3:4],v?x*.025+y*.08:-1,2)}t(915,90,"Total: "+(data?.total??"—"),24);t(915,131,"Current: "+(data?.current??"—"),24);t(915,173,"Longest: "+(data?.longest??"—"),24);if(!data)t(25,225,"Live calendar will appear after Actions runs",18,mut)},{alt:"Contribution streak heatmap"});
card("projects-title",1280,84,({t,p})=>t(25,54,"> featured projects",28,p[4]));
cfg.projects.forEach((project,i)=>card("project-"+i,630,166,({sq,t,p,mut})=>{sq(23,29,30,30,p[4],.15,4);t(65,54,project.name,27);t(23,101,project.description,20,mut);t(23,138,project.url.slice(19),17,mut)},{alt:project.name,url:project.url}));
card("links-title",1280,84,({t,p})=>t(25,54,"> links",28,p[4]));
cfg.links.forEach((link,i)=>card("link-"+i,290,104,({sq,t,p})=>{sq(20,29,36,36,p[3],i*.2,6);t(69,61,link.label,20)},{alt:link.label,url:link.url}));
card("footer",1280,110,({sq,t,p})=>{t(25,67,"> git push origin main",26);for(let i=0;i<30;i++)sq(381+i*17,38,14,30,p[4],i*.06,3);t(931,68,"Everything up-to-date",23)});
files["README.md"]="<!-- Generated by profile/render.mjs -->\n<div align=\"center\">\n\n"+blocks.join("\n\n")+"\n\n</div>\n";
files["preview.html"]='<!doctype html><meta charset="utf-8"><title>BOGAR preview</title><style>body{background:#0d1117;color:white;font:16px monospace}main{max-width:900px;margin:auto}img{vertical-align:top;margin-bottom:8px}button{margin:12px}</style><main><button onclick="theme(\'dark\')">Dark</button><button onclick="theme(\'light\')">Light</button><section>'+preview.map(v=>'<img data-id="'+v.id+'" width="'+(v.w===630?"49%":v.w===290?"23%":"100%")+'" src="profile/cards/'+v.id+'-dark.svg">').join("")+'</section></main><script>function theme(t){document.body.style.background=t==="dark"?"#0d1117":"#fff";document.querySelectorAll("img").forEach(i=>i.src="profile/cards/"+i.dataset.id+"-"+t+".svg")}</script>';
return files;
};
const files=render(config,data);
for(const [path,content] of Object.entries(files)){fs.mkdirSync(path.split('/').slice(0,-1).join('/')||'.',{recursive:true});fs.writeFileSync(path,content)}
console.log('Rendered '+Object.keys(files).length+' files');
