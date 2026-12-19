// Fixed public point. Never forward client-controlled parameters or headers.
const path='/v2/point/51.5074/-0.1278/30';
const upstream='https://api.adsb.lol/v2/point/51.5074/-0.1278/30';
const headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'};
let pending,expires=0;
async function read(){
 const r=await fetch(upstream,{headers:{'User-Agent':'LondonSkySymphony (https://nurarara.github.io/sky-symphony/)'},redirect:'manual',signal:AbortSignal.timeout(7500)});
 if(!r.ok)return [r.status>=400?r.status:502,'{"error":"Upstream unavailable"}'];
 const {ac,now}=await r.json();
 if(!Array.isArray(ac)||!now)throw Error();
 return [200,JSON.stringify({now,source:'https://adsb.lol/',ac:ac.map(({hex,flight,lat,lon,alt_baro,gs,track,baro_rate,t})=>({hex,flight,lat,lon,alt_baro,gs,track,baro_rate,t}))})];
}
export default {async fetch(req,env,ctx){
 const u=new URL(req.url);
 if(u.pathname!==path||u.search||req.method!=='GET')return new Response('London Sky Symphony • Flight data from https://adsb.lol/',{status:404});
 if(Date.now()>=expires){
  expires=Date.now()+5000;
  pending=read().catch(e=>{console.error(String(e));return [502,JSON.stringify({error:'Unavailable'})]});
 }
 const [status,body]=await pending;
 const response=new Response(body,{status,headers:{...headers,'Cache-Control':status===200?'public, max-age=5':'no-store'}});
 return response;
}};
