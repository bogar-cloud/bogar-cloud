import {readFile,mkdir,writeFile,rename} from 'node:fs/promises';
const root = new URL('./',import.meta.url);
const config = JSON.parse(await readFile(new URL('config.json',root),'utf8'));
const token=process.env.GITHUB_TOKEN;
if (!token) { console.log('No GITHUB_TOKEN; keeping the existing data or showing sample data.'); process.exit(0); }
async function graphql(query,variables) {
  const res=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','User-Agent':'BOGAR-profile'},body:JSON.stringify({query,variables})});
  const body=await res.json();
  if (!res.ok||body.errors?.length) throw new Error(body.errors?.map(e=>e.message).join('; ') || 'HTTP '+res.status);
  return body.data;
}
const core=await graphql(`query($login:String!){
  user(login:$login){
    login followers{totalCount}
    contributionsCollection{
      totalCommitContributions totalPullRequestContributions totalIssueContributions
      contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}
    }
  }
}`,{login:config.username});
if (!core.user) throw new Error('GitHub user not found');
const repos=[]; let cursor=null;
do {
  const result=await graphql(`query($login:String!,$cursor:String){
    user(login:$login){repositories(first:100,after:$cursor,privacy:PUBLIC,ownerAffiliations:OWNER){
      pageInfo{hasNextPage endCursor}
      nodes{name url description stargazerCount isFork primaryLanguage{name color} languages(first:100,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}
    }}
  }`,{login:config.username,cursor});
  const page=result.user.repositories;
  repos.push(...page.nodes);
  cursor=page.pageInfo.hasNextPage?page.pageInfo.endCursor:null;
} while(cursor);
const data=core.user.contributionsCollection, calendar=data.contributionCalendar;
const languages={};
for(const repo of repos.filter(r=>!r.isFork)) for(const edge of repo.languages.edges) {
  const name=edge.node.name;
  languages[name]??={size:0,color:edge.node.color};
  languages[name].size+=edge.size;
}
const out={stats:{commits:data.totalCommitContributions,prs:data.totalPullRequestContributions,issues:data.totalIssueContributions,stars:repos.reduce((a,r)=>a+r.stargazerCount,0),repos:repos.length,followers:core.user.followers.totalCount},contributions:{total:calendar.totalContributions,days:calendar.weeks.flatMap(w=>w.contributionDays)},languages,repos:repos.map(({name,url,description,stargazerCount,primaryLanguage})=>({name,url,description,stars:stargazerCount,language:primaryLanguage?.name??null}))};
await mkdir(new URL('data/',root),{recursive:true});
await writeFile(new URL('data/github.tmp',root),JSON.stringify(out,null,2)+'\n');
await rename(new URL('data/github.tmp',root),new URL('data/github.json',root));
console.log('Fetched visible GitHub activity and public repositories for '+config.username);
