var process = globalThis.process || { env: {} };
async function oo(t){let e=globalThis.__animoraAi;if(!e)throw new Error("The AI is not connected.");return e(t)}var mn={typing:["search"],chat:["chat"],ring3d:["carousel"],prices:["menu"],countdown:["countdown"],beforeafter:["split"],numbers:["stats","bignum"],reel:["reel","photo"],location:["location"],offer:["burst","coupon"],steps:["steps"],checklist:["checklist"],bigtype:["kinetic","poster"],liquid:["goo"],orbit:["orbit"],cards:["deck"],notifs:["notifs"],compare:["compare"],map:["map"],highlight:["highlight"]},_a=Object.keys(mn),bn=/^(.)\1{3,}$|^[^aeiouy\s\d]{6,}$|(asdf|qwer|zxcv|lorem|ipsum|test test)/i;function ct(t,e=80,{keepCase:i=!1}={}){let a=String(t??"").replace(/[​-‍﻿]/g,"").replace(/\s+/g," ").replace(/([!?.,])\1{1,}/g,"$1").replace(/\s+([!?.,:;])/g,"$1").trim();if(!a||bn.test(a))return"";let d=a.replace(/[^A-Za-z]/g,"");return!i&&d.length>5&&d.replace(/[^A-Z]/g,"").length/d.length>.7&&(a=a.toLowerCase().replace(/(^|[.!?]\s+)([a-z])/g,(r,u,y)=>u+y.toUpperCase()).replace(/\bi\b/g,"I")),i||(a=a.charAt(0).toUpperCase()+a.slice(1)),wn(a).slice(0,e).trim()}var yn={whatsapp:"WhatsApp",instagram:"Instagram",facebook:"Facebook",tiktok:"TikTok",youtube:"YouTube",lagos:"Lagos",abuja:"Abuja",ikeja:"Ikeja",lekki:"Lekki",ibadan:"Ibadan",kano:"Kano",nigeria:"Nigeria",naija:"Naija",yaba:"Yaba",surulere:"Surulere",ajah:"Ajah","port harcourt":"Port Harcourt",enugu:"Enugu",kaduna:"Kaduna",benin:"Benin",ogun:"Ogun",ikoyi:"Ikoyi","victoria island":"Victoria Island",gbagada:"Gbagada",maryland:"Maryland",ikorodu:"Ikorodu"},no={ur:"your",u:"you",pls:"please",plz:"please",abt:"about",cheap:"affordable"};function wn(t){return t=t.replace(/\b(whatsapp|instagram|facebook|tiktok|youtube|port harcourt|victoria island|[a-z]+)\b/gi,e=>yn[e.toLowerCase()]||(no[e.toLowerCase()]&&e.toLowerCase()!=="cheap"?no[e.toLowerCase()]:e)),t}var xn=t=>String(t).toLowerCase().replace(/(^|[\s&-])([a-z])/g,(e,i,a)=>i+a.toUpperCase()),ao=t=>Math.round(t).toLocaleString("en-US");function Lt(t){return String(t).replace(/(?:₦|\bNGN\b|\bN(?=\s?\d))\s?(\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:\s?(k)\b)?/gi,(e,i,a)=>`\u20A6${ao(Number(i.replace(/,/g,""))*(a?1e3:1))}`).replace(/\b(\d{1,3}(?:,\d{3})+|\d+)(?:\s?(k))?\s?naira\b/gi,(e,i,a)=>`\u20A6${ao(Number(i.replace(/,/g,""))*(a?1e3:1))}`)}var Dt=(t,e,i)=>ct(Lt(t),e,i);var kn=[[/cake|bak|pastr/i,"cake"],[/pay|bank|money|card/i,"card"],[/deliver|ride|logistic|dispatch|truck/i,"scooter"],[/phone|mobile|app/i,"phone"],[/secure|safe|trust|insur/i,"shield"],[/love|beauty|care|health|hair|spa/i,"heart"],[/gift|event|party/i,"gift"],[/home|house|estate|property/i,"home"],[/fast|quick|speed|instant|power/i,"bolt"],[/star|best|top|quality|premium/i,"star"],[/shop|store|buy|bag|fashion|cloth/i,"bag"],[/chat|whatsapp|message|talk|support/i,"chat"],[/time|hour|open|24/i,"clock"],[/pin|location|visit|near|address/i,"pin"]],de=(t,e)=>(kn.find(([i])=>i.test(t))||[0,e||"star"])[1];function pe(t,e={},i=[]){let a=t.business||{},d=Dt(e.name||a.name||String(t.title||"").split(/[-–|]/)[0]||"Your brand",28);(d===d.toLowerCase()||d===d.toUpperCase()||/^[A-Z][a-z]+( [a-z]+)+$/.test(d))&&(d=xn(d));let r=m=>[...new Set((Array.isArray(m)?m:[]).map(v=>Dt(v,46)).filter(Boolean))],u=r((t.scenes||[]).flatMap(m=>[].concat(m.on_screen_text||[]))),y=(i||[]).filter(m=>(m.kind||"image")==="image"),s=y.find(m=>m.role==="logo"||/logo/i.test(m.name||"")),c=y.filter(m=>m!==s),n=r(e.headlines).length?r(e.headlines):u.filter(m=>!/^\+?\d[\d\s-]{6,}$/.test(m)&&m.toLowerCase()!==d.toLowerCase()&&!(a.location&&String(m).toLowerCase().includes(String(a.location).toLowerCase().slice(0,14)))&&!/^@\w/.test(m)).slice(0,4),l=Dt(e.category||a.category||"",50);return{brand:d,cat:l,headlines:n,products:r(e.products),features:r(e.features),ctas:r(e.ctas),phone:Dt(e.contact||a.phone||"",40,{keepCase:!0}),address:Dt(a.location||e.address||"",70),logo:s,photos:c,goal:Dt(e.goal||"",80),cta:Dt(e.cta||t.cta||r(e.ctas)[0]||"Order now",30),text:`${l} ${d} ${t.title||""} ${e.goal||""} ${e.extra||""} ${(e.products||[]).join(" ")}`}}var io=/\b(?:birthday|b-?day)\b/i,vn=/\b(?:my|our|his|her|their)\s+(?:brother|sister|mum|mom|mother|dad|father|friend|partner|husband|wife|son|daughter|cousin|uncle|aunt|grandma|grandmother|grandpa|grandfather|child|parent|sibling)\b/i,Tn=/\b(?:turning|turns|turned|celebrating)\s+(?:the\s+)?(?:\d{1,2}(?:st|nd|rd|th)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty)\b/i,so=t=>Array.isArray(t)?t:t==null?[]:[t];function he(t={},e={}){let i=(e.scenes||[]).flatMap(n=>[...so(n?.on_screen_text),n?.voiceover]),a=[t.category,t.name,t.goal,t.headline,...so(t.headlines),t.pasteText,t.extra,e.title,e.business?.category,e.business?.name,...i].filter(Boolean).join(" ");if(!io.test(a))return!1;let d=String(t.category||"").trim(),r=/^(?:personal\s+)?birthday(?:\s+(?:greeting|video|film))?$/i.test(d),u=!!(t.relationship||t.milestone||t.personalMessage||(t.memories||[]).length),y=vn.test(a),s=Tn.test(a)&&io.test(a),c=/\b(?:happy\s+birthday|birthday\s+(?:video|film|greeting|message|wishes?)\s+(?:for|to)\s+(?:my|our|his|her|their)\b)/i.test(a);return t.kind==="personal"||r||u||y||s||c}var It=/burial|funeral|obituar|memorial|in memory|in loving memory|tribute|condolence|rest in peace|\brip\b|passed away|celebration of life|\bthe late\b|\blate (?:mr|mrs|mama|papa|pa|chief|dr|pastor|elder)\b|homegoing|home going|wake keep|vigil|eulogy|lying in state/i,co=/announc|church|ministry|fellowship|crusade|revival|conference|summit|seminar|workshop|programme|program\b|concert|show\b|school event|prize giving|convocation|open day|meeting|invitation|reunion|launch party|party|gala|festival|ceremony|service of|thanksgiving|dedication|outreach|resumption|resumes|holiday|notice/i,po=/birthday|b-?day|anniversary|wedding|engagement|bridal|tribute|memorial|in memory|funeral|graduat|congrat|baby|naming|thank ?you|valentine|christmas|easter|eid|ramadan|new year|mother|father|mum|mom|dad|brother|sister|friend|love|celebrat|proposal|retire|promotion|farewell|welcome home/i,Sn=/\b(visit|call|whats\s?app|order|buy|shop|store|website|web\s?site|dm\b|download|book(?:\s+now)?|contact|follow|subscribe|click|sign\s?up|get yours|our number)\b/i,ro=/(\+?\d[\d\s-]{7,}\d)/,lo=/https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|ng|app|io|co|org|net|store|shop|site|online)\b/i;function Et(t={}){let e=`${t.category||""} ${t.name||""}`;return t.kind==="cause"?"cause":t.kind==="business"?"business":t.kind==="personal"||t.kind==="event"||t.kind==="announcement"||(It.test(e)||co.test(e))&&!/planner|studio|shop|store|boutique|catering|rentals?|hire|decor|designer|salon|funeral (?:home|directors?)|undertaker|mortuary/i.test(e)||po.test(e)&&!/planner|studio|shop|store|boutique|bakery|cakes?\b|catering|rentals?|hire|photograph|decor|designer|salon|services?\b/i.test(e)?"social":"business"}function ee(t={}){let e=`${t.category||""} ${t.name||""}`.toLowerCase(),i=Et(t);return i==="cause"?"Donate today":i==="business"?"Order now":/birthday|b-?day/.test(e)?"Happy birthday!":/anniversary/.test(e)?"Happy anniversary!":/wedding|engagement|bridal/.test(e)?"See you there":/graduat/.test(e)?"Congratulations!":It.test(e)?"Forever in our hearts":/announc|notice|resum|holiday/.test(e)||t.kind==="announcement"?"Thank you":t.kind==="event"||co.test(e)?"You are invited":"With love"}function ho(t={}){let e=[].concat(t.ctas||(t.cta?[t.cta]:[])).filter(Boolean);if(Et(t)!=="social")return e;let i=String(t.contact||""),a=t.kind==="personal"||It.test(`${t.category||""} ${t.name||""}`)||po.test(`${t.category||""} ${t.name||""}`);return e.filter(d=>Sn.test(d)?a&&t.kind!=="event"?!1:/call|whats\s?app|number|dm\b/i.test(d)?ro.test(i):/website|web\s?site|click|sign\s?up/i.test(d)?lo.test(i):/store|visit|shop/i.test(d)?!!i.replace(ro,"").replace(lo,"").trim():!1:!0)}var uo=[{id:"memorial",re:It,styles:["mono-editorial","graphite-pro","prime-estate"],angles:["calm"],layouts:["invite"],concept:"Dignified and quiet: few words, long holds, no decoration."},{id:"faith",re:/church|ministry|fellowship|worship|christian|mosque|islam|prayer|gospel|crusade|revival|assembly|thanksgiving service|choir/i,styles:["glory-light","gold-luxe","ocean-breeze","prime-estate"],angles:["calm","story","photos"],layouts:["invite","poster","event"],concept:"Reverent and warm: light and rest, time and place clear, nothing loud."},{id:"luxury",avoid:["search","notif","toggles","swap","chat","receipt","phone","button","countdown","ring","stat"],re:/luxur|perfume|fragrance|\boud\b|jewel|watch(?:es)?\b|couture|bespoke|premium|high.?end|designer|diamond|signature collection|haute/i,styles:["gold-luxe"],alts:["graphite-pro","mono-editorial","studio-white"],angles:["calm","clean","story"],layouts:["poster","photo","invite"],concept:"Restraint: dark stage, one serif voice, space around the product, almost no copy."},{id:"wedding",re:/wedding|engagement|bridal|traditional marriage|white wedding|save the date/i,styles:["gold-luxe","beauty-bloom","glory-light","mono-editorial"],angles:["calm","story","photos"],layouts:["invite","photo","poster"],concept:"Romantic and unhurried: serif type, soft light, their photos first."},{id:"birthday",re:/birthday|b-?day|anniversary|celebrat|owambe|milestone/i,styles:["owambe-party","retro-pop","neon-nights","fresh-market"],angles:["loud","photos","type"],layouts:["poster","photo","collage","event"],concept:"Joyful and personal: big friendly type, their photo, one burst of colour."},{id:"music",re:/concert|festival|\bdj\b|album|\bgig\b|live band|nightlife|night club|\bclub\b|afrobeat|amapiano|rave|comedy night|karaoke|listening party/i,styles:["neon-nights","street-hype","sports-blitz","owambe-party"],angles:["loud","type"],layouts:["poster","diagonal","photo","event"],concept:"Loud and kinetic: condensed type, hard contrast, the artist or crowd big."},{id:"corporate",avoid:["notif","chat","receipt","search","swap","countdown"],re:/corporate|summit|conference|expo\b|seminar|forum|symposium|webinar|\bagm\b|investor|networking|leadership|masterclass|workshop|business event|b2b|tech event|hackathon/i,styles:["clean-pro","graphite-pro","fintech-blue","mono-editorial"],angles:["clean","type","story"],layouts:["event","blocks","services","poster"],concept:"Clear and credible: grid, one accent, sans type, details easy to scan."},{id:"realestate",avoid:["notif","chat","search","swap","toggles","receipt"],re:/real ?estate|property|apartment|duplex|\bland\b|estate|house for|housing|rent(?:al)?s?\b|for sale|lease|mortgage/i,styles:["prime-estate","graphite-pro","gold-luxe"],angles:["photos","clean","calm"],layouts:["photo","diagonal","services","poster"],concept:"Aspirational and factual: the building first, price and place readable at a glance."},{id:"restaurant",avoid:["toggles","swap","chat","phone"],re:/restaurant|kitchen|\bcafe\b|eatery|bukka|buka|canteen|grill|suya|catering|\bbar\b|lounge|food|meal|menu|chop|bistro|pizza|burger/i,styles:["naija-bold","retro-pop","fresh-market"],angles:["photos","loud","story"],layouts:["menu","photo","price","collage"],concept:"Appetite first: warm colour, the food big, the offer and how to order obvious."},{id:"bakery",re:/bak(?:ery|ing|er)|cakes?\b|pastr|dessert|cupcake|ice ?cream|confection/i,styles:["fresh-market","beauty-bloom","retro-pop"],angles:["photos","type","clean"],layouts:["photo","price","collage","poster"],concept:"Sweet and light: soft colour, rounded type, the product close up."},{id:"education",avoid:["notif","chat","receipt","search","swap","toggles"],re:/school|college|universit|academy|nursery|tutorial|lesson|admission|resum(?:es|ption)|exam|graduat|convocation|scholarship|class(?:es)?\b/i,styles:["clean-pro","ocean-breeze","studio-white","kiddies-fun"],angles:["clean","type","story"],layouts:["blocks","event","poster"],concept:"Trustworthy and clear: light stage, plain type, dates impossible to miss."},{id:"kids",re:/kid|children|toddler|baby|playground|daycare/i,styles:["kiddies-fun","fresh-market","ocean-breeze"],angles:["loud","photos"],layouts:["poster","photo","collage"],concept:"Playful and bright."},{id:"sports",re:/sport|football|gym|fitness|training|marathon|tournament|match day/i,styles:["sports-blitz","street-hype","neon-nights"],angles:["loud","type"],layouts:["diagonal","poster","photo"],concept:"Fast and strong."},{id:"fashion",avoid:["toggles","swap","chat","phone"],re:/fashion|cloth|wear|boutique|ankara|thrift|sneaker|shoes?\b|tailor/i,styles:["street-hype","mono-editorial","afro-vibes","gold-luxe"],angles:["photos","type","loud"],layouts:["photo","collage","diagonal","poster"],concept:"Editorial: the look first, type as a caption."},{id:"beauty",avoid:["toggles","swap","chat","phone","search"],re:/beauty|salon|hair|\bspa\b|makeup|skincare|lash|nails?\b|barber/i,styles:["beauty-bloom","gold-luxe","studio-white"],angles:["calm","photos","clean"],layouts:["photo","collage","poster"],concept:"Soft and polished."},{id:"tech",re:/tech|software|\bapp\b|saas|startup|digital|\bai\b|developer|fintech|crypto|data/i,styles:["midnight-glow","tech-pulse","fintech-blue"],angles:["clean","type","loud"],layouts:["poster","services","blocks"],concept:"Precise and modern."},{id:"health",re:/health|clinic|hospital|pharmacy|dental|wellness|doctor|medical/i,styles:["health-pulse","ocean-breeze","clean-pro"],angles:["clean","calm","story"],layouts:["services","blocks","poster"],concept:"Calm and reassuring."},{id:"announcement",re:/announc|notice|resum|holiday|closure|update|reminder|new hours|opening hours/i,styles:["studio-white","clean-pro","mono-editorial","midnight-glow"],angles:["type","clean","calm"],layouts:["blocks","poster","event"],concept:"Plain and direct: the one thing to know, big."}],On={id:"general",styles:["studio-white","clean-pro","mono-editorial","ocean-breeze","midnight-glow"],angles:["type","photos","clean","calm","story","loud"],layouts:[],concept:"Clear and simple."};function ue(t={}){let e=`${t.category||""} ${t.name||""} ${t.headline||""} ${(t.features||[]).join(" ")}`,i=`${t.category||""} ${t.name||""}`;return uo.find(a=>a.re.test(i))||uo.find(a=>a.re.test(e))||On}var Nn=["typo","brandFirst","photoFirst","atmospheric","documentary","reveal","story"],An=new Set(["photoFirst","atmospheric","documentary","reveal"]),Rn=["card","minimal","poster","photo","cta","stack","split"],$n={memorial:.8,luxury:.9,corporate:.75,fashion:.8,beauty:.6,education:.7,wedding:.5,faith:.5,announcement:.85,realestate:.5,health:.5,general:.4,tech:.25,music:.2,restaurant:.2,bakery:.15,kids:0,birthday:0,sports:.15};var go={memorial:{open:["atmospheric","documentary","typo"],end:["minimal","poster","photo"],photos:["editorial","full"],left:.6},faith:{open:["atmospheric","photoFirst","story","typo"],end:["poster","photo","card"],photos:["full","editorial","split"],left:.3},luxury:{open:["atmospheric","brandFirst","photoFirst"],end:["minimal","photo","poster"],photos:["editorial","full"],left:.7},wedding:{open:["atmospheric","documentary","photoFirst","brandFirst"],end:["poster","photo","minimal"],photos:["editorial","full","split"],left:.4},birthday:{open:["typo","reveal","photoFirst"],end:["card","poster","photo"],photos:["float","split","full"],left:0},music:{open:["reveal","typo","photoFirst"],end:["poster","card","photo"],photos:["full","split","float"],left:.15},corporate:{open:["typo","brandFirst","documentary","story"],end:["card","minimal","poster"],photos:["split","editorial","float"],left:.6},realestate:{open:["photoFirst","atmospheric","brandFirst","documentary"],end:["photo","card","poster"],photos:["full","split","editorial"],left:.3},restaurant:{open:["photoFirst","reveal","typo"],end:["card","photo","poster"],photos:["full","split","float"],left:.15},bakery:{open:["photoFirst","typo","reveal"],end:["card","poster","photo"],photos:["float","split","full"],left:.1},education:{open:["typo","brandFirst","documentary","story"],end:["card","poster","minimal"],photos:["split","editorial","float"],left:.5},kids:{open:["typo","reveal","photoFirst"],end:["card","poster"],photos:["float","full"],left:0},sports:{open:["reveal","typo","photoFirst"],end:["poster","card","photo"],photos:["full","split"],left:.1},fashion:{open:["photoFirst","atmospheric","typo"],end:["minimal","photo","poster"],photos:["editorial","full"],left:.6},beauty:{open:["atmospheric","photoFirst","brandFirst"],end:["minimal","photo","card"],photos:["editorial","full","split"],left:.5},tech:{open:["typo","brandFirst","reveal"],end:["card","poster","minimal"],photos:["split","editorial","float"],left:.4},health:{open:["brandFirst","documentary","typo"],end:["card","minimal","poster"],photos:["split","editorial","float"],left:.4},announcement:{open:["typo","story","documentary"],end:["poster","minimal","card"],photos:["split","editorial"],left:.7},general:{open:["typo","brandFirst","photoFirst","documentary"],end:["card","minimal","poster"],photos:["float","split","editorial","full"],left:.3}},Fn={memorial:["reveal","brandFirst"],faith:["reveal"],luxury:["reveal"],wedding:["reveal"],beauty:["reveal"],fashion:["reveal"],announcement:["reveal"],health:["reveal"],education:["reveal"]},fo={type:{open:["typo","story","reveal"],end:["poster","minimal"]},photos:{open:["photoFirst","documentary","atmospheric"],end:["photo","card"]},calm:{open:["atmospheric","documentary","typo"],end:["minimal","photo"]},loud:{open:["reveal","typo","photoFirst"],end:["poster","card"]},story:{open:["story","documentary","atmospheric","brandFirst"],end:["poster","photo","minimal"]},clean:{open:["brandFirst","typo","documentary"],end:["card","minimal"]}};function bo(t=[],e=null){let i=t[0]||{},a=t[t.length-1]||{},d=t.find((r,u)=>u>0&&r.type==="photos")||(i.type==="photos"?i:null);return{opening:`${i.type||""}${i.layout?":"+i.layout:i.mode?":"+i.mode:""}`,ending:`end:${a.layout||"card"}`,photos:d?d.layout||"float":"none",left:t.filter(r=>r.type==="words"&&r.layout==="left").length,mids:t.slice(1,-1).map(r=>r.layout?`${r.type}:${r.layout}`:r.type==="words"||r.type==="photos"?`${r.type}:center`:"").filter(Boolean).join(">"),lists:t.filter(r=>r.layout==="list").length,outs:t.slice(0,-1).map(r=>r.out).join(">"),look:e?.key||"",deco:e?.deco||"",display:e?.display||"",arrangement:t.map(r=>r.type).join(">")}}function Pt(t,e){let i=0;return(t||[]).slice(0,10).forEach((a,d)=>{a&&e(a)&&(i+=1/(1+d*.45))}),i}var ge=(t,e)=>{let i=t.reduce((d,[,r])=>d+r,0),a=e()*i;for(let[d,r]of t)if(a-=r,a<=0)return d;return t[t.length-1][0]},In={brandFirst:"icon",story:"words:left",photoFirst:"photos:full",atmospheric:"photos:full",documentary:"photos:editorial"},En=t=>In[t]||"words:slam";function yo({direction:t="general",angle:e="clean",photos:i=0,group:a="business",memory:d=[],rnd:r=Math.random,solemn:u=!1,prev:y=null,look:s=""}={}){let c=go[t]||go.general,n=fo[e]||fo.clean,l=(T,Q)=>{let _=T.indexOf(Q);return _<0?0:T.length-_},m=T=>!(T==="typo"?/^words(:glow)?$/.test(String(y?.opening)):y?.opening===En(T)),v=Nn.filter(T=>(!An.has(T)||i>0)&&!(Fn[t]||[]).includes(T));y?.opening&&v.filter(m).length&&(v=v.filter(m));let N=v.map(T=>{let Q=1+l(c.open,T)*1.3+l(n.open,T)*1.1,_=Pt(d,R=>String(R.opening||"").startsWith(T==="typo"?"words":T==="brandFirst"?"icon":T==="story"?"words:left":T==="photoFirst"||T==="atmospheric"?"photos:full":T==="documentary"?"photos:editorial":"words:slam"));return[T,Math.max(.05,Q)/(1+_*3)]}),k=ge(N,r),W=u||["memorial","faith","wedding"].includes(t),P=Rn.filter(T=>(T!=="photo"||i>0)&&!(W&&["cta","split"].includes(T)));y?.ending&&P.filter(T=>y.ending!==`end:${T}`).length&&(P=P.filter(T=>y.ending!==`end:${T}`));let U=P.map(T=>{let Q=1+l(c.end,T)*1.3+l(n.end,T)*1,_=Pt(d,R=>R.ending===`end:${T}`);return[T,Math.max(.05,Q)/(1+_*3)]}),b=ge(U,r),O=i>0?c.photos.map((T,Q)=>[T,(c.photos.length-Q+1)/(1+Pt(d,_=>_.photos===T)*2.5)]):[["float",1]],w=ge(O,r),I=r()<c.left*(1/(1+Pt(d,T=>T.left>0)*.5))?1:0,D=r()<($n[t]??.3)*(1/(1+Pt(d,T=>T.lists>0)*.8))?1:0,Y=Dn({direction:t,angle:e,photos:i,group:a,memory:d,rnd:r,solemn:u,prev:y,look:s});return{opening:k,ending:b,photos:w,wordsLeft:I,list:D,direction:t,angle:e,group:a,presentation:Y}}var mo={product:{motion:"editorial",pics:2,textWords:["right","left"],photos:["spotlight","full","cascade"],words:["right","left"],facts:["ledger","list"],stat:"side",cta:.3,words_share:.5,avoid:["notif","search","ring","grid"]},editorial:{motion:"editorial",pics:1,textWords:["layers","right","stagger","columns"],photos:["editorial","cascade","spotlight"],words:["right","stagger","left"],facts:["list","ledger"],stat:"side",cta:.2,words_share:.7,avoid:["notif","search","receipt","ring","grid"]},cinematic:{motion:"cinematic",pics:2,textWords:["frame","left"],photos:["full","spotlight","triptych"],words:["left","bleed"],facts:["list"],stat:"side",cta:.15,words_share:.5,avoid:["notif","search","receipt","ring","grid"]},split:{motion:"kinetic",pics:1,textWords:["split","stagger"],photos:["split","cascade","float"],words:["stagger","right","left"],facts:["cards","ledger"],stat:"card",cta:.6,words_share:.5,avoid:[]},typographic:{motion:"kinetic",pics:0,textWords:["bleed","split","stagger"],photos:["split","float","cascade"],words:["bleed","stagger","right","left"],facts:["list","cards"],stat:"side",cta:.4,words_share:.85,avoid:["notif","search"]},documentary:{motion:"documentary",pics:2,textWords:["columns","left"],photos:["triptych","editorial","full"],words:["left","right"],facts:["ledger","list"],stat:"side",cta:.1,words_share:.5,avoid:["notif","search","ring","grid"]},minimalist:{motion:"restrained",pics:1,textWords:["frame","left","right"],photos:["full","editorial","spotlight"],words:["left","right"],facts:["list","ledger"],stat:"side",cta:.1,words_share:.6,avoid:["notif","search","receipt","ring","grid"]},structured:{motion:"restrained",pics:1,textWords:["columns","split","right"],photos:["split","cascade","spotlight"],words:["left","right"],facts:["ledger","list"],stat:"side",cta:.7,words_share:.5,avoid:["notif","search"]},demo:{motion:"kinetic",pics:0,textWords:["split","left"],photos:["float","split"],words:["left"],facts:["cards"],stat:"card",cta:.9,words_share:.2,avoid:[]}},Me={memorial:{minimalist:3,documentary:3},faith:{cinematic:3,minimalist:2,editorial:1},luxury:{cinematic:3,product:3,minimalist:2,editorial:1},wedding:{editorial:3,cinematic:2,documentary:1},birthday:{typographic:3,split:3,editorial:1},music:{typographic:3,cinematic:2,split:1},corporate:{structured:4,editorial:2,documentary:1},realestate:{documentary:3,cinematic:2,structured:2,product:1},restaurant:{product:3,documentary:2,split:1,cinematic:1},bakery:{product:3,split:2,typographic:1},education:{structured:3,editorial:2,typographic:1},kids:{typographic:2,split:3},sports:{typographic:3,cinematic:2,split:1},fashion:{editorial:4,cinematic:2,product:1},beauty:{product:4,editorial:2,minimalist:1},tech:{demo:3,product:2,structured:2,typographic:1},health:{structured:3,minimalist:2,documentary:1},announcement:{typographic:3,minimalist:2,editorial:1},general:{editorial:2,product:1,split:2,typographic:1,structured:1,cinematic:1,documentary:1}},Cn={type:{typographic:3,editorial:1},photos:{product:2,cinematic:2,documentary:2,editorial:1},calm:{minimalist:3,cinematic:2,documentary:1},loud:{typographic:2,split:2,product:1},story:{documentary:2,cinematic:2,editorial:2},clean:{structured:2,minimalist:1,product:1}},Mn=new Set(["product","documentary","cinematic"]),Pn={"naija-bold":{typographic:2,split:1},"gold-luxe":{cinematic:2,minimalist:1,editorial:1},"clean-pro":{structured:2,minimalist:1},"neon-nights":{typographic:2,demo:1,split:1},"street-hype":{typographic:2,split:2},"owambe-party":{split:2,typographic:1},"fresh-market":{product:2,split:1},"tech-pulse":{demo:2,structured:1},"glory-light":{cinematic:2,minimalist:1},"beauty-bloom":{editorial:2,minimalist:1},"retro-pop":{typographic:2,split:1},"sports-blitz":{split:2,typographic:2},"prime-estate":{cinematic:2,structured:1},"kiddies-fun":{split:2,typographic:1},"mono-editorial":{editorial:2,documentary:1},"afro-vibes":{editorial:1,split:1},"ocean-breeze":{minimalist:2},"studio-white":{minimalist:2,structured:1},"midnight-glow":{cinematic:2},"fintech-blue":{structured:2,demo:1},"health-pulse":{structured:1,minimalist:1},"graphite-pro":{structured:2,product:1}},Wn={"naija-bold":["bleed","stagger","left"],"gold-luxe":["frame","left","layers"],"clean-pro":["columns","left","split"],"neon-nights":["marquee","bleed","layers"],"street-hype":["marquee","bleed","split"],"owambe-party":["stagger","bleed","right"],"fresh-market":["split","right","stagger"],"tech-pulse":["columns","split","left"],"glory-light":["frame","layers","left"],"beauty-bloom":["right","layers","frame"],"retro-pop":["bleed","stagger","marquee"],"sports-blitz":["marquee","split","bleed"],"prime-estate":["columns","frame","left"],"kiddies-fun":["stagger","bleed","right"],"mono-editorial":["right","layers","columns"],"afro-vibes":["stagger","layers","right"],"ocean-breeze":["left","right","frame"],"studio-white":["frame","left","columns"],"midnight-glow":["frame","layers","left"],"fintech-blue":["columns","split","left"],"health-pulse":["left","columns","right"],"graphite-pro":["columns","left","frame"]};function Dn({direction:t="general",angle:e="clean",photos:i=0,group:a="business",memory:d=[],rnd:r=Math.random,solemn:u=!1,prev:y=null,look:s=""}={}){let c=Me[t]||Me.general,n=Cn[e]||{},l=t!=="general"&&Me[t],m=Object.keys(mo).filter(w=>(i>0||!Mn.has(w))&&!(u&&["typographic","split","demo"].includes(w))&&!(l&&!c[w])).map(w=>{let I=(.1+(c[w]||0)*1.2+(n[w]||0)*(c[w]?.9:.15))*(1+1.4*((Pn[s]||{})[w]||0)),D=Pt(d,Y=>Y.presentation===w);return[w,I/(1+D*2.2)]}),v=y?.presentation?m.filter(([w])=>w!==y.presentation):m,N=m.length?ge(v.length?v:m,r):"editorial",k=mo[N],W=k.motion;e==="loud"&&!u?W="kinetic":e==="calm"&&W==="kinetic"&&(W="restrained");let P=w=>(w.length>1&&r()<.4?1:0)?[...w.slice(1),w[0]]:w,U=i<=0,b=Wn[s]||[],O=w=>[...b.filter(I=>U||w.includes(I)),...w].filter((I,D,Y)=>Y.indexOf(I)===D);return{id:N,motion:W,textOnly:U,photos:i>0?P(k.photos):["float"],words:P(O(U?k.textWords||k.words:[...k.words,...(k.textWords||[]).filter(w=>["frame","columns","layers"].includes(w)&&!k.words.includes(w)).slice(0,1)])),facts:k.facts[Math.floor(r()*k.facts.length)],stat:k.stat,cta:r()<k.cta,pics:k.pics,wordsShare:k.words_share,avoid:k.avoid}}var Ln={typo:'OPENING: typography. A "words" beat (slam, build or glow) carrying the headline.',brandFirst:'OPENING: the brand first. An "icon" beat (mode "wordmark") before anything else, then the headline.',photoFirst:'OPENING: an immediate visual hook. First beat is "photos" with "layout":"full" and the headline as its "lines". No title card before it.',atmospheric:'OPENING: atmosphere. First beat is "photos" with "layout":"full" and NO lines (just the picture, quiet), then a "words" glow statement.',documentary:'OPENING: documentary. First beat is "photos" with "layout":"editorial" and one short factual caption as "lines" (what, where or when), then the headline.',reveal:'OPENING: a reveal. First beat is "words" mode "slam" (2-4 words), the next beat is "photos" with "layout":"full" revealing the subject.',story:'OPENING: a story statement. First beat is "words" with "layout":"left" (a left-aligned editorial sentence).'},zn={card:"ENDING: the standard end card (no layout field).",minimal:'ENDING: "end" with "layout":"minimal" (a hairline and the name set large, quiet).',poster:'ENDING: "end" with "layout":"poster" (the closing line is the hero; name and contact are small print).',cta:'ENDING: "end" with "layout":"cta" (brand lock-up, the closing line, then every contact as a large pill; give "contacts": [{"g":"phone"|"chat"|"globe"|"pin","t":"\u2026"}] up to 3).',stack:'ENDING: "end" with "layout":"stack" (editorial, left: big name, the line, each contact on a ruled line; give "contacts" up to 3).',split:'ENDING: "end" with "layout":"split" (a colour panel with the lock-up, contacts on paper beneath; give "contacts" up to 3).',photo:'ENDING: "end" with "layout":"photo" and "url" set to one of their photo urls (name, line and contact over the picture).'},Bn={product:'The product / the food / the place is the hero. Keep photo beats big and off-centre ("spotlight": the picture bleeds off one edge, a detail circle overlaps it). Few words, one fact at a time; no pastel UI cards.',editorial:'Magazine pacing: asymmetric, overlapping pictures ("editorial" / "cascade"), statements set right-aligned or stepped diagonally ("right" / "stagger"). No UI mock-ups.',cinematic:'Cinematic: full-bleed pictures that drift slowly ("full", "spotlight"), a few quiet left-set statements, nothing busy. Slow dissolves, long holds.',split:'Split-screen energy: pictures in contrasting areas ("split" / "cascade"), stepped statements ("stagger"), bold contrast between beats.',typographic:'Typography leads: one oversized word that leaves the frame ("bleed"), stepped lines ("stagger"), right-set lines ("right"), huge numbers ("side"). Pictures are secondary.',documentary:'Documentary: natural, edge-to-edge pictures ("triptych", "editorial", "full") with factual left-set captions; facts as a ledger. Restrained motion.',minimalist:"Minimal: large negative space, one idea per beat, left- or right-set statements, full-bleed pictures. Almost no cards, no button.",structured:'Structured and credible: facts as a ledger (label left, value right), split pictures, numbers set big and left ("side"). Calm, precise motion.',demo:"Product demo: phone / chat / notification mock-ups are welcome here; keep them moving."},wo=t=>`${Ln[t.opening]}
${zn[t.ending]}
${t.photos!=="float"?`Photo beats elsewhere use "layout":"${t.photos}".`:"Photo beats elsewhere use the default floating layout (no layout field)."}${t.wordsLeft?`
Set one or two "words" beats in the middle with "layout":"left".`:""}${t.list?`
Show their strengths as ONE "stack" or "toggles" beat with "layout":"list" (an editorial numbered list), not pastel cards.`:""}${t.presentation?`
MIDDLE (how the film tells its story, "${t.presentation.id}"): ${Bn[t.presentation.id]} Layouts to draw on for the middle: photos ${t.presentation.photos.join(" / ")}; words ${t.presentation.words.join(" / ")}; facts ${t.presentation.facts}. Set top-level "motion":"${t.presentation.motion}". ${t.presentation.cta?"A button beat is allowed.":"No button beat; the end card carries the contact."} Do not centre every beat: vary where the content sits.`:""}`;function fe(t,e,{photoUrls:i=[]}={}){let a=t.map(u=>({...u})),d=0;a.forEach((u,y)=>{u.type==="photos"&&(u.layout||(y===0&&e.opening==="photoFirst"||y===0&&e.opening==="atmospheric"?u.layout="full":y===0&&e.opening==="documentary"?u.layout="editorial":e.photos!=="float"&&(d>0||y>0)&&(u.layout=e.photos)),d++)});let r=a[a.length-1];if(r&&r.type==="end"&&(!r.layout&&e.ending!=="card"&&(r.layout=e.ending),r.layout==="photo")){let u=a.filter(s=>s.type==="photos").flatMap(s=>s.urls||[]),y=i.length?i:u;(!r.url||!y.includes(r.url))&&(r.url=y[y.length-1]||null),r.url||delete r.layout}return a}function me(t,e,{solemn:i=!1}={}){let a=e?.presentation,d=t.map(m=>({...m}));if(!a)return d;let r=d.length-1,u=0,y="right";d.forEach((m,v)=>{if(m.type!=="photos"||v===0||v===r||m.layout)return;let N=a.photos[u%a.photos.length];u++,N!=="float"&&(m.layout=N,(N==="spotlight"||N==="cascade")&&(m.side=y,y=y==="right"?"left":"right"))});let s=d.map((m,v)=>[m,v]).filter(([m,v])=>m.type==="words"&&v>0&&v<r&&!m.layout&&m.mode!=="slam"),c=s.length?a.textOnly?s.length:Math.max(a.wordsShare>=.5?1:0,Math.round(s.length*a.wordsShare)):0,n="",l=0;return s.forEach(([m],v)=>{if(c<=0)return;if(!(s.length>1&&v%2===1&&c>=s.length-v)){if(!a.textOnly&&s.length>1&&v%2===1&&a.wordsShare<.75)return}let N=[].concat(m.lines||[]),k=N.join(" ").split(/\s+/).filter(Boolean).length,W=b=>(b==="bleed"?N.length>=1&&String(N[0]).length<=14:b==="stagger"||b==="columns"?N.length>=2:b==="split"?k>=2:b==="marquee"?N.length>=1&&String(N[0]).length<=16:!0)&&(m.mode!=="glow"||b==="left"||b==="right"||b==="frame"),P=a.words.filter(b=>W(b)&&b!==n),U=(P.length?P:["left"])[l%Math.max(1,P.length)];l++,m.layout=U,n=U,c--,m.mode==="glow"&&U!=="left"&&U!=="frame"&&delete m.mode}),d.forEach((m,v)=>{(m.type==="stack"||m.type==="toggles")&&!m.layout&&(m.items||[]).length>=2&&(a.facts==="list"||a.facts==="ledger")&&(m.layout=a.facts),(m.type==="stat"||m.type==="price")&&!m.layout&&a.stat==="side"&&!m.old&&(m.layout="side")}),d}var xo={photos:["full","split","editorial","spotlight","cascade","triptych"],words:["left","right","stagger","bleed","split","layers","marquee","frame","columns"],end:["minimal","poster","photo","cta","stack","split"],stack:["list","ledger"],toggles:["list","ledger"],stat:["side"],price:["side"]},ko=["kinetic","restrained","editorial","cinematic","documentary"];var _n=new Set(["photoFirst","atmospheric","documentary","reveal"]),jn=t=>{let e=2166136261;for(let i of String(t))e^=i.charCodeAt(0),e=Math.imul(e,16777619);return(e>>>0)%2147483646+1},Hn=/^#[0-9a-f]{6}$/i,Ao=t=>{let e=parseInt(String(t).replace("#",""),16);return[e>>16,e>>8&255,e&255]},vo=t=>{let e=Ao(t).map(i=>(i/=255,i<=.03928?i/12.92:((i+.055)/1.055)**2.4));return .2126*e[0]+.7152*e[1]+.0722*e[2]},Xn=t=>{let e=Ao(t);return(Math.max(...e)-Math.min(...e))/255};var Tt={words:1.8,icon:2.4,notif:2.4,stack:2.8,toggles:2.8,swap:2.6,search:3.4,map:3.2,receipt:3.4,price:2.4,photos:2.8,ring:2.6,highlight:2.6,phone:3,button:2.8,end:3,steps:3.4,grid:2.8,stat:2.6,quote:3,orbit:2.8,countdown:2.8,calendar:2.8,chat:4},qt={words:3.4,icon:3.4,notif:4,stack:4.4,toggles:4.4,swap:4.2,search:4.6,map:4.4,receipt:5,price:3.6,photos:4.4,ring:3.6,highlight:3.6,phone:4.2,button:3.8,end:4.2,steps:5,grid:4,stat:3.6,quote:4.2,orbit:4,countdown:3.6,calendar:4,chat:6},be={typing:["search"],chat:["chat"],notifs:["notif"],phone:["phone"],prices:["receipt","stack"],menu:["stack"],offer:["price"],price:["price"],countdown:["countdown"],event:["calendar"],numbers:["stat"],timer:["ring"],reel:["photos"],photos:["photos"],grid:["grid"],location:["map"],map:["map"],steps:["steps"],checklist:["toggles"],swap:["swap"],orbit:["orbit"],highlight:["highlight"],bigtype:["words"],glow:["words"],button:["button"],ring3d:["grid","orbit"],beforeafter:["highlight"],liquid:["words"],cards:["stack"],compare:["toggles"]},ye=["Inter","Plus Jakarta Sans","Manrope","DM Sans","Outfit","Sora"],Ro=/\b(food|cakes?|bak\w*|restaurants?|kitchen|chops?|eatery|eats?|cafe|coffee|pizza|grill\w*|suya|catering|drinks?|juice|snacks?|meals?|pastr\w*|shawarma|burgers?|jollof|rice|soup|chicken|bread|smoothie|parfait)\b/i,$o=/\b(apps?|software|tech\w*|saas|ai|platform|digital|website|web|online|startup|data|cloud|bank\w*|fintech|pay|payments?|wallet|loans?|invest\w*|crypto|insur\w*|transfers?|laptops?|phones?|gadgets?|computers?)\b/i,Fo=/\b(beauty|salon|hair\w*|makeup|spa|nails?|skin\w*|barber\w*|lash\w*|brows?|braids?|wigs?|glow)\b/i,Io=/\b(fashion|cloth\w*|wears?|tailor\w*|boutique|jewel\w*|luxur\w*|shoes?|bags?|perfumes?|fabrics?|ankara|aso.?ebi|sneakers?)\b/i,qn=/\b(dealers?|dealership|autos?|cars?|sales|store|shop|boutique|supermarket|mart|repairs?|clinic|school|gym|laundry|garage|pharmacy|hospital|dental|lawyers?|consult\w*|agency|cleaning|logistics?|delivery|printing|photograph\w*|studio|hotel|church|training|class(es)?|tutor\w*|mechanic|plumb\w*|salon)\b/i,Gn=/\b(events?|party|concert|show|launch\w*|grand opening|opening|wedding|conference|festival|summit|hangout|announce an event|launch something new)\b/i,Pe=/^(food & drinks|fashion & clothing|beauty & salon|tech & software|finance & payments|health & fitness|real estate|events & parties|school & training|announcement|event or wedding|events?|birthday|church or ministry|burial or memorial|fundraiser or donation|business|product|service|company|brand|shop|other)/i,We=t=>String(t||"").replace(/(₦|\bNGN\s?|\bN(?=\s?\d))?\s?(\d+(?:\.\d+)?)\s?(m|mil|million|k)\b/gi,(e,i,a,d)=>{let r=Number(a)*(/^k/i.test(d)?1e3:1e6);return!i&&/^k/i.test(d)&&!/\./.test(a)?e:`\u20A6${Math.round(r).toLocaleString("en-US")}`}),Eo=t=>{let e=String(t||""),i=e.split(/\s+/).filter(u=>/[a-z]/i.test(u)),a=i.filter(u=>/[a-z][A-Z]/.test(u)&&!/^(i[A-Z]|Mc|Mac)/.test(u)).length,d=e.replace(/[^A-Za-z]/g,""),r=d.replace(/[^A-Z]/g,"").length/Math.max(1,d.length);return a>=1&&(a>=2||i.length<=3)||r>.6?e.toLowerCase().replace(/(^|[.!?]\s+)([a-z])/g,(u,y,s)=>y+s.toUpperCase()):e},Co=(t,e)=>{let i=String(t||"").trim();if(i.length<=e)return i;let a=i.slice(0,e+1).replace(/\s+\S*$/,"");return(a.length>=e*.5?a:i.slice(0,e)).replace(/[\s,;:–-]+$/,"")},dt=(t,e=60)=>Co(ct(Lt(We(Eo(t))),400),e).replace(/!{2,}/g,"!"),Z=t=>String(t||"").trim().split(/\s+/).filter(Boolean),Un=t=>(String(t).match(/₦\s?[\d,]+(?:\.\d+)?|\$\s?[\d,]+(?:\.\d+)?|£\s?[\d,]+|€\s?[\d,]+/)||[""])[0].replace(/\s/g,""),Yn=t=>ct(String(t).replace(/\b\d+(?:\.\d+)?\s?(m|mil|million)\b/gi,"").replace(/[-–:|(@]?\s*(?:₦|\$|£|€)\s?[\d,]+(?:\.\d+)?\)?/g,"").replace(/\b(only|at|for)\s*$/i,"").replace(/[-–:|,]\s*$/,""),30),To=t=>String(t).length<=18?t:"",Kn=new Set(["the","a","an","of","to","in","on","for","and","or","with","at","is","are","your","our","you","we","it","by","from","us"]),J=(t,e=0)=>{let i=Z(t);for(let a=i.length-1;a>=0;a--)if(!Kn.has(i[a].toLowerCase().replace(/[^a-z]/g,"")))return[e+a];return[e+i.length-1]},Ot=(t,e)=>{let i=Z(t);if(t.length<=e||i.length<4)return[t];let a=1,d=1e9;for(let r=1;r<i.length;r++){let u=Math.abs(i.slice(0,r).join(" ").length-i.slice(r).join(" ").length);u<d&&(d=u,a=r)}return[i.slice(0,a).join(" "),i.slice(a).join(" ")]};function Vn(t){let e=[],i=[];for(let a of t){let d=String(a),r=d.match(/(\d[\d,.]*\s?(?:k|m)?\+?)\s+(happy\s+)?(customers|clients|students|users|orders|members|patients|homes|cars|projects|downloads|reviews|followers|years?)/i);if(r&&e.push({value:r[1].replace(/\s/g,"").toUpperCase().replace(/K$/,"K").replace(/M$/,"M"),label:ct(((r[2]||"")+r[3]).trim(),24),src:d}),r=d.match(/(?:in|under|within)\s+(\d{1,3})\s*(min(?:ute)?s?|hours?|hrs?|days?)/i),r){let u=/^min/i.test(r[2])?"min":/^h/i.test(r[2])?"h":"d";i.push({value:r[1]+(u==="min"?"":u),unitWord:u==="min"?"minutes":u==="h"?"hours":"days",n:+r[1],src:d})}/24\s*\/\s*7|24 hours/i.test(d)&&!i.length&&i.push({value:"24/7",unitWord:"",n:24,src:d,always:!0})}return{stats:e,times:i}}var So=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];function Oo(t){let e=String(t||""),i=e.match(/(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/i)||e.match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})/i);if(!i)return null;let a=/\d/.test(i[1])?i[1]:i[2],d=/\d/.test(i[1])?i[2]:i[1],r=(e.match(/\b(\d{1,2}(?::\d{2})?\s?(?:am|pm))\b/i)||[])[1]||"",u=e.replace(i[0],"").replace(r,"").replace(/^[\s,·|-]+|[\s,·|-]+$/g,"").replace(/\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*\b,?/i,"").trim();return{day:a,month:So[So.indexOf(d.toLowerCase().slice(0,3))],time:r.replace(/\s/g,"").toLowerCase(),place:/[\p{L}\d]/u.test(u)?ct(u.replace(/^[,\s.-]+|[,\s.-]+$/g,""),40):""}}function De(t={},e=""){let a=[t.primary,t.secondary,t.text].filter(d=>Hn.test(d||"")).find(d=>Xn(d)>.22&&vo(d)>.03&&vo(d)<.85);return a||(Ro.test(e)?"#E8530E":Fo.test(e)?"#C2185B":$o.test(e)?"#2F6BFF":Io.test(e)?"#8B5E34":"#3D5AFE")}function Mo(t,{brief:e={},assets:i=[],salt:a="",avoid:d=[],colors:r={},look:u=null,angle:y=null,structure:s=null}={}){let c=pe(t,e||{},i);c.brand=Jn(Co(ct(e.name||t.business?.name||c.brand,80,{keepCase:!0}),48)||c.brand);let n=ct(t.business?.category||"",40);c.cat=c.cat&&Pe.test(c.cat)&&n&&!Pe.test(n)?n:c.cat;let m=jn(`${c.brand}|${c.cat}|${a}`),v=()=>(m=m*16807%2147483647)/2147483647,N=o=>o[Math.floor(v()*o.length)],k=o=>v()<o,W=`${c.text} ${c.features.join(" ")} ${c.headlines.join(" ")}`,P=Ro.test(W),U=$o.test(W),b=Fo.test(W),O=Io.test(W),w=qn.test(W),I=Gn.test(`${e.goal||""} ${e.flyerType||""} ${(e.headlines||[]).join(" ")}`),D=/\b(apps?|software|saas|platform|startup|fintech|wallet|crypto|download)\b/i.test(`${c.cat} ${c.brand} ${c.text} ${c.headlines.join(" ")}`)&&!/\b(repairs?|fix\w*|servic\w+|shop|store|dealer|sales|accessor\w+)\b/i.test(`${c.cat} ${c.brand}`),Y=(w||P||b)&&!/\b(consult\w*|advis\w*|law\w*|bank\w*|estate|summit|conference|perfume|fragrance|luxury|jewel\w*|watch\w*)\b/i.test(`${c.cat} ${c.brand} ${c.text}`),T=Math.max(10,Math.round(Number(t.duration_seconds)||24)),Q=new Set(d||[]),_=c.cat&&!Pe.test(c.cat)?c.cat:"",R=c.headlines.map(o=>dt(o,56)).filter(Boolean),E=c.features.map(o=>dt(o,34)).filter(Boolean),pt=[].concat(e.products||[]).length?[].concat(e.products).flatMap(o=>String(o).split(/\n/)).map(o=>Lt(We(Eo(o)))).filter(o=>o.trim()).slice(0,8):c.products.map(o=>Lt(We(o))),At=pt.some(o=>/[$£€]/.test(o)),rt=pt.map(o=>{let p=Un(o),f=Yn(o),g=!p&&!At&&String(o).match(/^(.*?)[\s,:-]+(\d{2,3}(?:,\d{3})+|\d{2,7})\s*$/);return g&&Number(g[2].replace(/,/g,""))>=50&&(p="\u20A6"+Number(g[2].replace(/,/g,"")).toLocaleString("en-US"),f=ct(g[1],30)),{name:f,price:p}}).filter(o=>o.name),zt=rt.filter(o=>o.price),F=dt(e.offer||"",24),Rt=Oo(e.when||"")||Oo(R.join(" ")),q=(c.photos||[]).map(o=>o.url).filter(Boolean),$t=ct(e.contact||t.business?.phone||c.phone||"",160,{keepCase:!0}),mt=(($t.match(/@[\w.]{2,30}/)||[])[0]||"").replace(/\.+$/,""),xt=($t.match(/\b[\w-]+\.(?:com|ng|co|io|app|store|shop|net|org)(?:\/\S*)?/i)||[])[0]||"",at=($t.match(/\+?\d[\d\s-]{7,}\d/)||[])[0]||"",kt=c.address||($t.replace(at,"").replace(mt,"").replace(xt,"").replace(/^[\s,·|-]+|[\s,·|-]+$/g,"").length>8?ct($t.replace(at,"").replace(mt,"").replace(xt,"").replace(/^[\s,·|-]+|[\s,·|-]+$/g,""),60):""),bt=(kt.split(/,\s*/).slice(-1)[0]||"").trim(),ht=Vn([...E,...R,c.goal||""]),tt=dt(e.ctas&&e.ctas[0]||e.cta||c.cta||"",60).replace(/\+?\d[\d\s-]{6,}\d/g,"").replace(/@[\w.]+|\b[\w-]+\.(com|ng|co|io|app)\S*/gi,"").replace(/\s+(on|at|via|:)?\s*$/i,"").trim().slice(0,26)||"Order now",Ut=/whatsapp|chat|message|dm/i.test(tt)?"chat":/call|phone/i.test(tt)?"phone":/book|reserve/i.test(tt)?"clock":/visit|store|shop/i.test(tt)?"pin":/download|app/i.test(tt)?"phone":"bag",se=/book|reserve/i.test(tt)?"Booked":/call/i.test(tt)?"Calling\u2026":/download/i.test(tt)?"Installed":/visit|website/i.test(tt)?"Opening\u2026":/whatsapp|message|dm|chat/i.test(tt)?"Sent":"Done",H=R[0]||dt(c.goal,40)||`Meet ${c.brand}`,$=R.find(o=>o.length<=34&&o!==H),Yt=dt($||(_?`${_}${bt?`, ${bt}`:""}`:""),40),Ct=U||b?.55:O?.5:.3,ut=u?.theme||(k(Ct)?"dark":"light"),S=ut,Bt=ut==="light"?"dark":"light",vt=u?.ui||N(U?["Inter","Sora","Manrope","Plus Jakarta Sans"]:b||O?["DM Sans","Outfit","Plus Jakarta Sans","Manrope"]:P?["Plus Jakarta Sans","Outfit","Inter","DM Sans"]:ye),h={},M=new Set,z=o=>String(o||"").toLowerCase().replace(/[^a-z0-9₦]/g,""),re=(...o)=>o.filter(Boolean).every(p=>!M.has(z(p)));h.hookBuild=()=>{let o=Ot(H,22),p=J(o[o.length-1],o.length>1?Z(o[0]).length:0);return{type:"words",bg:S,lines:o,accent:p}},h.hookGlow=()=>({type:"words",mode:"glow",bg:"dark",lines:Ot(H,20),accent:[]}),h.hookSlam=()=>Z(H).length<=5?{type:"words",mode:"slam",bg:N(["dark",S]),lines:[H.replace(/[.!]+$/,"")],accent:[Z(H).length-1]}:null,h.countdown=()=>I?{type:"countdown",bg:"dark",reveal:/open/i.test(W)?"Now open":/launch|new/i.test(`${e.goal||""} ${W}`)?"It's here":/party|concert|show|night|festival|event/i.test(W)?"It's on":"Today",sub:c.brand}:null,h.brand=()=>(c.brand.length>18?"wordmark":N(["welcome","wordmark","wordmark"]))==="welcome"?{type:"icon",bg:S,mode:"welcome",prefix:N(["Welcome to","Meet","Say hello to"])}:{type:"icon",bg:S,mode:"wordmark",tagline:_?dt(_,30):""},h.phone=()=>{let o=[R[1],E[0],_].find(p=>p&&z(p)!==z(H));return D&&o?{type:"phone",bg:S,text:dt(o,36)}:null},h.photos=()=>q.length?{type:"photos",bg:S,urls:q.slice(0,5),lines:[rt[0]?.name||R[1]||H],accent:J(rt[0]?.name||R[1]||H)}:null,h.midPics=o=>{let p=[];for(let f=1;f<=o&&q.length;f++){let g=q.slice(f%q.length).concat(q.slice(0,f%q.length)),x=[rt[f]?.name,E[f-1],R[f+1]].filter(Boolean).find(L=>re(L));p.push({type:"photos",bg:f%2?S:S==="light"?"dark":"light",urls:g.slice(0,f===1?3:2),lines:x?[dt(x,26)]:[],accent:x?J(x):[],_pic:!0,_want:!0})}return p},h.grid=()=>q.length>=4?{type:"grid",bg:S,urls:q.slice(0,9),text:R[2]||R[1]||(c.cat?dt(c.cat,28):"")}:null,h.price=()=>{if(!(F&&/\d/.test(F)?F:zt[0]?.price))return null;let p=zt[0],f=Number(String(F&&/\d/.test(F)?F:p?.price||"").replace(/[^\d.]/g,""))||0;return{type:"price",bg:"brand",label:I?"Tickets":F&&/%|off/i.test(F)?"Now":f&&f<2e4?"Only":"",value:(x=>/^[\d₦$€£.,%\s]+$/.test(x)?x.replace(/\s/g,""):x.replace(/\s+/g," ").trim())(F&&/\d/.test(F)?F:p.price),sub:I?"":F&&/%|off/i.test(F)?p?.name?`on ${p.name.toLowerCase()}`:"":p?.name||""}},h.receipt=()=>zt.length>=2&&(P||O||k(.5))?(()=>{let o=zt.slice(0,4).map(g=>({name:g.name,price:g.price})),f=o.every(g=>/^₦/.test(g.price))?"\u20A6"+o.reduce((g,x)=>g+Number(x.price.replace(/[^\d.]/g,"")),0).toLocaleString("en-US"):"";return{type:"receipt",bg:"light",title:P?"Your order":"Your cart",items:o,total:f,button:tt}})():null,h.menu=()=>rt.length>=2?{_menu:!0,type:"stack",bg:S,title:N(P?["On the menu","Today's menu","Fresh today"]:["What we offer","Our picks","Take your pick"]),items:rt.slice(0,4).map((o,p)=>({t:o.name,s:o.price||"",glyph:Zn(o.name,P,p)}))}:null,h.features=()=>{if(E.length<2)return null;let o=N(["toggles","stack","swap","orbit"].filter(f=>!Q.has(f)&&!(f==="swap"&&E.some(g=>g.length>22))&&!(f==="orbit"&&(E.length<3||E.some(g=>!To(g)))))),p=N(["Why people choose us",`Why ${c.brand.split(" ")[0]}`,"What you get","Made for you"]);return o==="toggles"?{type:"toggles",bg:S,title:p,items:E.slice(0,4)}:o==="swap"?{type:"swap",bg:S,lead:p,items:E.slice(0,4)}:o==="orbit"?{type:"orbit",bg:S,items:E.slice(0,6).map(f=>({t:To(f),glyph:de(f,"star")}))}:{type:"stack",bg:S,title:p,items:E.slice(0,4).map(f=>({t:f,glyph:de(f,"check")}))}},h.heads=()=>R.slice(1,3).map((o,p)=>{if(Z(o).length>=4&&p===1&&!Q.has("highlight")){let g=Z(o),x=J(o)[0];return{type:"highlight",bg:S,text:o,hot:x>0?[x-1,x]:[x]}}if(k(.35))return{type:"words",mode:"glow",bg:"dark",lines:Ot(o,20)};let f=Ot(o,22);return{type:"words",bg:S,lines:f,accent:J(f[f.length-1],f.length>1?Z(f[0]).length:0)}}),h.stat=()=>ht.stats[0]?{_src:ht.stats[0].src,_num:ht.stats[0].value.replace(/\D/g,""),type:"stat",bg:S,value:ht.stats[0].value,label:ta(ht.stats[0].label),lead:N(["And counting","Trusted by many",""])||void 0,accent:[1]}:null,h.ring=()=>ht.times[0]&&!ht.times[0].always?{_src:ht.times[0].src,_num:String(ht.times[0].n),type:"ring",bg:S,value:ht.times[0].value,label:`Under ${ht.times[0].n} ${ht.times[0].unitWord}`.replace(/\s+$/,""),sub:"",fill:.82}:null,h.search=()=>Y&&(_||bt)?{type:"search",bg:"light",lead:N(["So you search\u2026","Looking for the best?","Next time you search\u2026"]),query:`${(_||c.brand).toLowerCase()}${bt?` in ${bt.toLowerCase()}`:" near me"}`.slice(0,34),title:c.brand,sub:[_,bt].filter(Boolean).join(" \xB7 "),button:/call/i.test(tt)?"Call":/book/i.test(tt)?"Book":"Open"}:null,h.notif=()=>(D||Y&&!w)&&(E[0]||R[1])?{type:"notif",bg:S,items:[{body:dt(R[1]||E[0],70)},...E[1]?[{body:dt(E[1],70),time:"1m ago"}]:[]].slice(0,2),lead:k(.5)&&dt(c.cat||"",24)||void 0}:null,h.map=()=>kt?{type:"map",bg:"light",label:N(["Find us","Visit us","Come through"]),address:ct(kt.split(/,\s*/)[0],32),sub:kt.split(/,\s*/).slice(1).join(", ")||bt,area:kt.split(/,\s*/)[0].replace(/^\d+\s*/,"").split(" ").slice(0,2).join(" "),area2:bt}:null,h.calendar=()=>Rt?{type:"calendar",bg:S,lead:N(["Save the date","Mark your calendar","See you there"]),accent:[2],month:Rt.month,day:Rt.day,title:R[0]&&R[0].length<28?R[0]:c.brand,time:Rt.time,place:Rt.place||ct(kt,36)}:null,h.chat=()=>({type:"chat",bg:S,messages:[{from:"me",text:rt[0]?`Hi! Do you have ${rt[0].name.toLowerCase()} today?`:`Hi ${c.brand.split(" ")[0]}, are you open today?`},{from:"biz",text:rt[0]?.price?`Yes! ${rt[0].name} is ${rt[0].price}. Want one?`:"Yes, we are! How can we help you? \u{1F60A}"},{from:"me",text:"Perfect, I'll take it \u{1F64C}"}]}),h.steps=()=>({type:"steps",bg:k(.5)?"dark":S,title:"How it works",items:[{t:/book/i.test(tt)?"Book":/whatsapp|message|chat/i.test(tt)?"Message us":"Reach out",s:at||mt||"It takes a minute",glyph:Ut},{t:P?"We cook it fresh":w?"We get to work":"We get it ready",s:"",glyph:P?"cup":"bolt"},{t:P?"Enjoy":"You are sorted",s:"",glyph:"smile"}]}),h.cta=()=>({type:"button",bg:S,lead:N([R[3]||"","Ready?","Don't wait.","Your turn."])||"Ready?",accent:[0],label:tt,done:se,glyph:Ut,sub:at||mt||xt||""});let Ne=()=>[at&&{g:"phone",t:at},mt&&{g:"chat",t:mt},xt&&{g:"globe",t:xt},kt&&{g:"pin",t:ct(kt,38)}].filter(o=>o&&o.t).slice(0,3);h.end=()=>({type:"end",contacts:Ne(),generic:!$||void 0,bg:N(["brand","brand",S==="light"?"dark":"light",S]),tagline:Yt||"",accent:Yt?J(Yt):[],contact:mt||xt||at||"",contactGlyph:mt?"search":xt?"globe":"phone"});let Ge=he(e,t),Kt=new Set(ue(e).avoid||[]),gt=s||{opening:"typo",ending:"card",photos:"float",wordsLeft:0},Vt=It.test(`${e.category||""} ${e.name||""}`),an=()=>dt([c.brand,_,[].concat(e.when||[])[0]?String(e.when).split(/\s*·\s*/).slice(-1)[0]:kt||bt||""].filter(Boolean).filter((o,p,f)=>f.findIndex(g=>z(g)===z(o))===p).join(" \xB7 "),46),Ae=o=>{let p=gt.opening;if(_n.has(p)&&!q.length&&(p="typo"),p==="photoFirst")return{opener:{...h.photos(),layout:"full",lines:[H],accent:J(H)},head:null,brandDone:!1};if(p==="atmospheric")return{opener:{...h.photos(),layout:"full",lines:[],accent:[]},head:h.hookGlow(),brandDone:!1};if(p==="documentary"){let f=an();return{opener:{...h.photos(),layout:"editorial",lines:f?[f]:[],accent:[]},head:Vt?h.hookGlow():h.hookBuild(),brandDone:!1}}if(p==="reveal"){let f=h.hookSlam(),g=[R[1],_,c.brand].find(x=>x&&z(x)!==z(H))||"";if(f)return{opener:f,head:{...h.photos(),layout:"full",lines:g?[dt(g,30)]:[],accent:[]},brandDone:!1}}if(p==="brandFirst"){let f=h.brand();return{opener:{...f,mode:"wordmark",tagline:f.tagline||""},head:h.hookBuild(),brandDone:!0}}return p==="story"?{opener:{...h.hookBuild(),layout:"left"},head:null,brandDone:!1}:{opener:o(),head:null,brandDone:!1}},Ue=o=>{let p=fe(me(o,gt,{solemn:Vt}),gt,{photoUrls:q}),f=gt.wordsLeft?2:0,g=0;if(p.forEach((L,K)=>{L.type==="words"&&!L.layout&&L.mode!=="slam"&&K>0&&K<p.length-2&&f>0&&g++%2===0&&(L.layout="left",f--)}),gt.list){let L=p.findIndex(K=>(K.type==="stack"||K.type==="toggles")&&!K.layout&&(K.items||[]).length>=2);L>-1&&(p[L].layout="list")}let x=p[p.length-1];return x&&x.type==="end"&&(Vt||["luxury","memorial"].includes(gt.direction))&&x.bg==="brand"&&(x.bg="dark"),p},Ye=!Ge&&Et(e)==="social",sn=()=>{let o=(ho(e)[0]||ee(e)).replace(/[.!]*$/,""),p=H||c.brand,f=Vt,g=Ae(()=>f?h.hookGlow():k(rn)&&h.hookSlam()||(k(.4)?h.hookGlow():h.hookBuild())),x=g.opener,L=(B,V)=>{if(Z(B).length>=4&&k(.5)){let Xt=J(B)[0];return{type:"highlight",bg:S,text:B,hot:Xt>0?[Xt-1,Xt]:[Xt]}}let ft=Ot(B,22);return{type:"words",mode:f||k(.3)?"glow":void 0,bg:f||V%3===0&&k(.5)?"dark":S,lines:ft,accent:J(ft[ft.length-1],ft.length>1?Z(ft[0]).length:0)}},K=[...R.slice(1),...E].filter(B=>B&&z(B)!==z(p)),Mt=[];for(let B of K)Mt.some(V=>z(V)===z(B))||Mt.push(B);let lt=[];q.length&&!g.opener.urls&&!(g.head&&g.head.urls)&&lt.push(h.photos()),q.length>=2&&gt.presentation?.pics&&lt.push(...h.midPics(Math.min(2,gt.presentation.pics))),q.length>=4&&k(.6)&&lt.push(h.grid()),Rt&&lt.push(f&&e.when?{type:"words",mode:"glow",bg:"dark",lines:Ot(String(e.when).replace(/\s*·\s*/g,", "),24),accent:[]}:h.calendar()),Mt.slice(0,4).forEach((B,V)=>lt.push(L(B,V))),kt&&k(.7)&&lt.push(h.map());let ot=lt.filter(Boolean);for(let B=ot.length-1;B>0;B--)if(k(.4)){let V=Math.floor(v()*(B+1));[ot[B],ot[V]]=[ot[V],ot[B]]}let ce=(i||[]).some(B=>B.role==="logo"||/logo/i.test(B.name||"")),to=!f&&(ce||!z(p).includes(z(c.brand)))?[{type:"icon",bg:S,mode:"wordmark",tagline:""}]:[],Ft=g.brandDone||y==="type"&&!ce?[]:to;return y==="story"&&Ft.length&&ot.length>=2?(ot.splice(Math.min(2,ot.length),0,...Ft),[x,...g.head?[g.head]:[],...ot,{type:"end",bg:N(["brand","dark"]),tagline:o,accent:J(o),contact:mt||xt||at||"",contacts:Ne()}]):[x,...g.head?[g.head]:[],...Ft,...ot,{type:"end",bg:N(["brand","dark"]),tagline:o,accent:J(o),contact:mt||xt||at||"",contacts:Ne()}]},rn=(u?.energy||"medium")==="high"?.45:.15;if(Ge||Ye){let o=t.scenes||[],p=C=>[].concat(C?.on_screen_text||[]).map(j=>ct(j,90,{keepCase:!0})).filter(Boolean),f=p(o.find(C=>C.purpose==="hook")||o[0])[0]||`Happy Birthday, ${c.brand}!`,g=o.find(C=>C.purpose==="brand"),x=p(g)[1]||(e.relationship?`From your ${String(e.relationship).replace(/^(my|our)\s+/i,"")}`:"A day all about you"),L=o.filter(C=>C.purpose==="detail").flatMap(p),K=o.find(C=>C.purpose==="cta")||o.at(-1),Mt=p(K)[0]||(c.brand&&c.brand!=="Someone special"?`Blessed new age, ${c.brand}!`:"Blessed new age!"),lt=h.brand();lt.tagline=x;let ot=q.length?h.photos():null;ot&&(ot.lines=[c.brand]);let ce=[...new Set(L.map(C=>C.trim()).filter(Boolean))].map((C,j)=>{if(Z(C).length>=4&&j%2===1){let G=J(C)[0];return{type:"highlight",bg:j%3===1?"light":S,text:C,hot:G>0?[G-1,G]:[G]}}let st=Ot(C,22);return{type:"words",mode:j%2===0?"glow":void 0,bg:j%3===0?"dark":S,lines:st,accent:J(st[st.length-1],st.length>1?Z(st[0]).length:0)}}),Ft=Ue(Ye?sn():(()=>{let C={lines:Ot(f,22),accent:J(f)},j=Ae(()=>({type:"words",mode:k(.5)?"slam":"glow",bg:"dark",...C})),st=!1,G=wt=>!wt||st?wt:wt.type==="words"?(st=!0,{...wt,...C,mode:wt.mode==="slam"?"slam":wt.mode}):wt.type==="photos"&&wt.lines?.length?(st=!0,{...wt,...C}):wt,yt=G(j.opener),Ce=G(j.head);j.brandDone&&yt.type==="icon"&&(yt.tagline=x);let fn=[yt,Ce].some(wt=>wt&&wt.type==="photos");return[yt,...Ce?[Ce]:[],...j.brandDone?[]:[lt],...ot&&!fn?[ot]:[],...ce,{type:"end",bg:Mt&&gt.direction==="birthday"?N(["brand","dark","brand"]):"brand",tagline:Mt,accent:J(Mt),contact:""}]})()),B=Math.max(10,Number(t.duration_seconds)||T),V=Ft.map(C=>Tt[C.type]+No(C)),ft=B-V.reduce((C,j)=>C+j,0);if(ft<0){let C=B/(B-ft);for(let j=0;j<V.length;j++)V[j]*=C;ft=0}for(let C=0;C<6&&ft>.01;C++){let j=Ft.map((G,yt)=>Math.max(0,qt[G.type]-V[yt])),st=j.reduce((G,yt)=>G+yt,0);if(!st)break;for(let G=0;G<V.length;G++)V[G]+=Math.min(j[G],ft*j[G]/st);ft=B-V.reduce((G,yt)=>G+yt,0)}ft>.01&&(V[V.length-1]+=ft);let Xt=["push","whip","zoom","rise","drop"],eo="";return{beats:Ft.map((C,j)=>{let st="push";if(j<Ft.length-1){let G=Xt.filter(yt=>yt!==eo&&!(j===Ft.length-2&&yt==="push"));st=G[Math.floor(v()*G.length)]}return eo=st,{...C,dur:Math.round(V[j]*100)/100,out:st}}),font:vt,accent:De(r,W),theme:ut,brand:c.brand}}let Re=[];for(let o of[].concat(e?.scenes||[])){let p=be[o]||[],f=null;for(let g of p)if(f=g==="search"?h.search()||{type:"search",bg:"light",lead:"So you search\u2026",query:`${(c.cat||c.brand).toLowerCase()} near me`.slice(0,30),title:c.brand,sub:c.cat||"",button:"Open"}:g==="chat"?h.chat():g==="notif"?h.notif()||{type:"notif",bg:S,items:[{body:H}]}:g==="phone"?{type:"phone",bg:S,text:R[1]||H}:g==="receipt"?h.receipt():g==="stack"?h.menu()||h.features():g==="price"?h.price():g==="countdown"?{type:"countdown",bg:"dark",reveal:/open/i.test(W)?"Now open":"It's here",sub:c.brand}:g==="calendar"?h.calendar():g==="stat"?h.stat():g==="ring"?h.ring():g==="photos"?h.photos():g==="grid"?h.grid():g==="map"?h.map():g==="steps"?h.steps():g==="toggles"?E.length>=2?{type:"toggles",bg:S,title:"What you get",items:E.slice(0,4)}:null:g==="swap"?E.length>=2?{type:"swap",bg:S,lead:"What we do",items:E.slice(0,4)}:null:g==="orbit"?E.length>=3?{type:"orbit",bg:S,items:E.slice(0,6).map(x=>({t:Z(x).slice(0,2).join(" "),glyph:de(x,"star")}))}:null:g==="highlight"?Z(R[1]||H).length>=3?{type:"highlight",bg:S,text:R[1]||H,hot:[J(R[1]||H)[0]]}:null:g==="words"?o==="glow"||o==="liquid"?{type:"words",mode:"glow",bg:"dark",lines:Ot(R[1]||H,20)}:{type:"words",mode:"slam",bg:"dark",lines:[Z(R[1]||H).slice(0,4).join(" ")],accent:[Math.min(3,Z(R[1]||H).length-1)]}:null,f)break;f&&!Re.some(g=>g.type===f.type)&&Re.push({...f,_want:!0})}let Jt=u?.energy||"medium",ln=Jt==="high"?.55:Jt==="calm"?.05:.3,cn=Jt==="calm"?.5:.3,et=y||"clean",dn=new Set(["words","highlight","stat","calendar","price","countdown","ring"]),$e=Ae(()=>(I&&!Vt&&et!=="calm"&&!Kt.has("countdown")&&!Q.has("countdown")&&k(.45)?h.countdown():null)||et==="loud"&&h.hookSlam()||et==="type"&&(k(.6)?h.hookSlam():h.hookBuild())||et==="calm"&&h.hookGlow()||et==="story"&&h.hookBuild()||(I&&!Q.has("countdown")&&k(.5)?h.countdown():null)||(k(ln)?h.hookSlam():null)||(k(cn)?h.hookGlow():h.hookBuild())),_t=$e.opener,Zt=$e.brandDone?null:(D&&et!=="type"&&k(.5)?h.phone():null)||h.brand(),Ke=$e.head,it=[h.photos(),h.price(),h.menu(),h.receipt(),h.features(),...h.heads(),h.stat(),h.ring(),h.calendar(),h.grid(),h.notif(),h.search(),h.map()].filter(Boolean).filter(o=>!Kt.has(o.type)).filter(o=>!(gt.presentation?.avoid||[]).includes(o.type)).filter(o=>et!=="type"||dn.has(o.type)).filter(o=>et!=="calm"||!["notif","search","receipt","stat","ring"].includes(o.type));for(let o=it.length-1;o>0;o--)if(k(.35)){let p=Math.max(0,o-1-Math.floor(v()*2));[it[o],it[p]]=[it[p],it[o]]}it.sort((o,p)=>(o.type==="photos"?-1:p.type==="photos"?1:0)||(o.type==="map"?1:p.type==="map"?-1:0));let Qt=Kt.has("button")||gt.presentation&&!gt.presentation.cta?null:h.cta(),Fe=h.end(),Wt=o=>Tt[o.type]+.4,te=T-Wt(_t)-(Qt?Wt(Qt):0)-Wt(Fe),X=[],le=new Set([_t.type==="words"?"words-hook":_t.type]),pn=o=>o._menu||o.type==="receipt"?"products":["toggles","swap","orbit","stack"].includes(o.type)?"strengths":o.type,Ie=o=>[].concat(o._src||[],o.lines?[[].concat(o.lines).join(" ")]:[],o.text||[],(o.items||[]).map(p=>typeof p=="string"?p:p.body||""),o.reveal?[]:[]).filter(Boolean),jt=o=>{let p=o.type==="words"?`words-${X.length}`:pn(o);return le.has(p)&&!o._want||o.type==="receipt"&&le.has("products")&&!o._want||!re(...Ie(o))&&!o._want||o._num&&Ee.some(f=>new RegExp(`\\b${o._num}\\b`).test(f))&&!o._want||Wt(o)>te+.01?!1:(le.add(p),o.type==="receipt"&&le.add("products"),Ie(o).forEach(f=>{M.add(z(f)),Ee.push(String(f).toLowerCase())}),X.push(o),te-=Wt(o),!0)},Ee=[];Ie(_t).forEach(o=>{M.add(z(o)),Ee.push(String(o).toLowerCase())}),Ke&&jt(Ke);let Ve=et==="story"&&T>=16&&!!Zt;Zt&&T>=14&&!Ve&&!(et==="type"&&!(i||[]).some(o=>o.role==="logo"||/logo/i.test(o.name||"")))&&jt(Zt),Re.forEach(jt),h.midPics(Math.max(gt.presentation?.pics||0,q.length?q.length>3?2:1:0)).forEach(jt);let hn=it.reduce((o,p)=>o+Wt(p),0);if(E.length>=2&&te-hn>4){let o=E.length-2>=2?E.slice(0,2):E.slice(0,4),p=E.slice(o.length),f=o.map((g,x)=>{let L=(x+Math.floor(v()*2))%3;if(L===0)return{type:"words",mode:"glow",bg:"dark",lines:Ot(g,20)};if(L===1&&Z(g).length>=3){let K=J(g)[0];return{type:"highlight",bg:S,text:g,hot:K>0?[K-1,K]:[K]}}return{type:"words",bg:S,lines:Ot(g,22),accent:J(g)}});for(let g=it.length-1;g>=0;g--)(["toggles","swap","orbit"].includes(it[g].type)||it[g].type==="stack"&&!it[g]._menu)&&it.splice(g,1);p.length>=2&&it.push(p.every(g=>g.length<=22)&&k(.5)?{type:"swap",bg:S,lead:"There's more",items:p}:{type:"toggles",bg:S,title:"There's more",items:p}),f.forEach((g,x)=>it.splice(Math.min(it.length,1+x*2),0,g))}it.filter(o=>!Kt.has(o.type)).forEach(o=>{X.some(p=>p.type===o.type&&!["words","highlight"].includes(o.type))||jt(o)});let un=[E.length>=2&&D?{type:"toggles",bg:S,title:"What you get",items:E.slice(0,4)}:null,h.search(),h.notif()].filter(Boolean).filter(o=>!Kt.has(o.type)).filter(o=>!(gt.presentation?.avoid||[]).includes(o.type));for(let o of un){if(te<2)break;X.some(p=>p.type===o.type&&o.type!=="words")||jt(o)}if(Ve&&!X.some(o=>o.type==="icon")){let o=Math.min(X.length,Math.max(1,2));(Wt(Zt)<=te+.01||X.length>2)&&X.splice(o,0,Zt)}if(et==="type"){let o=0;X.forEach((p,f)=>{if(p.type!=="words")return;let g=[].concat(p.lines||[]).join(" ");if(Z(g).length>=4&&o++%2===0){let x=J(g)[0];X[f]={type:"highlight",bg:p.bg||S,text:g,hot:x>0?[x-1,x]:[x]}}})}if(et==="calm"&&X.length>3&&(X.length=3),et==="loud"&&Qt&&k(.5)){let o=X.findIndex(p=>p.type==="price");o>0&&X.push(X.splice(o,1)[0])}{let o=X.filter(f=>f._pic),p=X.filter(f=>!f._pic);o.forEach((f,g)=>p.splice(Math.min(p.length,Math.max(1,Math.round(p.length*(o.length===1?.45:g===0?.3:.72)))+g),0,f)),o.length&&X.splice(0,X.length,...p)}{let o=()=>JSON.stringify([_t,...X,Qt,Fe]);for(let p=0;p<2&&q.some(f=>!o().includes(f));p++){let[f]=h.midPics(p+1).slice(p);f&&X.splice(Math.min(X.length,Math.max(1,Math.round(X.length*(p?.75:.45)))),0,f)}}let nt=Ue([_t,...X,Qt,Fe].filter(Boolean)),Je=nt.find(o=>o.bg==="brand"&&o.type!=="end");nt.forEach(o=>{o.bg==="brand"&&o.type!=="end"&&o!==Je&&(o.bg=S)}),Je&&nt[nt.length-1].bg==="brand"&&(nt[nt.length-1].bg=S==="light"?"dark":"light");let Ze=nt.map(o=>Tt[o.type]+No(o)),Ht=Ze.reduce((o,p)=>o+p,0),St=Ze.slice();if(Ht<T){let o=T-Ht;for(let p=0;p<6&&o>.01;p++){let f=nt.map((x,L)=>Math.max(0,qt[x.type]-St[L])),g=f.reduce((x,L)=>x+L,0);if(!g)break;nt.forEach((x,L)=>{let K=Math.min(f[L],o*f[L]/g);St[L]+=K}),Ht=St.reduce((x,L)=>x+L,0),o=T-Ht}if(o>.01){let p=St.map((g,x)=>qt[nt[x].type]*1.25-g),f=p.reduce((g,x)=>g+Math.max(0,x),0);f>0&&nt.forEach((g,x)=>{St[x]+=Math.max(0,p[x])*Math.min(1,o/f)}),o=T-St.reduce((g,x)=>g+x,0),o>.01&&(St[St.length-1]+=o)}}else if(Ht>T){let o=T/Ht;for(let p=0;p<St.length;p++)St[p]*=o}let gn=et==="loud"?["whip","zoom","drop","whip","zoom"]:et==="calm"?["fade","rise","fade","push"]:et==="type"?["push","rise","drop","push","zoom"]:et==="story"?["push","rise","push","fade"]:et==="photos"?["zoom","push","fade","zoom"]:Jt==="high"?["whip","zoom","drop","whip","push","rise"]:Jt==="calm"?["push","fade","rise","push","fade"]:["push","whip","zoom","rise","push","drop"],Qe="";return nt=nt.map((o,p)=>{let f="push";if(p<nt.length-1){let ot=0;do f=N(gn),ot++;while((f===Qe||f==="drop"&&nt[p+1].type==="map"||p===nt.length-2&&f==="push")&&ot<12)}Qe=f;let{_want:g,_src:x,_num:L,_menu:K,_pic:Mt,...lt}=o;return Array.isArray(lt.items)&&(lt.items=Qn(lt.items)),{...lt,dur:Math.round(St[p]*100)/100,out:f}}),{beats:nt,font:vt,accent:De(r,W),theme:ut,brand:c.brand}}function No(t){if(t.type==="words"){let e=Z([].concat(t.lines||[]).join(" ")).length;return t.mode==="slam"?Math.max(0,e*.42-1.2):Math.min(1.2,e*.12)}return t.type==="stack"||t.type==="toggles"?Math.max(0,(t.items?.length||0)-2)*.35:t.type==="swap"?Math.max(0,(t.items?.length||0)-2)*.55:t.type==="receipt"?Math.max(0,(t.items?.length||0)-2)*.3:t.type==="chat"?Math.max(0,(t.messages?.length||0)-3)*1:t.type==="icon"&&t.tagline||t.type==="end"&&t.contact?.4:0}function Jn(t){let e=String(t||"").trim();if(!e)return e;let i=e.split(/\s+/);if(i.some(s=>/[a-z][A-Z]/.test(s)))return e;let d=e===e.toLowerCase(),r=e===e.toUpperCase(),u=i.length>1&&/^[A-Z]/.test(i[0])&&i.slice(1).every(s=>/^[a-z]/.test(s));if(!(d||r||u))return e;let y=new Set(["and","of","the","for","in","on","at","by","&"]);return i.map((s,c)=>{let n=s.toLowerCase();return c&&y.has(n)?n:n.replace(/^([^a-z]*)([a-z])/,(l,m,v)=>m+v.toUpperCase())}).join(" ")}function Zn(t,e,i){let a=String(t).toLowerCase();return/zobo|juice|drink|tea|coffee|smoothie|water|wine|beer|cocktail|chapman/.test(a)?"cup":/cake|pastr|bread|doughnut|cookie|muffin/.test(a)?"cake":/laptop|phone|computer|tablet|ipad|macbook|elitebook/.test(a)?"phone":/shoe|bag|dress|shirt|gown|wear|fabric|ankara/.test(a)?"bag":/hair|braid|nail|lash|makeup|facial/.test(a)?"sparkle":e?["heart","star","bag","smile"][i%4]:["star","check","bolt","heart"][i%4]}function Qn(t){let e=["check","bolt","shield","heart","sparkle","star","clock","smile","leaf","gift"],i=new Set;return t.map(a=>{if(!a||typeof a!="object"||!a.glyph)return a;let d=a.glyph;return i.has(d)&&(d=e.find(r=>!i.has(r))||d),i.add(d),{...a,glyph:d}})}function ta(t){return String(t||"").replace(/^\w/,e=>e.toUpperCase())}var Po=()=>({css:`* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: var(--W); height: var(--H); overflow: hidden; background: #000; }
body { font-family: var(--font), 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif; -webkit-font-smoothing: antialiased; text-rendering: geometricPrecision; font-feature-settings: 'ss01', 'cv11'; }
#stage { position: relative; width: var(--W); height: var(--H); overflow: hidden; }
.layer { position: absolute; inset: 0; }
.bg { position: absolute; inset: 0; opacity: 0; }
.bg-light { background: radial-gradient(120% 80% at 50% 46%, var(--l1, #FFFFFF) 0%, var(--l2, #F4F4F6) 38%, var(--l3, #E2E2E7) 78%, var(--l4, #D3D3D9) 100%); }
.bg-dark { background: radial-gradient(110% 75% at 50% 46%, var(--d1, #1D1D22) 0%, var(--d2, #0E0E11) 50%, var(--d3, #030304) 100%); }
.bg-brand { background: radial-gradient(120% 90% at 50% 40%, var(--a1l) 0%, var(--a1) 45%, var(--a1d) 100%); }
.beat { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; flex-direction: column; visibility: hidden; transform-origin: 50% 50%; }
.ink-light { color: #111114; }
.ink-dark, .ink-brand { color: #F7F7F9; }
.row { display: flex; white-space: nowrap; align-items: baseline; justify-content: center; will-change: transform; }
.w { display: inline-block; will-change: transform, opacity, filter; }
.col { display: flex; flex-direction: column; align-items: center; }
.squircle { border-radius: 23%; position: relative; overflow: hidden; display: grid; place-items: center; }
.gloss::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(180deg, rgba(255,255,255,.38) 0%, rgba(255,255,255,0) 48%); pointer-events: none; }
.card { background: #FFFFFF; border-radius: calc(var(--u) * 44); box-shadow: 0 calc(var(--u)*1) calc(var(--u)*2) rgba(0,0,0,.04), 0 calc(var(--u)*10) calc(var(--u)*24) rgba(0,0,0,.07), 0 calc(var(--u)*40) calc(var(--u)*80) rgba(0,0,0,.10); }
.ink-dark .card { background: #1C1C20; box-shadow: 0 0 0 1px rgba(255,255,255,.08), 0 calc(var(--u)*40) calc(var(--u)*80) rgba(0,0,0,.6); }
.pill { border-radius: 999px; display: flex; align-items: center; }
.mute-light { color: #8A8A93; }
.mute-dark { color: #9A9AA4; }
.tnum { font-variant-numeric: tabular-nums; }
#vig { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(130% 95% at 50% 48%, transparent 60%, rgba(0,0,0,.10) 100%); }
#grain { position: absolute; inset: -50%; pointer-events: none; opacity: .05; mix-blend-mode: overlay; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>"); }
`,js:`/* Animora Motion: Apple-style product motion graphics.
 * One idea per beat, clean light/black stages, sentences that build word by word, real-looking UI objects,
 * springy physics, depth of field, and a logo + wordmark ending. Deterministic: one paused GSAP timeline.
 * Input: window.MOTION = { W, H, seed, brand, logo, font, accent, accent2, beats: [{ type, dur, bg, out, ...props }] } */
(function () {
  const D = window.MOTION, W = D.W, H = D.H;
  const U = Math.min(W, H) / 1080, N = (n) => n * U, px = (n) => N(n) + 'px';
  const PORTRAIT = H > W * 1.2, WIDE = W > H * 1.2;
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
  // MOTION PERSONALITY: how this film moves. kinetic (springy, the original), restrained, editorial, cinematic, documentary.
  //   push: camera drift on every beat   drift: sideways camera travel (fraction of width)   enter: how text arrives   reveal: how pictures arrive
  const MOTION_PROFILES = {
    kinetic:     { push: 0.035, drift: 0,     enter: 'rise',  reveal: 'rise', ease: 'expo.out',   speed: 1,    exitMs: 0.32, outs: {} },
    restrained:  { push: 0.008, drift: 0,     enter: 'fade',  reveal: 'fade', ease: 'power2.out', speed: 0.85, exitMs: 0.5,  outs: { _: 'dissolve' } },
    editorial:   { push: 0.012, drift: 0.012, enter: 'mask',  reveal: 'wipe', ease: 'power3.out', speed: 0.95, exitMs: 0.45, outs: { push: 'wipe', whip: 'wipe', zoom: 'wipe', drop: 'wipe', rise: 'wipe', fade: 'wipe' } },
    cinematic:   { push: 0.07,  drift: 0.02,  enter: 'settle', reveal: 'fade', ease: 'power2.out', speed: 0.8,  exitMs: 0.6,  outs: { _: 'dissolve' } },
    documentary: { push: 0.02,  drift: 0.03,  enter: 'fade',  reveal: 'fade', ease: 'sine.out',   speed: 0.9,  exitMs: 0.4,  outs: { _: 'dissolve' } },
  };
  const MP = Object.assign({ id: 'kinetic' }, MOTION_PROFILES[(window.MOTION && window.MOTION.motion) || 'kinetic'] || MOTION_PROFILES.kinetic);
  // springy eases overshoot; a blur below zero is invalid CSS and would stick. Blur always gets its own smooth ease.
  // never insert at a negative time: GSAP would shift the WHOLE timeline later (once per insert)
  const pos0 = (p) => (typeof p === 'number' && p < 0 ? 0 : p);
  { const _to = tl.to.bind(tl), _set = tl.set.bind(tl); tl.to = (t, v, p) => _to(t, v, pos0(p)); tl.set = (t, v, p) => _set(t, v, pos0(p)); }
  const _fromTo0 = tl.fromTo.bind(tl);
  const _fromTo = (t, a, b, p) => _fromTo0(t, a, b, pos0(p));
  tl.fromTo = (t, from, to, pos) => {
    if (to && to.filter !== undefined && /back|elastic|bounce/.test(String(to.ease || ''))) {
      const f = Object.assign({}, from), v = Object.assign({}, to);
      const fb = { filter: f.filter }, tb = { filter: v.filter, duration: (v.duration || 0.5) * 0.8, ease: 'power2.out' };
      if (v.immediateRender !== undefined) tb.immediateRender = v.immediateRender;
      delete f.filter; delete v.filter;
      if (fb.filter !== undefined) _fromTo(t, fb, tb, pos);
      return _fromTo(t, f, v, pos);
    }
    return _fromTo(t, from, to, pos);
  };
  let __s = (D.seed || 7) % 2147483646 + 1; const rnd = () => ((__s = (__s * 16807) % 2147483647) / 2147483647); const R = (a, b) => a + rnd() * (b - a);
  const el = (tag, cls, parent, html, css) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (css) Object.assign(e.style, css); if (parent) parent.appendChild(e); return e; };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ------------------------------------------------------------ colour
  const hex = (h) => { h = String(h || '').replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return isNaN(n) ? [85, 70, 255] : [n >> 16, (n >> 8) & 255, n & 255]; };
  const toHex = (c) => '#' + c.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
  const lum = (h) => { const c = hex(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const rgba = (h, a) => { const c = hex(h); return \`rgba(\${c[0]},\${c[1]},\${c[2]},\${a})\`; };
  const ACC = /^#[0-9a-f]{3,6}$/i.test(D.accent || '') ? D.accent : '#2F6BFF';
  let A_L = ACC; for (let i = 0; i < 12 && lum(A_L) > 0.3; i++) A_L = mix(A_L, '#000000', 0.12);          // readable on white
  let A_D = ACC; for (let i = 0; i < 12 && lum(A_D) < 0.2; i++) A_D = mix(A_D, '#FFFFFF', 0.14);          // readable on black
  const LOOK = Object.assign({ theme: 'light', text: 'plain', deco: 'none', energy: 'medium' }, D.look || {});
  const A2 = /^#[0-9a-f]{3,6}$/i.test(D.accent2 || LOOK.accent2 || '') ? (D.accent2 || LOOK.accent2) : mix(ACC, '#FFFFFF', 0.35);
  const DISPLAY = \`'\${LOOK.display || D.font || 'Inter'}', '\${D.font || 'Inter'}', 'Inter', system-ui, sans-serif\`;
  const DW = LOOK.dw || 650;
  // the style's own background tints its base stage (never muddy: dark stays deep, light stays clean)
  const TINT = /^#[0-9a-f]{6}$/i.test(LOOK.bg || '') ? LOOK.bg : null;
  const BRAND_DARK = lum(ACC) < 0.42;            // white text on the brand colour?
  const root = document.documentElement;
  Object.entries({ W: W + 'px', H: H + 'px', u: U + 'px', font: \`'\${LOOK.ui || D.font || 'Inter'}'\`, a1: ACC, a1l: mix(ACC, '#FFFFFF', 0.22), a1d: mix(ACC, '#000000', 0.32) }).forEach(([k, v]) => root.style.setProperty('--' + k, v));
  if (TINT && LOOK.theme === 'dark' && lum(TINT) < 0.2) {
    const d0 = mix(TINT, '#000000', 0.15);
    root.style.setProperty('--d1', mix(d0, '#FFFFFF', 0.07)); root.style.setProperty('--d2', d0); root.style.setProperty('--d3', mix(TINT, '#000000', 0.75));
  }
  if (TINT && LOOK.theme === 'light' && lum(TINT) > 0.55) {
    root.style.setProperty('--l1', mix(TINT, '#FFFFFF', 0.55)); root.style.setProperty('--l2', TINT); root.style.setProperty('--l3', mix(TINT, '#000000', 0.08)); root.style.setProperty('--l4', mix(TINT, '#000000', 0.14));
  }
  const inkOf = (bg) => (bg === 'light' ? '#111114' : bg === 'brand' ? (BRAND_DARK ? '#FFFFFF' : '#111114') : '#F5F5F7');
  const muteOf = (bg) => (bg === 'light' ? '#86868F' : bg === 'brand' ? (BRAND_DARK ? 'rgba(255,255,255,.72)' : 'rgba(0,0,0,.55)') : '#9B9BA5');
  const accOf = (bg) => (bg === 'light' ? A_L : bg === 'brand' ? (BRAND_DARK ? '#FFFFFF' : '#111114') : A_D);

  // ------------------------------------------------------------ sound cues
  const SFX = []; const KM = { pop: 'click' };
  const sfx = (t, k, v) => { SFX.push({ t: Math.max(0, Math.round(t * 1000) / 1000), k: KM[k] || k, v: Math.round((v == null ? 0.6 : v) * 100) / 100 }); };

  // ------------------------------------------------------------ glyphs (24px line icons)
  const G = {
    check: 'M5 12.5l4.2 4.2L19 7', bolt: 'M13 2L4 14h7l-1 8 9-12h-7z', heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', bag: 'M6 8h12l-1 12H7zM9 8a3 3 0 0 1 6 0',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', pin: 'M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    chat: 'M4 5h16v11H9l-5 4z', phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2', card: 'M3 6h18v12H3zM3 10h18M7 15h3',
    gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4-6-3-5-1s5 1 5 1zm0 0c2-4 6-3 5-1s-5 1-5 1z', sparkle: 'M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z',
    leaf: 'M5 19c0-8 6-14 15-14 0 9-6 15-14 15M5 19l7-7', shield: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z', truck: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    cake: 'M4 21h16v-8H4zM4 16c2 1.5 4 1.5 6 0s4-1.5 6 0 3 1 4 0M12 13V9M12 6a1.2 1.2 0 0 0 0-2.4', cup: 'M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2M12 3v2',
    scissors: 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.5 7.5L20 19M8.5 16.5L20 5', home: 'M3 11l9-7 9 7v9H3zM9 20v-6h6v6',
    book: 'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 21V5', chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5',
    tag: 'M3 12V4h8l10 10-8 8zM7.5 8.5h.01', wifi: 'M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5h.01', smile: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 14a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01',
    car: 'M5 16l1.5-5.5A2 2 0 0 1 8.4 9h7.2a2 2 0 0 1 1.9 1.5L19 16M4 16h16v3H4zM7 19v1M17 19v1', dumbbell: 'M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12',
    shirt: 'M8 3l-5 3 2 4 3-1v12h8V9l3 1 2-4-5-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3z', tooth: 'M7 3c-3 0-4 3-3 6 1 2 1 4 2 8 .5 2 2 3 2.5 1s1-5 3.5-5 3 3 3.5 5 2 1 2.5-1c1-4 1-6 2-8 1-3 0-6-3-6-2 0-3 1-5 1s-3-1-5-1z',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z', money: 'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 9v.01M18 15v.01',
  };
  const glyph = (k, size, color, sw) => \`<svg width="\${N(size)}" height="\${N(size)}" viewBox="0 0 24 24" fill="none" stroke="\${color}" stroke-width="\${sw || 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="\${G[k] || G.sparkle}"/></svg>\`;

  // ------------------------------------------------------------ stage
  const stage = document.getElementById('stage');
  const BGS = { light: el('div', 'bg bg-light', stage), dark: el('div', 'bg bg-dark', stage), brand: el('div', 'bg bg-brand', stage) };
  const world = el('div', 'layer', stage);
  el('div', '', stage).id = 'vig';
  if (!window.__ANIMORA_RENDER) el('div', '', stage).id = 'grain';

  // ------------------------------------------------------------ building blocks
  const shadow = (k) => \`0 \${N(2)}px \${N(4)}px rgba(0,0,0,\${0.05 * k}), 0 \${N(14)}px \${N(30)}px rgba(0,0,0,\${0.08 * k}), 0 \${N(44)}px \${N(90)}px rgba(0,0,0,\${0.12 * k})\`;
  const blur = (n) => \`blur(\${N(n)}px)\`;
  const initials = (s) => { const w = String(s || '?').replace(/[^\\p{L}\\p{N} ]/gu, '').trim().split(/\\s+/).filter((x) => !/^(the|and|of|&)$/i.test(x)); return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] || '?')[0]).toUpperCase(); };

  // short statements are set bigger so the words fill the frame (a 3-word line at a timid size leaves half the stage empty)
  const heroK = (o) => { const n = [].concat(o.lines || o.text || '').join(' ').length; return n <= 12 ? 1.5 : n <= 22 ? 1.32 : n <= 34 ? 1.16 : 1; };
  // the brand's app icon: a glossy squircle (their logo on white, or a monogram on the brand colour)
  const hasMark = () => !!D.logo || D.monogram === true;   // is there a visible brand mark (an uploaded logo), or only a name?
  function brandIcon(parent, size, opts) {
    opts = opts || {};
    const onBrand = opts.onBrand;
    // an uploaded logo is shown exactly as the owner made it: no white plate, no rounded frame, no gloss
    const ic = el('div', D.logo ? '' : 'squircle gloss', parent, '', { width: px(D.logo ? size * 1.15 : size), height: px(size), flex: '0 0 auto', boxShadow: D.logo ? 'none' : onBrand ? \`0 \${N(20)}px \${N(50)}px rgba(0,0,0,.22)\` : shadow(1.1) });
    if (D.logo) {
      ic.style.background = 'transparent';
      el('img', '', ic, null, { width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'auto', filter: \`drop-shadow(0 \${N(6)}px \${N(18)}px rgba(0,0,0,.28))\` }).src = D.logo;
    } else if (D.monogram !== true) {
      ic.style.display = 'none';   // no logo uploaded: never invent one from the initials
    } else {
      ic.style.background = onBrand ? '#FFFFFF' : \`linear-gradient(155deg, \${mix(ACC, '#FFFFFF', 0.18)} 0%, \${ACC} 52%, \${mix(ACC, '#000000', 0.25)} 100%)\`;
      const ini = initials(D.brand);
      el('div', '', ic, esc(ini), { color: onBrand ? A_L : (lum(ACC) > 0.6 ? '#111' : '#fff'), fontSize: px(size * (ini.length > 1 ? 0.4 : 0.52)), fontWeight: 750, letterSpacing: '-0.04em', lineHeight: 1, position: 'relative', zIndex: 1 });
    }
    return ic;
  }

  // text measuring (layout widths ignore transforms, so this is safe before animating)
  function fitFont(node, maxW, minPx) {
    let fs = parseFloat(node.style.fontSize);
    const w = Math.max(node.offsetWidth, node.scrollWidth);   // a flex child can be squeezed narrower than its text: measure the text
    if (w > maxW) { fs = Math.max(minPx || 10, fs * (maxW / w) * 0.98); node.style.fontSize = fs + 'px'; }
    return fs;
  }
  const maxTextW = () => W * (PORTRAIT ? 0.86 : 0.8);

  // A row of items (words or objects) revealed one by one; the visible part stays centred, like a sentence being written.
  function buildRow(row, items, at, per, opts) {
    opts = opts || {};
    const ws = items.map((it) => it.offsetWidth + (parseFloat(it.style.marginRight) || 0));
    const rest = (i) => ws.slice(i + 1).reduce((a, b) => a + b, 0) / 2;
    const xs = items.map((_, i) => rest(i));
    tl.set(row, { x: xs[0] }, 0);
    items.forEach((it, i) => {
      const t = at + i * per;
      if (it.__icon) tl.fromTo(it, { opacity: 0, scale: 0.2, rotation: -18, filter: blur(10) }, { opacity: 1, scale: 1, rotation: 0, filter: blur(0), duration: 0.9, ease: 'back.out(1.9)' }, t);
      else tl.fromTo(it, { opacity: 0, y: '0.32em', filter: blur(opts.blur == null ? 9 : opts.blur) }, { opacity: 1, y: 0, filter: blur(0), duration: 0.7 }, t);
      if (i > 0) tl.fromTo(row, { x: xs[i - 1] }, { x: xs[i], duration: 0.7, ease: 'expo.out', immediateRender: false }, t);
    });
    return at + (items.length - 1) * per + 0.7;
  }
  function wordsRow(parent, text, size, opts) {
    opts = opts || {};
    const row = el('div', 'row', parent, '', { fontSize: px(size), fontWeight: opts.weight || 650, letterSpacing: opts.track || '-0.035em', lineHeight: 1.12, color: opts.color || 'inherit' });
    const words = String(text).trim().split(/\\s+/).filter(Boolean);
    const acc = opts.accent || new Set();
    const items = words.map((w, i) => el('span', 'w', row, esc(w), { marginRight: i < words.length - 1 ? '0.25em' : '0', color: acc.has(i + (opts.offset || 0)) ? opts.accColor : null }));
    const head = !opts.plain && (opts.head || !opts.weight || opts.weight >= 650);
    dressRow(row, items, acc, opts.offset || 0, opts.bg, head);
    if (opts.fit !== false) fitFont(row, opts.maxW || maxTextW(), N(40));
    return { row, items, words };
  }
  // The style's typography: display font, case, spacing, and a treatment for the words that matter.
  const SCALE = { condensed: 1.28, sport: 1.12, spaced: 0.8, outline: 0.92, serif: 1.06, sticker: 1.0, neon: 0.9 };
  function dressText(node, bg) {   // a single big text element (price, slam word, labels)
    node.style.fontFamily = DISPLAY; node.style.fontWeight = String(DW);
    if (LOOK.upper) node.style.textTransform = 'uppercase';
    const t = LOOK.text;
    if (t === 'spaced') node.style.letterSpacing = '0.1em';
    else if (t === 'condensed') { node.style.letterSpacing = '0'; node.style.lineHeight = '0.95'; }
    else if (t === 'outline' || t === 'sport' || t === 'neon') node.style.letterSpacing = '0.01em';
    else if (t === 'serif') node.style.letterSpacing = '-0.02em';
    if (t === 'sport') { node.style.fontStyle = 'italic'; }
    if (t === 'neon') node.style.textShadow = neonShadow(bg);
    if (t === 'outline') outlineIt(node);
    if (t === 'glow' && bg !== 'light') node.style.textShadow = \`0 0 \${N(24)}px \${rgba(A_D, 0.55)}, 0 0 \${N(60)}px \${rgba(A_D, 0.35)}\`;
    const k = SCALE[t]; if (k && node.style.fontSize) node.style.fontSize = parseFloat(node.style.fontSize) * k + 'px';
  }
  const neonShadow = (bg) => \`0 0 \${N(6)}px rgba(255,255,255,.65), 0 0 \${N(22)}px \${rgba(bg === 'light' ? A_L : A_D, 0.85)}, 0 0 \${N(60)}px \${rgba(bg === 'light' ? A_L : A_D, 0.5)}, \${-N(3)}px 0 rgba(255,40,120,.35), \${N(3)}px 0 rgba(0,229,255,.35)\`;
  function outlineIt(n) { n.style.webkitTextStroke = \`\${N(5)}px #111\`; n.style.paintOrder = 'stroke fill'; n.style.textShadow = \`\${N(7)}px \${N(8)}px 0 #111\`; }
  function dressRow(row, items, acc, offset, bg, head) {
    row.style.fontFamily = head ? DISPLAY : row.style.fontFamily;
    if (!head) return;
    row.style.fontWeight = String(DW);
    dressText(row, bg);
    const t = LOOK.text;
    items.forEach((it, i) => {
      const hot = acc.has(i + offset);
      if (t === 'sport') gsap.set(it, { skewX: -8 });
      if (t === 'outline') { it.style.color = hot ? ACC : '#FFFFFF'; }
      if (!hot) return;
      if (t === 'marker') Object.assign(it.style, { background: ACC, color: BRAND_DARK ? '#FFFFFF' : '#111111', padding: '0 0.16em', borderRadius: '0.12em', boxDecorationBreak: 'clone' });
      else if (t === 'sticker') { Object.assign(it.style, { background: A2, color: lum(A2) > 0.45 ? '#111' : '#fff', padding: '0.02em 0.28em', borderRadius: '0.34em', boxShadow: \`0 \${N(10)}px \${N(22)}px \${rgba(A2, 0.35)}\` }); gsap.set(it, { rotation: -3 }); }
      else if (t === 'gradient') Object.assign(it.style, { backgroundImage: \`linear-gradient(90deg, \${A_D}, \${A2})\`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' });
      else if (t === 'serif') it.style.fontStyle = 'italic';
    });
  }
  // the brand name beside its icon; long names wrap onto two lines instead of shrinking to nothing
  function nameBlock(wrap, text, sizePx, color, maxW) {
    const long = String(text).length > 22;
    const name = el('div', '', wrap, esc(text), { fontFamily: DISPLAY, textTransform: LOOK.upper ? 'uppercase' : 'none', fontSize: (long ? sizePx * 0.72 : sizePx) + 'px', fontWeight: DW, letterSpacing: '-0.04em', whiteSpace: long ? 'normal' : 'nowrap', color, lineHeight: long ? 1.04 : 1.15, maxWidth: long ? maxW + 'px' : 'none', textAlign: 'left' });
    if (long) { name.style.width = Math.min(maxW, name.offsetWidth) + 'px'; let fs = parseFloat(name.style.fontSize); for (let i = 0; i < 12 && name.offsetHeight > fs * 2.3; i++) { fs *= 0.92; name.style.fontSize = fs + 'px'; } }
    else fitFont(name, maxW, N(36));
    return name;
  }
  // macOS-style pointer
  function cursor(parent) {
    const c = el('div', '', parent, \`<svg width="\${N(64)}" height="\${N(64)}" viewBox="0 0 24 24"><path d="M5 2.5l13.5 12.2-6.2.6 3.6 7.2-2.6 1.3-3.6-7.3-4.7 4.4z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>\`, { position: 'absolute', left: '50%', top: '50%', zIndex: 20, filter: \`drop-shadow(0 \${N(6)}px \${N(8)}px rgba(0,0,0,.3))\`, transformOrigin: '20% 10%' });
    return c;
  }
  function posIn(node, anc) { let x = 0, y = 0, n = node; while (n && n !== anc) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x: x - anc.offsetWidth / 2, y: y - anc.offsetHeight / 2, w: node.offsetWidth, h: node.offsetHeight }; }
  // glide the pointer onto a target and press it
  function pointAt(c, s, target, at, fromX, fromY) {
    const p = posIn(target, s);
    tl.fromTo(c, { x: N(fromX == null ? 420 : fromX), y: N(fromY == null ? 640 : fromY), opacity: 0 }, { x: p.x + p.w * 0.62, y: p.y + p.h * 0.52, opacity: 1, duration: 0.85, ease: 'power3.inOut' }, at);
    return at + 0.85;
  }
  function click(c, target, at, sound) {
    tl.to(c, { scale: 0.82, duration: 0.09, ease: 'power2.in' }, at).to(c, { scale: 1, duration: 0.25, ease: 'back.out(2)' }, at + 0.09);
    if (target) tl.to(target, { scale: 0.93, duration: 0.09, ease: 'power2.in' }, at).to(target, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.45)' }, at + 0.09);
    if (sound !== false) sfx(at, 'click', 0.7);
  }
  // rolling digits (odometer); non-digits sit still
  function odometer(parent, value, size, color) {
    const box = el('div', 'row tnum', parent, '', { fontSize: px(size), fontWeight: 750, letterSpacing: '-0.045em', lineHeight: 1, color, height: px(size * 1.08), overflow: 'hidden', alignItems: 'flex-start' });
    const cols = [];
    String(value).split('').forEach((ch) => {
      if (/\\d/.test(ch)) {
        const cell = el('span', '', box, '', { display: 'inline-block', height: px(size * 1.08), overflow: 'hidden' });
        const col = el('span', '', cell, '', { display: 'block' });
        let h = ''; for (let k = 0; k < 20; k++) h += \`<span style="display:block;height:\${N(size * 1.08)}px;line-height:\${N(size * 1.08)}px">\${k % 10}</span>\`;
        col.innerHTML = h; cols.push({ col, d: +ch });
      } else el('span', '', box, esc(ch), { display: 'inline-block', lineHeight: N(size * 1.08) + 'px' });
    });
    return { box, play: (at) => cols.slice().reverse().forEach((c, i) => { tl.fromTo(c.col, { y: 0 }, { y: -N(size * 1.08) * (10 + c.d), duration: 1.4 + i * 0.1, ease: 'expo.out' }, at + i * 0.04); tl.fromTo(c.col, { filter: blur(size * 0.06) }, { filter: blur(0), duration: 0.9 + i * 0.08, ease: 'power2.in' }, at + i * 0.04); }) };
  }
  const PASTEL = [['#FBD5DA', '#C42B3E'], ['#D7E5FC', '#2C62C4'], ['#D5F2DB', '#21883D'], ['#FCEFC7', '#A26B00'], ['#E7DEFC', '#5E3FD0'], ['#FFE0CC', '#C6531A']];
  const float = (e, t0, t1, amp) => tl.fromTo(e, { y: 0 }, { y: -N(amp || 10), duration: Math.max(0.5, t1 - t0), ease: 'sine.inOut', immediateRender: false }, t0);

  // ================================================================ BEATS
  const B = {};

  // ================================================================ COMPOSITIONS
  // A beat can carry a \`layout\`: the same content arranged differently (full-bleed, split-screen, editorial, left-aligned...).
  const padX = () => N(PORTRAIT ? 84 : 120);
  // left-aligned, wrapping lines written word by word, inside an absolutely placed block
  function leftLines(parent, lines, size, o) {
    o = o || {};
    const pos = { position: 'absolute', left: px(o.left == null ? padX() : o.left), width: px(o.width || (W - 2 * padX())), display: 'flex', flexDirection: 'column', alignItems: o.align === 'right' ? 'flex-end' : 'flex-start', gap: px(size * 0.1), textAlign: o.align === 'right' ? 'right' : 'left' };
    if (o.top != null) pos.top = o.top; else pos.bottom = o.bottom == null ? '9%' : o.bottom;
    const box = el('div', '', parent, '', pos);
    const acc = new Set([].concat(o.accent || []));
    let off = 0, at = o.at, last = at;
    const all = [];
    [].concat(lines).filter(Boolean).slice(0, 3).forEach((L, li) => {
      const r = wordsRow(box, L, li ? size * 0.62 : size, { accent: acc, offset: off, accColor: o.accColor, bg: o.bg, weight: o.weight || (li ? 550 : 700), color: o.color || (li && o.mute ? o.mute : undefined), fit: false });
      off += r.words.length;
      Object.assign(r.row.style, { justifyContent: o.align === 'right' ? 'flex-end' : 'flex-start', flexWrap: 'wrap', maxWidth: '100%' });
      {   // one long word (a handle, a long name) must never run past the edge: shrink the line until its widest word fits
        const avail = o.width || (W - 2 * padX()), widest = Math.max(0, ...r.items.map((it) => it.offsetWidth));
        if (widest > avail) r.row.style.fontSize = parseFloat(r.row.style.fontSize) * (avail / widest) * 0.97 + 'px';
      }
      r.items.forEach((it) => { all.push(it); });
    });
    all.forEach((it, i) => { tl.fromTo(it, { opacity: 0, y: '0.4em', filter: blur(9) }, { opacity: 1, y: 0, filter: blur(0), duration: 0.75, ease: 'expo.out' }, at + i * (o.per || 0.11)); last = at + i * (o.per || 0.11) + 0.75; });
    return { box, end: last };
  }
  const scrimOf = (parent, from, to) => el('div', '', parent, '', { position: 'absolute', left: 0, right: 0, bottom: 0, height: (to || 62) + '%', background: \`linear-gradient(180deg, transparent, rgba(0,0,0,\${from || 0.72}))\`, pointerEvents: 'none' });
  const imgIn = (parent, u, css) => { const i = el('img', '', parent, null, Object.assign({ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }, css || {})); i.src = u; return i; };

  // PHOTOS / full: one picture fills the screen and drifts; more pictures cross-fade; the line sits low and left
  function photosFull(s, o, t0, t1, bg, urls) {
    const wrap = el('div', '', s, '', { position: 'absolute', inset: 0, overflow: 'hidden' });
    const use = urls.slice(0, 3), per = Math.max(1.4, (t1 - t0) / use.length);
    use.forEach((u, i) => {
      const a = t0 + i * per, im = imgIn(wrap, u);
      const dir = i % 2 ? -1 : 1;
      tl.fromTo(im, { scale: 1.16, xPercent: 3 * dir, opacity: i ? 0 : 1 }, { scale: 1.0, xPercent: -2 * dir, duration: per + 0.8, ease: 'sine.out', immediateRender: i === 0 }, a);
      if (i) tl.to(im, { opacity: 1, duration: 0.6, ease: 'power1.inOut' }, a);
    });
    scrimOf(wrap, 0.74, 66);
    tl.fromTo(wrap, { filter: blur(14), scale: 1.05 }, { filter: blur(0), scale: 1, duration: 0.9, ease: 'expo.out' }, t0);
    sfx(t0 + 0.05, 'whoosh', 0.35);
    const lines = [].concat(o.lines || o.text || []).filter(Boolean);
    if (lines.length) {
      const rule = el('div', '', wrap, '', { position: 'absolute', left: px(padX()), bottom: PORTRAIT ? '27%' : '30%', width: px(120), height: px(8), background: ACC, transformOrigin: '0 50%', borderRadius: px(4) });
      tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'expo.out' }, t0 + 0.5);
      leftLines(wrap, lines, PORTRAIT ? 104 : 84, { at: t0 + 0.7, bg: 'dark', color: '#FFFFFF', mute: 'rgba(255,255,255,.78)', accColor: mix(ACC, '#FFFFFF', 0.25), accent: o.accent, bottom: PORTRAIT ? '10%' : '12%' });
    }
  }
  // PHOTOS / split: a picture panel on one side and the words on the stage on the other (asymmetric)
  function photosSplit(s, o, t0, t1, bg, urls) {
    const dur = Math.max(1, t1 - t0), vertical = PORTRAIT;
    const panel = el('div', '', s, '', vertical ? { position: 'absolute', left: 0, right: 0, top: 0, height: '58%', overflow: 'hidden' } : { position: 'absolute', left: 0, top: 0, bottom: 0, width: '54%', overflow: 'hidden' });
    const im = imgIn(panel, urls[0]);
    tl.fromTo(panel, { clipPath: vertical ? 'inset(0 0 100% 0)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.0, ease: 'expo.inOut' }, t0);
    tl.fromTo(im, { scale: 1.3 }, { scale: 1.02, duration: dur, ease: 'sine.out' }, t0);
    if (urls[1]) {   // a second picture tucked over the seam
      const w = vertical ? W * 0.36 : W * 0.2, h = w * 1.2;
      const ins = el('div', '', s, '', vertical ? { position: 'absolute', right: px(padX()), top: '58%', width: px(w), height: px(h), marginTop: px(-h * 0.5), borderRadius: px(26), overflow: 'hidden', boxShadow: shadow(1.6), border: \`\${N(10)}px solid \${bg === 'dark' ? '#111' : '#fff'}\` } : { position: 'absolute', left: '54%', top: '50%', width: px(w), height: px(h), marginLeft: px(-w * 0.5), marginTop: px(-h / 2), borderRadius: px(26), overflow: 'hidden', boxShadow: shadow(1.6), border: \`\${N(10)}px solid \${bg === 'dark' ? '#111' : '#fff'}\` });
      imgIn(ins, urls[1]);
      tl.fromTo(ins, { opacity: 0, y: N(60), scale: 0.88 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'back.out(1.4)' }, t0 + 0.7);
    }
    const lines = [].concat(o.lines || o.text || []).filter(Boolean);
    if (lines.length) {
      const where = vertical ? { top: '64%', bottom: undefined } : { left: W * 0.58, width: W * 0.36, top: '34%' };
      leftLines(s, lines, vertical ? 92 : 70, Object.assign({ at: t0 + 0.9, bg, color: inkOf(bg), mute: muteOf(bg), accColor: accOf(bg), accent: o.accent }, vertical ? { top: urls[1] ? '73%' : '65%' } : { left: W * 0.58, width: W * 0.34, top: '32%' }));
    }
    sfx(t0 + 0.1, 'whoosh', 0.35);
  }
  // PHOTOS / editorial: a large bleeding picture, a smaller one overlapping its corner, a hairline and a quiet caption
  function photosEditorial(s, o, t0, t1, bg, urls) {
    const dur = Math.max(1, t1 - t0);
    const bw = PORTRAIT ? W * 0.86 : W * 0.5, bh = PORTRAIT ? H * 0.5 : H * 0.8;
    const big = el('div', '', s, '', { position: 'absolute', left: PORTRAIT ? '-3%' : '6%', top: PORTRAIT ? '7%' : '10%', width: px(bw), height: px(bh), overflow: 'hidden', boxShadow: shadow(1.3) });
    const im = imgIn(big, urls[0]);
    tl.fromTo(big, { clipPath: 'inset(100% 0 0 0)', x: -N(40) }, { clipPath: 'inset(0% 0 0 0)', x: 0, duration: 1.0, ease: 'expo.inOut' }, t0);
    tl.fromTo(im, { scale: 1.25, yPercent: 4 }, { scale: 1.02, yPercent: -2, duration: dur, ease: 'sine.out' }, t0);
    if (urls[1]) {
      const w = PORTRAIT ? W * 0.44 : W * 0.24, h = w * 1.28;
      const sm = el('div', '', s, '', { position: 'absolute', right: PORTRAIT ? '5%' : '9%', top: PORTRAIT ? px(H * 0.07 + bh - h * 0.8) : px(H * 0.1 + bh - h * 0.9), width: px(w), height: px(h), overflow: 'hidden', boxShadow: shadow(1.8), border: \`\${N(12)}px solid \${bg === 'dark' ? '#0d0d10' : '#fff'}\` });
      imgIn(sm, urls[1]);
      tl.fromTo(sm, { opacity: 0, y: N(90) }, { opacity: 1, y: 0, duration: 1.0, ease: 'expo.out' }, t0 + 0.55);
      tl.to(sm, { y: -N(24), duration: Math.max(0.5, dur - 1.4), ease: 'sine.inOut' }, t0 + 1.5);
    }
    const lines = [].concat(o.lines || o.text || []).filter(Boolean);
    const rule = el('div', '', s, '', { position: 'absolute', left: px(padX()), top: PORTRAIT ? '65%' : '68%', width: px(PORTRAIT ? W * 0.18 : W * 0.08), height: px(3), background: inkOf(bg), transformOrigin: '0 50%' });
    tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'expo.out' }, t0 + 0.8);
    if (lines.length) leftLines(s, lines, PORTRAIT ? 78 : 62, { at: t0 + 1.0, bg, color: inkOf(bg), mute: muteOf(bg), accColor: accOf(bg), accent: o.accent, top: PORTRAIT ? '67.5%' : '72%', width: PORTRAIT ? W - 2 * padX() : W * 0.6 });
    sfx(t0 + 0.1, 'whoosh', 0.3);
  }

  // ---- stage 3: compositions that are not centred. Each is the same content arranged for a different kind of storytelling.
  // PHOTOS / spotlight (product-led): one hero picture bleeds off one edge, a magnified detail overlaps it, the words own the other side
  function photosSpotlight(s, o, t0, t1, bg, urls) {
    const dur = Math.max(1, t1 - t0), right = o.side !== 'left';
    const hw = PORTRAIT ? W * 0.92 : W * 0.54, hh = PORTRAIT ? H * 0.5 : H * 0.84;
    const hero = el('div', '', s, '', { position: 'absolute', overflow: 'hidden', width: px(hw), height: px(hh), top: PORTRAIT ? '4%' : '8%', [right ? 'right' : 'left']: PORTRAIT ? '-2%' : '0', boxShadow: shadow(1.4) });
    const him = imgIn(hero, urls[0]);
    tl.fromTo(hero, { clipPath: right ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0%)', duration: 1.0, ease: 'expo.inOut' }, t0);
    tl.fromTo(him, { scale: 1.28 }, { scale: 1.04, duration: dur, ease: 'sine.out' }, t0);
    const dd = PORTRAIT ? W * 0.4 : W * 0.2;
    const det = el('div', '', s, '', { position: 'absolute', width: px(dd), height: px(dd), borderRadius: '50%', overflow: 'hidden', border: \`\${N(10)}px solid \${bg === 'dark' ? '#0d0d10' : '#fff'}\`, boxShadow: shadow(1.6), top: PORTRAIT ? px(H * 0.04 + hh - dd * 0.55) : '56%', [right ? 'left' : 'right']: PORTRAIT ? (right ? '4%' : '4%') : (right ? px(W * 0.46 - dd / 2) : px(W * 0.46 - dd / 2)) });
    const dim = imgIn(det, urls[1] || urls[0], urls[1] ? {} : { objectPosition: '72% 38%' });
    tl.fromTo(det, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'back.out(1.5)' }, t0 + 0.75);
    tl.fromTo(dim, { scale: urls[1] ? 1.2 : 2.2 }, { scale: urls[1] ? 1.0 : 1.7, duration: Math.max(1, dur - 0.8), ease: 'sine.out' }, t0 + 0.75);
    const lines = [].concat(o.lines || o.text || []).filter(Boolean);
    if (lines.length) {
      const rule = el('div', '', s, '', { position: 'absolute', height: px(6), width: px(110), background: ACC, borderRadius: px(3), transformOrigin: '0 50%', left: px(PORTRAIT ? padX() : (right ? padX() : W * 0.6)), top: PORTRAIT ? '67%' : '36%' });
      tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'expo.out' }, t0 + 0.9);
      leftLines(s, lines, PORTRAIT ? 96 : 74, { at: t0 + 1.0, bg, color: inkOf(bg), mute: muteOf(bg), accColor: accOf(bg), accent: o.accent, top: PORTRAIT ? '69.5%' : '40%', left: PORTRAIT ? padX() : (right ? padX() : W * 0.6), width: PORTRAIT ? W - 2 * padX() : W * 0.34 });
    }
    sfx(t0 + 0.1, 'whoosh', 0.3);
  }
  // PHOTOS / cascade: up to three pictures step diagonally across the stage, overlapping; the words take the free corner
  function photosCascade(s, o, t0, t1, bg, urls) {
    const dur = Math.max(1, t1 - t0), use = urls.slice(0, 3), n = use.length, flip = o.side === 'left';
    const w = PORTRAIT ? W * 0.62 : W * 0.34, h = PORTRAIT ? H * 0.28 : H * 0.44;
    use.forEach((u, i) => {
      const lx = PORTRAIT ? (flip ? 0.34 - i * 0.15 : 0.04 + i * 0.15) * W : (flip ? 0.61 - i * 0.19 : 0.05 + i * 0.19) * W;
      const ly = PORTRAIT ? (0.05 + i * 0.205) * H : (0.06 + i * 0.22) * H;
      const c = el('div', '', s, '', { position: 'absolute', left: px(lx), top: px(ly), width: px(w), height: px(h), overflow: 'hidden', boxShadow: shadow(1.5 + i * 0.2), border: i ? \`\${N(9)}px solid \${bg === 'dark' ? '#0d0d10' : '#fff'}\` : 'none' });
      const im = imgIn(c, u);
      const a = t0 + 0.1 + i * 0.35;
      tl.fromTo(c, { opacity: 0, x: (flip ? 1 : -1) * N(140), y: N(90) }, { opacity: 1, x: 0, y: 0, duration: 1.0, ease: 'expo.out' }, a);
      tl.to(c, { x: (flip ? -1 : 1) * N(16 + i * 8), y: -N(10 + i * 8), duration: Math.max(0.5, dur - 1.2), ease: 'none' }, a + 1.0);
      tl.fromTo(im, { scale: 1.3 }, { scale: 1.03, duration: dur, ease: 'sine.out' }, a);
    });
    const lines = [].concat(o.lines || o.text || []).filter(Boolean);
    if (lines.length) {
      if (PORTRAIT) leftLines(s, lines, 82, { at: t0 + 1.3, bg, color: inkOf(bg), mute: muteOf(bg), accColor: accOf(bg), accent: o.accent, top: '77%', align: flip ? 'right' : 'left' });
      else leftLines(s, lines, 62, { at: t0 + 1.3, bg, color: inkOf(bg), mute: muteOf(bg), accColor: accOf(bg), accent: o.accent, top: '10%', left: flip ? padX() : W * 0.62, width: W * 0.32, align: flip ? 'left' : 'left' });
    }
    sfx(t0 + 0.1, 'whoosh', 0.3);
  }
  // PHOTOS / triptych (documentary): edge-to-edge panels side by side, each moving its own way, a numbered caption under the picture
  function photosTriptych(s, o, t0, t1, bg, urls) {
    const dur = Math.max(1, t1 - t0), n = Math.min(3, Math.max(2, urls.length));
    const panels = []; for (let i = 0; i < n; i++) panels.push(urls[i] || urls[i % urls.length]);
    const root = el('div', '', s, '', { position: 'absolute', inset: 0, display: 'flex', flexDirection: PORTRAIT ? 'column' : 'row', gap: px(N(6)) });   // no solid backing: the panels wipe in over the beat's own stage, so there is no dark gap while they arrive
    panels.forEach((u, i) => {
      const c = el('div', '', root, '', { position: 'relative', flex: '1 1 0', overflow: 'hidden' });
      const im = imgIn(c, u, urls.length < n ? { objectPosition: ['30% 40%', '70% 60%', '50% 20%'][i] } : {});
      const a = t0 + i * 0.28;
      tl.fromTo(c, { clipPath: (PORTRAIT ? (i % 2 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)') : (i % 2 ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)')) }, { clipPath: 'inset(0 0 0 0)', duration: 1.0, ease: 'expo.inOut' }, a);
      tl.fromTo(im, { scale: urls.length < n ? 1.5 : 1.2, [PORTRAIT ? 'xPercent' : 'yPercent']: (i % 2 ? -1 : 1) * 4 }, { scale: urls.length < n ? 1.25 : 1.02, [PORTRAIT ? 'xPercent' : 'yPercent']: (i % 2 ? 1 : -1) * 3, duration: dur, ease: 'sine.out' }, a);
      const num = el('div', '', c, String(i + 1).padStart(2, '0'), { position: 'absolute', left: px(N(26)), top: px(N(22)), fontSize: px(34), fontWeight: 600, color: '#fff', letterSpacing: '0.14em', textShadow: '0 2px 12px rgba(0,0,0,.6)' });
      tl.fromTo(num, { opacity: 0 }, { opacity: 1, duration: 0.6 }, a + 0.8);
    });
    const lines = [].concat(o.lines || o.text || []).filter(Boolean);
    if (lines.length) {
      scrimOf(root, 0.7, 48);
      leftLines(root, lines, PORTRAIT ? 88 : 70, { at: t0 + 1.0, bg: 'dark', color: '#FFFFFF', mute: 'rgba(255,255,255,.8)', accColor: mix(ACC, '#FFFFFF', 0.25), accent: o.accent, bottom: PORTRAIT ? '6%' : '9%' });
    }
    sfx(t0 + 0.1, 'whoosh', 0.3);
  }
  // WORDS / right: the statement sits high and right-aligned, a rule above it on the right
  function wordsRight(s, o, t0, t1, bg) {
    const lines = [].concat(o.lines || o.text || '').filter(Boolean).slice(0, 3), size = o.size || Math.round((PORTRAIT ? 118 : 96) * heroK(o));
    const rule = el('div', '', s, '', { position: 'absolute', right: px(padX()), top: PORTRAIT ? '31%' : '28%', width: px(130), height: px(8), background: ACC, borderRadius: px(4), transformOrigin: '100% 50%' });
    tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'expo.out' }, t0 + 0.05);
    const r = leftLines(s, lines, size, { at: t0 + 0.2, bg, color: inkOf(bg), mute: muteOf(bg), accColor: accOf(bg), accent: o.accent, top: PORTRAIT ? '34%' : '32%', align: 'right', weight: 700 });
    if (o.sub) { const sub = el('div', '', s, esc(o.sub), { position: 'absolute', right: px(padX()), bottom: '11%', fontSize: px(o.subSize || 40), fontWeight: 500, color: muteOf(bg) }); tl.fromTo(sub, { opacity: 0, y: N(16) }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' }, Math.min(r.end, t1 - 1.0)); }
  }
  // WORDS / stagger: lines step down and across the stage on a diagonal, shrinking as they go
  function wordsStagger(s, o, t0, t1, bg) {
    const lines = [].concat(o.lines || o.text || '').filter(Boolean).slice(0, 3), base = o.size || Math.round((PORTRAIT ? 128 : 104) * heroK(o));
    const acc = new Set([].concat(o.accent || [])); let off = 0;
    // the lines step across the stage on a diagonal; their heights are measured so they never touch, and the block is centred
    const boxes = lines.map((L, i) => {
      const size = base * (1 - i * 0.2), box = el('div', '', s, '', { position: 'absolute', left: px(padX() + i * (PORTRAIT ? W * 0.07 : W * 0.1)), right: px(padX()), top: 0, display: 'flex' });
      const r = wordsRow(box, L, size, { accent: acc, offset: off, accColor: accOf(bg), bg, weight: i ? 600 : 750, fit: false }); off += r.words.length;
      Object.assign(r.row.style, { justifyContent: 'flex-start', flexWrap: 'wrap', textAlign: 'left' });
      if (i) r.row.style.color = i === lines.length - 1 && lines.length > 1 ? inkOf(bg) : muteOf(bg);
      return { box, r };
    });
    const gap = N(34), total = boxes.reduce((a, b) => a + b.box.offsetHeight, 0) + gap * (boxes.length - 1);
    let y = Math.max(N(60), (H - total) / 2);
    boxes.forEach(({ box, r }, i) => { box.style.top = px(y); y += box.offsetHeight + gap; buildRow(r.row, r.items, t0 + 0.15 + i * 0.5, 0.1); });
  }
  // WORDS / bleed: one word is set so large it leaves the frame; the rest is small print beneath it
  function wordsBleed(s, o, t0, t1, bg) {
    const lines = [].concat(o.lines || o.text || '').filter(Boolean).slice(0, 3);
    const big = el('div', '', s, esc(String(lines[0] || '')), { position: 'absolute', left: px(26), top: PORTRAIT ? '17%' : '12%', fontSize: px(PORTRAIT ? 330 : 300), fontWeight: 800, letterSpacing: '-0.06em', lineHeight: 0.9, whiteSpace: 'nowrap', color: accOf(bg), fontFamily: DISPLAY });
    fitFont(big, W * 0.88, N(120));
    tl.fromTo(big, { opacity: 0, x: -N(200), filter: blur(18) }, { opacity: 1, x: 0, filter: blur(0), duration: 1.1, ease: 'expo.out' }, t0 + 0.05);
    tl.to(big, { x: -N(60), duration: Math.max(1, t1 - t0), ease: 'none' }, t0 + 1.1);
    if (lines.length > 1) leftLines(s, lines.slice(1), PORTRAIT ? 92 : 70, { at: t0 + 0.8, bg, color: inkOf(bg), mute: muteOf(bg), accColor: accOf(bg), accent: o.accent, top: PORTRAIT ? '48%' : '58%', width: PORTRAIT ? W - 2 * padX() : W * 0.6 });
  }
  // ---- text-only compositions: each arranges, moves and tells the line differently (they are not the same layout in other colours)
  const wordsOf = (o) => [].concat(o.lines || o.text || '').filter(Boolean).slice(0, 3);
  const readableOn = (c) => (lum(c) > 0.5 ? '#111114' : '#FFFFFF');
  // WORDS / split: the stage is cut in two. A colour panel wipes in over one half and carries the keyword; the rest is set on the other half.
  function wordsSplit(s, o, t0, t1, bg) {
    const lines = wordsOf(o), all = lines.join(' ').split(/\\s+/).filter(Boolean);
    const key = lines.length > 1 ? lines[0] : all.slice(0, Math.max(1, Math.ceil(all.length / 3))).join(' ');
    const rest = lines.length > 1 ? lines.slice(1) : [all.slice(Math.max(1, Math.ceil(all.length / 3))).join(' ')];
    const panelBg = bg === 'brand' ? inkOf('brand') : ACC, onPanel = readableOn(panelBg);
    const top = PORTRAIT, cut = top ? 0.46 : 0.5;
    const panel = el('div', '', s, '', top ? { position: 'absolute', left: 0, right: 0, top: 0, height: px(H * cut), background: panelBg, transformOrigin: '50% 0%' } : { position: 'absolute', left: 0, top: 0, bottom: 0, width: px(W * cut), background: panelBg, transformOrigin: '0% 50%' });
    tl.fromTo(panel, top ? { scaleY: 0 } : { scaleX: 0 }, top ? { scaleY: 1, duration: 0.8, ease: 'expo.inOut' } : { scaleX: 1, duration: 0.8, ease: 'expo.inOut' }, t0 + 0.02);
    const kb = el('div', '', s, '', top ? { position: 'absolute', left: px(padX()), right: px(padX()), top: 0, height: px(H * cut), display: 'flex', alignItems: 'flex-end', paddingBottom: px(H * 0.04) } : { position: 'absolute', left: px(padX()), width: px(W * cut - padX() * 1.4), top: 0, bottom: 0, display: 'flex', alignItems: 'center' });
    const kr = wordsRow(kb, key, PORTRAIT ? 240 : 170, { weight: 800, color: onPanel, accent: new Set(), bg: 'dark', maxW: top ? W - 2 * padX() : W * cut - padX() * 1.4, head: true });
    Object.assign(kr.row.style, { flexWrap: 'wrap', textAlign: 'left' });
    buildRow(kr.row, kr.items, t0 + 0.55, 0.12);
    const rb = el('div', '', s, '', top ? { position: 'absolute', left: px(padX()), right: px(padX()), top: px(H * (cut + 0.07)) } : { position: 'absolute', left: px(W * cut + padX() * 0.8), right: px(padX()), top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' });
    const r = leftLines(rb, rest.filter(Boolean), PORTRAIT ? 92 : 72, { at: t0 + 1.0, bg, color: inkOf(bg), mute: muteOf(bg), accColor: accOf(bg), accent: [], top: top ? '0' : null, bottom: null, left: 0, width: top ? W - 2 * padX() : W * (1 - cut) - padX() * 1.8, weight: 650 });
    if (!top) { r.box.style.position = 'relative'; r.box.style.left = '0'; }
    tl.fromTo(panel, top ? { y: 0 } : { x: 0 }, top ? { y: -N(26), duration: Math.max(1, t1 - t0), ease: 'none' } : { x: -N(26), duration: Math.max(1, t1 - t0), ease: 'none' }, t0 + 0.9);
    sfx(t0 + 0.05, 'whoosh', 0.3);
  }
  // WORDS / layers: a giant outlined word sits behind and drifts slowly the other way; the statement is set in front, off to one side
  function wordsLayers(s, o, t0, t1, bg) {
    const lines = wordsOf(o), words = lines.join(' ').split(/\\s+/).filter(Boolean);
    const ghostWord = words.slice().sort((a, b) => b.length - a.length)[0] || '';
    const ink = inkOf(bg), g = el('div', '', s, esc(ghostWord.toUpperCase()), { position: 'absolute', left: px(-N(30)), top: PORTRAIT ? '20%' : '5%', fontSize: px(PORTRAIT ? 420 : 250), fontWeight: 850, letterSpacing: '-0.06em', lineHeight: 0.9, whiteSpace: 'nowrap', fontFamily: DISPLAY, color: 'transparent', WebkitTextStroke: \`\${N(3)}px \${rgba(bg === 'light' ? A_L : ink, bg === 'light' ? 0.55 : 0.35)}\` });
    fitFont(g, W * 1.15, N(140));
    tl.fromTo(g, { opacity: 0, x: N(120) }, { opacity: 1, x: 0, duration: 1.0, ease: 'expo.out' }, t0 + 0.02);
    tl.to(g, { x: -N(110), duration: Math.max(1, t1 - t0), ease: 'none' }, t0 + 1.0);
    const g2 = el('div', '', s, esc(ghostWord.toUpperCase()), { position: 'absolute', left: px(-N(90)), top: PORTRAIT ? '48%' : '66%', fontSize: px(PORTRAIT ? 420 : 250), fontWeight: 850, letterSpacing: '-0.06em', lineHeight: 0.9, whiteSpace: 'nowrap', fontFamily: DISPLAY, color: rgba(bg === 'light' ? A_L : A_D, 0.12) });
    fitFont(g2, W * 1.15, N(140));
    tl.fromTo(g2, { opacity: 0, x: -N(100) }, { opacity: 1, x: 0, duration: 1.0, ease: 'expo.out' }, t0 + 0.2);
    tl.to(g2, { x: N(90), duration: Math.max(1, t1 - t0), ease: 'none' }, t0 + 1.2);
    leftLines(s, lines, o.size || Math.round((PORTRAIT ? 112 : 92) * heroK(o)), { at: t0 + 0.5, bg, color: ink, mute: muteOf(bg), accColor: accOf(bg), accent: o.accent, top: PORTRAIT ? '40%' : '40%', weight: 750, left: padX() + (PORTRAIT ? N(40) : N(80)), width: W - 2 * padX() - (PORTRAIT ? N(40) : N(80)) });
  }
  // WORDS / marquee: the keyword runs across the stage in two huge bands going opposite ways while the statement lands word by word on top
  function wordsMarquee(s, o, t0, t1, bg) {
    const lines = wordsOf(o), key = String(lines[0] || '').toUpperCase(), ink = inkOf(bg), span = Math.max(1, t1 - t0);
    [[PORTRAIT ? 0.12 : 0.06, 1], [PORTRAIT ? 0.74 : 0.7, -1]].forEach(([y, dir], k) => {
      const band = el('div', '', s, '', { position: 'absolute', left: 0, top: \`\${y * 100}%\`, display: 'flex', whiteSpace: 'nowrap', fontFamily: DISPLAY, fontWeight: 850, letterSpacing: '-0.04em', fontSize: px(PORTRAIT ? 190 : 170), lineHeight: 1, color: k ? 'transparent' : rgba(bg === 'light' ? A_L : A_D, 0.9), WebkitTextStroke: k ? \`\${N(3)}px \${rgba(ink, 0.4)}\` : '0' });
      band.textContent = (key + '   ').repeat(Math.ceil(W * 3 / Math.max(80, key.length * N(110))) + 2);
      const run = N(PORTRAIT ? 420 : 520);
      tl.fromTo(band, { x: dir > 0 ? -N(40) : -run }, { x: dir > 0 ? -run : -N(40), duration: span + 0.6, ease: 'none' }, t0);
      tl.fromTo(band, { opacity: 0 }, { opacity: 1, duration: 0.5 }, t0);
    });
    const rest = lines.length > 1 ? lines.slice(1) : lines;
    const box = el('div', 'col', s, '', { gap: px(18), zIndex: 2 });
    const r = wordsRow(box, rest.join(' '), PORTRAIT ? 124 : 100, { weight: 800, accent: new Set([].concat(o.accent || [])), accColor: accOf(bg), bg, head: true, maxW: maxTextW() });
    r.row.style.justifyContent = 'center'; r.row.style.flexWrap = 'wrap'; r.row.style.textAlign = 'center';
    r.row.style.textShadow = bg === 'light' ? \`0 0 \${N(30)}px rgba(255,255,255,.9)\` : \`0 0 \${N(30)}px rgba(0,0,0,.6)\`;
    r.items.forEach((it, i) => tl.fromTo(it, { opacity: 0, scale: 1.6, filter: blur(14) }, { opacity: 1, scale: 1, filter: blur(0), duration: 0.45, ease: 'expo.out' }, t0 + 0.4 + i * 0.22));
    sfx(t0 + 0.4, 'tick', 0.35);
  }
  // WORDS / frame: minimal. A hairline frame is drawn around a large empty stage and one small caption sits in a corner
  function wordsFrame(s, o, t0, t1, bg) {
    const lines = wordsOf(o), ink = inkOf(bg), m = N(PORTRAIT ? 56 : 64);
    const edges = [
      { left: m, top: m, width: W - 2 * m, height: 2, o: '0 50%', from: { scaleX: 0 } },
      { left: W - m - 2, top: m, width: 2, height: H - 2 * m, o: '50% 0', from: { scaleY: 0 } },
      { left: m, top: H - m - 2, width: W - 2 * m, height: 2, o: '100% 50%', from: { scaleX: 0 } },
      { left: m, top: m, width: 2, height: H - 2 * m, o: '50% 100%', from: { scaleY: 0 } },
    ];
    edges.forEach((e, i) => {
      const n = el('div', '', s, '', { position: 'absolute', left: px(e.left), top: px(e.top), width: px(e.width), height: px(e.height), background: ink, opacity: 0.55, transformOrigin: e.o });
      tl.fromTo(n, e.from, Object.assign({ duration: 0.7, ease: 'expo.inOut' }, e.from.scaleX === 0 ? { scaleX: 1 } : { scaleY: 1 }), t0 + 0.05 + i * 0.1);
    });
    const tag = el('div', '', s, esc(o.sub || ''), { position: 'absolute', left: px(m + N(34)), top: px(m + N(30)), fontSize: px(30), letterSpacing: '0.22em', textTransform: 'uppercase', color: muteOf(bg), fontWeight: 600 });
    if (o.sub) tl.fromTo(tag, { opacity: 0 }, { opacity: 1, duration: 0.8 }, t0 + 0.5);
    const right = (o.align || 'left') === 'right';
    leftLines(s, lines, o.size || (PORTRAIT ? 84 : 70), { at: t0 + 0.4, bg, color: ink, mute: muteOf(bg), accColor: accOf(bg), accent: o.accent, bottom: px(m + N(46)), left: m + N(34), width: Math.min(W - 2 * m - N(68), W * (PORTRAIT ? 0.8 : 0.55)), weight: 560, per: 0.16, align: right ? 'right' : 'left' });
  }
  // WORDS / columns: structured information: a title across the top, the rest laid out as ruled columns that rise one by one
  function wordsColumns(s, o, t0, t1, bg) {
    const lines = wordsOf(o), ink = inkOf(bg), title = lines[0] || '', cols = lines.slice(1).length ? lines.slice(1) : [];
    const tr = wordsRow(el('div', '', s, '', { position: 'absolute', left: px(padX()), right: px(padX()), top: PORTRAIT ? '22%' : '14%' }), title, PORTRAIT ? 138 : 120, { weight: 750, accent: new Set([].concat(o.accent || [])), accColor: accOf(bg), bg, head: true, maxW: W - 2 * padX() });
    Object.assign(tr.row.style, { flexWrap: 'wrap', textAlign: 'left', justifyContent: 'flex-start' });
    buildRow(tr.row, tr.items, t0 + 0.15, 0.1);
    const top = H * (PORTRAIT ? 0.47 : 0.52), n = Math.max(1, cols.length);
    const rule = el('div', '', s, '', { position: 'absolute', left: px(padX()), width: px(W - 2 * padX()), top: px(top), height: px(4), background: ink, transformOrigin: '0 50%' });
    tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'expo.inOut' }, t0 + 0.5);
    const cw = (W - 2 * padX()) / n;
    (cols.length ? cols : ['']).forEach((c, i) => {
      const col = el('div', '', s, '', { position: 'absolute', left: px(padX() + i * cw + (i ? N(30) : 0)), width: px(cw - (i ? N(24) : 0) - N(30)), top: px(top + N(26)) });
      const num = el('div', 'tnum', col, String(i + 1).padStart(2, '0'), { fontSize: px(PORTRAIT ? 40 : 34), fontWeight: 600, color: accOf(bg), fontFamily: DISPLAY, marginBottom: px(10) });
      const tx = el('div', '', col, esc(c), { fontSize: px(PORTRAIT ? (n > 2 ? 46 : n > 1 ? 56 : 100) : (n > 2 ? 52 : n > 1 ? 64 : 88)), fontWeight: 650, letterSpacing: '-0.025em', lineHeight: 1.12, color: ink });
      if (i) { const v = el('div', '', s, '', { position: 'absolute', left: px(padX() + i * cw), top: px(top + N(16)), width: px(2), height: px(H * 0.2), background: ink, opacity: 0.25, transformOrigin: '50% 0' }); tl.fromTo(v, { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: 'expo.out' }, t0 + 1.0 + i * 0.35); }
      tl.fromTo(col, { opacity: 0, y: N(40), filter: blur(8) }, { opacity: 1, y: 0, filter: blur(0), duration: 0.8, ease: 'expo.out' }, t0 + 1.0 + i * 0.35);
      sfx(t0 + 1.0 + i * 0.35, 'tick', 0.3);
    });
  }
  // STACK / TOGGLES / ledger: structured, credible rows: the label left, its value right, hairlines between, set from the top
  function ledgerLayout(s, o, t0, t1, bg) {
    const items = [].concat(o.items || []).map((x) => (typeof x === 'string' ? { t: x } : x)).filter((x) => x && x.t).slice(0, 5);
    const ink = inkOf(bg), mute = muteOf(bg), n = items.length, rowH = Math.min(H * 0.1, (PORTRAIT ? 0.52 : 0.58) * H / Math.max(1, n)), fs = Math.min(PORTRAIT ? 66 : 56, rowH * 0.5);
    const top0 = PORTRAIT ? 0.24 : 0.28;
    const ttl = el('div', '', s, esc(String(o.title || '').toUpperCase()), { position: 'absolute', left: px(padX()), top: px(H * (top0 - 0.1)), fontSize: px(PORTRAIT ? 92 : 74), fontWeight: 750, letterSpacing: '-0.03em', color: ink, fontFamily: DISPLAY, whiteSpace: 'nowrap' });
    fitFont(ttl, W - 2 * padX(), N(40));
    tl.fromTo(ttl, { opacity: 0, y: N(30) }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' }, t0 + 0.05);
    const top = H * top0;
    const head = el('div', '', s, '', { position: 'absolute', left: px(padX()), width: px(W - 2 * padX()), top: px(top - 3), height: px(4), background: ink, transformOrigin: '0 50%' });
    tl.fromTo(head, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'expo.inOut' }, t0 + 0.1);
    items.forEach((it, i) => {
      const y = top + i * rowH, a = t0 + 0.4 + i * 0.35;
      const row = el('div', '', s, '', { position: 'absolute', left: px(padX()), width: px(W - 2 * padX()), top: px(y), height: px(rowH), display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: px(30) });
      const l = el('div', '', row, esc(it.t), { fontSize: px(fs), fontWeight: 600, letterSpacing: '-0.02em', color: ink, whiteSpace: 'nowrap', minWidth: 0 });
      fitFont(l, (W - 2 * padX()) * (it.s ? 0.62 : 0.9), N(26));
      el('div', 'tnum', row, esc(it.s || String(i + 1).padStart(2, '0')), { fontSize: px(fs * (it.s ? 0.9 : 0.7)), fontWeight: 600, color: it.s ? accOf(bg) : mute, whiteSpace: 'nowrap', fontFamily: DISPLAY });
      const line = el('div', '', s, '', { position: 'absolute', left: px(padX()), width: px(W - 2 * padX()), top: px(y + rowH), height: px(2), background: ink, opacity: 0.2, transformOrigin: '0 50%' });
      tl.fromTo(row, { opacity: 0, y: N(24) }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out' }, a);
      tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'expo.out' }, a + 0.1);
      sfx(a, 'tick', 0.3);
    });
  }
  // STAT / side: the number is the picture: set huge and left, no card, a rule and a small label under it
  function statSide(s, o, t0, t1, bg) {
    const ink = inkOf(bg), box = el('div', '', s, '', { position: 'absolute', left: px(padX()), right: px(padX()), top: PORTRAIT ? '27%' : '22%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' });
    const od = odometer(box, o.value, PORTRAIT ? 340 : 300, ink);
    od.box.style.fontFamily = DISPLAY; od.box.style.fontWeight = '800'; od.box.style.letterSpacing = '-0.05em';
    fitFont(od.box, W - 2 * padX(), N(120));
    tl.fromTo(od.box, { opacity: 0, x: -N(80), filter: blur(14) }, { opacity: 1, x: 0, filter: blur(0), duration: 1.0, ease: 'expo.out' }, t0 + 0.1);
    od.play(t0 + 0.2);
    const rule = el('div', '', box, '', { width: px(150), height: px(8), background: ACC, borderRadius: px(4), marginTop: px(30), transformOrigin: '0 50%' });
    tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'expo.out' }, t0 + 0.8);
    const lab = el('div', '', box, esc(o.label || ''), { fontSize: px(PORTRAIT ? 78 : 64), fontWeight: 700, letterSpacing: '-0.03em', color: ink, marginTop: px(24) });
    fitFont(lab, W - 2 * padX(), N(30));
    tl.fromTo(lab, { opacity: 0, y: N(24) }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' }, t0 + 1.0);
    if (o.sub) { const sub = el('div', '', box, esc(o.sub), { fontSize: px(40), fontWeight: 500, color: muteOf(bg), marginTop: px(10) }); tl.fromTo(sub, { opacity: 0 }, { opacity: 1, duration: 0.8 }, t0 + 1.3); }
    sfx(t0 + 0.2, 'pop', 0.4);
  }
  // WORDS / left: an editorial statement set left-aligned in the lower half with a short rule above it
  function wordsLeft(s, o, t0, t1, bg) {
    const lines = [].concat(o.lines || o.text || '').filter(Boolean).slice(0, 3);
    const size = o.size || Math.round((PORTRAIT ? 124 : 100) * heroK(o));
    const rule = el('div', '', s, '', { position: 'absolute', left: px(padX()), top: PORTRAIT ? '47%' : '40%', width: px(PORTRAIT ? 150 : 120), height: px(8), background: ACC, borderRadius: px(4), transformOrigin: '0 50%' });
    tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'expo.out' }, t0 + 0.05);
    const r = leftLines(s, lines, size, { at: t0 + 0.2, bg, color: inkOf(bg), mute: muteOf(bg), accColor: accOf(bg), accent: o.accent, top: PORTRAIT ? '51%' : '46%', weight: o.mode === 'glow' ? 600 : 700 });
    if (o.mode === 'glow') Array.from(r.box.querySelectorAll('.row')).forEach((row) => { row.style.textShadow = \`0 0 \${N(18)}px rgba(255,255,255,.5), 0 0 \${N(60)}px \${rgba(A_D, 0.5)}\`; });
    if (o.sub) { const sub = el('div', '', s, esc(o.sub), { position: 'absolute', left: px(padX()), top: PORTRAIT ? '77%' : '78%', fontSize: px(o.subSize || 40), fontWeight: 500, color: muteOf(bg), letterSpacing: '-0.01em' }); tl.fromTo(sub, { opacity: 0, y: N(16), filter: blur(6) }, { opacity: 1, y: 0, filter: blur(0), duration: 0.8, ease: 'expo.out' }, Math.min(r.end, t1 - 1.0)); }
  }
  // STACK / TOGGLES / list: strengths as an editorial numbered list (typography instead of pastel cards)
  function listLayout(s, o, t0, t1, bg) {
    const items = [].concat(o.items || []).map((x) => (typeof x === 'string' ? { t: x } : x)).filter((x) => x && x.t).slice(0, 5);
    const ink = inkOf(bg), mute = muteOf(bg);
    const n = items.length, rowH = Math.min((PORTRAIT ? 0.125 : 0.16) * H, (PORTRAIT ? 0.5 : 0.6) * H / Math.max(1, n)), fs = Math.min(PORTRAIT ? 108 : 84, rowH * (n > 3 ? 0.62 : 0.66));
    const top = Math.max(PORTRAIT ? 0.27 : 0.24, 0.5 - (n * rowH) / (2 * H) + 0.025);
    if (o.title) {
      const t = el('div', '', s, esc(String(o.title).toUpperCase()), { position: 'absolute', left: px(padX()), top: px(H * (top - 0.075)), fontSize: px(38), fontWeight: 650, letterSpacing: '0.16em', color: accOf(bg) });
      tl.fromTo(t, { opacity: 0, x: -N(30) }, { opacity: 1, x: 0, duration: 0.8, ease: 'expo.out' }, t0 + 0.05);
    }
    items.forEach((it, i) => {
      const y = H * top + i * rowH, a = t0 + 0.3 + i * 0.4;
      const row = el('div', '', s, '', { position: 'absolute', left: px(padX()), width: px(W - 2 * padX()), top: px(y), height: px(rowH), display: 'flex', alignItems: 'center', gap: px(34) });
      el('div', '', row, String(i + 1).padStart(2, '0'), { fontSize: px(Math.max(34, fs * 0.38)), fontWeight: 600, color: accOf(bg), fontFamily: DISPLAY, letterSpacing: '0.04em', flex: '0 0 auto', minWidth: px(70) });
      const col = el('div', '', row, '', { display: 'flex', flexDirection: 'column', gap: px(4), minWidth: 0 });
      const t = el('div', '', col, esc(it.t), { fontSize: px(fs), fontWeight: 650, letterSpacing: '-0.03em', color: ink, whiteSpace: 'nowrap', lineHeight: 1.08 });
      dressText(t, bg); t.style.color = ink; if (LOOK.text === 'outline') t.style.webkitTextStroke = '0'; t.style.textShadow = 'none'; t.style.fontSize = (parseFloat(t.style.fontSize) || fs) + 'px';
      fitFont(t, W - 2 * padX() - N(120), N(32));
      if (it.s) { const sub = el('div', '', col, esc(it.s), { fontSize: px(Math.max(30, fs * 0.36)), fontWeight: 500, color: mute, whiteSpace: 'nowrap' }); fitFont(sub, W - 2 * padX() - N(120), N(24)); }
      const line = el('div', '', s, '', { position: 'absolute', left: px(padX()), width: px(W - 2 * padX()), top: px(y + rowH), height: px(2), background: ink, opacity: 0.18, transformOrigin: '0 50%' });
      tl.fromTo(row, { opacity: 0, x: -N(60), filter: blur(8) }, { opacity: 1, x: 0, filter: blur(0), duration: 0.85, ease: 'expo.out' }, a);
      tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'expo.out' }, a + 0.1);
      sfx(a, 'tick', 0.35);
    });
  }
  // END layouts: the same essentials (name, line, how to reach them), composed differently
  const contactText = (parent, o, color, at, t1) => {
    if (!o.contact) return;
    const row = el('div', 'row', parent, '', { gap: px(18), marginTop: px(56), fontSize: px(84), fontWeight: 800, color, whiteSpace: 'nowrap', alignSelf: 'flex-start' });
    el('div', '', row, glyph(o.contactGlyph || 'search', 76, color, 2.4), { display: 'grid' });
    el('div', '', row, esc(o.contact));
    fitFont(row, W - 2 * padX(), N(26));
    tl.fromTo(row, { opacity: 0, y: N(30), filter: blur(8) }, { opacity: 1, y: 0, filter: blur(0), duration: 0.8, ease: 'expo.out' }, Math.min(at, t1 - 0.9));
  };
  const END = {};
  END.minimal = (s, o, t0, t1, bg) => {   // quiet: a hairline, the name set large, the line and the contact below, all left
    const ink = inkOf(bg), blk = el('div', '', s, '', { position: 'absolute', left: px(padX()), right: px(padX()), top: '6%', bottom: PORTRAIT ? '12%' : '8%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' });
    const rule = el('div', '', blk, '', { width: '100%', height: px(3), background: ink, opacity: 0.85, transformOrigin: '0 50%', marginBottom: px(46) });
    tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'expo.out' }, t0 + 0.05);
    let at = D.logo ? t0 + 0.4 : t0 + 0.12;
    if (D.logo) { const ic = brandIcon(blk, N(120), {}); ic.style.marginBottom = px(30); tl.fromTo(ic, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.6)' }, at); at += 0.2; }
    const name = nameBlock(blk, D.brand, N(PORTRAIT ? 112 : 96), ink, W - 2 * padX());
    name.style.alignSelf = 'flex-start';
    tl.fromTo(name, { opacity: 0, y: N(40), filter: blur(10) }, { opacity: 1, y: 0, filter: blur(0), duration: 0.9, ease: 'expo.out' }, at); at += 0.5;
    if (o.tagline) { const tg = wordsRow(blk, o.tagline, 54, { weight: 500, accent: new Set([].concat(o.accent || [])), accColor: accOf(bg), fit: false }); Object.assign(tg.row.style, { justifyContent: 'flex-start', flexWrap: 'wrap', marginTop: px(22), color: muteOf(bg), textAlign: 'left' }); tg.items.forEach((it, i) => tl.fromTo(it, { opacity: 0, y: '0.3em' }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }, at + i * 0.09)); at += tg.items.length * 0.09 + 0.3; }
    contactText(blk, o, ink, at, t1);
    sfx(t0 + 0.2, 'whoosh', 0.25);
  };
  END.poster = (s, o, t0, t1, bg) => {   // the closing line is the hero; the name and contact are the small print
    if (!o.tagline || o.generic) return B.end(s, Object.assign({}, o, { layout: 'card' }), t0, t1, bg);   // a description ("Laptop repair business, Ikeja") is never the hero; the business name is
    const onBrand = bg === 'brand', ink = onBrand ? inkOf(bg) : inkOf(bg), mute = onBrand ? inkOf(bg) : muteOf(bg);
    const r = leftLines(s, [o.tagline], PORTRAIT ? 150 : 116, { at: t0 + 0.2, bg, color: ink, accColor: onBrand ? (BRAND_DARK ? '#FFFFFF' : '#111') : accOf(bg), accent: o.accent, top: PORTRAIT ? '26%' : '20%', weight: 750, per: 0.14 });
    if (o.contact) { const cw = el('div', '', s, '', { position: 'absolute', left: px(padX()), right: px(padX()), top: PORTRAIT ? '57%' : '62%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }); contactText(cw, o, ink, Math.min(r.end, t1 - 1.2), t1); }
    const foot = el('div', '', s, '', { position: 'absolute', left: px(padX()), right: px(padX()), bottom: PORTRAIT ? '17%' : '16%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' });
    const row = el('div', 'row', foot, '', { gap: px(24), alignItems: 'center' });
    if (D.logo) brandIcon(row, N(96), { onBrand });
    const nm = el('div', '', row, esc(D.brand), { fontFamily: DISPLAY, fontWeight: DW, fontSize: px(58), letterSpacing: '-0.03em', color: ink, whiteSpace: 'nowrap', textTransform: LOOK.upper ? 'uppercase' : 'none' }); fitFont(nm, W - 2 * padX() - (D.logo ? N(120) : 0), N(30));
    tl.fromTo(row, { opacity: 0, y: N(40) }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out' }, Math.min(r.end, t1 - 1.4));
    sfx(t0 + 0.2, 'whoosh', 0.3);
  };
  END.photo = (s, o, t0, t1, bg) => {   // over their last picture, with the name, line and contact on a dark scrim
    if (!o.url) return B.end(s, Object.assign({}, o, { layout: 'card' }), t0, t1, bg);
    const wrap = el('div', '', s, '', { position: 'absolute', inset: 0, overflow: 'hidden' });
    const im = imgIn(wrap, o.url);
    tl.fromTo(im, { scale: 1.18 }, { scale: 1.0, duration: Math.max(1, t1 - t0) + 0.6, ease: 'sine.out' }, t0);
    scrimOf(wrap, 0.82, 78);
    tl.fromTo(wrap, { opacity: 0 }, { opacity: 1, duration: 0.6 }, t0);
    const blk = el('div', '', wrap, '', { position: 'absolute', left: px(padX()), right: px(padX()), bottom: PORTRAIT ? '9%' : '10%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' });
    let at = t0 + 0.5;
    const row = el('div', 'row', blk, '', { gap: px(26), alignItems: 'center' });
    if (D.logo) brandIcon(row, N(110), { onBrand: true });
    const nm = el('div', '', row, esc(D.brand), { fontFamily: DISPLAY, fontWeight: DW, fontSize: px(PORTRAIT ? 96 : 80), letterSpacing: '-0.035em', color: '#FFFFFF', whiteSpace: 'nowrap', textTransform: LOOK.upper ? 'uppercase' : 'none' }); fitFont(nm, W - 2 * padX() - (D.logo ? N(140) : 0), N(34));
    tl.fromTo(row, { opacity: 0, y: N(50), filter: blur(10) }, { opacity: 1, y: 0, filter: blur(0), duration: 0.9, ease: 'expo.out' }, at); at += 0.6;
    if (o.tagline) { const tg = wordsRow(blk, o.tagline, 54, { weight: 500, accent: new Set([].concat(o.accent || [])), accColor: mix(ACC, '#FFFFFF', 0.25), fit: false }); Object.assign(tg.row.style, { justifyContent: 'flex-start', flexWrap: 'wrap', marginTop: px(20), color: 'rgba(255,255,255,.85)', textAlign: 'left' }); tg.items.forEach((it, i) => tl.fromTo(it, { opacity: 0, y: '0.3em' }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }, at + i * 0.09)); at += tg.items.length * 0.09 + 0.3; }
    contactText(blk, o, '#FFFFFF', at, t1);
    sfx(t0 + 0.15, 'whoosh', 0.3);
  };

  // WORDS: a sentence written word by word (build), one big word at a time (slam), or glowing on black (glow)
  B.words = (s, o, t0, t1, bg) => {
    if (o.mode !== 'slam') {
      if (o.layout === 'left') return wordsLeft(s, o, t0, t1, bg);
      if (o.layout === 'right') return wordsRight(s, o, t0, t1, bg);
      if (o.layout === 'stagger') return wordsStagger(s, o, t0, t1, bg);
      if (o.layout === 'bleed') return wordsBleed(s, o, t0, t1, bg);
      if (o.layout === 'split') return wordsSplit(s, o, t0, t1, bg);
      if (o.layout === 'layers') return wordsLayers(s, o, t0, t1, bg);
      if (o.layout === 'marquee') return wordsMarquee(s, o, t0, t1, bg);
      if (o.layout === 'frame') return wordsFrame(s, o, t0, t1, bg);
      if (o.layout === 'columns') return wordsColumns(s, o, t0, t1, bg);
    }
    const lines = [].concat(o.lines || o.text || '').filter(Boolean).slice(0, 3);
    const acc = new Set([].concat(o.accent || []));
    const size = o.size || Math.round((PORTRAIT ? 120 : 100) * heroK(o));
    const total = lines.join(' ').split(/\\s+/).length;
    if (o.mode === 'slam') {
      const words = lines.join(' ').split(/\\s+/);
      const per = clamp((t1 - t0 - 0.6) / words.length, 0.32, 0.6);
      words.forEach((w, i) => {
        const big = el('div', '', s, esc(w), { position: 'absolute', fontSize: px(o.size || 210), fontWeight: 750, letterSpacing: '-0.05em', color: acc.has(i) ? accOf(bg) : 'inherit', whiteSpace: 'nowrap' });
        dressText(big, bg);
        if (acc.has(i) && LOOK.text === 'marker') Object.assign(big.style, { background: ACC, color: BRAND_DARK ? '#fff' : '#111', padding: '0 0.14em', borderRadius: '0.1em' });
        if (acc.has(i) && LOOK.text === 'sticker') Object.assign(big.style, { background: A2, color: lum(A2) > 0.45 ? '#111' : '#fff', padding: '0 0.24em', borderRadius: '0.3em' });
        if (LOOK.text === 'outline') big.style.color = acc.has(i) ? ACC : '#FFFFFF';
        if (acc.has(i) && LOOK.text === 'gradient') Object.assign(big.style, { backgroundImage: \`linear-gradient(90deg, \${A_D}, \${A2})\`, WebkitBackgroundClip: 'text', color: 'transparent' });
        fitFont(big, maxTextW(), N(60));
        if (LOOK.text === 'sport') gsap.set(big, { skewX: -8 });
        if (LOOK.text === 'sticker' && acc.has(i)) gsap.set(big, { rotation: -4 });
        const a = t0 + 0.05 + i * per, last = i === words.length - 1;
        tl.fromTo(big, { opacity: 0, scale: 1.35, filter: blur(16) }, { opacity: 1, scale: 1, filter: blur(0), duration: 0.42, ease: 'expo.out' }, a);
        if (!last) tl.to(big, { opacity: 0, scale: 0.86, filter: blur(10), duration: 0.18, ease: 'power2.in' }, a + per - 0.14);
        sfx(a, 'tick', 0.35);
      });
      return;
    }
    const box = el('div', 'col', s, '', { gap: px(size * 0.12) });
    const per = clamp((t1 - t0 - 1.1) / Math.max(1, total), 0.12, 0.3);
    let at = t0 + 0.1, offset = 0;
    const rows = lines.map((line, li) => { const r = wordsRow(box, line, li > 0 && o.small ? size * 0.62 : size, { accent: acc, offset, accColor: accOf(bg), bg, head: true, weight: o.weight || (o.mode === 'glow' ? 600 : 650) }); offset += r.words.length; return r; });
    if (rows.length > 1) {   // keep the visible lines centred vertically as later lines arrive
      const hs = rows.map((r) => r.row.offsetHeight + size * U * 0.12);
      const restY = (i) => hs.slice(i + 1).reduce((a, b) => a + b, 0) / 2;
      tl.set(box, { y: restY(0) }, 0);
      rows.forEach((r, i) => { if (i > 0) tl.fromTo(box, { y: restY(i - 1) }, { y: restY(i), duration: 0.8, ease: 'expo.out', immediateRender: false }, at + i * 0.02 + rows.slice(0, i).reduce((a, rr) => a + rr.items.length * per, 0)); });
    }
    rows.forEach((r) => {
      if (o.mode === 'glow') {
        r.row.style.textShadow = \`0 0 \${N(18)}px rgba(255,255,255,.55), 0 0 \${N(60)}px \${rgba(A_D, 0.55)}\`;
        r.items.forEach((it, i) => tl.fromTo(it, { opacity: 0, filter: blur(22), letterSpacing: '0.12em' }, { opacity: 1, filter: blur(0), letterSpacing: '-0.035em', duration: 1.1, ease: 'expo.out' }, at + i * per * 0.8));
        at += r.items.length * per * 0.8;
      } else at = buildRow(r.row, r.items, at, per) - 0.7 + per;
    });
    if (o.mode === 'glow') {   // a scan line passing through the glow
      const scan = el('div', '', s, '', { position: 'absolute', left: 0, right: 0, height: px(3), top: '50%', background: \`linear-gradient(90deg, transparent, \${rgba('#FFFFFF', 0.5)}, transparent)\` });
      tl.fromTo(scan, { y: -N(160), opacity: 0 }, { y: N(160), opacity: 1, duration: 1.4, ease: 'power1.inOut' }, t0 + 0.3).to(scan, { opacity: 0, duration: 0.3 }, t0 + 1.6);
      sfx(t0 + 0.1, 'whoosh', 0.3);
    }
    if (o.sub) { const sub = el('div', '', box, esc(o.sub), { marginTop: px(26), fontSize: px(o.subSize || 40), fontWeight: 500, color: muteOf(bg), letterSpacing: '-0.01em', whiteSpace: 'nowrap' }); fitFont(sub, maxTextW()); tl.fromTo(sub, { opacity: 0, y: N(16), filter: blur(6) }, { opacity: 1, y: 0, filter: blur(0), duration: 0.8 }, Math.min(at + 0.2, t1 - 0.9)); }
  };

  // ICON: the brand's app icon. solo | wordmark (icon slides aside, name reveals) | welcome ("Welcome to [icon]")
  B.icon = (s, o, t0, t1, bg) => {
    const mode = (o.mode === 'solo' && !hasMark()) ? 'wordmark' : (o.mode || 'wordmark');
    const size = o.size || (mode === 'solo' ? 300 : 190);
    const ink = inkOf(bg);
    if (mode === 'welcome') {
      const r = wordsRow(s, o.prefix || 'Welcome to', o.textSize || 96, { fit: false });
      const ic = brandIcon(r.row, size * 0.82, { onBrand: bg === 'brand' }); ic.__icon = true; ic.style.marginLeft = '0.3em'; ic.style.alignSelf = 'center';
      r.items[r.items.length - 1].style.marginRight = '0';
      fitFont(r.row, maxTextW(), N(40));
      buildRow(r.row, [...r.items, ic], t0 + 0.1, 0.22);
      sfx(t0 + 0.1 + r.items.length * 0.22, 'pop', 0.7);
      return;
    }
    const grp = el('div', 'row', s, '', { alignItems: 'center' });
    const ic = brandIcon(grp, size, { onBrand: bg === 'brand' });
    tl.fromTo(ic, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'none' }, t0 + 0.04);   // visible at once: the stage is never empty while the mark settles
    tl.fromTo(ic, { scale: 0.25, rotation: -14, filter: blur(14) }, { scale: 1, rotation: 0, filter: blur(0), duration: 0.8, ease: 'back.out(1.7)', immediateRender: false }, t0 + 0.04);
    sfx(t0 + 0.12, 'pop', 0.8);
    let after = t0 + 0.8;
    if (mode === 'wordmark') {
      const nameSize = o.textSize || Math.round(size * 0.56);
      const wrap = el('div', '', grp, '', { overflow: 'hidden', paddingLeft: px(size * 0.2), paddingRight: px(6) });
      const name = nameBlock(wrap, o.name || D.brand, N(nameSize), ink, maxTextW() - N(size) - N(size * 0.2));
      if (!hasMark()) {   // no mark to show: the name itself is the first thing on the stage, at once
        tl.fromTo(name, { xPercent: -28, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.85, ease: 'expo.out' }, t0 + 0.04);
        sfx(t0 + 0.08, 'whoosh', 0.3);
        after = t0 + 0.7;
      } else {
      const shift = wrap.offsetWidth / 2;
      tl.fromTo(grp, { x: shift }, { x: 0, duration: 0.9, ease: 'expo.inOut', immediateRender: true }, t0 + 0.5);
      tl.fromTo(name, { xPercent: -105, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.9, ease: 'expo.inOut' }, t0 + 0.5);
      sfx(t0 + 0.55, 'whoosh', 0.3);
      after = t0 + 1.35;
      }
    }
    if (o.tagline) {
      const tg = wordsRow(s, o.tagline, o.tagSize || 54, { weight: 550, accent: new Set([].concat(o.accent || [])), accColor: accOf(bg), bg, color: mode === 'solo' ? ink : muteOf(bg) });
      tg.row.style.marginTop = px(mode === 'solo' ? 60 : 44); tg.row.style.color = mode === 'solo' ? ink : muteOf(bg);
      buildRow(tg.row, tg.items, Math.min(after, t1 - 1.2), 0.12, { blur: 6 });
    }
    tl.fromTo(grp, { scale: 1 }, { scale: 1.04, duration: Math.max(0.5, t1 - t0), ease: 'sine.inOut', immediateRender: false }, t0);
  };

  // NOTIF: iOS notifications dropping in (one or two)
  B.notif = (s, o, t0, t1, bg) => {
    const dark = bg !== 'light';
    const w = Math.min(W * 0.88, N(920));
    const items = [].concat(o.items || [{ title: o.title || D.brand, body: o.body }]).filter((x) => x && (x.body || x.title)).slice(0, 3);
    const stack = el('div', 'col', s, '', { gap: px(22) });
    items.forEach((it, i) => {
      const n = el('div', '', stack, '', { width: w + 'px', display: 'flex', gap: px(28), alignItems: 'center', padding: \`\${N(30)}px \${N(34)}px\`, borderRadius: px(52), background: dark ? 'rgba(46,46,52,.86)' : 'rgba(252,252,253,.86)', backdropFilter: 'blur(30px)', boxShadow: dark ? \`0 0 0 1px rgba(255,255,255,.08), 0 \${N(30)}px \${N(60)}px rgba(0,0,0,.5)\` : shadow(1) });
      brandIcon(n, 104);
      const tx = el('div', '', n, '', { flex: 1, minWidth: 0 });
      const top = el('div', 'row', tx, '', { justifyContent: 'space-between', alignItems: 'baseline' });
      el('div', '', top, esc(it.title || D.brand), { fontSize: px(36), fontWeight: 650, letterSpacing: '-0.02em', color: dark ? '#fff' : '#111', overflow: 'hidden', textOverflow: 'ellipsis' });
      el('div', '', top, esc(it.time || (i ? '2m ago' : 'now')), { fontSize: px(28), color: dark ? '#A0A0AA' : '#8A8A93', marginLeft: px(16), flex: '0 0 auto' });
      el('div', '', tx, esc(it.body || ''), { fontSize: px(33), lineHeight: 1.3, color: dark ? '#E3E3E8' : '#2B2B30', marginTop: px(6), display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' });
      const a = t0 + 0.15 + i * 0.75;
      tl.fromTo(n, { y: -N(320), opacity: 0, scale: 0.9, filter: blur(16) }, { y: 0, opacity: 1, scale: 1, filter: blur(0), duration: 0.95, ease: 'back.out(1.35)' }, a);
      sfx(a + 0.1, 'chime', 0.45);
    });
    if (o.lead) { const l = wordsRow(s, o.lead, 76, { accent: new Set([].concat(o.accent || [])), accColor: accOf(bg), bg }); l.row.style.marginTop = px(70); buildRow(l.row, l.items, t0 + 0.4 + items.length * 0.75, 0.16); }
    float(stack, t0 + 1, t1, 12);
  };

  // STACK: pastel cards that stack up (features, services, products)
  B.stack = (s, o, t0, t1, bg) => {
    if (o.layout === 'list') return listLayout(s, o, t0, t1, bg);
    if (o.layout === 'ledger') return ledgerLayout(s, o, t0, t1, bg);
    const items = [].concat(o.items || []).filter((x) => x && x.t).slice(0, 4);
    if (o.title) { const tt = wordsRow(s, o.title, 76, { weight: 700, accent: new Set([].concat(o.accent || [])), accColor: accOf(bg), bg }); tt.row.style.marginBottom = px(56); buildRow(tt.row, tt.items, t0 + 0.05, 0.14); }
    const w = Math.min(W * (PORTRAIT ? 0.86 : 0.56), N(920));
    const col = el('div', 'col', s, '', { gap: px(26) });
    const off = Math.floor(R(0, PASTEL.length));
    items.forEach((it, i) => {
      const [soft, deep] = PASTEL[(off + i) % PASTEL.length];
      const c = el('div', '', col, '', { width: w + 'px', display: 'flex', alignItems: 'center', gap: px(28), padding: \`\${N(34)}px \${N(36)}px \${N(34)}px \${N(46)}px\`, borderRadius: px(46), background: soft, boxShadow: \`0 \${N(20)}px \${N(44)}px \${rgba(deep, 0.16)}\` });
      const tx = el('div', '', c, '', { flex: 1, minWidth: 0 });
      el('div', '', tx, esc(it.t), { fontSize: px(PORTRAIT ? 50 : 44), fontWeight: 650, color: deep, letterSpacing: '-0.025em', lineHeight: 1.15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
      if (it.s) el('div', '', tx, esc(it.s), { fontSize: px(PORTRAIT ? 35 : 30), color: rgba(deep, 0.68), marginTop: px(4), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 500 });
      const g = el('div', 'squircle gloss', c, glyph(it.glyph || 'check', 54, '#fff', 2.2), { width: px(104), height: px(104), background: \`linear-gradient(160deg, \${mix(deep, '#fff', 0.15)}, \${deep})\`, boxShadow: \`0 \${N(10)}px \${N(22)}px \${rgba(deep, 0.35)}\`, flex: '0 0 auto' });
      const a = t0 + 0.35 + i * 0.26;
      tl.fromTo(c, { y: N(160), opacity: 0, scale: 0.9, filter: blur(14) }, { y: 0, opacity: 1, scale: 1, filter: blur(0), duration: 0.9, ease: 'back.out(1.25)' }, a);
      tl.fromTo(g, { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(2.2)' }, a + 0.25);
      sfx(a + 0.05, 'pop', 0.45);
    });
    float(col, t0 + 1.2, t1, 10);
  };

  // TOGGLES: an iOS settings card where each strength switches on
  B.toggles = (s, o, t0, t1, bg) => {
    if (o.layout === 'list') return listLayout(s, o, t0, t1, bg);
    if (o.layout === 'ledger') return ledgerLayout(s, o, t0, t1, bg);
    const items = [].concat(o.items || []).filter(Boolean).slice(0, 5);
    if (o.title) { const tt = wordsRow(s, o.title, 72, { weight: 700, accent: new Set([].concat(o.accent || [])), accColor: accOf(bg), bg }); tt.row.style.marginBottom = px(56); buildRow(tt.row, tt.items, t0 + 0.05, 0.14); }
    const w = Math.min(W * (PORTRAIT ? 0.84 : 0.56), N(880));
    const card = el('div', 'card', s, '', { width: w + 'px', padding: \`\${N(10)}px \${N(40)}px\` });
    if (bg !== 'light') Object.assign(card.style, { background: '#1C1C21', boxShadow: '0 0 0 1px rgba(255,255,255,.07)' });
    tl.fromTo(card, { y: N(120), opacity: 0, scale: 0.94, filter: blur(14) }, { y: 0, opacity: 1, scale: 1, filter: blur(0), duration: 0.9, ease: 'back.out(1.2)' }, t0 + 0.25);
    const step = clamp((t1 - t0 - 1.8) / Math.max(1, items.length), 0.28, 0.5);
    items.forEach((t, i) => {
      const r = el('div', 'row', card, '', { justifyContent: 'space-between', alignItems: 'center', padding: \`\${N(30)}px 0\`, borderTop: i ? \`1px solid \${bg === 'light' ? '#ECECF0' : 'rgba(255,255,255,.08)'}\` : 'none' });
      const lab = el('div', '', r, esc(t), { fontSize: px(40), fontWeight: 550, letterSpacing: '-0.02em', color: inkOf(bg === 'light' ? 'light' : 'dark'), overflow: 'hidden', textOverflow: 'ellipsis', marginRight: px(20) });
      const track = el('div', '', r, '', { width: px(112), height: px(66), borderRadius: px(40), background: bg === 'light' ? '#E4E4EA' : '#3A3A40', position: 'relative', flex: '0 0 auto' });
      const knob = el('div', '', track, '', { position: 'absolute', left: px(5), top: px(5), width: px(56), height: px(56), borderRadius: '50%', background: '#fff', boxShadow: \`0 \${N(3)}px \${N(8)}px rgba(0,0,0,.25)\` });
      const a = t0 + 0.9 + i * step;
      tl.fromTo(lab, { opacity: 0.35 }, { opacity: 1, duration: 0.3 }, a);
      tl.fromTo(track, { backgroundColor: bg === 'light' ? '#E4E4EA' : '#3A3A40' }, { backgroundColor: ACC === '#FFFFFF' ? '#34C759' : ACC, duration: 0.3, ease: 'power2.out' }, a);
      tl.fromTo(knob, { x: 0 }, { x: N(46), duration: 0.45, ease: 'back.out(2)' }, a);
      sfx(a, 'tick', 0.55);
    });
  };

  // SWAP: a pill whose words roll through a list; earlier pills stack behind (Send money / Receive fast / Save smart)
  B.swap = (s, o, t0, t1, bg) => {
    const words = [].concat(o.items || []).filter(Boolean).slice(0, 5);
    if (o.lead) { const tt = wordsRow(s, o.lead, 76, { weight: 700, accent: new Set([].concat(o.accent || [])), accColor: accOf(bg), bg }); tt.row.style.marginBottom = px(70); buildRow(tt.row, tt.items, t0 + 0.05, 0.14); }
    const depthMax = Math.min(2, words.length - 1);
    const box = el('div', '', s, '', { position: 'relative', width: '100%', height: N(140 + 92 * depthMax) + 'px', display: 'flex', justifyContent: 'center' });
    const step = clamp((t1 - t0 - 1.6) / Math.max(1, words.length), 0.5, 1.0);
    const pills = words.map((w) => {
      const p = el('div', 'pill', box, esc(w), { position: 'absolute', bottom: 0, height: px(140), padding: \`0 \${N(70)}px\`, fontSize: px(62), fontWeight: 650, letterSpacing: '-0.03em', whiteSpace: 'nowrap', color: BRAND_DARK ? '#fff' : '#111', background: \`linear-gradient(180deg, \${mix(ACC, '#FFFFFF', 0.2)}, \${ACC})\`, boxShadow: \`inset 0 \${N(2)}px 0 rgba(255,255,255,.35), 0 \${N(24)}px \${N(50)}px \${rgba(ACC, 0.38)}\` });
      fitFont(p, maxTextW());
      return p;
    });
    pills.forEach((p, i) => {
      const a = t0 + 0.3 + i * step;
      tl.fromTo(p, { y: N(110), opacity: 0, scale: 0.85, filter: blur(16) }, { y: 0, opacity: 1, scale: 1, filter: blur(0), duration: 0.6, ease: 'back.out(1.5)' }, a);
      sfx(a, 'pop', 0.5);
      for (let j = 0; j < i; j++) {   // older pills step back
        const d0 = i - 1 - j, d1 = i - j;
        tl.fromTo(pills[j], { y: -N(92) * d0, scale: 1 - 0.07 * d0, opacity: d0 ? Math.max(0, 1 - 0.38 * d0) : 1, filter: blur(d0 * 2.5) }, { y: -N(92) * d1, scale: 1 - 0.07 * d1, opacity: Math.max(0, 1 - 0.38 * d1), filter: blur(d1 * 2.5), duration: 0.7, ease: 'expo.out', immediateRender: false }, a);
      }
      pills.forEach((q, k) => { if (k <= i) q.style.zIndex = String(10 + k); });
    });
  };

  // SEARCH: a search bar types the query, the business is the answer
  B.search = (s, o, t0, t1, bg) => {
    const w = Math.min(W * 0.86, N(900));
    if (o.lead) { const tt = wordsRow(s, o.lead, 64, { weight: 600, color: muteOf(bg) }); tt.row.style.marginBottom = px(50); tt.row.style.color = muteOf(bg); buildRow(tt.row, tt.items, t0 + 0.05, 0.12); }
    const bar = el('div', 'pill', s, '', { width: w + 'px', height: px(128), padding: \`0 \${N(44)}px\`, gap: px(22), background: bg === 'light' ? '#FFFFFF' : '#1E1E23', boxShadow: bg === 'light' ? shadow(0.9) : '0 0 0 1px rgba(255,255,255,.08)' });
    el('div', '', bar, glyph('search', 50, '#8A8A93', 2.4), { display: 'grid' });
    const field = el('div', '', bar, '', { fontSize: px(46), fontWeight: 500, color: inkOf(bg === 'light' ? 'light' : 'dark'), whiteSpace: 'nowrap', overflow: 'hidden', display: 'flex', alignItems: 'center', letterSpacing: '-0.015em' });
    const q = String(o.query || '').slice(0, 34);
    const typed = el('span', '', field, '', {});
    const caret = el('span', '', field, '', { display: 'inline-block', width: px(4), height: px(54), background: A_L, marginLeft: px(4), borderRadius: px(2) });
    tl.fromTo(bar, { opacity: 0, scale: 0.88, y: N(40), filter: blur(12) }, { opacity: 1, scale: 1, y: 0, filter: blur(0), duration: 0.85, ease: 'back.out(1.4)' }, t0 + 0.15);
    const ty = t0 + 0.6, per = clamp(1.1 / Math.max(1, q.length), 0.03, 0.065);
    const proxy = { n: 0 };
    tl.fromTo(proxy, { n: 0 }, { n: q.length, duration: per * q.length, ease: 'none', onUpdate: () => { typed.textContent = q.slice(0, Math.round(proxy.n)); } }, ty);
    typed.textContent = '';
    for (let k = 0; k < q.length; k += 2) sfx(ty + k * per, 'tick', 0.18);
    tl.fromTo(caret, { opacity: 1 }, { opacity: 0, duration: 0.3, repeat: Math.max(1, Math.round((t1 - t0) / 0.6)), yoyo: true, ease: 'steps(1)' }, t0 + 0.3);
    const rt = ty + per * q.length + 0.35;
    const res = el('div', 'card', s, '', { width: w + 'px', marginTop: px(34), display: 'flex', alignItems: 'center', gap: px(30), padding: px(34) });
    if (bg !== 'light') Object.assign(res.style, { background: '#1C1C21', boxShadow: '0 0 0 1px rgba(255,255,255,.08)' });
    brandIcon(res, 124);
    const tx = el('div', '', res, '', { flex: 1, minWidth: 0 });
    el('div', '', tx, esc(o.title || D.brand), { fontSize: px(46), fontWeight: 700, letterSpacing: '-0.03em', color: inkOf(bg === 'light' ? 'light' : 'dark'), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
    if (o.sub) el('div', '', tx, esc(o.sub), { fontSize: px(31), color: '#8A8A93', marginTop: px(4), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
    const go = el('div', 'pill', res, esc(o.button || 'Open'), { padding: \`\${N(18)}px \${N(34)}px\`, fontSize: px(32), fontWeight: 700, color: A_L, background: rgba(ACC, 0.13), flex: '0 0 auto' });
    tl.fromTo(res, { opacity: 0, y: N(90), scale: 0.94, filter: blur(14) }, { opacity: 1, y: 0, scale: 1, filter: blur(0), duration: 0.9, ease: 'back.out(1.3)' }, rt);
    sfx(rt, 'pop', 0.6);
    if (rt + 1.1 < t1 - 0.4) { const c = cursor(s); click(c, go, pointAt(c, s, go, rt + 0.45) + 0.05); }
  };

  // MAP: a clean city map, a pin drops on the address, the card slides up
  B.map = (s, o, t0, t1, bg) => {
    const mw = W * 1.5, mh = H * 1.5;
    const svgNS = 'http://www.w3.org/2000/svg';
    const wrap = el('div', '', s, '', { position: 'absolute', left: '50%', top: '50%', width: mw + 'px', height: mh + 'px', marginLeft: -mw / 2 + 'px', marginTop: -mh / 2 + 'px' });
    const svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('width', mw); svg.setAttribute('height', mh); wrap.appendChild(svg);
    const add = (tag, at) => { const e = document.createElementNS(svgNS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); svg.appendChild(e); return e; };
    add('rect', { width: mw, height: mh, fill: '#EEEBE4' });
    for (let i = 0; i < 5; i++) { const cx = R(0.05, 0.95) * mw, cy = R(0.05, 0.95) * mh, rx = R(90, 260) * U, ry = R(70, 200) * U; add('ellipse', { cx, cy, rx, ry, fill: '#CFE6C3', transform: \`rotate(\${R(-40, 40)} \${cx} \${cy})\` }); }
    const wy = R(0.65, 0.85) * mh;
    add('path', { d: \`M0 \${wy} C \${mw * 0.3} \${wy - N(260)}, \${mw * 0.55} \${wy + N(240)}, \${mw} \${wy - N(120)} L \${mw} \${mh} L 0 \${mh} Z\`, fill: '#B8D8F2' });
    const rot = R(-24, -10);
    const g = document.createElementNS(svgNS, 'g'); g.setAttribute('transform', \`rotate(\${rot} \${mw / 2} \${mh / 2})\`); svg.appendChild(g);
    const road = (x1, y1, x2, y2, wdt, fill, line) => { [[line, wdt + N(6)], [fill, wdt]].forEach(([c, ww]) => { const e = document.createElementNS(svgNS, 'line'); Object.entries({ x1, y1, x2, y2, stroke: c, 'stroke-width': ww, 'stroke-linecap': 'round' }).forEach(([k, v]) => e.setAttribute(k, v)); g.appendChild(e); }); };
    const step = N(150);
    for (let x = -mw * 0.3; x < mw * 1.3; x += step * R(0.8, 1.3)) road(x, -mh * 0.3, x + R(-40, 40), mh * 1.3, N(14), '#FFFFFF', '#DCD7CC');
    for (let y = -mh * 0.3; y < mh * 1.3; y += step * R(0.8, 1.4)) road(-mw * 0.3, y, mw * 1.3, y + R(-40, 40), N(14), '#FFFFFF', '#DCD7CC');
    road(-mw * 0.3, mh * 0.5 + N(60), mw * 1.3, mh * 0.5 - N(40), N(34), '#FFFFFF', '#D3CEC2');
    road(mw * 0.5 - N(120), -mh * 0.3, mw * 0.5 + N(60), mh * 1.3, N(40), '#F8D776', '#E2B64A');
    const area = String(o.area || '').toUpperCase().slice(0, 22);
    if (area) [[0.3, 0.58], [0.72, 0.74]].forEach(([fx, fy], i) => { const t = add('text', { x: fx * mw, y: fy * mh, 'font-size': N(i ? 30 : 38), 'font-weight': 700, fill: '#8B877E', 'letter-spacing': N(6), 'text-anchor': 'middle', 'font-family': 'inherit' }); t.textContent = i ? String(o.area2 || area).toUpperCase().slice(0, 22) : area; });
    tl.fromTo(wrap, { scale: 1.35, rotation: 4 }, { scale: 1, rotation: 0, duration: Math.max(1, t1 - t0), ease: 'power2.out' }, t0);
    tl.fromTo(wrap, { opacity: 0, filter: blur(20) }, { opacity: 1, filter: blur(0), duration: 0.7, ease: 'power2.out' }, t0);
    // pin
    const pinBox = el('div', '', s, '', { position: 'relative', width: px(150), height: px(200), marginTop: -N(120) + 'px' });
    const sh = el('div', '', pinBox, '', { position: 'absolute', left: '50%', bottom: px(-10), width: px(70), height: px(22), marginLeft: px(-35), borderRadius: '50%', background: 'rgba(0,0,0,.28)', filter: blur(4) });
    const pin = el('div', '', pinBox, \`<svg width="\${N(150)}" height="\${N(190)}" viewBox="0 0 150 190"><defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF5A5F"/><stop offset="1" stop-color="#D92B33"/></linearGradient></defs><path d="M75 186 C 60 150, 6 120, 6 72 A 69 69 0 1 1 144 72 C 144 120, 90 150, 75 186Z" fill="url(#pg)"/><circle cx="75" cy="72" r="28" fill="#fff"/></svg>\`, { position: 'absolute', left: 0, top: 0, transformOrigin: '50% 100%', filter: \`drop-shadow(0 \${N(10)}px \${N(14)}px rgba(160,20,30,.35))\` });
    const pa = t0 + 0.55;
    tl.fromTo(pin, { y: -N(700), scaleY: 1.25, scaleX: 0.85 }, { y: 0, scaleY: 1, scaleX: 1, duration: 0.7, ease: 'power3.in' }, pa);
    tl.to(pin, { scaleY: 0.78, scaleX: 1.18, duration: 0.09, ease: 'power2.out' }, pa + 0.7).to(pin, { scaleY: 1, scaleX: 1, duration: 0.6, ease: 'elastic.out(1,0.35)' }, pa + 0.79);
    tl.fromTo(sh, { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'power3.in' }, pa);
    sfx(pa + 0.7, 'impact', 0.5);
    for (let k = 0; k < 2; k++) { const ring = el('div', '', pinBox, '', { position: 'absolute', left: '50%', bottom: px(-30), width: px(180), height: px(70), marginLeft: px(-90), borderRadius: '50%', border: \`\${N(4)}px solid #E33A41\` }); tl.fromTo(ring, { scale: 0.2, opacity: 0.8 }, { scale: 2.2, opacity: 0, duration: 1.4, ease: 'power2.out' }, pa + 0.75 + k * 0.45); }
    if (o.label) { const lab = el('div', '', s, esc(o.label), { position: 'absolute', top: PORTRAIT ? '22%' : '14%', fontSize: px(o.labelSize || 150), fontWeight: 750, letterSpacing: '-0.05em', color: '#111114', whiteSpace: 'nowrap', textShadow: \`0 0 \${N(40)}px rgba(238,235,228,.9)\` }); dressText(lab, 'light'); if (LOOK.text === 'neon') lab.style.textShadow = \`0 0 \${N(40)}px rgba(238,235,228,.9)\`; fitFont(lab, maxTextW()); tl.fromTo(lab, { opacity: 0, scale: 1.25, filter: blur(18) }, { opacity: 1, scale: 1, filter: blur(0), duration: 0.9 }, t0 + 0.2); }
    if (o.address) {
      const card = el('div', 'card', s, '', { position: 'absolute', bottom: PORTRAIT ? '17%' : '10%', display: 'flex', alignItems: 'center', gap: px(26), padding: \`\${N(30)}px \${N(44)}px \${N(30)}px \${N(30)}px\`, maxWidth: W * 0.88 + 'px' });
      el('div', 'squircle', card, glyph('pin', 50, '#fff', 2.2), { width: px(92), height: px(92), background: 'linear-gradient(160deg,#FF6A6F,#D92B33)', flex: '0 0 auto' });
      const tx = el('div', '', card, '', { minWidth: 0 });
      el('div', '', tx, esc(o.address), { fontSize: px(40), fontWeight: 650, letterSpacing: '-0.02em', color: '#111', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
      if (o.sub) el('div', '', tx, esc(o.sub), { fontSize: px(30), color: '#8A8A93', marginTop: px(4), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });
      tl.fromTo(card, { y: N(200), opacity: 0, filter: blur(14) }, { y: 0, opacity: 1, filter: blur(0), duration: 0.9, ease: 'back.out(1.3)' }, pa + 1.0);
    }
  };

  // RECEIPT: "Your order" card, items slide in, the total counts up, the button gets pressed
  B.receipt = (s, o, t0, t1, bg) => {
    const items = [].concat(o.items || []).filter((x) => x && x.name).slice(0, 5);
    const w = Math.min(W * 0.86, N(900));
    const card = el('div', 'card', s, '', { width: w + 'px', padding: \`\${N(56)}px \${N(56)}px \${N(48)}px\` });
    const ink = '#111114';
    el('div', '', card, esc(o.title || 'Your order'), { fontSize: px(58), fontWeight: 750, letterSpacing: '-0.035em', color: ink, marginBottom: px(30) });
    tl.fromTo(card, { y: N(140), opacity: 0, scale: 0.92, rotationX: 18, filter: blur(16) }, { y: 0, opacity: 1, scale: 1, rotationX: 0, filter: blur(0), duration: 1.0, ease: 'back.out(1.2)' }, t0 + 0.1);
    sfx(t0 + 0.15, 'whoosh', 0.3);
    const step = clamp((t1 - t0 - 2.4) / Math.max(1, items.length), 0.16, 0.32);
    items.forEach((it, i) => {
      const r = el('div', 'row', card, '', { justifyContent: 'space-between', alignItems: 'baseline', padding: \`\${N(22)}px 0\`, borderTop: '1px solid #EFEFF2', fontSize: px(PORTRAIT ? 42 : 38), color: '#2A2A30' });
      el('div', '', r, esc(it.name), { fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', marginRight: px(24), letterSpacing: '-0.015em' });
      el('div', 'tnum', r, esc(it.price || ''), { fontWeight: 600, flex: '0 0 auto' });
      const a = t0 + 0.7 + i * step;
      tl.fromTo(r, { opacity: 0, x: N(50), filter: blur(6) }, { opacity: 1, x: 0, filter: blur(0), duration: 0.6 }, a);
      sfx(a, 'tick', 0.3);
    });
    const after = t0 + 0.7 + items.length * step + 0.2;
    if (o.total) {
      const r = el('div', 'row', card, '', { justifyContent: 'space-between', alignItems: 'baseline', paddingTop: px(26), marginTop: px(8), borderTop: '2px solid #111', fontSize: px(46), fontWeight: 750, color: ink, letterSpacing: '-0.03em' });
      el('div', '', r, esc(o.totalLabel || 'Total'));
      const v = el('div', 'tnum', r, esc(o.total));
      const m = String(o.total).match(/^(\\D*)([\\d,]+)(.*)$/);
      if (m) { const n = +m[2].replace(/,/g, ''); const pr = { v: 0 }; tl.fromTo(pr, { v: 0 }, { v: n, duration: 1.1, ease: 'expo.out', onUpdate: () => { v.textContent = m[1] + Math.round(pr.v).toLocaleString('en-US') + m[3]; } }, after); }
      tl.fromTo(r, { opacity: 0 }, { opacity: 1, duration: 0.4 }, after);
    }
    if (o.button) {
      const btn = el('div', 'pill', card, esc(o.button), { marginTop: px(40), height: px(116), justifyContent: 'center', fontSize: px(42), fontWeight: 650, color: BRAND_DARK ? '#fff' : '#111', background: ACC, boxShadow: \`0 \${N(16)}px \${N(36)}px \${rgba(ACC, 0.35)}\` });
      tl.fromTo(btn, { opacity: 0, y: N(30) }, { opacity: 1, y: 0, duration: 0.6 }, after + 0.3);
      if (after + 1.6 < t1 - 0.3) { const c = cursor(s); click(c, btn, pointAt(c, s, btn, after + 0.5) + 0.05); }
    }
  };

  // PRICE: a giant number rolls in
  B.price = (s, o, t0, t1, bg) => {
    if (o.layout === 'side') return statSide(s, { value: o.value, label: o.sub || o.label || '', sub: o.old ? 'was ' + o.old : (o.sub ? o.label || '' : '') }, t0, t1, bg);
    if (o.label) { const l = el('div', '', s, esc(o.label), { fontSize: px(54), fontWeight: 600, color: muteOf(bg), letterSpacing: '-0.02em', marginBottom: px(10) }); tl.fromTo(l, { opacity: 0, y: N(20), filter: blur(8) }, { opacity: 1, y: 0, filter: blur(0), duration: 0.7 }, t0 + 0.1); }
    if (o.old) { const old = el('div', 'tnum', s, esc(o.old), { fontSize: px(70), fontWeight: 600, color: muteOf(bg), position: 'relative' }); const strike = el('div', '', old, '', { position: 'absolute', left: '-4%', right: '-4%', top: '52%', height: px(7), background: '#FF3B30', transformOrigin: '0 50%', borderRadius: px(4) }); tl.fromTo(old, { opacity: 0 }, { opacity: 1, duration: 0.4 }, t0 + 0.2); tl.fromTo(strike, { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: 'power3.inOut' }, t0 + 0.55); }
    const od = odometer(s, o.value, o.size || (PORTRAIT ? 250 : 220), accOf(bg));
    od.box.style.fontFamily = DISPLAY; od.box.style.fontWeight = String(Math.max(DW, 400));
    if (LOOK.text === 'neon') od.box.style.textShadow = neonShadow(bg);
    if (LOOK.text === 'outline') { outlineIt(od.box); od.box.style.color = bg === 'brand' ? '#FFFFFF' : ACC; }
    if (LOOK.text === 'sport') { od.box.style.fontStyle = 'italic'; }
    fitFont(od.box, maxTextW() * (['neon', 'sport', 'outline'].includes(LOOK.text) ? 0.86 : 1));
    tl.fromTo(od.box, { scale: 0.85, filter: blur(12), opacity: 0 }, { scale: 1, filter: blur(0), opacity: 1, duration: 0.9 }, t0 + 0.3);
    od.play(t0 + 0.3); sfx(t0 + 0.35, 'whoosh', 0.35); sfx(t0 + 1.6, 'pop', 0.6);
    if (o.sub) { const sub = wordsRow(s, o.sub, 56, { weight: 600 }); sub.row.style.marginTop = px(30); buildRow(sub.row, sub.items, t0 + 1.1, 0.12); }
    const shine = el('div', '', s, '', { position: 'absolute', inset: 0, background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,.28) 50%, transparent 60%)', pointerEvents: 'none' });
    tl.fromTo(shine, { xPercent: -100 }, { xPercent: 100, duration: 1.2, ease: 'power2.inOut' }, t0 + 1.4);
  };

  // PHOTOS: the owner's photos floating in depth; the camera glides through them
  B.photos = (s, o, t0, t1, bg) => {
    const urls = [].concat(o.urls || []).filter(Boolean).slice(0, 5);
    if (!urls.length) return;
    if (o.layout === 'full') return photosFull(s, o, t0, t1, bg, urls);
    if (o.layout === 'split') return photosSplit(s, o, t0, t1, bg, urls);
    if (o.layout === 'editorial') return photosEditorial(s, o, t0, t1, bg, urls);
    if (o.layout === 'spotlight') return photosSpotlight(s, o, t0, t1, bg, urls);
    if (o.layout === 'cascade') return photosCascade(s, o, t0, t1, bg, urls);
    if (o.layout === 'triptych') return photosTriptych(s, o, t0, t1, bg, urls);
    const dur = Math.max(1, t1 - t0);
    const mw = PORTRAIT ? W * 0.66 : W * 0.4, mh = mw * (PORTRAIT ? 1.22 : 0.8);
    const spots = PORTRAIT
      ? [[0, -0.02, 1, 0], [-0.36, -0.33, 0.48, 2], [0.38, 0.3, 0.52, 2], [-0.4, 0.36, 0.4, 3], [0.4, -0.36, 0.4, 3]]
      : [[0, 0, 1, 0], [-0.36, -0.2, 0.55, 2], [0.36, 0.22, 0.55, 2], [-0.38, 0.3, 0.42, 3], [0.38, -0.3, 0.42, 3]];
    const textBelow = (o.lines && o.lines.length) || o.text;
    const lift = textBelow ? -N(PORTRAIT ? 110 : 60) : 0;
    urls.map((u, i) => [u, spots[i]]).reverse().forEach(([u, [fx, fy, sc, depth]], ri) => {
      const i = urls.length - 1 - ri;
      const c = el('div', '', s, '', { position: 'absolute', left: '50%', top: '50%', width: mw * sc + 'px', height: mh * sc + 'px', marginLeft: -mw * sc / 2 + 'px', marginTop: -mh * sc / 2 + lift + 'px', borderRadius: px(i === 0 ? 54 : 36), overflow: 'hidden', boxShadow: shadow(i === 0 ? 1.5 : 1), background: '#ddd' });
      const img = el('img', '', c, null, { width: '100%', height: '100%', objectFit: 'cover' }); img.src = u;
      const x = fx * W, y = fy * H;
      const a = t0 + 0.1 + (i === 0 ? 0 : 0.18 + i * 0.1);
      tl.fromTo(c, { x: x * 1.25, y: y * 1.25 + N(i === 0 ? 120 : 0), opacity: 0, scale: 0.8, filter: blur(depth ? 18 : 16) }, { x, y, opacity: depth ? 0.9 : 1, scale: 1, filter: blur(depth * 2.2), duration: 1.1, ease: 'expo.out' }, a);
      tl.to(c, { x: x * (1 + 0.25 * depth), y: y * (1 + 0.25 * depth), scale: 1 + (depth ? 0.1 : 0.06), duration: Math.max(0.5, dur - 1.1), ease: 'sine.inOut' }, a + 1.1);
      tl.fromTo(img, { scale: 1.18 }, { scale: 1.0, duration: dur, ease: 'sine.out' }, t0);
    });
    sfx(t0 + 0.1, 'whoosh', 0.4);
    if (textBelow) {
      const lines = [].concat(o.lines || o.text);
      const box = el('div', 'col', s, '', { position: 'absolute', bottom: PORTRAIT ? '11%' : '7%', left: 0, right: 0 });
      let at = t0 + 0.7;
      let off = 0; lines.slice(0, 2).forEach((L, li) => { const r = wordsRow(box, L, li ? 54 : 92, { accent: new Set([].concat(o.accent || [])), offset: off, accColor: accOf(bg), bg, weight: li ? 550 : 700 }); off += r.words.length; if (li) r.row.style.color = muteOf(bg); at = buildRow(r.row, r.items, at, 0.12) - 0.4; });
    }
  };

  // RING: a progress ring card ("Under 30 minutes")
  B.ring = (s, o, t0, t1, bg) => {
    const card = el('div', '', s, '', { display: 'flex', alignItems: 'center', gap: px(50), padding: \`\${N(50)}px \${N(70)}px \${N(50)}px \${N(50)}px\`, borderRadius: px(80), background: bg === 'light' ? '#E9E9EE' : '#1C1C21', boxShadow: bg === 'light' ? \`inset 0 \${N(2)}px 0 #fff, \${shadow(0.6)}\` : '0 0 0 1px rgba(255,255,255,.07)' });
    const sz = 260, r = 108, C = 2 * Math.PI * r;
    const ringBox = el('div', '', card, \`<svg width="\${N(sz)}" height="\${N(sz)}" viewBox="0 0 \${sz} \${sz}"><circle cx="\${sz / 2}" cy="\${sz / 2}" r="\${r}" fill="none" stroke="\${bg === 'light' ? '#D6D6DD' : '#33333A'}" stroke-width="22"/><circle class="arc" cx="\${sz / 2}" cy="\${sz / 2}" r="\${r}" fill="none" stroke="\${ACC}" stroke-width="22" stroke-linecap="round" stroke-dasharray="\${C}" stroke-dashoffset="\${C}" transform="rotate(-90 \${sz / 2} \${sz / 2})"/></svg>\`, { position: 'relative', width: px(sz), height: px(sz) });
    const num = el('div', 'tnum', ringBox, esc(o.value), { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: px(String(o.value).length > 4 ? 56 : 76), fontWeight: 700, letterSpacing: '-0.04em', color: inkOf(bg === 'light' ? 'light' : 'dark') });
    const tx = el('div', '', card);
    el('div', '', tx, esc(o.label || ''), { fontSize: px(64), fontWeight: 700, letterSpacing: '-0.035em', color: inkOf(bg === 'light' ? 'light' : 'dark'), lineHeight: 1.05 });
    if (o.sub) el('div', '', tx, esc(o.sub), { fontSize: px(36), color: muteOf(bg === 'light' ? 'light' : 'dark'), marginTop: px(8) });
    tl.fromTo(card, { opacity: 0, scale: 0.86, y: N(60), filter: blur(14) }, { opacity: 1, scale: 1, y: 0, filter: blur(0), duration: 0.95, ease: 'back.out(1.3)' }, t0 + 0.1);
    tl.fromTo(ringBox.querySelector('.arc'), { attr: { 'stroke-dashoffset': C } }, { attr: { 'stroke-dashoffset': C * (1 - clamp(o.fill == null ? 0.82 : o.fill, 0.05, 1)) }, duration: 1.6, ease: 'expo.out' }, t0 + 0.5);
    tl.fromTo(num, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(2)' }, t0 + 0.6);
    tl.fromTo(tx, { opacity: 0, x: -N(30) }, { opacity: 1, x: 0, duration: 0.8 }, t0 + 0.55);
    sfx(t0 + 0.5, 'whoosh', 0.3);
  };

  // HIGHLIGHT: a sentence, then a text selection with handles sweeps over the key words
  B.highlight = (s, o, t0, t1, bg) => {
    const words = String(o.text || '').split(/\\s+/).filter(Boolean);
    if (String(o.text || '').length > 34) {   // a long sentence on one line would shrink to a whisper: set it as wrapped lines, the key words accented
      const n = words.length > 9 || String(o.text).length > 64 ? 3 : 2, target = Math.ceil(String(o.text).length / n), lines = [];
      let cur = '';
      words.forEach((w) => { if (cur && (cur + ' ' + w).length > target && lines.length < n - 1) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; });
      if (cur) lines.push(cur);
      return B.words(s, { lines, accent: [].concat(o.hot || [words.length - 1]), size: PORTRAIT ? 104 : 84 }, t0, t1, bg);
    }
    const hot = [].concat(o.hot || [words.length - 1]).filter((i) => i >= 0 && i < words.length);
    const lo = Math.min(...hot), hi = Math.max(...hot);
    const row = el('div', 'row', s, '', { fontSize: px(o.size || 92), fontWeight: 650, letterSpacing: '-0.035em', position: 'relative', fontFamily: DISPLAY }); if (LOOK.upper) row.style.textTransform = 'uppercase'; row.style.fontWeight = String(DW);
    const spans = words.map((w, i) => el('span', 'w', row, esc(w), { marginRight: i < words.length - 1 ? '0.25em' : '0', position: 'relative', zIndex: 2 }));
    fitFont(row, maxTextW(), N(40));
    tl.fromTo(row, { opacity: 0, y: N(30), filter: blur(10) }, { opacity: 1, y: 0, filter: blur(0), duration: 0.8 }, t0 + 0.1);
    const left = spans[lo].offsetLeft - N(10), right = spans[hi].offsetLeft + spans[hi].offsetWidth + N(10);
    const selCol = bg === 'light' ? rgba(ACC, 0.22) : rgba(A_D, 0.32);
    const sel = el('div', '', row, '', { position: 'absolute', left: left + 'px', top: '-6%', height: '112%', width: right - left + 'px', background: selCol, transformOrigin: '0 50%', zIndex: 1, borderRadius: px(6) });
    const hand = (side) => { const h = el('div', '', row, '', { position: 'absolute', top: '-14%', height: '128%', width: px(5), background: A_L, left: (side ? right : left) - N(2) + 'px', zIndex: 3 }); el('div', '', h, '', { position: 'absolute', left: px(-12), [side ? 'bottom' : 'top']: px(-24), width: px(29), height: px(29), borderRadius: '50%', background: A_L }); return h; };
    const h1 = hand(0), h2 = hand(1);
    const a = t0 + 0.9;
    tl.fromTo(sel, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power3.inOut' }, a);
    tl.fromTo(h1, { opacity: 0 }, { opacity: 1, duration: 0.2 }, a);
    tl.fromTo(h2, { opacity: 0, x: -(right - left) }, { opacity: 1, x: 0, duration: 0.7, ease: 'power3.inOut' }, a);
    sfx(a, 'tick', 0.4);
    const b2 = a + 1.0;
    tl.to([sel, h1, h2], { opacity: 0, duration: 0.3 }, b2);
    hot.forEach((i) => tl.fromTo(spans[i], { color: inkOf(bg) }, { color: accOf(bg), duration: 0.3 }, b2));
    tl.fromTo(row, { scale: 1 }, { scale: 1.05, duration: 1.2, ease: 'expo.out', immediateRender: false }, b2);
  };

  // PHONE: a 3D phone with the brand app on the home screen; the app opens to the message
  B.phone = (s, o, t0, t1, bg) => {
    const ph = PORTRAIT ? N(1100) : H * 0.66, pw = ph * 0.49;
    const persp = el('div', '', s, '', { perspective: N(2600) + 'px' });
    const body = el('div', '', persp, '', { width: pw + 'px', height: ph + 'px', borderRadius: pw * 0.17 + 'px', background: 'linear-gradient(145deg,#3a3a40,#0c0c0f 40%,#26262b)', padding: pw * 0.035 + 'px', boxShadow: \`inset 0 0 0 \${N(3)}px #55555c, \${shadow(1.6)}\`, transformStyle: 'preserve-3d', position: 'relative' });
    const scr = el('div', '', body, '', { position: 'relative', width: '100%', height: '100%', borderRadius: pw * 0.14 + 'px', overflow: 'hidden', background: \`linear-gradient(170deg, \${mix(ACC, '#FFFFFF', 0.55)} 0%, \${mix(ACC, '#FFFFFF', 0.82)} 55%, #FFFFFF 100%)\` });
    el('div', '', scr, '', { position: 'absolute', top: pw * 0.035 + 'px', left: '50%', width: pw * 0.3 + 'px', height: pw * 0.085 + 'px', marginLeft: -pw * 0.15 + 'px', borderRadius: '99px', background: '#000', zIndex: 5 });
    const grid = el('div', '', scr, '', { position: 'absolute', top: pw * 0.2 + 'px', left: pw * 0.08 + 'px', right: pw * 0.08 + 'px', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: pw * 0.07 + 'px ' + pw * 0.06 + 'px' });
    const tints = ['#FF9F0A', '#30D158', '#0A84FF', '#FF375F', '#BF5AF2', '#64D2FF', '#FFD60A', '#5E5CE6', '#FF6B6B', '#34C759', '#AC8E68', '#8E8E93', '#FF9F0A', '#0A84FF', '#30D158', '#FF375F'];
    const ks = Object.keys(G);
    const appIcons = [];
    let brandCell = null;
    for (let i = 0; i < 16; i++) {
      const cell = el('div', 'squircle gloss', grid, '', { width: '100%', aspectRatio: '1', background: \`linear-gradient(160deg, \${mix(tints[i], '#fff', 0.15)}, \${tints[i]})\` });
      if (i === 5) { cell.style.background = 'transparent'; cell.style.overflow = 'visible'; const ic = brandIcon(cell, 1, {}); ic.style.width = '100%'; ic.style.height = '100%'; ic.querySelector('div') && (ic.querySelector('div').style.fontSize = pw * 0.07 + 'px'); brandCell = cell; }
      else cell.innerHTML = glyph(ks[(i * 3) % ks.length], 34 * (pw / N(540)), '#fff', 2.2);
      appIcons.push(cell);
    }
    tl.fromTo(body, { rotationY: -38, rotationX: 12, rotationZ: -6, y: N(300), opacity: 0, filter: blur(18) }, { rotationY: -14, rotationX: 6, rotationZ: -2, y: 0, opacity: 1, filter: blur(0), duration: 1.3, ease: 'expo.out' }, t0 + 0.05);
    tl.to(body, { rotationY: 12, rotationX: -4, rotationZ: 1, duration: Math.max(0.5, t1 - t0 - 1.3), ease: 'sine.inOut' }, t0 + 1.35);
    sfx(t0 + 0.1, 'whoosh', 0.45);
    appIcons.forEach((c, i) => tl.fromTo(c, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(2)' }, t0 + 0.5 + (i % 4) * 0.05 + Math.floor(i / 4) * 0.07));
    if (brandCell) {
      const badge = el('div', '', brandCell, '1', { position: 'absolute', right: '-14%', top: '-14%', width: '42%', height: '42%', borderRadius: '50%', background: '#FF3B30', color: '#fff', display: 'grid', placeItems: 'center', fontSize: pw * 0.045 + 'px', fontWeight: 700, zIndex: 3 });
      tl.fromTo(badge, { scale: 0 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' }, t0 + 1.4);
      sfx(t0 + 1.4, 'pop', 0.6);
      tl.fromTo(brandCell, { scale: 1 }, { scale: 1.18, duration: 0.35, yoyo: true, repeat: 1, ease: 'power2.out' }, t0 + 1.6);
    }
    if (o.text) {
      const pill = el('div', 'pill', s, esc(o.text), { position: 'absolute', bottom: PORTRAIT ? '9%' : '6%', padding: \`\${N(26)}px \${N(46)}px\`, fontSize: px(46), fontWeight: 650, letterSpacing: '-0.025em', background: bg === 'light' ? '#fff' : '#1E1E23', color: inkOf(bg === 'light' ? 'light' : 'dark'), boxShadow: shadow(1), whiteSpace: 'nowrap' });
      fitFont(pill, maxTextW());
      tl.fromTo(pill, { y: N(140), opacity: 0, filter: blur(10) }, { y: 0, opacity: 1, filter: blur(0), duration: 0.9, ease: 'back.out(1.4)' }, t0 + 1.2);
    }
  };

  // BUTTON: the call to action as a real button; a cursor glides in and presses it
  B.button = (s, o, t0, t1, bg) => {
    if (o.lead) { const tt = wordsRow(s, o.lead, 80, { weight: 700, accent: new Set([].concat(o.accent || [])), accColor: accOf(bg), bg }); tt.row.style.marginBottom = px(80); buildRow(tt.row, tt.items, t0 + 0.05, 0.14); }
    const onBrand = bg === 'brand';
    const btn = el('div', 'pill', s, '', { height: px(150), padding: \`0 \${N(84)}px\`, gap: px(22), justifyContent: 'center', fontSize: px(56), fontWeight: 650, letterSpacing: '-0.025em', color: onBrand ? A_L : (BRAND_DARK ? '#fff' : '#111'), background: onBrand ? '#FFFFFF' : \`linear-gradient(180deg, \${mix(ACC, '#FFFFFF', 0.16)}, \${ACC})\`, boxShadow: onBrand ? '0 30px 60px rgba(0,0,0,.25)' : \`inset 0 \${N(2)}px 0 rgba(255,255,255,.35), 0 \${N(26)}px \${N(56)}px \${rgba(ACC, 0.4)}\`, position: 'relative', overflow: 'hidden', whiteSpace: 'nowrap' });
    if (o.glyph) el('div', '', btn, glyph(o.glyph, 56, 'currentColor', 2.3), { display: 'grid' });
    const lab = el('div', '', btn, '', { position: 'relative', height: px(70), overflow: 'hidden' });
    const l1 = el('div', '', lab, esc(o.label || 'Order now'), { lineHeight: N(70) + 'px' });
    const l2 = o.done ? el('div', '', lab, '\u2713 ' + esc(o.done), { lineHeight: N(70) + 'px', position: 'absolute', left: 0, top: '100%', whiteSpace: 'nowrap' }) : null;
    if (l2) lab.style.width = Math.max(l1.offsetWidth, l2.offsetWidth) + 'px';
    fitFont(btn, maxTextW());
    tl.fromTo(btn, { opacity: 0, scale: 0.6, filter: blur(16) }, { opacity: 1, scale: 1, filter: blur(0), duration: 0.9, ease: 'back.out(1.7)' }, t0 + 0.2);
    sfx(t0 + 0.25, 'pop', 0.6);
    const c = cursor(s);
    const press = pointAt(c, s, btn, t0 + 0.9) + 0.1;
    click(c, btn, press);
    const ripple = el('div', '', btn, '', { position: 'absolute', left: '50%', top: '50%', width: px(120), height: px(120), margin: px(-60) + ' 0 0 ' + px(-60), borderRadius: '50%', background: 'rgba(255,255,255,.45)' });
    tl.fromTo(ripple, { scale: 0, opacity: 0.9 }, { scale: 9, opacity: 0, duration: 0.8, ease: 'power2.out' }, press);
    if (l2) { tl.to(l1, { yPercent: -100, opacity: 0, filter: blur(6), duration: 0.45, ease: 'power3.inOut' }, press + 0.25); tl.to(l2, { top: 0, duration: 0.45, ease: 'power3.inOut' }, press + 0.25); sfx(press + 0.35, 'chime', 0.5); }
    tl.to(c, { x: N(240), y: N(260), opacity: 0, duration: 0.6, ease: 'power2.in' }, press + 0.6);
    if (o.sub) { const sub = el('div', '', s, esc(o.sub), { marginTop: px(60), fontSize: px(44), fontWeight: 600, color: muteOf(bg), letterSpacing: '-0.01em', whiteSpace: 'nowrap' }); fitFont(sub, maxTextW()); tl.fromTo(sub, { opacity: 0, y: N(20), filter: blur(8) }, { opacity: 1, y: 0, filter: blur(0), duration: 0.8 }, press + 0.5); }
  };

  // END: icon + wordmark, tagline, and a contact pill (like a creator end card)
  // CONTACTS: every way to reach the business as a large, tappable-looking row (phone, WhatsApp or handle, site, address): the closing card's real job
  const contactRows = (o) => { const l = [].concat(o.contacts || []).filter((x) => x && x.t).map((x) => ({ g: x.g || 'phone', t: x.t })); if (!l.length && o.contact) l.push({ g: o.contactGlyph || 'phone', t: o.contact }); return l.slice(0, 3); };
  const rowsIn = (parent, o, bg, at, t1, { pill = true, align = 'center', size = PORTRAIT ? 62 : 50, panel = null, maxW = maxTextW() } = {}) => {
    const list = contactRows(o); if (!list.length) return null;
    const onB = bg === 'brand', dark = bg !== 'light';
    const wrap = el('div', '', parent, '', { display: 'flex', flexDirection: 'column', alignItems: align === 'left' ? 'stretch' : 'center', gap: px(pill ? 26 : 0), marginTop: px(pill ? 60 : 44), width: align === 'left' ? '100%' : 'auto', maxWidth: px(maxTextW() / N(1)) });
    list.forEach((c, i) => {
      const ink = panel || inkOf(bg);
      const row = el('div', pill ? 'pill' : 'row', wrap, '', pill
        ? { height: px(size * 2.1), padding: \`0 \${N(size * 0.8)}px\`, gap: px(size * 0.35), background: onB ? 'rgba(255,255,255,.96)' : dark ? '#1E1E23' : '#FFFFFF', boxShadow: onB ? '0 20px 50px rgba(0,0,0,.2)' : shadow(0.8), color: onB || !dark ? '#111' : '#F5F5F7', fontSize: px(size), fontWeight: 750, whiteSpace: 'nowrap' }
        : { gap: px(size * 0.4), fontSize: px(size), fontWeight: 750, color: ink, whiteSpace: 'nowrap', alignItems: 'center', justifyContent: 'flex-start', padding: \`\${N(size * 0.4)}px 0\`, borderTop: \`\${N(2)}px solid \${rgba(ink, 0.16)}\`, width: '100%' });
      el('div', '', row, glyph(c.g, size * 0.9, pill ? (onB || !dark ? ACC : A_D) : accOf(bg), 2.4), { display: 'grid', flex: '0 0 auto' });
      el('div', '', row, esc(c.t));
      fitFont(row, maxW, N(24));
      tl.fromTo(row, { opacity: 0, y: N(60), scale: 0.92, filter: blur(10) }, { opacity: 1, y: 0, scale: 1, filter: blur(0), duration: 0.8, ease: 'back.out(1.4)' }, Math.min(at + i * 0.22, t1 - 0.9));
    });
    return wrap;
  };
  // END / cta: the way to reach them is the hero. Brand lock-up, the line, then big contact pills inside slowly breathing rings
  END.cta = (s, o, t0, t1, bg) => {
    const onB = bg === 'brand', ink = inkOf(bg);
    [0, 1, 2].forEach((i) => {
      const d = 900 + i * 420, r = el('div', '', s, '', { position: 'absolute', left: '50%', top: '50%', width: px(d), height: px(d), marginLeft: px(-d / 2), marginTop: px(-d / 2), borderRadius: '50%', border: \`\${N(3)}px solid \${onB ? 'rgba(255,255,255,.22)' : rgba(ACC, 0.22)}\`, pointerEvents: 'none' });
      tl.fromTo(r, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.4, ease: 'expo.out' }, t0 + 0.1 * i);
      tl.to(r, { scale: 1.07, duration: Math.max(1, t1 - t0 - 1.5), ease: 'sine.inOut' }, t0 + 1.5);
    });
    const head = el('div', 'row', s, '', { alignItems: 'center', gap: px(30) });
    const ic = brandIcon(head, N(PORTRAIT ? 130 : 110), { onBrand: onB });
    nameBlock(head, D.brand, N(PORTRAIT ? 78 : 64), ink, maxTextW() - N(190));
    tl.fromTo(head, { opacity: 0, y: N(40), filter: blur(10) }, { opacity: 1, y: 0, filter: blur(0), duration: 0.8, ease: 'expo.out' }, t0 + 0.1);
    sfx(t0 + 0.1, 'whoosh', 0.3);
    if (o.tagline && !o.generic) {
      const tg = wordsRow(s, o.tagline, PORTRAIT ? 112 : 84, { weight: 800, accent: new Set([].concat(o.accent || [])), accColor: accOf(bg), bg });
      tg.row.style.marginTop = px(PORTRAIT ? 64 : 40); tg.row.style.color = ink;
      buildRow(tg.row, tg.items, t0 + 0.5, 0.12);
    }
    rowsIn(s, o, bg, t0 + 1.3, t1);
  };
  // END / stack: editorial, set left: big name, the line, then each contact on a ruled line
  END.stack = (s, o, t0, t1, bg) => {
    const ink = inkOf(bg), blk = el('div', '', s, '', { position: 'absolute', left: px(padX()), right: px(padX()), top: '6%', bottom: '8%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' });
    if (D.logo) { const ic = brandIcon(blk, N(PORTRAIT ? 130 : 100), { onBrand: bg === 'brand' }); ic.style.marginBottom = px(34); tl.fromTo(ic, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.6)' }, t0 + 0.1); }
    const name = nameBlock(blk, D.brand, N(PORTRAIT ? 128 : 100), ink, W - 2 * padX());
    name.style.alignSelf = 'flex-start';
    tl.fromTo(name, { opacity: 0, y: N(50), filter: blur(10) }, { opacity: 1, y: 0, filter: blur(0), duration: 0.9, ease: 'expo.out' }, t0 + 0.25);
    if (o.tagline && !o.generic) { const tg = wordsRow(blk, o.tagline, PORTRAIT ? 64 : 52, { weight: 500, accent: new Set([].concat(o.accent || [])), accColor: accOf(bg), fit: false }); Object.assign(tg.row.style, { justifyContent: 'flex-start', flexWrap: 'wrap', marginTop: px(24), color: muteOf(bg), textAlign: 'left' }); buildRow(tg.row, tg.items, t0 + 0.7, 0.09); }
    rowsIn(blk, o, bg, t0 + 1.1, t1, { pill: false, align: 'left', size: PORTRAIT ? 64 : 50 });
    sfx(t0 + 0.2, 'whoosh', 0.25);
  };
  // END / split: a colour panel holds the lock-up, the contacts sit on paper beneath it (or beside it, on a wide frame)
  END.split = (s, o, t0, t1, bg) => {
    const light = bg === 'light', ink = BRAND_DARK ? '#FFFFFF' : '#111114';
    const pStyle = PORTRAIT ? { left: 0, right: 0, top: 0, height: '52%' } : { left: 0, top: 0, bottom: 0, width: '50%' };
    const panel = el('div', '', s, '', { position: 'absolute', ...pStyle, background: \`linear-gradient(160deg, \${ACC}, \${mix(ACC, '#000000', 0.38)})\`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: \`0 \${N(80)}px\`, textAlign: 'center' });
    tl.fromTo(panel, PORTRAIT ? { yPercent: -100 } : { xPercent: -100 }, { yPercent: 0, xPercent: 0, duration: 0.9, ease: 'expo.out' }, t0);
    const ic = brandIcon(panel, N(PORTRAIT ? 190 : 150), { onBrand: true });
    tl.fromTo(ic, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.7)' }, t0 + 0.45);
    const nm = nameBlock(panel, D.brand, N(PORTRAIT ? 92 : 70), ink, W * (PORTRAIT ? 0.84 : 0.42));
    nm.style.marginTop = px(34); tl.fromTo(nm, { opacity: 0, y: N(30) }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' }, t0 + 0.7);
    if (o.tagline && !o.generic) { const tg = wordsRow(panel, o.tagline, PORTRAIT ? 54 : 42, { weight: 600, accent: new Set(), accColor: ink, fit: false }); Object.assign(tg.row.style, { justifyContent: 'center', flexWrap: 'wrap', marginTop: px(22), color: ink, opacity: 0.9, textAlign: 'center' }); buildRow(tg.row, tg.items, t0 + 1.0, 0.09); }
    const cStyle = PORTRAIT ? { left: 0, right: 0, top: '52%', bottom: 0 } : { right: 0, top: 0, bottom: 0, width: '50%' };
    const paper = el('div', '', s, '', { position: 'absolute', ...cStyle, background: light ? '#FFFFFF' : '#101014', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: \`0 \${N(PORTRAIT ? 84 : 90)}px\` });
    const lab = el('div', '', paper, 'Get in touch', { fontSize: px(34), fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: light ? A_L : A_D });
    tl.fromTo(lab, { opacity: 0 }, { opacity: 1, duration: 0.6 }, t0 + 0.9);
    rowsIn(paper, o, light ? 'light' : 'dark', t0 + 1.1, t1, { pill: false, align: 'left', size: PORTRAIT ? 58 : 46, maxW: PORTRAIT ? W - N(168) : W * 0.5 - N(180) });
    sfx(t0 + 0.1, 'whoosh', 0.35);
  };
  B.end = (s, o, t0, t1, bg) => {
    if (END[o.layout]) return END[o.layout](s, o, t0, t1, bg);
    const onBrand = bg === 'brand';
    const grp = el('div', 'row', s, '', { alignItems: 'center' });
    const size = o.size || 170;
    const ic = brandIcon(grp, size, { onBrand });
    const wrap = el('div', '', grp, '', { overflow: 'hidden', paddingLeft: px(size * 0.2), paddingRight: px(6) });
    const name = nameBlock(wrap, D.brand, N(size * 0.56), inkOf(bg), maxTextW() - N(size * 1.2));
    const shift = wrap.offsetWidth / 2;
    const mark = hasMark();
    tl.fromTo(ic, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'none' }, t0 + 0.04);
    tl.fromTo(ic, { scale: 0.3, rotation: -12, filter: blur(14) }, { scale: 1, rotation: 0, filter: blur(0), duration: 0.8, ease: 'back.out(1.7)', immediateRender: false }, t0 + 0.04);
    if (mark) {
      tl.fromTo(grp, { x: shift }, { x: 0, duration: 0.9, ease: 'expo.inOut', immediateRender: true }, t0 + 0.45);
      tl.fromTo(name, { xPercent: -105, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.9, ease: 'expo.inOut' }, t0 + 0.45);
    } else tl.fromTo(name, { xPercent: -28, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.85, ease: 'expo.out' }, t0 + 0.04);
    sfx(t0 + 0.08, 'pop', 0.7); sfx(t0 + 0.5, 'whoosh', 0.3);
    let at = mark ? t0 + 1.2 : t0 + 0.8;
    if (o.tagline) { const tg = wordsRow(s, o.tagline, 60, { weight: 600, accent: new Set([].concat(o.accent || [])), accColor: onBrand ? (BRAND_DARK ? '#FFFFFF' : '#111') : accOf(bg) }); tg.row.style.marginTop = px(56); tg.row.style.color = onBrand ? inkOf(bg) : muteOf(bg); at = buildRow(tg.row, tg.items, at, 0.13, { blur: 6 }) - 0.3; }
    rowsIn(s, o, bg, at, t1);
    tl.fromTo(s.firstChild ? s : grp, { scale: 1 }, { scale: 1.03, duration: Math.max(0.5, t1 - t0), ease: 'sine.inOut', immediateRender: false }, t0);
  };

  // STEPS: three cards joined by a glowing line that draws through them (how it works)
  B.steps = (s, o, t0, t1, bg) => {
    const items = [].concat(o.items || []).filter((x) => x && x.t).slice(0, 4);
    if (o.title) { const tt = wordsRow(s, o.title, 76, { weight: 700, accent: new Set([].concat(o.accent || [])), accColor: accOf(bg), bg }); tt.row.style.marginBottom = px(70); buildRow(tt.row, tt.items, t0 + 0.05, 0.14); }
    const vertical = PORTRAIT;
    const wrap = el('div', '', s, '', { position: 'relative', display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: px(vertical ? 70 : 60), alignItems: 'center' });
    const dark = bg !== 'light';
    const cards = items.map((it, i) => {
      const c = el('div', '', wrap, '', { position: 'relative', zIndex: 2, width: px(vertical ? 760 : 420), display: 'flex', flexDirection: vertical ? 'row' : 'column', alignItems: 'center', gap: px(30), padding: px(vertical ? 34 : 44), borderRadius: px(44), background: dark ? 'rgba(30,30,36,.92)' : '#FFFFFF', boxShadow: dark ? \`0 0 0 1px \${rgba(A_D, 0.35)}, 0 0 \${N(40)}px \${rgba(A_D, 0.18)}\` : shadow(1), textAlign: vertical ? 'left' : 'center' });
      const g = el('div', 'squircle', c, glyph(it.glyph || ['search', 'chat', 'check', 'star'][i % 4], 58, dark ? A_D : A_L, 2), { width: px(116), height: px(116), background: dark ? rgba(A_D, 0.12) : rgba(ACC, 0.1), flex: '0 0 auto', border: \`\${N(2)}px solid \${dark ? rgba(A_D, 0.4) : rgba(ACC, 0.2)}\` });
      const tx = el('div', '', c, '', { minWidth: 0 });
      el('div', '', tx, \`<span style="opacity:.45">\${i + 1}.</span> \` + esc(it.t), { fontSize: px(46), fontWeight: 700, letterSpacing: '-0.03em', color: dark ? '#fff' : '#111', whiteSpace: 'nowrap' });
      if (it.s) el('div', '', tx, esc(it.s), { fontSize: px(32), color: muteOf(dark ? 'dark' : 'light'), marginTop: px(6), lineHeight: 1.3 });
      return { c, g };
    });
    // the connecting line (drawn in the wrap's coordinates)
    const svgNS = 'http://www.w3.org/2000/svg';
    const ww = wrap.offsetWidth, wh = wrap.offsetHeight;
    const svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('width', ww); svg.setAttribute('height', wh); Object.assign(svg.style, { position: 'absolute', left: 0, top: 0, zIndex: 1, overflow: 'visible' }); wrap.insertBefore(svg, wrap.firstChild);
    const pts = cards.map(({ c }) => [c.offsetLeft + c.offsetWidth / 2, c.offsetTop + c.offsetHeight / 2]);
    let d = \`M \${pts[0][0]} \${pts[0][1]}\`; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; d += vertical ? \` C \${x0 + N(420)} \${y0}, \${x1 - N(420)} \${y1}, \${x1} \${y1}\` : \` C \${x0} \${y0 + N(240)}, \${x1} \${y1 - N(240)}, \${x1} \${y1}\`; }
    const path = document.createElementNS(svgNS, 'path'); Object.entries({ d, fill: 'none', stroke: dark ? A_D : ACC, 'stroke-width': N(6), 'stroke-linecap': 'round' }).forEach(([k, v]) => path.setAttribute(k, v)); if (dark) path.style.filter = \`drop-shadow(0 0 \${N(10)}px \${A_D})\`; svg.appendChild(path);
    const len = path.getTotalLength(); path.setAttribute('stroke-dasharray', len); path.setAttribute('stroke-dashoffset', len);
    const span = Math.max(1.2, t1 - t0 - 1.6);
    tl.fromTo(path, { attr: { 'stroke-dashoffset': len } }, { attr: { 'stroke-dashoffset': 0 }, duration: span, ease: 'power1.inOut' }, t0 + 0.5);
    cards.forEach(({ c, g }, i) => {
      const a = t0 + 0.4 + (span * i) / Math.max(1, cards.length - 1) * 0.92;
      tl.fromTo(c, { opacity: 0, scale: 0.85, y: N(40), filter: blur(14) }, { opacity: 1, scale: 1, y: 0, filter: blur(0), duration: 0.8, ease: 'back.out(1.4)' }, a);
      tl.fromTo(g, { scale: 0.4, rotation: -20 }, { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(2.2)' }, a + 0.15);
      sfx(a, 'pop', 0.45);
    });
  };

  // GRID: the owner's photos pop into a tidy grid, then the grid tilts away in 3D
  B.grid = (s, o, t0, t1, bg) => {
    const urls = [].concat(o.urls || []).filter(Boolean).slice(0, 9);
    if (!urls.length) return;
    const cols = urls.length >= 7 ? 3 : 2, rows = Math.ceil(urls.length / cols);
    const cw = Math.min(W * 0.86, N(PORTRAIT ? 940 : 1100)) / cols - N(18);
    const persp = el('div', '', s, '', { perspective: N(2400) + 'px' });
    const g = el('div', '', persp, '', { display: 'grid', gridTemplateColumns: \`repeat(\${cols}, \${cw}px)\`, gap: px(22), transformStyle: 'preserve-3d' });
    const tiles = urls.map((u) => { const c = el('div', '', g, '', { width: cw + 'px', height: cw * (PORTRAIT && rows <= 2 ? 1.25 : 1) + 'px', borderRadius: px(34), overflow: 'hidden', boxShadow: shadow(0.9), background: '#ddd' }); const im = el('img', '', c, null, { width: '100%', height: '100%', objectFit: 'cover' }); im.src = u; return c; });
    const order = tiles.map((t, i) => [t, ((i * 7) % tiles.length)]).sort((a, b) => a[1] - b[1]);
    order.forEach(([t], k) => { const a = t0 + 0.15 + k * 0.09; tl.fromTo(t, { opacity: 0, scale: 0.4, z: -N(400), filter: blur(14) }, { opacity: 1, scale: 1, z: 0, filter: blur(0), duration: 0.8, ease: 'back.out(1.5)' }, a); });
    sfx(t0 + 0.2, 'pop', 0.5);
    tl.fromTo(g, { rotationX: 0, rotationZ: 0, scale: 1 }, { rotationX: 24, rotationZ: -8, scale: 0.92, duration: Math.max(0.6, t1 - t0 - 1.2), ease: 'sine.inOut', immediateRender: false }, t0 + 1.1);
    if (o.text) { const pill = el('div', 'pill', s, esc(o.text), { position: 'absolute', bottom: PORTRAIT ? '10%' : '7%', padding: \`\${N(26)}px \${N(48)}px\`, fontSize: px(48), fontWeight: 650, letterSpacing: '-0.025em', background: 'rgba(255,255,255,.92)', color: '#111', boxShadow: shadow(1), whiteSpace: 'nowrap', backdropFilter: 'blur(20px)' }); fitFont(pill, maxTextW()); tl.fromTo(pill, { y: N(120), opacity: 0, filter: blur(10) }, { y: 0, opacity: 1, filter: blur(0), duration: 0.8, ease: 'back.out(1.4)' }, t0 + 1.0); }
  };

  // STAT: a number card (only real numbers the owner gave)
  B.stat = (s, o, t0, t1, bg) => {
    if (o.layout === 'side') return statSide(s, o, t0, t1, bg);
    const card = el('div', '', s, '', { width: px(PORTRAIT ? 640 : 600), padding: px(56), borderRadius: px(64), background: \`linear-gradient(160deg, \${mix(ACC, '#000', 0.55)}, \${mix(ACC, '#000', 0.8)})\`, boxShadow: \`0 \${N(40)}px \${N(90)}px \${rgba(mix(ACC, '#000', 0.5), 0.45)}, inset 0 \${N(2)}px 0 rgba(255,255,255,.15)\`, color: '#fff', position: 'relative', overflow: 'hidden' });
    const od = odometer(card, o.value, 170, '#fff');
    el('div', '', card, esc(o.label || ''), { fontSize: px(52), fontWeight: 700, letterSpacing: '-0.03em', marginTop: px(8), color: mix(ACC, '#FFFFFF', 0.55) });
    if (o.sub) el('div', '', card, esc(o.sub), { fontSize: px(32), marginTop: px(6), color: 'rgba(255,255,255,.6)' });
    const cube = el('div', '', card, '', { position: 'absolute', right: px(-40), bottom: px(-40), width: px(230), height: px(230), borderRadius: px(40), background: \`linear-gradient(135deg, \${ACC}, \${mix(ACC, '#000', 0.4)})\`, transform: 'rotate(18deg)', opacity: 0.8 });
    tl.fromTo(card, { opacity: 0, scale: 0.7, rotation: -8, y: N(120), filter: blur(16) }, { opacity: 1, scale: 1, rotation: 0, y: 0, filter: blur(0), duration: 1.0, ease: 'back.out(1.5)' }, t0 + 0.1);
    tl.fromTo(cube, { rotation: -20, scale: 0.6 }, { rotation: 18, scale: 1, duration: 1.6, ease: 'expo.out' }, t0 + 0.2);
    od.play(t0 + 0.35); sfx(t0 + 0.15, 'whoosh', 0.4); sfx(t0 + 1.5, 'pop', 0.5);
    float(card, t0 + 1.2, t1, 14);
    if (o.lead) { const l = wordsRow(s, o.lead, 64, { weight: 600, accent: new Set([].concat(o.accent || [])), accColor: accOf(bg), bg }); l.row.style.marginTop = px(70); buildRow(l.row, l.items, t0 + 0.9, 0.13); }
  };

  // QUOTE: a customer's words with five stars (only when the owner gave a real review)
  B.quote = (s, o, t0, t1, bg) => {
    const w = Math.min(W * 0.86, N(900));
    const card = el('div', 'card', s, '', { width: w + 'px', padding: \`\${N(60)}px \${N(60)}px \${N(52)}px\` });
    if (bg !== 'light') Object.assign(card.style, { background: '#1C1C21', boxShadow: '0 0 0 1px rgba(255,255,255,.08)' });
    const stars = el('div', 'row', card, '', { justifyContent: 'flex-start', gap: px(10), marginBottom: px(30) });
    const st = [0, 1, 2, 3, 4].map(() => el('div', '', stars, \`<svg width="\${N(56)}" height="\${N(56)}" viewBox="0 0 24 24"><path d="\${G.star}" fill="#FFB400" stroke="#FFB400" stroke-width="1" stroke-linejoin="round"/></svg>\`, { display: 'grid' }));
    const q = el('div', '', card, '\u201C' + esc(o.text) + '\u201D', { fontSize: px(String(o.text).length > 90 ? 44 : 54), fontWeight: 600, letterSpacing: '-0.025em', lineHeight: 1.25, color: bg === 'light' ? '#111' : '#F5F5F7' });
    if (o.name) el('div', '', card, '\u2014 ' + esc(o.name), { fontSize: px(34), marginTop: px(28), color: '#8A8A93', fontWeight: 500 });
    tl.fromTo(card, { opacity: 0, y: N(120), scale: 0.92, filter: blur(16) }, { opacity: 1, y: 0, scale: 1, filter: blur(0), duration: 1.0, ease: 'back.out(1.25)' }, t0 + 0.1);
    st.forEach((x, i) => { tl.fromTo(x, { scale: 0, rotation: -60 }, { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2.5)' }, t0 + 0.6 + i * 0.09); });
    sfx(t0 + 0.6, 'chime', 0.4);
    tl.fromTo(q, { opacity: 0, filter: blur(8) }, { opacity: 1, filter: blur(0), duration: 0.9 }, t0 + 0.5);
    float(card, t0 + 1.2, t1, 10);
  };

  // ORBIT: the brand icon in the middle, strengths as glossy tiles flying in around it
  B.orbit = (s, o, t0, t1, bg) => {
    const items = [].concat(o.items || []).filter(Boolean).slice(0, 6);
    const box = el('div', '', s, '', { position: 'relative', width: px(900), height: px(900) });
    const ic = brandIcon(box, 260, { onBrand: bg === 'brand' }); Object.assign(ic.style, { position: 'absolute', left: '50%', top: '50%', margin: px(-130) + ' 0 0 ' + px(-130) });
    tl.fromTo(ic, { scale: 0.2, opacity: 0, filter: blur(14) }, { scale: 1, opacity: 1, filter: blur(0), duration: 0.9, ease: 'back.out(1.8)' }, t0 + 0.1);
    sfx(t0 + 0.15, 'pop', 0.7);
    const n = items.length;
    const nodes = items.map((it, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n + 0.35, rad = N(370);
      const [soft, deep] = PASTEL[i % PASTEL.length];
      const t = el('div', '', box, '', { position: 'absolute', left: '50%', top: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: px(14), transform: 'translate(-50%,-50%)' });
      el('div', 'squircle gloss', t, glyph(it.glyph || 'check', 64, '#fff', 2.2), { width: px(140), height: px(140), background: \`linear-gradient(160deg, \${mix(deep, '#fff', 0.2)}, \${deep})\`, boxShadow: \`0 \${N(16)}px \${N(30)}px \${rgba(deep, 0.35)}\` });
      if (it.t) el('div', '', t, esc(it.t), { fontSize: px(32), fontWeight: 650, color: inkOf(bg), whiteSpace: 'nowrap', letterSpacing: '-0.02em' });
      const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad;
      const a = t0 + 0.5 + i * 0.12;
      tl.fromTo(t, { x: x * 2.4, y: y * 2.4, opacity: 0, scale: 0.5, rotation: (i % 2 ? 1 : -1) * 40, filter: blur(16) }, { x, y, opacity: 1, scale: 1, rotation: 0, filter: blur(0), duration: 1.1, ease: 'expo.out' }, a);
      tl.to(t, { x: x * 1.07, y: y * 1.07 - N(10), duration: Math.max(0.5, t1 - a - 1.1), ease: 'sine.inOut' }, a + 1.1);
      return t;
    });
    sfx(t0 + 0.5, 'whoosh', 0.4);
    tl.fromTo(box, { rotation: -4 }, { rotation: 4, duration: Math.max(0.5, t1 - t0), ease: 'sine.inOut', immediateRender: false }, t0);
    void nodes;
  };

  // COUNTDOWN: 3, 2, 1, then the reveal word (launches and events)
  B.countdown = (s, o, t0, t1, bg) => {
    const nums = ['3', '2', '1'];
    const ringSvg = el('div', '', s, \`<svg width="\${N(560)}" height="\${N(560)}" viewBox="0 0 560 560"><circle cx="280" cy="280" r="250" fill="none" stroke="\${bg === 'light' ? '#E2E2E8' : '#26262C'}" stroke-width="10"/><circle class="arc" cx="280" cy="280" r="250" fill="none" stroke="\${accOf(bg)}" stroke-width="10" stroke-linecap="round" stroke-dasharray="1571" stroke-dashoffset="1571" transform="rotate(-90 280 280)"/></svg>\`, { position: 'absolute' });
    const per = clamp((t1 - t0 - 1.4) / 3, 0.38, 0.6);
    tl.fromTo(ringSvg.querySelector('.arc'), { attr: { 'stroke-dashoffset': 1571 } }, { attr: { 'stroke-dashoffset': 0 }, duration: per * 3, ease: 'none' }, t0 + 0.1);
    nums.forEach((n, i) => {
      const d = el('div', 'tnum', s, n, { position: 'absolute', fontSize: px(300), fontWeight: 750, letterSpacing: '-0.05em' }); dressText(d, bg);
      const a = t0 + 0.1 + i * per;
      tl.fromTo(d, { opacity: 0, scale: 1.6, filter: blur(20) }, { opacity: 1, scale: 1, filter: blur(0), duration: per * 0.6, ease: 'expo.out' }, a);
      tl.to(d, { opacity: 0, scale: 0.7, filter: blur(12), duration: per * 0.35, ease: 'power2.in' }, a + per * 0.65);
      sfx(a, 'tick', 0.6);
    });
    const ra = t0 + 0.1 + per * 3;
    tl.to(ringSvg, { scale: 2.4, opacity: 0, duration: 0.6, ease: 'power3.in' }, ra - 0.1);
    const word = el('div', '', s, esc(o.reveal || 'Now open'), { position: 'absolute', fontSize: px(150), fontWeight: 750, letterSpacing: '-0.05em', color: accOf(bg), whiteSpace: 'nowrap' }); dressText(word, bg); if (LOOK.text === 'outline') word.style.color = ACC;
    fitFont(word, maxTextW());
    tl.fromTo(word, { opacity: 0, scale: 0.6, filter: blur(20) }, { opacity: 1, scale: 1, filter: blur(0), duration: 0.8, ease: 'back.out(1.6)' }, ra);
    sfx(ra, 'impact', 0.7);
    if (o.sub) { const sub = el('div', '', s, esc(o.sub), { position: 'absolute', top: '58%', fontSize: px(46), fontWeight: 600, color: muteOf(bg), whiteSpace: 'nowrap' }); fitFont(sub, maxTextW()); tl.fromTo(sub, { opacity: 0, y: N(30) }, { opacity: 1, y: 0, duration: 0.7 }, ra + 0.35); }
  };

  // CALENDAR: an event card: the date tile flips in, then time and place
  B.calendar = (s, o, t0, t1, bg) => {
    const w = Math.min(W * 0.84, N(860));
    const card = el('div', 'card', s, '', { width: w + 'px', display: 'flex', gap: px(44), alignItems: 'center', padding: px(50), perspective: N(1200) + 'px' });
    if (bg !== 'light') Object.assign(card.style, { background: '#1C1C21', boxShadow: '0 0 0 1px rgba(255,255,255,.08)' });
    const tile = el('div', '', card, '', { width: px(220), flex: '0 0 auto', borderRadius: px(40), overflow: 'hidden', background: '#fff', boxShadow: shadow(0.8), textAlign: 'center' });
    el('div', '', tile, esc(String(o.month || '').toUpperCase().slice(0, 3)), { background: '#FF3B30', color: '#fff', fontSize: px(40), fontWeight: 700, padding: \`\${N(12)}px 0\`, letterSpacing: '0.06em' });
    el('div', 'tnum', tile, esc(o.day || ''), { fontSize: px(120), fontWeight: 700, letterSpacing: '-0.04em', color: '#111', padding: \`\${N(10)}px 0 \${N(18)}px\` });
    const tx = el('div', '', card, '', { minWidth: 0 });
    el('div', '', tx, esc(o.title || ''), { fontSize: px(52), fontWeight: 750, letterSpacing: '-0.03em', color: bg === 'light' ? '#111' : '#fff', lineHeight: 1.1 });
    const rowsI = [[o.time, 'clock'], [o.place, 'pin']].filter((x) => x[0]);
    const rs = rowsI.map(([t, gk]) => { const r = el('div', 'row', tx, '', { justifyContent: 'flex-start', gap: px(14), marginTop: px(16), fontSize: px(34), color: '#8A8A93', fontWeight: 500 }); el('div', '', r, glyph(gk, 36, '#8A8A93', 2.2), { display: 'grid' }); el('div', '', r, esc(t), { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }); return r; });
    tl.fromTo(card, { opacity: 0, y: N(120), scale: 0.92, filter: blur(16) }, { opacity: 1, y: 0, scale: 1, filter: blur(0), duration: 0.9, ease: 'back.out(1.25)' }, t0 + 0.1);
    tl.fromTo(tile, { rotationY: -100, opacity: 0 }, { rotationY: 0, opacity: 1, duration: 0.9, ease: 'back.out(1.4)' }, t0 + 0.45);
    sfx(t0 + 0.5, 'pop', 0.6);
    rs.forEach((r, i) => tl.fromTo(r, { opacity: 0, x: N(30) }, { opacity: 1, x: 0, duration: 0.6 }, t0 + 0.9 + i * 0.18));
    if (o.lead) { const l = wordsRow(s, o.lead, 80, { weight: 700, accent: new Set([].concat(o.accent || [])), accColor: accOf(bg), bg }); l.row.style.order = '-1'; l.row.style.marginBottom = px(70); buildRow(l.row, l.items, t0 + 0.05, 0.14); }
  };

  // CHAT: a WhatsApp-style chat; the customer asks, the business answers (typing dots first)
  B.chat = (s, o, t0, t1, bg) => {
    const msgs = [].concat(o.messages || []).filter((m) => m && m.text).slice(0, 4);
    const w = Math.min(W * 0.88, N(920));
    const phone = el('div', '', s, '', { width: w + 'px', borderRadius: px(56), overflow: 'hidden', background: '#EFE7DE', boxShadow: shadow(1.3) });
    const head = el('div', 'row', phone, '', { justifyContent: 'flex-start', gap: px(22), padding: \`\${N(30)}px \${N(34)}px\`, background: '#075E54', color: '#fff' });
    brandIcon(head, 84);
    const ht = el('div', '', head);
    el('div', '', ht, esc(D.brand), { fontSize: px(38), fontWeight: 650, letterSpacing: '-0.02em' });
    el('div', '', ht, 'online', { fontSize: px(27), opacity: 0.8 });
    const body = el('div', 'col', phone, '', { alignItems: 'stretch', gap: px(18), padding: \`\${N(34)}px \${N(30)}px \${N(44)}px\`, minHeight: px(560) });
    tl.fromTo(phone, { opacity: 0, y: N(160), scale: 0.92, filter: blur(16) }, { opacity: 1, y: 0, scale: 1, filter: blur(0), duration: 0.9, ease: 'back.out(1.2)' }, t0 + 0.05);
    const step = clamp((t1 - t0 - 1.4) / Math.max(1, msgs.length), 0.7, 1.3);
    msgs.forEach((m, i) => {
      const me = m.from === 'biz';
      const b = el('div', '', body, esc(m.text), { alignSelf: me ? 'flex-start' : 'flex-end', maxWidth: '80%', padding: \`\${N(22)}px \${N(28)}px\`, borderRadius: px(30), [me ? 'borderTopLeftRadius' : 'borderTopRightRadius']: px(8), background: me ? '#FFFFFF' : '#D9FDD3', color: '#111', fontSize: px(36), lineHeight: 1.3, boxShadow: \`0 \${N(2)}px \${N(3)}px rgba(0,0,0,.12)\`, transformOrigin: me ? '0% 100%' : '100% 100%' });
      const a = t0 + 0.7 + i * step;
      if (me) {   // typing dots first
        const dots = el('div', 'row', null, '', { alignSelf: 'flex-start', gap: px(10), padding: \`\${N(26)}px \${N(30)}px\`, borderRadius: px(30), background: '#fff', display: 'none' });
        body.insertBefore(dots, b);
        const ds = [0, 1, 2].map(() => el('div', '', dots, '', { width: px(16), height: px(16), borderRadius: '50%', background: '#9AA0A6' }));
        tl.set(b, { display: 'none' }, 0);
        tl.set(dots, { display: 'flex' }, a - 0.6);
        tl.fromTo(dots, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, immediateRender: false }, a - 0.6);
        ds.forEach((d, k) => tl.fromTo(d, { y: 0 }, { y: -N(10), duration: 0.18, yoyo: true, repeat: 1, ease: 'sine.inOut', immediateRender: false }, a - 0.5 + k * 0.1));
        tl.set(dots, { display: 'none' }, a);
        tl.set(b, { display: 'block' }, a);
      }
      tl.fromTo(b, { opacity: 0, scale: 0.5, y: N(30) }, { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'back.out(1.8)' }, a);
      sfx(a, me ? 'pop' : 'tick', 0.5);
    });
  };

  // ================================================================ ambience: depth behind each beat
  function ambience(wrap, bg, t0, t1, i, beat) {
    const amb = el('div', 'layer', wrap, '', { pointerEvents: 'none', overflow: 'hidden' });
    if (beat && ((beat.type === 'photos' && beat.layout) || (beat.type === 'words' && /^(split|layers|marquee|frame|columns)$/.test(beat.layout || '')))) return;   // a composed picture beat is its own world: the style's decoration would cut through its caption
    const dk = LOOK.deco;
    if (dk && DECO[dk] && (bg === LOOK.theme || DECO_ANYWHERE.has(dk))) { try { DECO[dk](amb, bg, t0, t1, i, beat); } catch (e) { console.error('deco ' + dk + ': ' + e.message); } }
    if (dk && dk !== 'none' && bg === 'light' && LOOK.theme === 'light') return;   // the style's own world replaces the default light sweep
    const dur = Math.max(0.6, t1 - t0 + 0.4);
    if (bg === 'brand') {
      // glossy 3D orbs drifting in depth (the brand colour, lit from the top left)
      const spots = PORTRAIT ? [[0.12, 0.16, 300, 0], [0.9, 0.3, 200, 6], [0.82, 0.86, 380, 0], [0.18, 0.78, 150, 8]] : [[0.1, 0.25, 260, 0], [0.92, 0.2, 180, 6], [0.86, 0.85, 320, 0], [0.2, 0.86, 140, 8]];
      spots.forEach(([x, y, size, b], k) => {
        const sz = N(size);
        const o = el('div', '', amb, '', { position: 'absolute', left: x * W - sz / 2 + 'px', top: y * H - sz / 2 + 'px', width: sz + 'px', height: sz + 'px', borderRadius: '50%', background: \`radial-gradient(circle at 32% 28%, rgba(255,255,255,.75) 0%, \${mix(ACC, '#FFFFFF', 0.35)} 16%, \${ACC} 48%, \${mix(ACC, '#000000', 0.45)} 100%)\`, boxShadow: \`0 \${N(40)}px \${N(80)}px \${rgba(mix(ACC, '#000', 0.6), 0.35)}\`, filter: b ? blur(b) : 'none', opacity: b ? 0.7 : 0.95 });
        const dir = k % 2 ? -1 : 1;
        tl.fromTo(o, { y: N(80) * dir, x: N(30) * dir, scale: 0.6, rotation: 0 }, { y: -N(90) * dir, x: -N(30) * dir, scale: 1, rotation: 40 * dir, duration: dur, ease: 'sine.out', immediateRender: false }, Math.max(0, t0 - 0.2));
      });
    } else if (bg === 'dark') {
      // a soft light from above and a faint haze of the brand colour below
      const cone = el('div', '', amb, '', { position: 'absolute', left: '50%', top: '-20%', width: W * 1.4 + 'px', height: H * 0.9 + 'px', marginLeft: -W * 0.7 + 'px', background: 'radial-gradient(ellipse 50% 60% at 50% 0%, rgba(255,255,255,.10), transparent 70%)' });
      const haze = el('div', '', amb, '', { position: 'absolute', left: '50%', bottom: '-30%', width: W * 1.2 + 'px', height: H * 0.6 + 'px', marginLeft: -W * 0.6 + 'px', background: \`radial-gradient(ellipse 50% 50% at 50% 50%, \${rgba(ACC, 0.16)}, transparent 70%)\` });
      tl.fromTo(cone, { x: -N(60) }, { x: N(60), duration: dur, ease: 'sine.inOut', immediateRender: false }, Math.max(0, t0 - 0.2));
      tl.fromTo(haze, { opacity: 0.6, scale: 0.9 }, { opacity: 1, scale: 1.1, duration: dur, ease: 'sine.inOut', immediateRender: false }, Math.max(0, t0 - 0.2));
    } else {
      // light: a slow sweep of light across the floor
      const sweep = el('div', '', amb, '', { position: 'absolute', left: 0, top: 0, width: '60%', height: '100%', background: 'linear-gradient(100deg, transparent 0%, rgba(255,255,255,.55) 50%, transparent 100%)', opacity: 0.6 });
      tl.fromTo(sweep, { xPercent: -120 }, { xPercent: 220, duration: dur * 1.2, ease: 'none', immediateRender: false }, Math.max(0, t0 - 0.2));
      if (i % 3 === 1) { const tint = el('div', '', amb, '', { position: 'absolute', right: '-20%', top: '-15%', width: W * 0.9 + 'px', height: W * 0.9 + 'px', borderRadius: '50%', background: \`radial-gradient(circle, \${rgba(ACC, 0.09)}, transparent 65%)\` }); tl.fromTo(tint, { x: 0, y: 0 }, { x: -N(80), y: N(60), duration: dur, ease: 'sine.inOut', immediateRender: false }, Math.max(0, t0 - 0.2)); }
    }
  }

  // ================================================================ DECO: each style's own animated world behind the beats
  const DECO = {};
  const dlay = (amb, css) => el('div', '', amb, '', Object.assign({ position: 'absolute', pointerEvents: 'none' }, css));
  const life = (t0, t1) => Math.max(0.6, t1 - t0 + 0.5);
  DECO.sunburst = (amb, bg, t0, t1) => {
    const S = Math.max(W, H) * 2.4;
    const r = dlay(amb, { left: '50%', top: '46%', width: S + 'px', height: S + 'px', marginLeft: -S / 2 + 'px', marginTop: -S / 2 + 'px', background: \`repeating-conic-gradient(from 0deg, \${rgba(bg === 'light' ? A_L : A2, bg === 'brand' ? 0.16 : 0.13)} 0deg 7deg, transparent 7deg 18deg)\`, WebkitMaskImage: 'radial-gradient(circle, #000 0%, transparent 42%)', maskImage: 'radial-gradient(circle, #000 0%, transparent 42%)' });
    tl.fromTo(r, { rotation: 0, scale: 0.9 }, { rotation: 28, scale: 1.05, duration: life(t0, t1), ease: 'none', immediateRender: false }, Math.max(0, t0 - 0.2));
  };
  DECO.golddust = (amb, bg, t0, t1) => {
    const gold = bg === 'light' ? A_L : mix(ACC, '#FFFFFF', 0.2);
    for (let k = 0; k < 30; k++) {
      const sz = N(R(3, 10)), x = R(0, W), y = R(H * 0.1, H * 1.05);
      const p = dlay(amb, { left: x + 'px', top: y + 'px', width: sz + 'px', height: sz + 'px', borderRadius: '50%', background: gold, boxShadow: \`0 0 \${N(12)}px \${rgba(gold, 0.9)}\` });
      tl.fromTo(p, { y: 0, opacity: 0 }, { y: -N(R(160, 520)), opacity: R(0.35, 0.95), duration: life(t0, t1), ease: 'sine.out', immediateRender: false }, Math.max(0, t0 - 0.2));
    }
    const fr = dlay(amb, { left: '5%', right: '5%', top: PORTRAIT ? '4%' : '6%', bottom: PORTRAIT ? '4%' : '6%', border: \`\${N(2)}px solid \${rgba(gold, 0.35)}\`, borderRadius: px(6) });
    tl.fromTo(fr, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 1.2, ease: 'power2.out', immediateRender: false }, t0);
  };
  DECO.dotgrid = (amb, bg, t0, t1) => {
    const d = dlay(amb, { inset: '-10%', backgroundImage: \`radial-gradient(\${bg === 'light' ? 'rgba(17,17,20,.13)' : 'rgba(255,255,255,.12)'} \${N(2.4)}px, transparent \${N(3)}px)\`, backgroundSize: \`\${N(48)}px \${N(48)}px\`, WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 50%, #000, transparent)', maskImage: 'radial-gradient(ellipse 70% 60% at 50% 50%, #000, transparent)' });
    tl.fromTo(d, { x: 0, y: 0 }, { x: -N(48), y: -N(96), duration: life(t0, t1), ease: 'none', immediateRender: false }, Math.max(0, t0 - 0.2));
  };
  DECO.neongrid = (amb, bg, t0, t1) => {
    if (bg === 'light') return DECO.dotgrid(amb, bg, t0, t1);
    const c = bg === 'brand' ? '#FFFFFF' : A_D;
    const g = dlay(amb, { left: '-50%', right: '-50%', bottom: '-4%', height: '46%', transform: \`perspective(\${N(700)}px) rotateX(66deg)\`, transformOrigin: '50% 100%', backgroundImage: \`linear-gradient(\${rgba(c, 0.55)} \${N(3)}px, transparent \${N(3)}px), linear-gradient(90deg, \${rgba(c, 0.55)} \${N(3)}px, transparent \${N(3)}px)\`, backgroundSize: \`\${N(120)}px \${N(120)}px\`, WebkitMaskImage: 'linear-gradient(to top, #000 25%, transparent 92%)', maskImage: 'linear-gradient(to top, #000 25%, transparent 92%)' });
    tl.fromTo(g, { backgroundPosition: '0px 0px' }, { backgroundPosition: \`0px \${N(120) * 4}px\`, duration: life(t0, t1), ease: 'none', immediateRender: false }, Math.max(0, t0 - 0.2));
    dlay(amb, { left: 0, right: 0, top: '52%', height: px(4), background: \`linear-gradient(90deg, transparent, \${rgba(c, 0.9)}, transparent)\`, boxShadow: \`0 0 \${N(30)}px \${N(6)}px \${rgba(c, 0.45)}\` });
    dlay(amb, { inset: 0, backgroundImage: \`repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 \${N(2)}px, transparent \${N(2)}px \${N(6)}px)\` });
    const sun = dlay(amb, { left: '50%', top: '30%', width: px(520), height: px(520), marginLeft: px(-260), borderRadius: '50%', background: \`linear-gradient(180deg, \${A2}, \${ACC})\`, opacity: 0.22, WebkitMaskImage: \`repeating-linear-gradient(180deg, #000 0 \${N(26)}px, transparent \${N(26)}px \${N(34)}px)\`, maskImage: \`repeating-linear-gradient(180deg, #000 0 \${N(26)}px, transparent \${N(26)}px \${N(34)}px)\` });
    tl.fromTo(sun, { y: N(40) }, { y: -N(30), duration: life(t0, t1), ease: 'sine.inOut', immediateRender: false }, Math.max(0, t0 - 0.2));
  };
  DECO.tape = (amb, bg, t0, t1, i, beat) => {
    const word = (String(D.brand || 'NEW DROP').toUpperCase() + '  \u2726  ').repeat(10);
    [[PORTRAIT ? 0.1 : 0.12, -7, 1], [PORTRAIT ? 0.88 : 0.86, 6, -1]].filter((_, k) => !(k === 1 && beat && beat.type === 'end')).forEach(([y, rot, dir]) => {   // the closing card keeps its contact line clear of the lower band
     
      const band = dlay(amb, { left: '-30%', width: '160%', top: y * H + 'px', height: px(92), marginTop: px(-46), background: ACC, color: lum(ACC) > 0.45 ? '#0A0A0A' : '#FFFFFF', fontFamily: DISPLAY, fontWeight: DW, fontSize: px(52), lineHeight: N(92) + 'px', whiteSpace: 'nowrap', overflow: 'hidden', transform: \`rotate(\${rot}deg)\`, boxShadow: \`0 \${N(14)}px \${N(30)}px rgba(0,0,0,.35)\` });
      const inner = el('div', '', band, esc(word), { display: 'inline-block', letterSpacing: '0.02em' });
      tl.fromTo(inner, { x: dir > 0 ? 0 : -N(900) }, { x: dir > 0 ? -N(900) : 0, duration: life(t0, t1), ease: 'none', immediateRender: false }, Math.max(0, t0 - 0.2));
    });
    dlay(amb, { inset: 0, backgroundImage: \`radial-gradient(\${rgba(ACC, 0.10)} \${N(3)}px, transparent \${N(3.5)}px)\`, backgroundSize: \`\${N(18)}px \${N(18)}px\`, WebkitMaskImage: 'linear-gradient(135deg, #000, transparent 45%)', maskImage: 'linear-gradient(135deg, #000, transparent 45%)' });
  };
  DECO.confetti = (amb, bg, t0, t1) => {
    const cols = [ACC, A2, '#FFFFFF', mix(ACC, A2, 0.5), '#FFD447'];
    for (let k = 0; k < 34; k++) {
      const w = N(R(10, 18)), h = N(R(18, 34)), x = R(-0.05, 1.05) * W;
      const c = dlay(amb, { left: x + 'px', top: '-6%', width: w + 'px', height: h + 'px', background: cols[k % cols.length], borderRadius: px(3), opacity: 0.9 });
      const d = life(t0, t1);
      tl.fromTo(c, { y: -N(R(0, 900)), rotation: R(-180, 180), x: 0 }, { y: H * R(0.7, 1.15), rotation: R(-540, 540), x: N(R(-120, 120)), duration: d, ease: 'none', immediateRender: false }, Math.max(0, t0 - 0.2));
    }
  };
  DECO.bubbles = (amb, bg, t0, t1) => {
    for (let k = 0; k < 16; k++) {
      const sz = N(R(40, 170)), x = R(0, W), c = k % 2 ? A2 : ACC;
      const b = dlay(amb, { left: x - sz / 2 + 'px', top: H * R(0.55, 1.1) + 'px', width: sz + 'px', height: sz + 'px', borderRadius: '50%', background: \`radial-gradient(circle at 32% 30%, rgba(255,255,255,.85) 0 12%, \${rgba(c, bg === 'light' ? 0.28 : 0.35)} 13% 62%, \${rgba(c, 0.08)} 100%)\` });
      tl.fromTo(b, { y: 0, x: 0, scale: 0.6 }, { y: -H * R(0.4, 0.9), x: N(R(-60, 60)), scale: 1, duration: life(t0, t1), ease: 'sine.out', immediateRender: false }, Math.max(0, t0 - 0.2));
    }
  };
  DECO.orbits = (amb, bg, t0, t1) => {
    const c = bg === 'light' ? A_L : A_D;
    [[1.05, 0.42, 12], [0.8, 0.3, -18], [1.35, 0.55, 8]].forEach(([s1, s2, rot], k) => {
      const w = W * s1 * (PORTRAIT ? 1.3 : 0.8), h = w * s2;
      const ring = dlay(amb, { left: '50%', top: '48%', width: w + 'px', height: h + 'px', marginLeft: -w / 2 + 'px', marginTop: -h / 2 + 'px', border: \`\${N(2)}px solid \${rgba(c, 0.28)}\`, borderRadius: '50%' });
      const dot = el('div', '', ring, '', { position: 'absolute', left: '50%', top: px(-9), width: px(16), height: px(16), marginLeft: px(-8), borderRadius: '50%', background: k === 1 ? A2 : c, boxShadow: \`0 0 \${N(18)}px \${k === 1 ? A2 : c}\` });
      void dot;
      tl.fromTo(ring, { rotation: rot }, { rotation: rot + (k % 2 ? -1 : 1) * 70, duration: life(t0, t1), ease: 'none', immediateRender: false }, Math.max(0, t0 - 0.2));
    });
    const mesh = dlay(amb, { left: '-20%', top: '-10%', width: '140%', height: '70%', background: \`radial-gradient(40% 50% at 30% 40%, \${rgba(ACC, 0.22)}, transparent 70%), radial-gradient(35% 45% at 75% 60%, \${rgba(A2, 0.18)}, transparent 70%)\` });
    tl.fromTo(mesh, { x: -N(60) }, { x: N(60), duration: life(t0, t1), ease: 'sine.inOut', immediateRender: false }, Math.max(0, t0 - 0.2));
  };
  DECO.beams = (amb, bg, t0, t1) => {
    const c = bg === 'light' ? rgba(ACC, 0.16) : 'rgba(255,240,200,.13)';
    for (let k = 0; k < 6; k++) {
      const b = dlay(amb, { left: '50%', top: '-12%', width: px(R(120, 220)), height: H * 1.3 + 'px', marginLeft: px(-80), background: \`linear-gradient(180deg, \${c}, transparent 85%)\`, transformOrigin: '50% 0%', filter: blur(6) });
      const a0 = -46 + k * 18 + R(-4, 4);
      tl.fromTo(b, { rotation: a0 }, { rotation: a0 + (k % 2 ? 6 : -6), duration: life(t0, t1), ease: 'sine.inOut', immediateRender: false }, Math.max(0, t0 - 0.2));
    }
    for (let k = 0; k < 10; k++) {
      const sp = dlay(amb, { left: R(0.05, 0.95) * W + 'px', top: R(0.08, 0.9) * H + 'px', width: px(26), height: px(26), background: \`conic-gradient(from 45deg, transparent 0 22%, \${ACC} 24% 26%, transparent 28% 47%, \${ACC} 49% 51%, transparent 53% 72%, \${ACC} 74% 76%, transparent 78% 97%, \${ACC} 99%)\`, borderRadius: '50%', WebkitMaskImage: 'radial-gradient(circle, #000 0 30%, transparent 70%)', maskImage: 'radial-gradient(circle, #000 0 30%, transparent 70%)' });
      tl.fromTo(sp, { scale: 0, opacity: 0, rotation: 0 }, { scale: R(0.8, 1.6), opacity: 1, rotation: 90, duration: 0.8, yoyo: true, repeat: Math.max(1, Math.floor(life(t0, t1) / 0.8) - 1), ease: 'sine.inOut', immediateRender: false }, t0 + R(0, 0.8));
    }
  };
  DECO.petals = (amb, bg, t0, t1) => {
    for (let k = 0; k < 14; k++) {
      const sz = N(R(34, 90)), c = k % 3 ? A2 : ACC;
      const p = dlay(amb, { left: R(-0.1, 1) * W + 'px', top: R(-0.1, 0.9) * H + 'px', width: sz + 'px', height: sz * 0.7 + 'px', borderRadius: '70% 0 70% 0', background: \`linear-gradient(135deg, \${rgba(c, bg === 'light' ? 0.45 : 0.35)}, \${rgba(c, 0.1)})\` });
      tl.fromTo(p, { x: 0, y: 0, rotation: R(0, 90) }, { x: N(R(80, 220)), y: N(R(120, 360)), rotation: R(120, 300), duration: life(t0, t1), ease: 'sine.inOut', immediateRender: false }, Math.max(0, t0 - 0.2));
    }
  };
  DECO.halftone = (amb, bg, t0, t1) => {
    DECO.sunburst(amb, bg, t0, t1);
    const h = dlay(amb, { right: '-15%', bottom: '-10%', width: W * 0.9 + 'px', height: W * 0.9 + 'px', backgroundImage: \`radial-gradient(\${bg === 'light' ? 'rgba(17,17,17,.35)' : rgba(A2, 0.4)} \${N(7)}px, transparent \${N(8)}px)\`, backgroundSize: \`\${N(26)}px \${N(26)}px\`, WebkitMaskImage: 'radial-gradient(circle at 70% 70%, #000 0%, transparent 65%)', maskImage: 'radial-gradient(circle at 70% 70%, #000 0%, transparent 65%)' });
    tl.fromTo(h, { scale: 0.9 }, { scale: 1.08, duration: life(t0, t1), ease: 'sine.inOut', immediateRender: false }, Math.max(0, t0 - 0.2));
  };
  DECO.speed = (amb, bg, t0, t1) => {
    const d = life(t0, t1);
    for (let k = 0; k < 18; k++) {
      const len = N(R(220, 640)), y = R(0.04, 0.96) * H;
      const l = dlay(amb, { left: 0, top: y + 'px', width: len + 'px', height: px(R(2, 5)), background: \`linear-gradient(90deg, transparent, \${k % 4 ? (bg === 'light' ? 'rgba(17,17,17,.25)' : 'rgba(255,255,255,.35)') : ACC})\` });
      const per = R(0.45, 0.9);
      tl.fromTo(l, { x: W + N(100) }, { x: -len - N(100), duration: per, repeat: Math.max(0, Math.floor(d / per) - 1), ease: 'none', immediateRender: false }, Math.max(0, t0 - 0.2) + R(0, per));
    }
    [[0.12, -1], [0.82, 1]].forEach(([y, dir]) => {
      const sl = dlay(amb, { left: '-10%', width: '120%', top: y * H + 'px', height: px(60), background: ACC, transform: 'skewY(-6deg)', opacity: 0.9 });
      tl.fromTo(sl, { xPercent: dir * 110 }, { xPercent: 0, duration: 0.5, ease: 'expo.out', immediateRender: false }, t0 - 0.05);
    });
  };
  DECO.blueprint = (amb, bg, t0, t1) => {
    const c = bg === 'light' ? 'rgba(17,40,80,.10)' : rgba(A2, 0.14);
    const g = dlay(amb, { inset: '-5%', backgroundImage: \`linear-gradient(\${c} 1px, transparent 1px), linear-gradient(90deg, \${c} 1px, transparent 1px), linear-gradient(\${c} 2px, transparent 2px), linear-gradient(90deg, \${c} 2px, transparent 2px)\`, backgroundSize: \`\${N(40)}px \${N(40)}px, \${N(40)}px \${N(40)}px, \${N(200)}px \${N(200)}px, \${N(200)}px \${N(200)}px\`, WebkitMaskImage: 'radial-gradient(ellipse 75% 65% at 50% 50%, #000, transparent)', maskImage: 'radial-gradient(ellipse 75% 65% at 50% 50%, #000, transparent)' });
    tl.fromTo(g, { scale: 1.06 }, { scale: 1, duration: life(t0, t1), ease: 'sine.out', immediateRender: false }, Math.max(0, t0 - 0.2));
    const sq = dlay(amb, { left: '50%', top: '48%', width: px(700), height: px(700), marginLeft: px(-350), marginTop: px(-350), border: \`\${N(2)}px solid \${rgba(ACC, 0.35)}\` });
    tl.fromTo(sq, { rotation: 45, scale: 0.6, opacity: 0 }, { rotation: 45 + 30, scale: 1, opacity: 1, duration: life(t0, t1), ease: 'power2.out', immediateRender: false }, Math.max(0, t0 - 0.2));
    [[0.08, 0.06], [0.92, 0.06], [0.08, 0.94], [0.92, 0.94]].forEach(([x, y]) => { dlay(amb, { left: x * W - N(24) + 'px', top: y * H - N(24) + 'px', width: px(48), height: px(48), borderLeft: x < 0.5 ? \`\${N(3)}px solid \${rgba(ACC, 0.6)}\` : 'none', borderRight: x > 0.5 ? \`\${N(3)}px solid \${rgba(ACC, 0.6)}\` : 'none', borderTop: y < 0.5 ? \`\${N(3)}px solid \${rgba(ACC, 0.6)}\` : 'none', borderBottom: y > 0.5 ? \`\${N(3)}px solid \${rgba(ACC, 0.6)}\` : 'none' }); });
  };
  DECO.paper = (amb, bg, t0, t1, i) => {
    if (bg !== 'light') return;
    dlay(amb, { inset: 0, opacity: 0.5, backgroundImage: "url(\\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3'/><feColorMatrix values='0 0 0 0 0.4  0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 .18 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\\")" });
    // thin rules top and bottom frame the page; no ghost numeral and no tiny footer (they said nothing and cost legibility)
    dlay(amb, { left: '6%', right: '6%', top: PORTRAIT ? '9%' : '10%', height: px(4), background: '#111' });
    dlay(amb, { left: '6%', right: '6%', bottom: PORTRAIT ? '9%' : '10%', height: px(2), background: '#111' });
  };
  DECO.kente = (amb, bg, t0, t1) => {
    const green = '#1F8A3B';
    [[0, 1], [1, -1]].forEach(([bottom, dir]) => {
      const band = dlay(amb, { left: '-20%', width: '140%', [bottom ? 'bottom' : 'top']: 0, height: px(PORTRAIT ? 120 : 90), backgroundImage: \`repeating-linear-gradient(90deg, \${ACC} 0 \${N(60)}px, \${A2} \${N(60)}px \${N(84)}px, #111 \${N(84)}px \${N(100)}px, \${green} \${N(100)}px \${N(150)}px, #111 \${N(150)}px \${N(166)}px), repeating-linear-gradient(0deg, rgba(0,0,0,.25) 0 \${N(6)}px, transparent \${N(6)}px \${N(18)}px)\`, backgroundBlendMode: 'multiply', opacity: bg === 'light' ? 0.85 : 0.9, boxShadow: \`0 0 \${N(30)}px rgba(0,0,0,.35)\` });
      tl.fromTo(band, { x: 0 }, { x: dir * N(166) * 2, duration: life(t0, t1), ease: 'none', immediateRender: false }, Math.max(0, t0 - 0.2));
    });
  };
  DECO.waves = (amb, bg, t0, t1) => {
    const svgNS = 'http://www.w3.org/2000/svg';
    [[0.86, ACC, 0.22, 1], [0.9, A2, 0.25, -1], [0.94, ACC, 0.35, 1]].forEach(([y, c, a, dir], k) => {
      const ww = W * 2.2, amp = N(28 + k * 8), wl = N(320 + k * 60);
      const svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('width', ww); svg.setAttribute('height', H * (1 - y) + amp * 2);
      Object.assign(svg.style, { position: 'absolute', left: 0, top: H * y - amp + 'px', pointerEvents: 'none' });
      let d = \`M0 \${amp}\`; for (let x = 0; x <= ww; x += wl / 2) d += \` Q \${x + wl / 4} \${(x / (wl / 2)) % 2 ? amp * 2 : 0}, \${x + wl / 2} \${amp}\`;
      d += \` L \${ww} \${H} L 0 \${H} Z\`;
      const p = document.createElementNS(svgNS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', rgba(c, a)); svg.appendChild(p); amb.appendChild(svg);
      tl.fromTo(svg, { x: dir > 0 ? 0 : -wl * 2 }, { x: dir > 0 ? -wl * 2 : 0, duration: life(t0, t1), ease: 'none', immediateRender: false }, Math.max(0, t0 - 0.2));
    });
  };
  DECO.glow = (amb, bg, t0, t1) => {
    [[0.2, 0.25, 900, ACC], [0.85, 0.7, 1000, A2], [0.5, 0.95, 800, ACC]].forEach(([x, y, size, c], k) => {
      const sz = N(size);
      const o = dlay(amb, { left: x * W - sz / 2 + 'px', top: y * H - sz / 2 + 'px', width: sz + 'px', height: sz + 'px', borderRadius: '50%', background: \`radial-gradient(circle, \${rgba(c, bg === 'light' ? 0.18 : 0.28)}, transparent 65%)\` });
      tl.fromTo(o, { x: 0, y: 0, scale: 0.9 }, { x: N(k % 2 ? -120 : 120), y: N(k ? -80 : 80), scale: 1.15, duration: life(t0, t1), ease: 'sine.inOut', immediateRender: false }, Math.max(0, t0 - 0.2));
    });
  };
  DECO.ribbon = (amb, bg, t0, t1) => {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('width', W); svg.setAttribute('height', H);
    Object.assign(svg.style, { position: 'absolute', left: 0, top: 0, pointerEvents: 'none' });
    const id = 'rg' + Math.floor(rnd() * 1e6);
    svg.innerHTML = \`<defs><linearGradient id="\${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="\${ACC}"/><stop offset="1" stop-color="\${A2}"/></linearGradient></defs>\`;
    const p = document.createElementNS(svgNS, 'path');
    p.setAttribute('d', \`M \${-W * 0.2} \${H * 0.82} C \${W * 0.25} \${H * 0.5}, \${W * 0.55} \${H * 1.02}, \${W * 1.2} \${H * 0.62}\`);
    Object.entries({ fill: 'none', stroke: \`url(#\${id})\`, 'stroke-width': N(PORTRAIT ? 120 : 90), 'stroke-linecap': 'round', opacity: bg === 'light' ? 0.9 : 0.75 }).forEach(([k, v]) => p.setAttribute(k, v));
    svg.appendChild(p); amb.appendChild(svg);
    const len = p.getTotalLength(); p.setAttribute('stroke-dasharray', len);
    tl.fromTo(p, { attr: { 'stroke-dashoffset': len } }, { attr: { 'stroke-dashoffset': 0 }, duration: 1.2, ease: 'expo.out', immediateRender: false }, t0 - 0.1);
    tl.fromTo(svg, { y: N(30) }, { y: -N(30), duration: life(t0, t1), ease: 'sine.inOut', immediateRender: false }, Math.max(0, t0 - 0.2));
  };
  DECO.pulse = (amb, bg, t0, t1) => {
    const d = life(t0, t1);
    for (let k = 0; k < 3; k++) {
      const r = dlay(amb, { left: '50%', top: '50%', width: px(700), height: px(700), marginLeft: px(-350), marginTop: px(-350), borderRadius: '50%', border: \`\${N(3)}px solid \${rgba(ACC, 0.35)}\` });
      tl.fromTo(r, { scale: 0.3, opacity: 0.9 }, { scale: 2.2, opacity: 0, duration: 2.4, repeat: Math.max(0, Math.floor(d / 2.4)), ease: 'power1.out', immediateRender: false }, Math.max(0, t0 - 0.2) + k * 0.8);
    }
  };
  DECO.spot = (amb, bg, t0, t1) => {
    if (bg === 'light') return;
    const sp = dlay(amb, { left: '50%', top: '40%', width: W * 1.3 + 'px', height: W * 1.3 + 'px', marginLeft: -W * 0.65 + 'px', marginTop: -W * 0.65 + 'px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,.09), transparent 62%)' });
    tl.fromTo(sp, { x: -N(120) }, { x: N(120), duration: life(t0, t1), ease: 'sine.inOut', immediateRender: false }, Math.max(0, t0 - 0.2));
  };
  // which decos also play on the brand-colour and the contrast stages
  const DECO_ANYWHERE = new Set(['sunburst', 'golddust', 'confetti', 'bubbles', 'petals', 'beams', 'speed', 'halftone', 'tape', 'kente', 'pulse']);

  // ================================================================ timeline
  function build() {
    const beats = (D.beats || []).filter((b) => B[b.type]);
    let t = 0; let prevOut = null; let prevBg = null;
    const total = beats.reduce((a, b) => a + b.dur, 0);
    beats.forEach((b, i) => {
      const t0 = t, t1 = t + b.dur, last = i === beats.length - 1;
      const bg = ['light', 'dark', 'brand'].includes(b.bg) ? b.bg : 'light';
      // backgrounds crossfade
      if (prevBg !== bg) {
        Object.entries(BGS).forEach(([k, L]) => {
          if (prevBg === null) gsap.set(L, { opacity: k === bg ? 1 : 0 });
          else if (k === bg || k === prevBg) tl.fromTo(L, { opacity: k === prevBg ? 1 : 0 }, { opacity: k === bg ? 1 : 0, duration: 0.28, ease: 'power2.inOut', immediateRender: false }, Math.max(0, t0 - 0.2));
        });
        prevBg = bg;
      }
      const wrap = el('div', 'beat ink-' + bg, world);
      wrap.style.color = inkOf(bg);
      try { ambience(wrap, bg, t0, t1, i, b); } catch (e) { console.error('ambience failed: ' + e.message); }
      const camEl = el('div', 'beat', wrap); camEl.style.visibility = 'inherit';
      // quiet transitions are true cross-fades: the next beat starts arriving while the last one is still leaving, so the stage never dips to empty
      const quietIn = prevOut === 'wipe' || prevOut === 'dissolve';
      const lead = prevOut === 'dissolve' ? 0.42 : prevOut === 'wipe' ? 0.32 : prevOut === 'fade' ? 0.3 : 0.12;
      const inLead = (quietIn || prevOut === 'fade') ? lead : 0;   // the beat's own entrance starts this much early, under the last beat's exit
      tl.set(wrap, { visibility: 'visible' }, Math.max(0, t0 - lead));
      // incoming move matches the previous beat's exit
      if (prevOut === 'wipe') tl.fromTo(wrap, { x: W * 0.05, opacity: 0 }, { x: 0, opacity: 1, duration: 0.62, ease: MP.ease, immediateRender: false }, Math.max(0, t0 - 0.3));
      else if (prevOut === 'dissolve') tl.fromTo(wrap, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'sine.inOut', immediateRender: false }, Math.max(0, t0 - 0.4));
      else if (prevOut === 'fade') tl.fromTo(wrap, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out', immediateRender: false }, Math.max(0, t0 - 0.3));
      else if (prevOut === 'whip') tl.fromTo(wrap, { x: W * 0.55, filter: blur(26) }, { x: 0, filter: blur(0), duration: 0.55, ease: 'expo.out', immediateRender: false }, t0 - 0.1);
      else if (prevOut === 'zoom') tl.fromTo(wrap, { scale: 0.72, opacity: 0, filter: blur(16) }, { scale: 1, opacity: 1, filter: blur(0), duration: 0.6, ease: 'expo.out', immediateRender: false }, t0 - 0.12);
      else if (prevOut === 'drop') tl.fromTo(wrap, { y: -H * 0.35, filter: blur(22) }, { y: 0, filter: blur(0), duration: 0.6, ease: 'expo.out', immediateRender: false }, t0 - 0.1);
      else if (prevOut === 'rise') tl.fromTo(wrap, { y: H * 0.35, filter: blur(22) }, { y: 0, filter: blur(0), duration: 0.6, ease: 'expo.out', immediateRender: false }, t0 - 0.1);
      // the camera breathes
      // a personality sets how far the camera pushes and whether it also drifts sideways (alternating direction beat to beat)
      const push = b.push == null ? MP.push : b.push;
      const drift = MP.drift ? W * MP.drift * (i % 2 ? -1 : 1) : 0;
      tl.fromTo(camEl, { scale: 1, x: 0 }, { scale: 1 + push, x: drift, duration: b.dur, ease: MP.id === 'kinetic' ? 'sine.inOut' : 'none', immediateRender: false }, t0);
      // how the whole composition arrives (kinetic beats animate their own parts, so they add nothing)
      if (MP.enter === 'fade') { if (!quietIn) tl.fromTo(camEl, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'sine.out', immediateRender: false }, t0 + 0.02); }   // after a cross-fade the beat has already arrived
      else if (MP.enter === 'settle') tl.fromTo(camEl, { opacity: quietIn ? 1 : 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'power2.out', immediateRender: false }, quietIn ? Math.max(0, t0 - 0.3) : t0 + 0.02);
      else if (MP.enter === 'mask') tl.fromTo(camEl, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'power3.inOut', immediateRender: false, onComplete() { camEl.style.clipPath = 'none'; } }, quietIn ? Math.max(0, t0 - 0.25) : t0 + 0.02);
      try { B[b.type](camEl, b, Math.max(0, t0 - inLead), t1, bg); } catch (e) { console.error('beat ' + b.type + ' failed: ' + e.message); }
      // the exit
      let out = last ? 'hold' : (b.out || 'push');
      if (!last && MP.id !== 'kinetic' && out !== 'wipe' && out !== 'dissolve') out = MP.outs[out] || MP.outs._ || out;
      const ot = t1 - 0.3;
      if (out === 'push') tl.to(wrap, { scale: 1.14, opacity: 0, filter: blur(18), duration: 0.32, ease: 'power2.in' }, ot);
      else if (out === 'whip') { tl.to(wrap, { x: -W * 0.6, filter: blur(26), duration: 0.32, ease: 'power3.in' }, ot); sfx(ot, 'whoosh', 0.5); }
      else if (out === 'zoom') { tl.to(wrap, { scale: 2.8, opacity: 0, filter: blur(14), duration: 0.38, ease: 'power3.in' }, ot - 0.06); sfx(ot - 0.06, 'whoosh', 0.45); }
      else if (out === 'drop') { tl.to(wrap, { y: H * 0.5, filter: blur(24), duration: 0.32, ease: 'power3.in' }, ot); sfx(ot, 'whoosh', 0.4); }
      else if (out === 'rise') { tl.to(wrap, { y: -H * 0.5, filter: blur(24), duration: 0.32, ease: 'power3.in' }, ot); sfx(ot, 'whoosh', 0.4); }
      else if (out === 'fade') tl.to(wrap, { opacity: 0, duration: 0.3, ease: 'power1.in' }, ot);
      else if (out === 'wipe') tl.to(wrap, { x: -W * 0.05, opacity: 0, duration: MP.exitMs, ease: 'power2.in' }, t1 - MP.exitMs);
      else if (out === 'dissolve') tl.to(wrap, { opacity: 0, duration: 0.42, ease: 'sine.inOut' }, t1 - 0.4);
      if (!last) tl.set(wrap, { visibility: 'hidden' }, t1 + 0.02);
      prevOut = last ? null : out;
      t = t1;
    });
    // the film is exactly as long as its beats: a slow drift or a late tween in the last beat must not stretch the video past what was planned
    try { tl.getChildren(false, true, true).forEach((c) => {
      const st = c.startTime();
      if (st + c.totalDuration() <= total + 0.001 || st >= total - 0.02) return;
      const per = c.duration() + (c.repeatDelay ? c.repeatDelay() : 0);
      if (c.repeat && c.repeat() > 0 && per > 0) c.repeat(Math.max(0, Math.floor((total - st) / per) - 1));   // a looping decoration plays only the loops that fit
      if (st + c.totalDuration() > total + 0.001) { if (c.repeat && c.repeat() > 0) c.repeat(0); c.duration(total - st); }
    }); } catch (e) { console.error('timeline fit failed: ' + e.message); }
    tl.set({}, {}, total);
    window.__sfx = D.sound === 'none' ? [] : SFX.filter((x) => x.t < total - 0.05).sort((a, b) => a.t - b.t).filter((x, i, arr) => !arr.slice(Math.max(0, i - 3), i).some((y) => y.k === x.k && x.t - y.t < 0.06));
    window.__timeline = tl;
    window.__MOTION = { tl, total };
  }
  // load the style's fonts BEFORE building: text is measured to fit, so it must be measured in its real font
  const fontLoads = () => {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    const fam = (f) => \`"\${String(f).replace(/"/g, '')}"\`;
    const want = [];
    const disp = LOOK.display || D.font || 'Inter', ui = LOOK.ui || D.font || 'Inter';
    [DW, 700].forEach((w) => want.push(\`\${w} 64px \${fam(disp)}\`));
    if (LOOK.text === 'serif' || LOOK.text === 'sport') want.push(\`italic \${DW} 64px \${fam(disp)}\`);
    [400, 500, 600, 700].forEach((w) => want.push(\`\${w} 32px \${fam(ui)}\`));
    return Promise.all(want.map((f) => document.fonts.load(f, 'Aa1\u20A6').catch(() => null)));
  };
  Promise.race([Promise.all([fontLoads(), document.fonts.ready]), new Promise((r) => setTimeout(r, 4000))]).then(() => {
    const imgs = Array.from(document.images);
    return Promise.race([Promise.all(imgs.map((im) => im.decode ? im.decode().catch(() => {}) : null)), new Promise((r) => setTimeout(r, 3000))]);
  }).then(build).catch((e) => { console.error('build failed: ' + (e && e.message)); if (!window.__timeline) { try { tl.set({}, {}, 1); } catch (_) {} window.__timeline = tl; } });
})();
`});var Wo="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0";var we={"naija-bold":{theme:"dark",display:"Poppins",dw:800,ui:"Poppins",text:"marker",deco:"sunburst",energy:"high",upper:!1},"gold-luxe":{theme:"dark",display:"Playfair Display",dw:700,ui:"DM Sans",text:"serif",deco:"golddust",energy:"calm"},"clean-pro":{theme:"light",display:"DM Sans",dw:700,ui:"DM Sans",text:"plain",deco:"dotgrid",energy:"medium"},"neon-nights":{theme:"dark",display:"Orbitron",dw:800,ui:"Inter",text:"neon",deco:"neongrid",energy:"high"},"street-hype":{theme:"dark",display:"Anton",dw:400,ui:"Inter",text:"condensed",deco:"tape",energy:"high",upper:!0},"owambe-party":{theme:"dark",display:"Baloo 2",dw:800,ui:"Baloo 2",text:"sticker",deco:"confetti",energy:"high"},"fresh-market":{theme:"light",display:"Fredoka",dw:700,ui:"Fredoka",text:"sticker",deco:"bubbles",energy:"medium"},"tech-pulse":{theme:"dark",display:"Space Grotesk",dw:700,ui:"Space Grotesk",text:"gradient",deco:"orbits",energy:"medium"},"glory-light":{theme:"dark",display:"Cinzel",dw:700,ui:"Inter",text:"spaced",deco:"beams",energy:"calm",upper:!0},"beauty-bloom":{theme:"light",display:"DM Serif Display",dw:400,ui:"DM Sans",text:"serif",deco:"petals",energy:"calm"},"retro-pop":{theme:"light",display:"Bungee",dw:400,ui:"Inter",text:"outline",deco:"halftone",energy:"high",upper:!0},"sports-blitz":{theme:"dark",display:"Oswald",dw:700,ui:"Inter",text:"sport",deco:"speed",energy:"high",upper:!0},"prime-estate":{theme:"dark",display:"Montserrat",dw:700,ui:"Montserrat",text:"spaced",deco:"blueprint",energy:"calm",upper:!0},"kiddies-fun":{theme:"light",display:"Luckiest Guy",dw:400,ui:"Nunito",text:"sticker",deco:"bubbles",energy:"high"},"mono-editorial":{theme:"light",display:"Archivo Black",dw:400,ui:"Inter",text:"plain",deco:"paper",energy:"medium"},"afro-vibes":{theme:"dark",display:"Righteous",dw:400,ui:"Nunito",text:"marker",deco:"kente",energy:"medium"},"ocean-breeze":{theme:"light",display:"Nunito",dw:900,ui:"Nunito",text:"plain",deco:"waves",energy:"calm"},"studio-white":{theme:"light",display:"Inter",dw:650,ui:"Inter",text:"plain",deco:"none",energy:"calm"},"midnight-glow":{theme:"dark",display:"Inter",dw:600,ui:"Inter",text:"glow",deco:"glow",energy:"calm"},"fintech-blue":{theme:"light",display:"Figtree",dw:750,ui:"Figtree",text:"plain",deco:"ribbon",energy:"medium"},"health-pulse":{theme:"light",display:"Inter",dw:650,ui:"Inter",text:"plain",deco:"pulse",energy:"calm"},"graphite-pro":{theme:"dark",display:"Inter",dw:650,ui:"Inter",text:"plain",deco:"spot",energy:"medium"}},ea={bold:"naija-bold",luxe:"gold-luxe",clean:"clean-pro",neon:"neon-nights",street:"street-hype",owambe:"owambe-party",market:"fresh-market",tech:"tech-pulse",glory:"glory-light",bloom:"beauty-bloom",retro:"retro-pop",blitz:"sports-blitz",prime:"prime-estate",kids:"kiddies-fun",mono:"mono-editorial",afro:"afro-vibes",ocean:"ocean-breeze",apple:"studio-white",midnight:"midnight-glow",fintech:"fintech-blue",pulse:"health-pulse",graphite:"graphite-pro"},oe={Inter:"wght@400;500;600;700;800",Poppins:"wght@400;500;600;700;800","Playfair Display":"ital,wght@0,600;0,700;1,600;1,700","DM Sans":"wght@400;500;600;700;800",Orbitron:"wght@500;700;800",Anton:"","Baloo 2":"wght@500;600;700;800",Fredoka:"wght@500;600;700","Space Grotesk":"wght@500;600;700",Cinzel:"wght@600;700;800","DM Serif Display":"ital@0;1",Bungee:"",Oswald:"wght@500;600;700",Montserrat:"wght@500;600;700;800","Luckiest Guy":"","Archivo Black":"",Righteous:"",Nunito:"wght@500;600;700;800;900",Figtree:"wght@500;600;700;800","Plus Jakarta Sans":"wght@400;500;600;700;800",Manrope:"wght@400;500;600;700;800",Outfit:"wght@400;500;600;700;800",Sora:"wght@400;500;600;700;800"},Do=t=>{let e=[...new Set(t.filter(i=>i in oe))];return e.length?`https://fonts.googleapis.com/css2?${e.map(i=>`family=${i.replace(/ /g,"+")}${oe[i]?`:${oe[i]}`:""}`).join("&")}&display=block`:""},Le=/^#[0-9a-f]{6}$/i,oa=t=>{let e=parseInt(String(t).slice(1),16),i=[e>>16,e>>8&255,e&255].map(a=>(a/=255,a<=.03928?a/12.92:((a+.055)/1.055)**2.4));return .2126*i[0]+.7152*i[1]+.0722*i[2]};function ze(t,e={}){let i=we[t]?t:ea[t]||null,a=i?we[i]:{theme:Le.test(e.background||"")&&oa(e.background)<.3?"dark":"light",display:"Inter",dw:650,ui:"Inter",text:"plain",deco:"none",energy:"medium"},d={key:i||"custom",...a};return Le.test(e.background||"")&&(d.bg=e.background),Le.test(e.secondary||"")&&(d.accent2=e.secondary),d}var na=null,aa=()=>na||=Po(),ia={Inter:"Inter:wght@400;500;600;700;800","DM Sans":"DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800","Plus Jakarta Sans":"Plus+Jakarta+Sans:wght@400;500;600;700;800",Manrope:"Manrope:wght@400;500;600;700;800",Outfit:"Outfit:wght@400;500;600;700;800",Sora:"Sora:wght@400;500;600;700;800"},sa=t=>/window\.MOTION = /.test(String(t||"")),xe=t=>{let e=String(t||"").match(/window\.MOTION = (.*);\n/);try{return e?JSON.parse(e[1]):null}catch{return null}},Lo=t=>String(t).replace(/</g,"\\u003c");function zo(t){let{css:e,js:i}=aa(),a=ia[t.font]||oe[t.font]!==void 0?t.font:"Inter",d=Do([a,t.look?.display,t.look?.ui].filter(Boolean)),r=Math.round(t.beats.reduce((y,s)=>y+s.dur,0)*100)/100,u={...t,font:a,duration:r};return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="adflash" content="width=${u.W},height=${u.H},duration=${r},fps=30,engine=motion-v1">
<title>${String(u.brand||"Animora video").replace(/[<>&]/g,"")}</title>
<link href="${d.replace(/&/g,"&amp;")}" rel="stylesheet">
<style>${e}</style>
</head>
<body>
<div id="stage"></div>
<script src="${Wo}/gsap.min.js"><\/script>
<script>
window.MOTION = ${Lo(JSON.stringify(u))};
window.ADFLASH_DATA = ${Lo(JSON.stringify({music:u.music||null}))};
<\/script>
<script>
${i}
<\/script>
</body>
</html>
`}var _o=`
ANIMORA CREATIVE STANDARD (applies to everything you write):
1. Understand the purpose BEFORE designing. Decide what this is (birthday, wedding, memorial, church programme, school event, conference, music event, graduation, announcement, product promo, business advert, fashion, food...), who it is for, and the right feeling: birthday = joy and celebration; wedding = romance and elegance; memorial = respect and dignity (no playful or flashy motion); church = reverent and uplifting; business = clear and persuasive; music event = energy and rhythm.
2. Never treat everything as an advertisement. Only businesses selling something get sales language.
3. Birthdays, weddings, memorials, graduations, church and school programmes and announcements must NEVER get "Visit our website", "Call us now", "Order now", "Book now", "Visit our store" or any similar line, unless the owner wrote it.
4. NEVER invent content: no website, phone number, address, slogan, logo, price, discount, award, testimonial or call to action that the owner did not provide. If a detail is missing, leave it out; never fill space with made-up words.
5. A logo appears only if the owner uploaded it. Never create a monogram, badge or brand identity.
6. Use the owner's own words, names, ages, dates and places exactly. Every scene must have a reason; simple and elegant beats busy. No random zooms, spinning text or effects without purpose.
7. Different purposes need different creative directions: a birthday must not look like a real-estate ad, a memorial not like a nightclub promo, a church programme not like a fashion commercial.
8. Before you answer, check: did I understand the purpose? did I add anything that was not provided? is the feeling right for the occasion? Fix it first.
`,jo=/\b(visit (our|us|the)|call (us|now|our|today)|order (now|today|on|with)|book (now|today|a)|buy now|shop now|dm us|whats\s?app us|chat with us|our (website|store|shop|number)|contact us|get yours|limited offer|best prices?|special offer|click (here|the link)|sign up (now|today))\b/i,ra=/\b(?:https?:\/\/|www\.)[^\s"'<>]+|\b[a-z0-9-]{3,}\.(?:com|ng|app|io|co|org|net|store|shop|site|online)\b/gi,la=/\+?\d[\d\s-]{8,}\d/g,ke=t=>String(t||"").toLowerCase().replace(/\s+/g," ");function Ho(t={}){return ke([t.contact,t.address,t.pasteText,t.extra,t.offer,t.when,t.headline,...[].concat(t.headlines||[],t.ctas||[],t.cta||[],t.features||[],t.phrases||[],t.products||[],t.memories||[])].join(" | "))}var Bo=t=>String(t||"").replace(/\D/g,"");function Xo(t={},e=[]){let i=Et(t),a=Ho(t),d=Bo(a),r=[],u=new Set;for(let c of e){let n=String(c||"").trim();if(n){i==="social"&&jo.test(n)&&!a.includes(ke(n))&&(r.push({kind:"purpose",text:n,why:"sales language on a personal or event video"}),u.add(c));for(let l of n.match(ra)||[])a.includes(ke(l).replace(/^https?:\/\//,""))||(r.push({kind:"content",text:l,why:"website the owner never gave"}),u.add(c));for(let l of n.match(la)||[])d.includes(Bo(l))||(r.push({kind:"content",text:l,why:"phone number the owner never gave"}),u.add(c))}}let y=Math.max(0,100-40*r.filter(c=>c.kind==="purpose").length),s=Math.max(0,100-40*r.filter(c=>c.kind==="content").length);return{pass:y>=80&&s>=80,score:{purpose:y,content:s},issues:r,bad:u}}function ca(t,e){if(!e||!Array.isArray(e.scenes))return e;let i=e.scenes.flatMap(d=>[].concat(d.on_screen_text||[])),a=Xo(t,i);if(!a.issues.length)return e;for(let d of e.scenes){let r=[].concat(d.on_screen_text||[]).filter(u=>!a.bad.has(u));r.length?d.on_screen_text=r:[].concat(d.on_screen_text||[]).length&&(d.on_screen_text=[d.purpose==="cta"?ee(t):""].filter(Boolean))}return e.qa={purpose:a.score.purpose,content:a.score.content,fixed:a.issues.length},e}var da=t=>String(t||"").replace(/<(script|style)[\s\S]*?<\/\1>/gi," ").replace(/<[^>]+>/g,`
`).split(/\n+/).map(e=>e.trim()).filter(e=>e.length>2),pa=t=>[...String(t||"").matchAll(/["'`]([^"'`\n<>]{4,80})["'`]/g)].map(e=>e[1]);function ha(t,e){let i=[...da(e),...pa(e)],a=Xo(t,i),d=e;if(Et(t)==="social"&&a.issues.some(r=>r.kind==="purpose")){let r=ee(t),u=new RegExp(jo.source,"i"),y=n=>u.test(n)&&!Ho(t).includes(ke(n)),s=[];d=String(e).replace(/<(script|style)[\s\S]*?<\/\1>/gi,n=>(s.push(n),`\0${s.length-1}\0`)).replace(/>([^<>\u0000]{3,90})</g,(n,l)=>y(l)?`>${r}<`:n).replace(/\u0000(\d+)\u0000/g,(n,l)=>s[+l].replace(/(["'`])([^"'`\n<>]{3,90})\1/g,(m,v,N)=>y(N)?`${v}${r}${v}`:m))}return{html:d,qa:{pass:a.pass,purpose:a.score.purpose,content:a.score.content,issues:a.issues.slice(0,6).map(r=>`${r.why}: ${r.text}`.slice(0,120))}}}var ua=/\b(any ?thing|some ?thing (nice|good|cool|random)|random|whatever|you decide|you choose|up to you|your choice|surprise me|no idea|not sure|don'?t know|do not know|don'?t care|do not care|just do|do something|any idea|idk|n\/?a)\b/i;var ne=/^(please|pls|hey|hi|hello|ok|okay|so|then|now|can you|could you|would you|will you|i want|i need|i would like|i'd like|i wanna|we want|we need|let's|lets|just|kindly|go ahead and|try to)\b[\s,]*/i,qo=/^(make|create|generate|design|produce|build|do|give|show|write|prepare|cook up|come up with|put together|edit|render)\b/i,ga=/\b(videos?|ads?|adverts?|advertisements?|flyers?|promos?|reels?|clips?|films?|animations?|posters?|post|content|video ad)\b|\bfor me\b|\bme an?\b/i,fa=new Set("a an the some any one that this these those it its it's my our your their me us you i we to of for with in on at by and or but is are be very really so too more most just also please pls look looks feel feels like as into out up about from then now make create generate design produce build do give show write prepare come put together edit render want need would like wanna can could will let lets let's video videos ad ads advert adverts advertisement advertisements flyer flyers promo promos reel reels clip clips film films animation animations poster posters post content stuff thing things something anything cool nice amazing awesome great good best beautiful premium perfect stunning professional creative fun short quick simple modern classy sleek lovely epic fire dope sweet lit crazy bold luxury luxurious attractive eye-catching catchy fancy wonderful fantastic incredible better high quality high-quality top business company brand shop store product products service services".split(/\s+/));function ma(t){let e=String(t||"").toLowerCase().replace(/[^a-z0-9'\s-]+/g," ").replace(/\s+/g," ").trim();if(!e||e.length>160)return!1;let i=ne.test(e);return e=e.replace(ne,"").replace(ne,""),!(i||qo.test(e))||!ga.test(` ${e} `)?!1:!e.split(" ").some(a=>a&&!fa.has(a)&&!/^\d+$/.test(a))}var Go=t=>/^(undefined|null|nan|\[object object\])$/i.test(String(t??"").trim())||/\b(undefined|\[object object\])\b/i.test(String(t??"")),ae=t=>!!t&&(ua.test(String(t))||ma(t));var ba="Animora's AI is busy right now, so it can't come up with this one. Please try again in a few minutes, or tell me a little more about the video.",ya=()=>Object.assign(new Error(ba),{busy:!0}),wa=t=>String(t||"").split(/\s+/).filter(e=>e.length>2).length;function xa(t={}){if(t.kind==="personal"&&t.category||!!(t.name||(t.headlines||[]).length||(t.products||[]).length||(t.features||[]).length||t.personalMessage||(t.memories||[]).length||t.offer||(t.phrases||[]).length||t.when))return!1;let i=String(t.pasteText||"").split(/[.!?\n]+/).filter(a=>a&&!ae(a)).join(" ");return wa(i)<4}function Be(t){return String(t||"").split(/(?<=[.!?])\s+|\n+/).map(e=>e.trim()).filter(e=>e&&(ae(e)||qo.test(e.replace(ne,"").replace(ne,""))))}var Uo={high:["whip","zoom","drop","push","rise"],medium:["push","whip","zoom","rise","drop"],calm:["push","fade","rise","zoom"]},ka={restrained:["dissolve","fade","push"],documentary:["dissolve","fade","wipe"],cinematic:["dissolve","push","fade"],editorial:["wipe","push","fade","dissolve"]},va=new Set(["whip","zoom","drop","rise"]),Ta=t=>String(t||"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu,""),ve=t=>[].concat(t.lines||[],t.text||[],t.tagline||[],t.lead||[],t.title||[],t.reveal||[],(t.items||[]).map(e=>typeof e=="string"?e:e?.t||e?.body||"")).map(e=>Array.isArray(e)?e.join(" "):e).map(Ta).filter(e=>e.length>3),_e=t=>String(t||"").toLowerCase().split(/[^\p{L}\p{N}₦]+/u).filter(Boolean),Sa=["lines","text","tagline","lead","title","reveal","body","label","eyebrow","cta","contact","brand","sub","line","caption","kicker"];function Yo(t,e,i){let a=_e(t);if(a.length<3)return!1;let d=r=>a.filter(u=>r.has(u)).length/a.length>=.85;return i.some(r=>d(r))?!1:e.some(r=>d(r))}function Oa(t,e){let i=r=>typeof r=="string"&&r.trim()&&(Go(r)||ae(r)),a=r=>i(r)||typeof r=="string"&&Yo(r,e.forbid,e.keep),d={...t};for(let r of Sa)if(Array.isArray(d[r])){let u=d[r].filter(y=>typeof y=="string");if(u.length&&Yo(u.join(" "),e.forbid,e.keep)){delete d[r];continue}d[r]=d[r].filter(y=>!(typeof y=="string"&&i(y)))}else a(d[r])&&delete d[r];return Array.isArray(d.items)&&(d.items=d.items.filter(r=>!(typeof r=="string"?a(r):a(r?.t)||a(r?.body)))),d}function Ko(t,{energy:e="medium",min:i=3,caps:a=null,motion:d="kinetic",forbid:r=[],keep:u=[]}={}){let y={forbid:r.filter(Boolean).map(b=>new Set(_e(b))).filter(b=>b.size>=2),keep:u.filter(Boolean).map(b=>new Set(_e(b)))},s=[],c=t.reduce((b,O)=>b+(Number(O.dur)||0),0),n=t.map((b,O)=>{let w=ve(b).length>0,I=Oa(b,y);return w&&!ve(I).length&&O>0&&b.type!=="end"?(s.push(`dropped a beat that only held a request or placeholder (${b.type})`),null):I}).filter(Boolean),l=new Set,m=[];n.forEach((b,O)=>{if(O===0||b.type==="end"){ve(b).forEach(I=>l.add(I)),m.push(b);return}let w=ve(b);if(w.length&&w.every(I=>l.has(I))&&(b.urls?.length||b.url)){["lines","text","title","lead","tagline"].forEach(I=>{I in b&&(b[I]=Array.isArray(b[I])?[]:"")}),"accent"in b&&(b.accent=[]),m.push(b);return}if(w.length&&w.every(I=>l.has(I))&&n.length-(n.length-m.length)>=0){s.push(`dropped a beat repeating "${w[0].slice(0,24)}"`);return}w.forEach(I=>l.add(I)),m.push(b)}),m.length>=i&&(n=m);for(let b=1;b<n.length-1;b++){let O=n[b-1],w=n[b];O.type===w.type&&(O.bg||"")===(w.bg||"")&&(O.mode||"")===(w.mode||"")&&(O.layout||"")===(w.layout||"")&&(w.type==="words"?(w.mode=O.mode==="glow"?void 0:"glow",w.bg=w.mode==="glow"?"dark":O.bg==="dark"?"light":"dark",s.push(`beat ${b+1} no longer looks like beat ${b}`)):w.bg&&(w.bg=O.bg==="dark"?"light":"dark",s.push(`beat ${b+1} stage changed`)))}let v=ka[d];v&&n.forEach((b,O)=>{O<n.length-1&&va.has(b.out)&&(b.out=v[O%v.length])});let N=v||Uo[e]||Uo.medium,k={},W=Math.max(2,Math.ceil((n.length-1)*.4));for(let b=0;b<n.length-1;b++){let O=n[b].out||"push",w=n[b-1]?.out;if(k[O]=(k[O]||0)+1,O===w||k[O]>W){let I=N.find(D=>D!==w&&(k[D]||0)<W&&D!==(n[b+1]?.type==="map"&&D==="drop"?"drop":""));I&&(k[O]--,O=I,k[O]=(k[O]||0)+1,n[b].out=O,s.push(`transition ${b+1} changed to ${I}`))}}let P=n.findIndex(b=>b.type==="end");if(P>-1&&P!==n.length-1){let[b]=n.splice(P,1);n.push(b),s.push("end card moved to the end")}let U=c-n.reduce((b,O)=>b+(Number(O.dur)||0),0);if(U>.01&&c>0){let b=U;if(a)for(let O=0;O<4&&b>.01;O++){let w=n.map(D=>D.type==="end"?0:Math.max(0,(a[D.type]||4)*1.25-D.dur)),I=w.reduce((D,Y)=>D+Y,0);if(!I)break;n.forEach((D,Y)=>{let T=Math.min(w[Y],b*w[Y]/I);D.dur+=T}),b=c-n.reduce((D,Y)=>D+Y.dur,0)}b>.01&&(n[n.length-1].dur+=b),n.forEach(O=>{O.dur=Math.round(O.dur*100)/100}),s.push(`kept the film at ${Math.round(c)}s after removing beats`)}return{beats:n,fixes:s}}var Te=[],Vo=t=>{t&&t.opening&&(Te.unshift(t),Te.length=Math.min(Te.length,12))},Jo=()=>Te.slice();var je=[["type",'KINETIC TYPE. Words carry the film: open with a "slam" or "build", use "highlight" and "words" beats, at most one photo beat. No phone-UI objects.'],["photos",'PHOTO-LED. Their pictures carry the film: open on "photos", add a "grid" if there are 4+, keep text to one short line per beat.'],["calm",'CALM EDITORIAL. Slow and quiet: "glow" and "build" statements on a dark stage, few beats, long holds, "fade" and "rise" transitions.'],["loud",'BOLD AND LOUD. Short beats, "slam" words, one brand-colour stage, "whip" and "zoom" transitions, a big number or price if one was given.'],["story",'A SMALL STORY. A clear beginning, middle and end told with sentences ("words", "highlight", "quote" only if given): what it is, why it matters, what to do.'],["clean",'CLEAN AND SIMPLE. Light stage, one idea per beat, "icon" then "stack" or "steps", a calm finish.']],Se=new Set(["chat","notif","search","receipt","toggles","swap","phone","button"]),Na=process.env.GEMINI_DIRECTOR_MODEL||process.env.GEMINI_CHAT_MODEL||"gemini-flash-latest",Zo=Number(process.env.MOTION_AI_DEADLINE_MS)||28e3,Aa=process.env.MOTION_AI_THINKING||"low",Ra=(t,e,i)=>Promise.race([t,new Promise((a,d)=>setTimeout(()=>d(new Error(`${i} took longer than ${Math.round(e/1e3)}s`)),e))]),Qo={"9:16":[1080,1920],"1:1":[1080,1080],"16:9":[1920,1080],"4:5":[1080,1350]},en=["check","bolt","heart","star","bag","clock","pin","chat","phone","card","gift","sparkle","leaf","shield","truck","cake","cup","scissors","home","book","chart","search","tag","wifi","smile","car","dumbbell","shirt","tooth","globe","money"],$a=["light","dark","brand"],Fa=["push","whip","zoom","rise","drop","fade","wipe","dissolve"],A=(t,e)=>Lt(String(t??"").replace(/\s+/g," ").trim()).slice(0,e).trim(),tn=(t,e,i,a)=>{let d=Number(t);return Number.isFinite(d)?Math.max(e,Math.min(i,d)):a},Nt=(t,e=4)=>Array.isArray(t)?t.filter(Number.isInteger).filter(i=>i>=0&&i<40).slice(0,e):[],He=(t,e="check")=>en.includes(t)?t:e,Ia=`BEAT LIBRARY. Every beat: { "type", "dur" (seconds), "bg": "light"|"dark"|"brand", "out": "push"|"whip"|"zoom"|"rise"|"drop"|"fade"|"wipe"|"dissolve", ...fields }. "wipe" (a soft sideways slide) and "dissolve" (a slow cross-fade) are the quiet transitions; the others are fast and blurred.
Glyph names: ${en.join(", ")}.
- words: layout? "left" (an editorial statement set left-aligned, lower half) | "right" (right-aligned, high on the stage) | "stagger" (2-3 lines stepping down a diagonal; needs 2+ lines) | "split" (a colour panel covers half the stage and carries the keyword; the rest sits on the other half; needs 2+ words) | "layers" (a giant outlined ghost word drifts behind the statement) | "marquee" (the FIRST line, max 16 chars, runs across the stage in huge bands behind the statement; a kinetic, loud look) | "frame" (minimal: a hairline frame is drawn, one small caption in a corner) | "columns" (structured: the FIRST line is a title, the other 1-3 lines become numbered ruled columns; needs 2+ lines) | "bleed" (the FIRST line is one short word, max 14 chars, set so large it leaves the frame, the other lines small under it). None of these for slam. Omit layout for the centred default. lines [1-3 strings, max 24 chars each], accent [word indexes counted across all lines: the 1-2 words that matter, shown in the brand colour], mode "build" (default: a sentence written word by word) | "slam" (1-5 short words, one huge word at a time) | "glow" (a quiet glowing statement; bg must be "dark"), sub? (a small grey line under it, max 40).
- icon: the brand's app icon (their logo when they gave one). mode "wordmark" (icon slides aside and the name appears) | "welcome" (prefix words then the icon: prefix "Welcome to" / "Meet" / "Say hello to") | "solo"; tagline? (max 34), accent? [word idx of the tagline].
- photos: urls [1-5 EXACT photo urls from the asset list], lines [0-2 short lines], accent?, layout? . Default: their photos floating in depth. layout "full" = one picture fills the screen and drifts (the line sits low, left); "split" = a picture panel on one side, the words on the other; "editorial" = a large bleeding picture with a smaller one overlapping its corner and a quiet caption; "spotlight" = a product-led hero picture bleeding off one edge with a magnified detail circle (side "left"|"right" says which edge); "cascade" = up to 3 pictures stepping diagonally and overlapping, words in the free corner (side "left"|"right"); "triptych" = 2-3 edge-to-edge panels side by side, each moving its own way, lines as a caption. USE THEIR PHOTOS when they have any.
- grid: urls [4-9 exact photo urls], text? (max 30). A tidy photo grid that tilts away in 3D.
- price: label? ("Only" / "Now" / "From" / "Tickets"), value ("\u20A62,500" or "30% OFF"), sub? (what it is), old? (an old price to strike out, only if given). A giant rolling number. ONLY a real price or offer.
- receipt: title ("Your order"), items [{name, price}] (2-5, REAL products and prices), total? (their sum, only if all prices are known), button? (the call to action). A clean order card; a cursor taps the button.
- stack: title?, accent?, layout?, items [{t (max 24), s? (max 24, e.g. the price), glyph}] (2-4). Pastel cards that stack up; layout "list" = an editorial numbered list instead (typography, no cards); layout "ledger" = structured rows (label left, its price or value right, hairlines), credible and calm.
- toggles: title?, accent?, layout?, items [2-5 strings, max 26]. An iOS settings card; each strength switches on; layout "list" = an editorial numbered list instead; "ledger" as above.
- swap: lead?, accent?, items [2-4 strings, max 20]. A button-pill whose words roll through the list.
- orbit: items [{t (max 16), glyph}] (3-6). The brand icon in the centre, tiles fly in around it.
- steps: title?, accent?, items [{t (max 20), s? (max 30), glyph}] (exactly 3). Cards joined by a line that draws through them.
- notif: items [{title? (default: brand), body (max 70), time? ("now", "2m ago")}] (1-2), lead?. iOS notifications dropping in.
- chat: messages [{from: "me" (the customer) | "biz", text (max 60)}] (2-4). A WhatsApp chat; the business types back.
- search: lead? ("So you search\u2026"), query (max 34, what a customer would type, e.g. "cake shop in ikeja"), title? (brand), sub? (category \xB7 area), button? ("Open"/"Call"/"Book"). The business is the answer.
- map: label? ("Find us"), address (street, max 32), sub? (area, city), area? (a district name for the map label), area2?. A pin drops on a clean city map. ONLY a real address.
- calendar: lead? ("Save the date"), accent?, month ("Dec"), day ("14"), title, time? ("8pm"), place?. ONLY a real date.
- countdown: reveal (max 14: "Now open", "It's here"), sub?. 3-2-1 then the reveal. For launches, openings, events.
- highlight: text (a 4-9 word sentence), hot [word indexes to select]. A text selection sweeps over the key words.
- stat: layout? "side" (no card: the number is set huge and left, a rule and the label under it), value ("2,000+"), label ("Happy clients"), sub?, lead?. By default a number card. ONLY a real number.
- ring: value ("30", "24h"), label ("Under 30 minutes"), sub?, fill (0.5-1). A progress ring card. ONLY a real time/number.
- quote: text (max 120), name. ONLY a real customer review they gave.
- phone: text? (max 34). A 3D phone; their app icon gets a badge. Best for apps and online services.
- button: lead? (max 22, e.g. "Ready?"), accent?, label (THE call to action, max 26), done? ("Sent", "Booked", "Calling\u2026"), glyph, sub? (phone / handle). A cursor presses a real button.
- end: tagline? (max 40), accent?, contact? (phone / @handle / website), contactGlyph ("phone"|"search"|"globe"|"pin"), contacts? ([{g:"phone"|"chat"|"globe"|"pin", t}] up to 3, shown as large rows: ALWAYS give every way to reach them), layout? ("cta" = lock-up, line and big contact pills; "stack" = editorial left with ruled contact lines; "split" = colour panel + contacts on paper; "minimal" = hairline + the name set large; "poster" = the closing line is the hero; "photo" = over one of their pictures, with url = an exact photo url; default = icon + name + tagline + contact pill). ALWAYS the last beat; the name and the way to reach them always appear.`,Ea=({duration:t,aspect:e})=>`${_o}
You are the creative director of premium films. Your craft has many registers: an Apple-style product film (real UI objects, springy moves), a magazine editorial (asymmetric, overlapping pictures, large type set left or right), a cinematic montage (full-bleed pictures, slow dissolves), a documentary (natural pictures, factual captions), a typographic poster (one huge word leaving the frame), a quiet minimal film (negative space, one idea per beat). The brief's MIDDLE line says which register fits THIS content; follow it. Do not reach for phone-screen cards, pastel lists or a shop button by habit, and do not put every beat in the centre of the stage. You invent a storyboard that is UNIQUE to this business. Never a generic formula.

NEVER INVENT FACTS. Only state what the owner gave you: no made-up times, programmes, events, rooms, prices, slogans-as-facts or places (do not add "Morning Assembly", "Open daily", "Free delivery" unless stated). Short warm lines of feeling ("Welcome back") are fine; claims are not. Never use a label as a headline ("WELCOME BACK DETAILS", "Contact info", "Announcement"): headlines are the message itself.
THE PHONE NUMBER IS THE POINT of the closing card: it must be large, high on the card and easy to read, never small print at the bottom.
YOU ARE ALSO THE COPY EDITOR. People type messily: typos, ALL CAPS, slang, broken English, repeated or nonsensical phrases, prices like N5000 / 5k / 5000 naira / "zobo 700". Make every word on screen correct, natural and premium:
- Fix spelling, grammar and capitalisation. Turn fragments into short, confident ad lines that a stranger instantly understands. Keep the meaning.
- Drop gibberish. Never copy a messy phrase as it is. Never repeat the same line in two beats.
- Prices as "\u20A65,000". Names, prices, phone numbers, handles and addresses must stay EXACTLY right.

THINK FIRST (before any beat): who will watch this and where? what is the occasion? what ONE specific idea would make a stranger stop and feel something? Put that thinking in "concept" (idea, audience, occasion in one sentence).
- The owner's answers are material, not copy. Rewrite them as polished lines; never paste a raw answer, an instruction or a placeholder onto the screen.
- When the owner gave little, or said things like "anything", "random", "you decide", "surprise me", "up to you": INVENT a concrete, tasteful idea for the occasion yourself (a theme, a story, a line people would repeat). Their instruction words are NOT content and must never appear on screen.
- The owner's text can contain requests to YOU ("make a cool video", "create an ad for my shop", "make it premium"). Those are instructions to you about the film, never words for the screen. Use them only to decide the mood, and write the real lines yourself from the facts.
- Never invent a phone number, website, address, price or name that was not given. A website or "visit / call / order / follow" line appears ONLY if the owner gave that detail and this is an advert.

HOW TO DIRECT
1. Find the one idea this business should be remembered for, then build the film around it.
2. Shape: follow THE STRUCTURE in the brief: its OPENING and ENDING are fixed (do not open on a title card or end on the standard card unless it says so). Between them, 3-6 beats that suit THIS content, using their photos and real objects only where the content calls for them. A "button" beat with the real call to action belongs only to a business selling something.
3. Rhythm: mostly "${t<=20?"light":"light or dark (pick one theme)"}" stages with one or two contrasting beats; at most ONE "brand" (brand-colour) beat besides the end. Vary the "out" transitions; never the same twice in a row.
4. Keep text short. Each beat says one thing.
5. NEVER invent facts: no made-up prices, ratings, review counts, customer numbers, delivery times, dates, addresses or awards. Use only what the business told you. Story beats (a chat, steps, a search) are fine when they use the business's real details.
6. Use their photos (photos / grid) and their logo appears automatically in icon, notif, search and end beats.
7. The film is ${e} and exactly ${t} seconds: the "dur" values must add up to ${t}. Minimum seconds per beat: ${Object.entries(Tt).map(([i,a])=>`${i} ${a}`).join(", ")}. About one beat per 2.5-3.5 seconds.

${Ia}

FONTS: ${ye.join(", ")}.

Return ONLY JSON: { "concept": "one sentence: the idea", "font": "...", "motion": "kinetic"|"restrained"|"editorial"|"cinematic"|"documentary" (how the film moves: kinetic = springy and fast; restrained = slow fades and tiny camera drift; editorial = sliding masks; cinematic = slow push and dissolves; documentary = gentle drift and cross-fades), "beats": [ ... ] }`,Oe=(t,e,i)=>(Array.isArray(t)?t:[]).map(a=>A(a,i)).filter(Boolean).slice(0,e);function Ca(t,{duration:e,assets:i=[]}={}){let a=new Set((i||[]).map(s=>s.url)),d=[];for(let s of Array.isArray(t)?t:[]){let c=String(s?.type||"");if(!(c in Tt))continue;let n={type:c,bg:$a.includes(s.bg)?s.bg:"light",out:Fa.includes(s.out)?s.out:"push",dur:tn(s.dur,Tt[c],qt[c]*1.5,Tt[c]+.4)};if(c==="words"){if(n.lines=Oe(s.lines,3,26),!n.lines.length)continue;n.accent=Nt(s.accent,3),n.mode=["build","slam","glow"].includes(s.mode)?s.mode:"build",n.mode==="glow"&&(n.bg="dark"),s.sub&&(n.sub=A(s.sub,44))}else if(c==="icon")n.mode=["wordmark","welcome","solo"].includes(s.mode)?s.mode:"wordmark",s.prefix&&(n.prefix=A(s.prefix,16)),s.tagline&&(n.tagline=A(s.tagline,36)),n.accent=Nt(s.accent,2);else if(c==="photos"){if(n.urls=(s.urls||[]).filter(l=>a.has(l)).slice(0,5),!n.urls.length)continue;n.lines=Oe(s.lines,2,30),n.accent=Nt(s.accent,2)}else if(c==="grid"){if(n.urls=(s.urls||[]).filter(l=>a.has(l)).slice(0,9),n.urls.length<4)continue;s.text&&(n.text=A(s.text,32))}else if(c==="price"){if(n.value=A(s.value,14),!/\d|free/i.test(n.value))continue;["label","sub","old"].forEach(l=>{s[l]&&(n[l]=A(s[l],l==="sub"?34:14))})}else if(c==="receipt"){if(n.items=(s.items||[]).filter(l=>l&&typeof l=="object").map(l=>({name:A(l.name,28),price:A(l.price,14)})).filter(l=>l.name).slice(0,5),n.items.length<2)continue;["title","total","button"].forEach(l=>{s[l]&&(n[l]=A(s[l],28))})}else if(c==="stack"||c==="steps"){if(n.items=(s.items||[]).map(l=>typeof l=="string"?{t:l}:l&&typeof l=="object"?l:{}).map(l=>({t:A(l.t??l.title??"",26),s:A(l.s??l.sub??"",30),glyph:He(l.glyph)})).filter(l=>l.t).slice(0,c==="steps"?3:4),n.items.length<(c==="steps"?3:2))continue;s.title&&(n.title=A(s.title,26)),n.accent=Nt(s.accent,2)}else if(c==="toggles"){if(n.items=Oe(s.items,5,28),n.items.length<2)continue;s.title&&(n.title=A(s.title,26)),n.accent=Nt(s.accent,2)}else if(c==="swap"){if(n.items=Oe(s.items,4,22),n.items.length<2)continue;s.lead&&(n.lead=A(s.lead,26)),n.accent=Nt(s.accent,2)}else if(c==="orbit"){if(n.items=(s.items||[]).map(l=>typeof l=="string"?{t:l}:l&&typeof l=="object"?l:{}).map(l=>({t:A(l.t??l.title??"",18),glyph:He(l.glyph,"star")})).filter(l=>l.t).slice(0,6),n.items.length<3)continue}else if(c==="notif"){if(n.items=(s.items||[]).map(l=>typeof l=="string"?{body:l}:l&&typeof l=="object"?l:{}).map(l=>({title:A(l.title,28)||void 0,body:A(l.body,76),time:A(l.time,10)||void 0})).filter(l=>l.body).slice(0,2),!n.items.length)continue;s.lead&&(n.lead=A(s.lead,26))}else if(c==="chat"){if(n.messages=(s.messages||[]).filter(l=>l&&typeof l=="object").map(l=>({from:l.from==="biz"?"biz":"me",text:A(l.text,64)})).filter(l=>l.text).slice(0,4),n.messages.length<2)continue}else if(c==="search"){if(n.query=A(s.query,34),!n.query)continue;["lead","title","sub","button"].forEach(l=>{s[l]&&(n[l]=A(s[l],l==="button"?10:34))})}else if(c==="map"){if(n.address=A(s.address,34),!n.address)continue;["label","sub","area","area2"].forEach(l=>{s[l]&&(n[l]=A(s[l],l==="label"?14:34))})}else if(c==="calendar"){if(n.day=A(s.day,2),n.month=A(s.month,3),!/^\d{1,2}$/.test(n.day)||!n.month)continue;["lead","title","time","place"].forEach(l=>{s[l]&&(n[l]=A(s[l],36))}),n.accent=Nt(s.accent,2)}else if(c==="countdown")n.reveal=A(s.reveal,16)||"Now open",s.sub&&(n.sub=A(s.sub,30));else if(c==="highlight"){if(n.text=A(s.text,60),n.text.split(" ").length<3)continue;n.hot=Nt(s.hot,3),n.hot.length||(n.hot=[n.text.split(" ").length-1])}else if(c==="stat"){if(n.value=A(s.value,10),!/\d/.test(n.value))continue;n.label=A(s.label,24),["sub","lead"].forEach(l=>{s[l]&&(n[l]=A(s[l],30))}),n.accent=Nt(s.accent,2)}else if(c==="ring"){if(n.value=A(s.value,6),!/\d/.test(n.value))continue;n.label=A(s.label,24),s.sub&&(n.sub=A(s.sub,28)),n.fill=tn(s.fill,.3,1,.82)}else if(c==="quote"){if(n.text=A(s.text,120),!n.text)continue;n.name=A(s.name,24)}else if(c==="phone")s.text&&(n.text=A(s.text,36));else if(c==="button"){if(n.label=A(s.label,28),!n.label)continue;["lead","done","sub"].forEach(l=>{s[l]&&(n[l]=A(s[l],l==="sub"?34:22))}),n.glyph=He(s.glyph,"chat"),n.accent=Nt(s.accent,2)}else c==="end"&&(["tagline","contact"].forEach(l=>{s[l]&&(n[l]=A(s[l],42))}),n.accent=Nt(s.accent,2),n.contactGlyph=["phone","search","globe","pin"].includes(s.contactGlyph)?s.contactGlyph:"phone",Array.isArray(s.contacts)&&(n.contacts=s.contacts.filter(l=>l&&typeof l=="object"&&l.t).slice(0,3).map(l=>({g:["phone","chat","globe","pin","search"].includes(l.g)?l.g:"phone",t:A(l.t,44)}))));if((xo[c]||[]).includes(s.layout)&&!(c==="words"&&n.mode==="slam")&&(n.layout=s.layout),c==="words"&&n.layout){let l=[].concat(n.lines||[]),m=l.join(" ").split(/\s+/).filter(Boolean).length;(n.layout==="columns"&&l.length<2||n.layout==="stagger"&&l.length<2||n.layout==="split"&&m<2||n.layout==="marquee"&&String(l[0]||"").length>16||n.layout==="bleed"&&String(l[0]||"").length>14)&&delete n.layout}c==="photos"&&["left","right"].includes(s.side)&&(n.side=s.side),c==="end"&&n.layout==="photo"&&(n.url=a.has(s.url)?s.url:[...a][0],n.url||delete n.layout),d.push(n)}if(d.length<3)return null;let r=d.filter(s=>s.type==="end"),u=d.filter(s=>s.type!=="end");u=u.filter((s,c)=>c===0||s.type==="words"||s.type!==u[c-1].type),u.push(r[0]||{type:"end",bg:"brand",out:"push",dur:Tt.end+.5});let y=u.reduce((s,c)=>s+c.dur,0);if(e){for(;u.reduce((m,v)=>m+Tt[v.type],0)>e&&u.length>3;)u.splice(u.length-2,1);let s=e/y;u.forEach(m=>{m.dur=Math.max(Tt[m.type],m.dur*s)});let c=u.reduce((m,v)=>m+v.dur,0),n=u.map(m=>m.dur-Tt[m.type]),l=n.reduce((m,v)=>m+v,0);c>e&&l>0?u.forEach((m,v)=>{m.dur-=(c-e)*(n[v]/l)}):c<e&&(u[u.length-1].dur+=e-c)}return u.forEach(s=>{s.dur=Math.round(s.dur*100)/100}),u}var Ma=t=>Array.from(String(t)).reduce((e,i)=>e*31+i.charCodeAt(0)>>>0,7)%2147483646+1;async function Pa({plan:t,brief:e=null,assets:i=[],themeColors:a={},images:d=[],useAi:r=!0,salt:u="",avoid:y=[],style:s=null,prevAngle:c=null,prevConcept:n="",prevLook:l=null,prevSig:m=null,memory:v=[]}){let N=Et(e||{}),k=ue(e||{}),W=je.filter($=>k.angles.includes($[0])),P=e?.lookAuto==="own"?[]:(v&&v.length?v:Jo()).filter(Boolean),U=new Set(P.slice(0,2).map($=>$.angle)),b=(W.length?W:je).filter($=>$[0]!==c);b.some($=>!U.has($[0]))&&(b=b.filter($=>!U.has($[0])));let O=(b.length?b:W.length?W:je)[Math.floor(Math.random()*Math.max(1,b.length||1))],w=Qo[t.aspect_ratio]?t.aspect_ratio:"9:16",[I,D]=Qo[w],Y=Math.max(10,Math.round(Number(t.duration_seconds)||24)),T={...a,...t.style?.colors||{}},Q=s,_=ze(s?.slug||s?.palette?.theme||"",{...s?.palette||{},...a});if(e?.lookAuto!=="own"&&_.key!=="custom"){let $=!!(u&&l);if($){let Ct=[...new Set([_.key,...k.styles||[],...k.alts||[]])].filter(ut=>we[ut]&&!($&&ut===l));if(Ct.length>1||Ct.length===1&&Ct[0]!==_.key){let ut=Ct.map(vt=>[vt,1/(1+Pt(P,h=>h.look===vt)*1.8+(vt===_.key&&$?.6:0))]),S=Math.random()*ut.reduce((vt,[,h])=>vt+h,0),Bt=ut[ut.length-1][0];for(let[vt,h]of ut)if(S-=h,S<=0){Bt=vt;break}Bt!==_.key&&(Q={slug:Bt,palette:{}})}}}let R=ze(Q?.slug||Q?.palette?.theme||"",{...Q?.palette||{},...Q===s?a:{}}),E=(i||[]).filter($=>($.kind||"image")==="image"&&$.role!=="logo"&&!/logo/i.test($.name||"")).map($=>$.url),pt=yo({direction:k.id||"general",angle:O[0],photos:E.length,group:N,memory:P,solemn:It.test(`${e?.category||""} ${e?.name||""}`),prev:u?m:null,look:R.key}),At=Mo(t,{brief:e||{},assets:i,salt:u,avoid:y,colors:T,look:R,angle:O[0],structure:pt}),rt=he(e||{},t),zt=rt?null:(i||[]).find($=>($.kind||"image")==="image"&&($.role==="logo"||/logo/i.test($.name||""))),F=null,Rt=At.font,q="",$t=null,mt=rt&&!!(e?.personalMessage||(e?.memories||[]).length);if(r&&!mt)try{let $=pe(t,e||{},i),Ct=e?.kind==="personal"||rt?{occasion:e?.category||$.cat,person:e?.name||void 0,relationship:e?.relationship,milestone:e?.milestone,owner_message:e?.personalMessage,memories:e?.memories,extra:e?.extra,pasted:e?.pasteText?String(e.pasteText).slice(0,1500):void 0}:{brand:At.brand,category:$.cat,messages:$.headlines,strengths:$.features,products:$.products,call_to_action:$.cta,contact:$.phone,address:$.address,goal:$.goal,offer:e?.offer,when:e?.when,extra:e?.extra,pasted:e?.pasteText?String(e.pasteText).slice(0,2500):void 0},ut=(i||[]).filter(M=>(M.kind||"image")==="image").map(M=>`- url "${M.url}" (${M.role||"photo"}${M.description?`, shows: ${M.description}`:""})`).join(`
`)||"- none",S=[].concat(e?.scenes||[]).filter(M=>be[M]),Bt=S.length?`

THE OWNER CHOSE THESE BEATS (include each, adapted to this business): ${S.map(M=>`${M} -> ${be[M].join(" or ")}`).join("; ")}.`:"",{text:vt}=await Ra(oo({system:Ea({duration:Y,aspect:w}),messages:[{role:"user",images:d,text:`THE LOOK (the owner's chosen style): ${R.theme} stages ("bg": "${R.theme}" for most beats; one or two contrasting beats are fine), ${R.energy} energy${R.energy==="high"?' (fast cuts, "slam" hooks, whip/zoom/drop transitions)':R.energy==="calm"?' (unhurried, "build" or "glow" hooks, push/fade/rise transitions)':""}.

THE BUSINESS (facts you may use, typed by the owner; clean them up): ${JSON.stringify(Ct)}

ASSETS (use exact urls):
${ut}${Bt}${y.length?`

THE LAST VERSION USED THESE BEATS (make this one clearly different: another hook, another order, another stage colour): ${y.join(", ")}${n?`. Its idea was: "${n}"`:""}`:""}

CREATIVE DIRECTION: ${k.concept} STORYTELLING ANGLE FOR THIS FILM (follow it; do not use the standard recipe): ${O[1]}

THE STRUCTURE (fixed, from the content):
${wo(pt)}${N!=="business"?`

THIS IS NOT AN ADVERT. Never use these beats: ${[...Se].join(", ")}, and no price, offer, order or shop language. NO website, NO phone number, NO "visit", "call", "order", "follow" or "subscribe" line unless the owner gave one. Write warm, specific lines for this person and occasion, using the owner's own words where they gave a message; never invent facts about the person.`:`

Use at most ONE phone-screen beat (${[...Se].join(", ")}), and only if it genuinely fits this business; a WhatsApp chat is only for businesses that take orders on WhatsApp.`}

A rule-based draft (arrangement only, you may ignore it): ${JSON.stringify(At.beats.map(M=>M.type+(M.layout?":"+M.layout:"")))}

Direct the film. ${Y} seconds, ${w}.`}],model:Na,temperature:.9,maxOutputTokens:8e3,json:!0,timeoutMs:Zo,thinking:Aa}),Zo,"The AI director"),h=JSON.parse(String(vt).match(/\{[\s\S]*\}/)[0]);if(F=Ca(h.beats,{duration:Y,assets:i}),F&&pt.presentation&&(F=me(F,pt),!pt.presentation.cta&&F.some(M=>M.type==="button")&&F.length>4&&(F=F.filter(M=>M.type!=="button"))),F){let M=`${$.phone||""} ${$.address||""} ${e?.contact||""} ${e?.pasteText||""} ${e?.extra||""}`.toLowerCase().replace(/\s+/g,"");F=F.map(z=>z.type==="end"&&z.contact&&!M.includes(String(z.contact).toLowerCase().replace(/\s+/g,""))?{...z,contact:$.phone||$.address||void 0}:z)}if(F&&(F=fe(F,pt,{photoUrls:E})),ko.includes(h.motion)&&($t=h.motion),F&&N!=="business"){let M=F.filter(z=>!Se.has(z.type));M.length>=3&&(F=M)}if(F&&N==="business"){let M=0,z=F.filter(re=>!Se.has(re.type)||++M<=1);z.length>=3&&(F=z)}ye.includes(h.font)&&(Rt=h.font),q=A(h.concept,160)}catch($){console.warn("[motion] director failed, using the composer:",$.message)}let xt=!!F;F||(F=At.beats);let at=t.sound||(t.sfx===!1?"none":"sfx"),kt=at==="own"&&t.music_url?{url:t.music_url}:at==="piano"||at==="soft"?{url:`/music/${at}.mp3`,builtin:at}:null,bt=xt&&$t?$t:pt.presentation?.motion||"kinetic",ht=[e?.intent,...Be(e?.pasteText),...Be(e?.extra)],tt=[e?.name,e?.headline,...[].concat(e?.headlines||[],e?.features||[],e?.products||[],e?.ctas||[],e?.phrases||[]),e?.cta,e?.offer,e?.when,e?.contact,e?.personalMessage,...[].concat(e?.memories||[])],Ut=Ko(F,{energy:R.energy||"medium",caps:qt,motion:bt,forbid:ht,keep:tt});F=Ut.beats;let se={...bo(F,R),angle:O[0],presentation:pt.presentation?.id||"",motion:bt,intended:{opening:pt.opening,ending:pt.ending,photos:pt.photos}};Vo(se);let H={W:I,H:D,qa:Ut.fixes,angle:O[0],motion:bt,sig:se,concept:q,seed:Ma(`${At.brand}${u}${Math.random()}`),brand:At.brand,logo:zt?.url||null,font:R.ui||Rt,look:R,accent:At.accent,accent2:R.accent2,beats:F,sound:at==="none"?"none":"on",music:kt};return{html:zo(H),data:H,concept:q,source:xt?"gemini":"template",aiSkipped:mt}}var qe=3,nn=t=>typeof t=="string"?t.trim():"",Xe=t=>Array.isArray(t)?t.flatMap(e=>typeof e=="string"?[e]:e&&typeof e=="object"?[e.name||e.title||e.label,e.price||e.value].filter(Boolean).map(String):[]):[],ie=(...t)=>t.map(nn).filter(Boolean).join(" ").replace(/\s+/g," ").trim(),Gt=t=>t&&!/[.!?]$/.test(t)?`${t}.`:t;function on(t,e=""){switch(t.type){case"words":return Gt(Xe(t.lines).join(" "));case"icon":return Gt(ie(t.prefix,e));case"search":return Gt(ie(nn(t.lead).replace(/\?*$/,"?"),t.title));case"button":return Gt(ie(t.lead,t.label));case"end":return Gt(ie(e?e+".":"",t.tagline,t.contact?`Call ${t.contact}`:""));default:return Gt(ie(t.lead,t.title,t.label,t.name,t.value,t.price,...Xe(t.lines),...Xe(t.items).slice(0,4),t.text,t.sub))}}function Wa(t,e){let i=Math.max(2,Math.floor(e*qe)),a=t.split(/\s+/);if(a.length<=i)return t;let d=t.match(/[^.!?]+[.!?]*/g)||[t],r="";for(let u of d){if((r+u).split(/\s+/).filter(Boolean).length>i)break;r+=u}return(r||a.slice(0,i).join(" ")).trim()}function Da(t){let e=xe(t);if(!e?.beats?.length)return null;let i=0,a=[];return e.beats.forEach((d,r)=>{let u=i,y=i+d.dur;i=y;let s=d.dur-.35,c=v=>v.split(/\s+/).filter(Boolean).length,n=on(d,e.brand),l=d.type==="end"?on(d,""):"",m=c(n)<=s*qe?n:l&&c(l)<=s*qe?l:Wa(l||n,s);m&&a.push({id:`b${r+1}`,start:Math.round(u*100)/100,end:Math.round(y*100)/100,voiceover:m})}),a.length?a:null}export{ya as busyError,Pa as directMotion,sa as isMotion,ae as isPlaceholder,xa as isThinBrief,Da as motionVoiceScenes,ha as qaHtml,ca as qaPlan,xe as readMotion};
