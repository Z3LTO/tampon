// Vérifie que appliquer() transforme une action IA en brouillon sans rien inventer.
const fs=require('fs');const src=fs.readFileSync(require('path').join(__dirname,'..','app.js'),'utf8');
const grab=n=>{const i=src.indexOf('function '+n+'(');let d=0,j=src.indexOf('{',i);for(let k=j;k<src.length;k++){if(src[k]=='{')d++;if(src[k]=='}'&&--d==0)return src.slice(i,k+1)}};
let DB={docs:[{id:'d1',type:'devis',num:'D-001',lignes:[],relances:[]},{id:'f1',type:'facture',num:'F-002',lignes:[],relances:[{niveau:1}]}],clients:[]};
const P=()=>({}),avecTVA=()=>true,r2=x=>Math.round(x*100)/100,save=()=>{},uid=()=>'n'+Math.random().toString(36).slice(2,8);
const newDocData=(type,clientId)=>({id:uid(),type,clientId,lignes:[]});
const clientMissing=c=>c?[]:['le client'];
eval(grab('findOrCreateClient')+';'+grab('appliquer'));
let r=appliquer({type:'devis',client:'M. Durand',lignes:[{d:'Plomberie',q:3,u:'h',pu:45}],message:'Devis prêt.'});
console.assert(r.open&&DB.docs[0].lignes[0].pu===45&&DB.clients[0].nom==='M. Durand','devis');
r=appliquer({type:'facture',client:'M. Durand',ttc:true,lignes:[{d:'Pose',q:1,pu:120}],message:'ok'});
console.assert(DB.docs[0].lignes[0].pu===100&&DB.clients.length===1,'ttc + client réutilisé');
r=appliquer({type:'relance',doc:'F-002',message:'Relance prête'});console.assert(r.mail==='f1'&&r.kind===2,'relance niveau 2');
r=appliquer({type:'relance',doc:'F-999',message:'x'});console.assert(!r.mail,'doc inventé ignoré');
r=appliquer({type:'facturer_devis',doc:'D-001',message:'ok'});console.assert(r.devis==='d1','facturer devis');
r=appliquer({type:'devis',lignes:[],message:'Quel prix ?'});console.assert(!r.open&&r.x==='Quel prix ?','pas de brouillon sans lignes');
console.log('tests ok');
