// Faux Supabase : l'état « serveur » vit dans localStorage.MOCK, donc survit aux rechargements
(()=>{const G=()=>JSON.parse(localStorage.getItem('MOCK')||'{"rows":{},"files":{},"user":null}');const S=s=>localStorage.setItem('MOCK',JSON.stringify(s));
const off=()=>localStorage.getItem('MOCK_OFF')==='1';const E={message:'reseau'};
const uid='11111111-1111-1111-1111-111111111111';let cb=null;
const table=()=>{const q={op:'select',eqs:{}};const run=()=>{if(off())return {data:null,error:E};const s=G();const r=s.rows[uid];
   if(q.op==='select')return {data:r||null,error:null};
   if(q.op==='insert'&&r)return {data:null,error:{message:'duplicate',code:'23505'}};
   if(q.op==='upsert'||q.op==='insert'){s.rows[uid]=JSON.parse(JSON.stringify(q.v));S(s);return {data:{version:q.v.version},error:null}}
   if(q.op==='update'){if(!r||('version' in q.eqs&&q.eqs.version!==r.version))return {data:[],error:null};s.rows[uid]=Object.assign(r,JSON.parse(JSON.stringify(q.v)));S(s);return {data:[{version:s.rows[uid].version}],error:null}}};
  const o={select(){return o},eq(k,v){q.eqs[k]=v;return o},upsert(v){q.op='upsert';q.v=v;return o},insert(v){q.op='insert';q.v=v;return o},update(v){q.op='update';q.v=v;return o},
   maybeSingle:async()=>run(),single:async()=>run(),then(a,b){return Promise.resolve(run()).then(a,b)}};return o};
const u={id:uid,email:'a@b.fr'};
window.__TAMPON_TEST_SB={createClient:()=>({auth:{onAuthStateChange(f){cb=f},getSession:async()=>({data:{session:G().user?{user:u}:null}}),
  signInWithPassword:async()=>{const s=G();s.user=1;S(s);cb('SIGNED_IN',{user:u});return {}},signUp:async()=>({data:{}}),signOut:async()=>{const s=G();s.user=null;S(s);cb('SIGNED_OUT',null)}},
  from:table,rpc:async()=>off()?{error:E}:{data:{formule:'complet',essai_debut:null}},
  functions:{invoke:async(n,{body})=>{const r=JSON.parse(localStorage.getItem('MOCK_IA')||'null');return r?{data:r}:{error:E}}},
  storage:{from:()=>({upload:async(p,b)=>{if(off())return {error:E};const d=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});const s=G();s.files[p]=d;S(s);return {data:{path:p}}},
    download:async p=>{const s=G();if(off()||!s.files[p])return {error:E};const [h,b]=s.files[p].split(',');return {data:new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))])}},remove:async ps=>{const s=G();ps.forEach(p=>delete s.files[p]);S(s);return {}}})}
 })}})();
