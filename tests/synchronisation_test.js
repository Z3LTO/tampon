const {serve,open,profil,ok}=require('./outils.js');
(async()=>{const s=await serve(require('path').join(__dirname,'..'),0);const U='http://localhost:'+s.address().port+'/';
const cl=n=>({id:'cli'+n+'00',type:'part',nom:'Client '+n,adresse:'x',cp:'17000',ville:'LR',email:'',siren:''});
const uid='11111111-1111-1111-1111-111111111111';
const base=(cls,meta)=>({profile:profil(),clients:cls,docs:[],seq:{},journal:[],snooze:{},meta:meta||{},catalogue:[]});
const {b,p,errs}=await open(U);
const setup=async(local,remote,ver,off)=>{await p.evaluate(([l,r,v,o])=>{localStorage.clear();if(l)localStorage.setItem('tampon.v3',JSON.stringify(l));localStorage.setItem('MOCK',JSON.stringify({user:1,files:{},rows:r?{'11111111-1111-1111-1111-111111111111':{data:r,version:v}}:{}}));if(o)localStorage.setItem('MOCK_OFF','1')},[local,remote,ver,off]);await p.goto(U+'?'+Math.random()+'#clients');await p.waitForTimeout(500)};
const L=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('tampon.v3')).clients.map(c=>c.nom).join());
const R=()=>p.evaluate(()=>{const r=JSON.parse(localStorage.MOCK).rows['11111111-1111-1111-1111-111111111111'];return r.data.clients.map(c=>c.nom).join()+'|v'+r.version});
const add=async n=>{await p.click('#newClient');await p.fill('#cNom',n);await p.click('#cSave');await p.waitForTimeout(100)};
// 1. ajout puis fermeture immédiate (avant l'envoi différé)
await setup(base([cl(1)],{uid}),base([cl(1)],{uid}),3);await add('Nouveau');await p.reload();await p.waitForTimeout(2300);
ok((await L()).includes('Nouveau'),'1 appli fermée juste après un ajout : rien n’est perdu ['+await L()+'] serveur '+await R());
// 2. ouverture hors ligne avec un appareil en retard, puis retour du réseau : ne pas écraser le serveur
await setup(base([cl(1)],{uid}),base([cl(1),cl(2)],{uid}),9,true);await add('HorsLigne');await p.waitForTimeout(1700);
await p.evaluate(()=>{localStorage.removeItem('MOCK_OFF');window.dispatchEvent(new Event('online'))});await p.waitForTimeout(2300);
ok((await R()).includes('Client 2'),'2 le serveur garde ce que l’autre appareil a ajouté : '+await R());
const dl=await p.isVisible('#dlg');ok(dl,'2b Tampon demande quelle version garder');
if(await p.isVisible('#cfLocal')){await p.click('#cfLocal');await p.waitForTimeout(500);ok((await R()).startsWith('Client 1,HorsLigne|v10'),'2c choix « cet appareil » : '+await R())}
// 3. données sans compte + compte existant : fermer la question ne doit rien écraser
await setup(base([cl(5)]),base([cl(1)],{uid}),4);ok(await p.isVisible('#csRemote'),'3 question posée');
await p.mouse.click(5,5);await p.waitForTimeout(200);await add('Encore');await p.waitForTimeout(2200);
ok((await R()).startsWith('Client 1|v4'),'3b question fermée : serveur intact : '+await R());
// 4. nouveau compte
await setup(base([cl(7)]),null,0);await p.waitForTimeout(300);ok((await R())==='Client 7|v1','4 premier envoi : '+await R());
await add('Suite');await p.waitForTimeout(2000);ok((await R())==='Client 7,Suite|v2','4b envoi suivant : '+await R());
await p.waitForTimeout(500);await p.reload();await p.waitForTimeout(600);ok((await R()).endsWith('v2'),'4c rouvrir ne renvoie rien : '+await R());
console.log('erreurs JS',errs);await b.close();s.close()})();
