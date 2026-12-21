// Every photo the owner uploads must be in the film, whatever the style, structure or time left (a repeated caption once got whole picture beats dropped).
process.env.AI_MODE='offline';
const { parseBriefRules, cleanBrief, briefToPlanRules } = await import('../server/ai/brief.js');
const { directMotion } = await import('../server/ai/motion/director.js');
const { readMotion } = await import('../server/ai/motion/page.js');
const { forget } = await import('../server/ai/motion/memory.js');
const assets=[{id:1,kind:'logo',url:'/u/logo.png',role:'logo'},{id:2,kind:'image',url:'/u/cake.jpg',role:'photo'},{id:3,kind:'image',url:'/u/cup.jpg',role:'photo'}];
let miss={};
for(let i=0;i<40;i++){forget(); const brief=cleanBrief({...parseBriefRules('Kemi Cakes, we bake birthday and wedding cakes in Lekki. Call 0803 123 4567'),kind:'business'}); const plan=briefToPlanRules(brief);
 const r=await directMotion({plan,brief,assets,useAi:false}); const code=r.code||r.html;
 for(const a of assets) if(!code.includes(a.url)){ const M=readMotion(code); const k=a.url+' | '+M.beats.map(b=>b.type+(b.layout?':'+b.layout:'')).join('>'); miss[k]=(miss[k]||0)+1; }}
const n = Object.keys(miss).filter((k) => !k.includes("logo")).length; console.log(n ? "FAIL an uploaded photo was left out: " + JSON.stringify(miss) : "Uploaded photos are always in the film"); process.exit(n ? 1 : 0);
