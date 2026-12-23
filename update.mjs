import fs from 'node:fs';
const key=process.env.ANTHROPIC_API_KEY;
if(!key)throw new Error('Add the ANTHROPIC_API_KEY repository secret');
const data=JSON.parse(fs.readFileSync('data.json','utf8'));
const known={};
for(const l of fs.readFileSync('index.html','utf8').match(/const seed=`([^`]*)`/)[1].split('\n')){const f=l.split('|');known[f[0]]={p:f[4],d:f[6]}}
for(const r of data.rows)known[r.t]=r;
const today=new Date().toISOString().slice(0,10);
const since=new Date(Date.now()-30*864e5).toISOString().slice(0,10);
const messages=[{role:'user',content:`Today is ${today}. Search the web for Michael Burry trades disclosed on or after ${since}. Known (ticker:position:date): ${Object.entries(known).map(([t,r])=>t+':'+r.p+':'+r.d).join(',')}. Search financial news, his X account @michaeljburry and free previews of his Substack Cassandra Unchained. Report only changes not already known, each with a source link. Reply with only JSON: {"changes":[{"t":"ticker","n":"company","c":"headquarters country, USA for United States","s":"sector","p":"L, S or X for closed","a":"move, max 8 words","d":"YYYY-MM-DD","url":"source link"}]}. If nothing is new, return an empty list.`}];
let reply;
for(let i=0;i<5;i++){
  const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:'claude-sonnet-5-6',max_tokens:8000,messages,tools:[{type:'web_search_20250305',name:'web_search',max_uses:10}]})});
  if(!res.ok)throw new Error(res.status+' '+await res.text());
  reply=await res.json();
  if(reply.stop_reason!=='pause_turn')break;
  messages.push({role:'assistant',content:reply.content});
}
const text=reply.content.filter(b=>b.type==='text').map(b=>b.text).join('');
const at=text.search(/\{\s*"changes"/);
if(at<0||reply.stop_reason!=='end_turn')throw new Error('Incomplete reply');
for(const x of JSON.parse(text.slice(at,text.lastIndexOf('}')+1)).changes){
  const t=String(x.t||'').toUpperCase();
  if(!t||!['L','S','X'].includes(x.p)||!/^\d{4}-\d\d-\d\d$/.test(x.d)||x.d>today||x.d<since||!/^https:\/\//.test(x.url)||x.d<(known[t]?.d||''))continue;
  const i=data.rows.findIndex(r=>r.t===t),row={...x,t};
  if(i<0)data.rows.push(row);else data.rows[i]=row;
}
data.updated=new Date().toISOString();
fs.writeFileSync('data.json',JSON.stringify(data,null,1));
