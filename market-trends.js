/* V29.33 — Évolution annuelle des mentions, labels et attentes du marché (slides A à G).
   Audit préalable du 01/12/2026 (Suivi tous contrats du 30/11/2026, validé par l'utilisateur) :
   - un seul champ Salesforce « Opération: Mentions » (pas de champ « mention obtenue ») → pas de slide « demandé / atteint » ;
   - mentions présentes seulement pour les opérations ayant un code (créées depuis 2019) ;
   - « Performance environnementale BEE Standard » (versions L à O) = « Sans mention » (validé) → même famille ;
   - axe certification : « Certification: Date de décision CD », sinon « Date de décision de certification » (validé) ;
   - pas de règle d'éligibilité documentée → « part des opérations du panel portant la mention », jamais « taux de pénétration ».
   Unité principale : l'opération unique ; un couple opération–mention n'est compté qu'une fois ; une famille ne compte
   qu'une fois une opération qui porte plusieurs mentions de cette famille.
   Les slides s'ajoutent depuis le catalogue (« manual ») : elles ne sont jamais insérées d'office dans une présentation. */
(function(){'use strict';
const A=window.OBSAnalytics; if(!A) return;
const TYPES=[
  {type:'mtFamilies',label:'Mentions — évolution des familles',slug:'mentions-evolution-familles',manual:true,family:'Évolution des mentions et labels'},
  {type:'mtMovers',label:'Mentions — progressions et reculs',slug:'mentions-progressions-reculs',manual:true,family:'Évolution des mentions et labels'},
  {type:'mtHeatmap',label:'Mentions — heatmap annuelle',slug:'mentions-heatmap',manual:true,family:'Évolution des mentions et labels'},
  // V29.36 : même heatmap, réglée sur les niveaux de performance (champ « Opération: Performance » + colonnes « Niveau … »).
  {type:'mtPerfHeatmap',label:'Performances — heatmap annuelle',slug:'performances-heatmap',manual:true,family:'Évolution des mentions et labels'},
  {type:'mtEmerging',label:'Mentions — émergence',slug:'mentions-emergence',manual:true,family:'Évolution des mentions et labels'},
  {type:'mtTransition',label:'Mentions — transitions réglementaires',slug:'mentions-transitions',manual:true,family:'Évolution des mentions et labels'},
  {type:'mtCreatedCertified',label:'Mentions — nouvelles opérations / certifiées',slug:'mentions-creees-certifiees',manual:true,family:'Évolution des mentions et labels'},
  {type:'mtMoaFamilies',label:'Mentions — familles de maîtres d’ouvrage',slug:'mentions-familles-moa',manual:true,family:'Évolution des mentions et labels'}
];
const MT=new Set(TYPES.map(t=>t.type));
const common={axis:'created',measure:'share',unit:'operations',level:'family',source:'mentions',nature:'all',includeCancelled:false,includePrelim:false,moaFamilies:null,region:'',client:'',yearFrom:'',yearTo:'',sameDate:false,minCount:10,topN:10,page:1,sort:'total',showValues:true,selected:null,minPanel:30};
const defaults={
  mtFamilies:{...common,title:'ÉVOLUTION DES GRANDES FAMILLES DE MENTIONS',subtitle:'Part des opérations du panel portant chaque famille, par année',maxLines:6,layout:'auto',focus:'',showValues:false},
  mtMovers:{...common,title:'MENTIONS EN PROGRESSION ET EN RECUL',subtitle:'Variation entre deux années',level:'mention',yearA:'',yearB:'',metric:'pts',topN:5,sameDate:true},
  mtHeatmap:{...common,title:'HEATMAP ANNUELLE DES MENTIONS',subtitle:'Part des opérations du panel, par année',level:'mention',topN:15},
  mtPerfHeatmap:{...common,source:'performance',title:'HEATMAP ANNUELLE DES PERFORMANCES',subtitle:'Part des opérations du panel, par année',level:'mention',topN:15},
  mtEmerging:{...common,title:'ÉMERGENCE DES NOUVEAUX LABELS ET MENTIONS',subtitle:'Mentions apparues après le début de la base',level:'mention',minCount:5,measure:'count'},
  mtTransition:{...common,title:'TRANSITIONS RÉGLEMENTAIRES',subtitle:'Nombre d’opérations par génération, par année',preset:'icConstruction',measure:'count'},
  mtCreatedCertified:{...common,title:'NOUVELLES OPÉRATIONS ET CERTIFIÉES',subtitle:'Mentions des opérations créées et des opérations certifiées la même année (deux populations distinctes)',year:''},
  mtMoaFamilies:{...common,title:'ATTENTES PAR FAMILLE DE MAÎTRE D’OUVRAGE',subtitle:'Part des opérations du panel portant chaque famille de mentions',moaPanels:null,maxLines:4}
};
TYPES.forEach(t=>{A.TYPES.push(t);A.defaults[t.type]=defaults[t.type];});

/* ---------------- normalisation et familles ---------------- */
const norm=s=>String(s??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[’']/g,"'").replace(/\s+/g,' ').trim();
const FAMILY_RULES=[
  // V29.52 : « Sans mention » renommée BEE ; BEE+ et l'option TFPB réunies ; BBC Effinergie Rénovation, Rénovation 2024 et label Effinergie Rénovation réunis
  ['BEE',/^sans mention$|performance environnementale bee standard/],
  ['BEE+',/tfpb|^bee\+/],
  ['BBCA',/bbca/],
  ['Effinergie Rénovation',/renovation 2024 - premiere|bbc effinergie renovation|^label effinergie renovation/],
  ['Labels Effinergie neuf',/effinergie/],
  ['BPEC',/\(bpec\)/],['BPE',/\(bpe\)/],['E+C-',/e\+c-/],['Biosourcé',/biosourc/],
  ['Qualité de l’air',/qualite de l'air/],['Acoustique renforcée',/acoustique/],['Évaluation des charges',/evaluation des charges/],
  ['Habitat Qualité',/habitat qualite/],['Taxinomie européenne',/taxinomie/],['Performance environnementale (étoiles)',/performance environnementale/],
  ['Autres mentions',/./]
];
const FAMILIES=FAMILY_RULES.map(r=>r[0]);
const PERF_RULES=[['RT 2012',/rt ?2012/],['RE 2020 réglementaire',/reglementaire/],['RE 2020 — seuils anticipés 2028 / 2031',/2028|2031/],['RE 2020',/re ?2020|ic (construction|energie)|^cep|^bbio/],['Rénovation (gains, étiquettes, niveaux)',/renovation|gain|etiquette|niveau (150|80)|isolation|ges/],['Autres performances',/./]];
const FAM_COLORS={'BEE+':'#06402B','BEE':'#9aa5a1','BBCA':'#3b6ea8','BBC Effinergie Rénovation':'#b8901c','BBC Effinergie Rénovation 2024 – Première étape':'#dcc067','Effinergie Rénovation':'#b8901c','Labels Effinergie neuf':'#7d6aa8','BPEC':'#2a8f84','BPE':'#89c2b9','E+C-':'#6b7b74','Biosourcé':'#7f9136','Qualité de l’air':'#4f8fb8','Acoustique renforcée':'#9a6f95','Évaluation des charges':'#ad8566','Habitat Qualité':'#94a3a0','Taxinomie européenne':'#3d5a80','Performance environnementale (étoiles)':'#b4c0bb','Sans mention':'#8e9995','Autres mentions':'#c2cac7',
  'RT 2012':'#9aa5a1','RE 2020 réglementaire':'#b9dcc6','RE 2020':'#5fae84','RE 2020 — seuils anticipés 2028 / 2031':'#06402B','Rénovation (gains, étiquettes, niveaux)':'#b8901c','Autres performances':'#c2cac7'};
const EXTRA=['#06402B','#3b6ea8','#b8901c','#2a8f84','#7d6aa8','#7f9136','#4f8fb8','#9a6f95','#ad8566','#3d5a80','#5fae84','#6b7b74'];
const RULES_KEY='obslide.mentionFamilies.v1';
let overrides={}; try{overrides=JSON.parse(localStorage.getItem(RULES_KEY)||'{}')||{};}catch{overrides={};}
const saveOverrides=()=>{rulesVersion++;try{localStorage.setItem(RULES_KEY,JSON.stringify(overrides));}catch{}};
let rulesVersion=0; const FAM_MEMO=new Map(), MENTION_MEMO=new Map(), PERF_MEMO=new Map();
const FAM_ALIAS={'Sans mention':'BEE','BEE+ option TFPB / Option TFPB':'BEE+','BBC Effinergie Rénovation':'Effinergie Rénovation','BBC Effinergie Rénovation 2024 – Première étape':'Effinergie Rénovation'};
function family(label){ if(overrides[label]) return FAM_ALIAS[overrides[label]]||overrides[label]; let f=FAM_MEMO.get(label); if(f===undefined){ const n=norm(label); f=(FAMILY_RULES.find(r=>r[1].test(n))||FAMILY_RULES[FAMILY_RULES.length-1])[0]; FAM_MEMO.set(label,f); } return f; }
function perfFamily(label){ let f=PERF_MEMO.get(label); if(f===undefined){ const n=norm(label); f=(PERF_RULES.find(r=>r[1].test(n))||PERF_RULES[PERF_RULES.length-1])[0]; PERF_MEMO.set(label,f); } return f; }
// Mention précise = intitulé sans version ni dérogation ; la version reste l'intitulé d'origine.
function mentionOf(label){
  let m=MENTION_MEMO.get(label); if(m!==undefined) return m;
  m=String(label).replace(/\s*\((?:v\d|version|\d{1,2}\/\d{1,2}\/\d{4})[^)]*\)/gi,'').replace(/\s*(?:avec|sans) d[ée]rogation de points/gi,'')
    .replace(/(biosourc[ée] .*?niveau)\s+(?:2013|2024)\b/i,'$1').replace(/\s+/g,' ').trim();
  MENTION_MEMO.set(label,m); return m;
}
function versionTag(label){
  const s=String(label); let m=s.match(/\(V(\d+)\.\d/i); if(m&&/bbca/i.test(s)) return 'V'+m[1]+'.x';
  m=s.match(/version du \d{1,2}\/\d{1,2}\/(\d{4})/i); if(m) return m[1];
  m=s.match(/\b(2013|2017|2024)\b/); return m?m[1]:'';
}
const split=v=>[...new Set(String(v||'').split(/\s*(?:\n+|;|\||<br\s*\/?>)\s*/i).map(x=>x.replace(/^[-–—•]+\s*/,'').trim()).filter(Boolean))];
const perfName=n=>/^niveau\s+(?=[^\d\s])/i.test(n)?n.replace(/^niveau\s+/i,''):n;

/* ---------------- dates ---------------- */
function parseDate(v){
  if(v==null||v==='') return null;
  if(v instanceof Date) return isNaN(v)?null:v;
  if(typeof v==='number'||/^\d{5}(?:\.\d+)?$/.test(String(v).trim())){ const n=Number(v); if(n>20000&&n<80000) return new Date(Date.UTC(1899,11,30)+Math.round(n)*864e5); }
  const s=String(v).trim(); let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/); if(m) return new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));
  m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/); if(m){ let y=+m[3]; if(y<100) y+=2000; return new Date(Date.UTC(y,+m[2]-1,+m[1])); }
  return null;
}
const doy=d=>Math.floor((d-Date.UTC(d.getUTCFullYear(),0,1))/864e5);
// V29.34.1 : en-têtes résolus une fois par jeu de colonnes (avant : chaque en-tête de chaque ligne normalisé à chaque lecture → 5 à 6 s par slide).
const HDR=new Map(), HDR_RULES={created:/^date de creation de l'affaire$/,created2:/^date de creation$/,cd:/^certification: date de decision cd$/,old:/^date de decision de certification$/,contract:/^numero du contrat$|^contrat: numero/,group:/^nom de la societe: groupe principal nom$/,region:/^region de l'operation$/};
function hdrOf(r){ const keys=Object.keys(r), sig=keys.join('\u0001'); let m=HDR.get(sig); if(!m){ m={}; for(const [f,re] of Object.entries(HDR_RULES)) m[f]=keys.filter(k=>re.test(norm(k))); if(HDR.size>50) HDR.clear(); HDR.set(sig,m); } return m; }
function rawField(o,f){ for(const r of (o.rawRows||[o.raw]||[])){ if(!r) continue; for(const k of hdrOf(r)[f]){ const v=r[k]; if(v!=null&&String(v).trim()) return v; } } return ''; }
const RE_CREATED=/^date de creation de l'affaire$/, RE_CREATED2=/^date de creation$/, RE_CD=/^certification: date de decision cd$/, RE_CERT_OLD=/^date de decision de certification$/;

/* ---------------- enregistrements par opération ---------------- */
const CACHE=new WeakMap(), LAST={}, REC=new WeakMap();
function records(ops,h){
  const now=Date.now(), anon=!!h.anonymized;
  return ops.map(o=>{
    const hit=REC.get(o); if(hit&&hit.anon===anon) return hit.r;
    const cd=parseDate(rawField(o,'created'))||parseDate(rawField(o,'created2'));
    const td=parseDate(rawField(o,'cd'))||parseDate(rawField(o,'old'));
    const contracts=new Set(); (o.rawRows||[]).forEach(r=>{ if(!r) return; for(const k of hdrOf(r).contract){ const v=r[k]; if(v!=null&&String(v).trim()) contracts.add(String(v).trim().replace(/^0+/,'')); } });
    const ref=String(o.referential||'').trim(), nr=norm(ref);
    const ments=split(o.mentions), perfs=split(o.performance).map(perfName).filter(x=>!/^voir (les )?mentions?$/.test(norm(x)));
    const rec={code:String(o.code||'').trim(),name:h.anonymized?'':String(o.name||'').trim(),ref,nature:/exploitation/.test(nr)?'exploit':/renov/.test(nr)?'reno':'neuf',
      state:o.contractState||'active',ev:String(o.rawStatus||'').trim(),moaFam:String(o.moaType||'').trim()||'Non précisée',moa:h.anonymized?'':String(o.moa||'').trim(),
      grp:h.anonymized?'':String(rawField(o,'group')||'').trim(),region:String(rawField(o,'region')||'').trim(),dep:String(o.department||'').trim(),
      cd:cd&&cd.getTime()<=now?cd:null,td:td&&td.getTime()<=now?td:null,cy:cd?cd.getUTCFullYear():(Number(o.createdYear)||0),ty:td?td.getUTCFullYear():0,
      nc:Math.max(1,contracts.size),lg:Math.max(0,h.dataNumber(o.dwellings)||0),bt:Math.max(0,h.dataNumber(o.buildings)||0),m:ments,p:perfs,pFilled:!!String(o.performance||'').trim()};
    REC.set(o,{anon,r:rec}); return rec;
  });
}
// V29.34.2 : Obslide affiche une COPIE des réglages de la slide (loadTabData) : les enregistrements sont donc retrouvés par les
// filtres de la slide (barre « Filtres de la slide active »), pas par l'objet. Avant : repli sur le dernier calcul (filtres ignorés).
const BYFILTER=new Map();
const stable=v=>Array.isArray(v)?'['+v.map(stable).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().filter(k=>v[k]!=null).map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}':JSON.stringify(v??null);
const fkey=model=>stable(model?.dataFilter||{});
function aggregate(type,ops,model,h){ const R=records(ops,h||{}); if(Array.isArray(h?.allOps)) R.cut=cutoffOf(records(h.allOps,h)); // date de référence = toute la base, pas le sous-ensemble filtré
  CACHE.set(model,R); BYFILTER.set(fkey(model),R); if(BYFILTER.size>100) BYFILTER.delete(BYFILTER.keys().next().value); LAST[type]=R; }
const recsOf=(type,model)=>BYFILTER.get(fkey(model))||CACHE.get(model)||LAST[type]||null;

/* ---------------- calculs ---------------- */
function cutoffOf(R){ if(R.cut!==undefined) return R.cut; let mx=0; R.forEach(r=>{ if(r.cd&&r.cd>mx) mx=+r.cd; if(r.td&&r.td>mx) mx=+r.td; }); return mx?new Date(mx):null; }
function incompleteYear(cut){ if(!cut) return 0; const end=Date.UTC(cut.getUTCFullYear(),11,20); return +cut<end?cut.getUTCFullYear():0; }
function itemsOf(r,model,level){
  const src=model.source==='performance'?r.p:r.m;
  if(level==='version') return src.map(x=>[x,x]);
  if(level==='mention') return [...new Map(src.map(x=>[mentionOf(x),x])).keys()].map(k=>[k,k]);
  const f=new Map(); src.forEach(x=>{ const k=model.source==='performance'?perfFamily(x):family(x); f.set(k,(f.get(k)||new Set()).add(mentionOf(x))); });
  return [...f.entries()].map(([k,s])=>[k,k,s.size]);
}
const known=(r,model)=>model.source==='performance'?r.pFilled:r.m.length>0;
function weight(r,unit,occ=1){ return unit==='contracts'?r.nc:unit==='dwellings'?r.lg:unit==='buildings'?r.bt:unit==='occurrences'?occ:1; }
function baseFilter(R,model){
  const fams=Array.isArray(model.moaFamilies)?new Set(model.moaFamilies):null, cl=norm(model.client);
  return R.filter(r=>{
    if(model.nature&&model.nature!=='all'&&r.nature!==model.nature) return false;
    if(r.state==='cancel'&&!model.includeCancelled) return false;
    if(r.state==='prelim'&&!model.includePrelim) return false;
    if(fams&&!fams.has(r.moaFam)) return false;
    if(model.region&&r.region!==model.region) return false;
    if(cl&&!norm(r.moa+' '+r.grp).includes(cl)) return false;
    return true;
  });
}
function yearOf(r,axis){ return axis==='certified'?r.ty:r.cy; }
function dateOf(r,axis){ return axis==='certified'?r.td:r.cd; }
// Tableau complet : panel par année + séries (numérateur pondéré, dénominateur pondéré, part).
// V29.34.1 : résultats mémorisés par jeu d'enregistrements et réglages (un rendu appelait compute plusieurs fois).
const MEMO=new WeakMap();
function compute(R,model,opts={}){
  const o={axis:opts.axis??model.axis,level:opts.level??model.level,sameDate:opts.sameDate??!!model.sameDate,years:opts.years||null};
  const key=JSON.stringify([o,rulesVersion,model.source,model.unit,model.nature,model.includeCancelled,model.includePrelim,model.moaFamilies,model.region,model.client,model.yearFrom,model.yearTo,model.minPanel,model.measure]);
  let m=MEMO.get(R); if(!m){ m=new Map(); MEMO.set(R,m); } let hit=m.get(key); if(hit) return hit;
  if(m.size>200) m.clear(); hit=computeRaw(R,model,o); m.set(key,hit); return hit;
}
function computeRaw(R,model,{axis,level,sameDate,years}){
  const cut=cutoffOf(R), inc=incompleteYear(cut), cutDoy=cut?doy(cut):366;
  const F=baseFilter(R,model).filter(r=>yearOf(r,axis)&&(!sameDate||!dateOf(r,axis)||doy(dateOf(r,axis))<=cutDoy));
  const allYears=[...new Set(F.map(r=>yearOf(r,axis)))].sort((a,b)=>a-b);
  const panel={}; allYears.forEach(y=>panel[y]={all:0,ex:0,exW:0});
  const ser=new Map(), unit=model.unit;
  for(const r of F){ const y=yearOf(r,axis), p=panel[y]; p.all++; if(!known(r,model)) continue; p.ex++; p.exW+=weight(r,unit==='occurrences'?'operations':unit);
    for(const [k,label,occ] of itemsOf(r,model,level)){ let s=ser.get(k); if(!s){ s={key:k,name:label,values:{},total:0,ops:{}}; ser.set(k,s); }
      const v=s.values[y]||(s.values[y]={n:0,w:0}); v.n++; v.w+=weight(r,unit,occ||1); s.total+=weight(r,unit,occ||1); (s.ops[y]||(s.ops[y]=[])).push(r); } }
  allYears.forEach(y=>{ panel[y].cov=panel[y].all?panel[y].ex/panel[y].all:0; });
  // Première année couverte à 75 % au moins (début par défaut).
  const firstGood=allYears.find(y=>panel[y].cov>=.75&&panel[y].ex>=model.minPanel)||allYears[0];
  const from=Number(model.yearFrom)||firstGood, to=Number(model.yearTo)||allYears[allYears.length-1];
  const ys=(years||allYears.filter(y=>y>=from&&y<=to));
  const series=[...ser.values()].map(s=>{ ys.forEach(y=>{ const v=s.values[y]; const d=panel[y]?.exW||0; if(v) v.share=d?v.w/d:null; }); s.period=ys.reduce((a,y)=>a+(s.values[y]?.w||0),0); return s; }).filter(s=>s.period>0);
  return {cut,inc:sameDate?0:inc,sameDate,years:ys,allYears,panel,series,F,firstGood};
}
const val=(s,y,model,C)=>{ const v=s.values[y]; if(!C.panel[y]||!C.panel[y].ex) return null; if(!v) return 0; return model.measure==='share'&&model.unit!=='occurrences'?v.share:v.w; };
function colorMap(names,level,model){
  const out={}; let i=0, byFam={};
  names.forEach(n=>{ let fam=level==='family'?n:(model.source==='performance'?perfFamily(n):family(n)); const base=FAM_COLORS[fam];
    if(level==='family'){ out[n]=base||EXTRA[i++%EXTRA.length]; return; }
    const k=byFam[fam]=(byFam[fam]||0)+1; out[n]=base?shade(base,(k-1)*0.22):EXTRA[i++%EXTRA.length]; });
  return out;
}
function shade(hex,t){ const c=hex.match(/\w\w/g).map(x=>parseInt(x,16)); const m=t%0.88; return '#'+c.map(v=>Math.round(v+(255-v)*m).toString(16).padStart(2,'0')).join(''); }
function selectSeries(C,model,max){
  const sel=Array.isArray(model.selected)&&model.selected.length?model.selected:null;
  const sorted=C.series.slice().sort((a,b)=>b.period-a.period);
  return sel?sel.map(k=>sorted.find(s=>s.key===k)).filter(Boolean):sorted.filter(s=>s.key!=='Autres mentions'&&s.key!=='Autres performances').slice(0,max);
}

/* ---------------- formats ---------------- */
const fmtN=n=>n==null?'—':Math.round(n).toLocaleString('fr-FR');
const fmtP=(x,d=0)=>x==null?'—':(x*100).toLocaleString('fr-FR',{maximumFractionDigits:d,minimumFractionDigits:d})+' %';
const fmtV=(x,model)=>x===0?'0':model.measure==='share'&&model.unit!=='occurrences'?(x!=null&&x>0&&x<0.0005?'< 0,1 %':fmtP(x,x!=null&&x<0.1?1:0)):fmtN(x);
const UNIT={operations:'opérations',contracts:'contrats',occurrences:'occurrences de mentions',dwellings:'logements',buildings:'bâtiments'};
const NAT={all:'Neuf, rénovation et exploitation',neuf:'Neuf',reno:'Rénovation',exploit:'Exploitation'};
const dateFr=d=>d?`${String(d.getUTCDate()).padStart(2,'0')}/${String(d.getUTCMonth()+1).padStart(2,'0')}/${d.getUTCFullYear()}`:'—';
const ddmm=d=>d?`${String(d.getUTCDate()).padStart(2,'0')}/${String(d.getUTCMonth()+1).padStart(2,'0')}`:'';
const esc0=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// Pied de page méthodologique + avertissements (obligatoires sur chaque slide).
function foot(model,C,extra=[],axisText=''){
  const ys=C.years, ex=ys.reduce((a,y)=>a+(C.panel[y]?.ex||0),0), all=ys.reduce((a,y)=>a+(C.panel[y]?.all||0),0);
  const filters=[NAT[model.nature]||NAT.all,model.includeCancelled?'annulées et abandonnées incluses':'hors annulées et abandonnées',model.includePrelim?'versions préliminaires incluses':'',
    ...Object.entries(model.dataFilter||{}).filter(([,v])=>Array.isArray(v)).map(([k,v])=>({years:'Année',referentials:'Référentiel',mentions:'Mentions',moas:'Maître d’ouvrage',statuses:'Évaluation'}[k]||k)+' : '+(v.length>3?v.slice(0,3).join(', ')+'…':v.join(', ')||'aucun')),
    Array.isArray(model.moaFamilies)?'MOA : '+model.moaFamilies.join(', '):'',model.region?'Région : '+model.region:'',model.client?'Client : '+model.client:''].filter(Boolean).join(' · ');
  const axis=axisText||(model.axis==='certified'?'année de certification (décision CD, sinon ancienne date de décision)':'année de création de l’affaire');
  const den=model.measure==='share'&&model.unit!=='occurrences'?`Dénominateur : ${UNIT[model.unit]} du panel dont ${model.source==='performance'?'la performance':'la mention'} est renseignée${model.source==='performance'?'':' (« Sans mention », famille BEE, compris)'}`:`Valeurs en nombre de ${UNIT[model.unit]}`;
  const warn=[...extra];
  const low=ys.filter(y=>C.panel[y]&&C.panel[y].cov<.75); if(low.length) warn.push('Couverture partielle : '+low.map(y=>`${y} (${fmtP(C.panel[y].cov)})`).join(', '));
  if(C.inc&&ys.includes(C.inc)) warn.push(`${C.inc} incomplète (dernière date observée : ${dateFr(C.cut)})`);
  if(C.sameDate) warn.push(`Comparaison à date équivalente : du 01/01 au ${ddmm(C.cut)} de chaque année`);
  if(model.axis==='certified') warn.push(model.source==='performance'?'Niveau de performance enregistré sur l’opération, pas une preuve d’obtention':'Mention enregistrée sur l’opération, pas une preuve d’obtention');
  return `<div class="mt-foot"><div>Source : Observatoire Prestaterre (Salesforce) · dernière date observée : ${dateFr(C.cut)} · période ${ys[0]||'—'}–${ys[ys.length-1]||'—'} · axe : ${axis}</div>
    <div>Filtres : ${esc0(filters)} · Effectif : ${fmtN(all)} opérations, dont ${fmtN(ex)} exploitables · ${den}</div>
    ${warn.length?`<div class="mt-warn">⚠ ${warn.map(esc0).join(' · ')}</div>`:''}</div>`;
}
const NOT_CONNECTED='Aucune donnée : connecte les données de l’Observatoire (bouton Données).';
const emptyPage=(h,model,msg)=>h.head(model.title,model.subtitle)+`<div class="an-empty an-empty-page">${msg}</div>`;

/* ---------------- graphiques ---------------- */
function lineSvg(years,series,model,C,colors,{W=1490,H=470,endLabels=true,compact=false,max=null,big=false}={}){
  const R=endLabels?230:compact?(big?26:14):24, L=compact?(big?62:44):62, T=compact?(big?18:14):22, B=compact?(big?40:30):44;
  const vals=series.flatMap(s=>years.map(y=>val(s,y,model,C)).filter(v=>v!=null));
  const mx=max!=null?max:Math.max(model.measure==='share'?0.05:1,...vals)*1.08;
  const x=i=>L+(years.length<2?(W-L-R)/2:i*(W-L-R)/(years.length-1)), yy=v=>T+(H-T-B)*(1-v/mx);
  const pctAxis=model.measure==='share'&&model.unit!=='occurrences', fs=big?17:compact?12:15;
  const ticks=[0,.25,.5,.75,1].map(t=>t*mx);
  let out=`<svg class="mt-svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-label="Évolution annuelle">`;
  out+=ticks.map(t=>`<line x1="${L}" x2="${W-R}" y1="${yy(t)}" y2="${yy(t)}" stroke="#e3ebe7"/><text x="${L-8}" y="${yy(t)+5}" text-anchor="end" font-size="${fs-2}" fill="#5b6b65">${pctAxis?Math.round(t*100)+' %':fmtN(t)}</text>`).join('');
  out+=years.map((y,i)=>`<text x="${x(i)}" y="${H-(big?12:compact?8:14)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${y===C.inc?'#8a9a95':'#0b5d43'}">${y}${y===C.inc&&!compact?'*':''}</text>`).join('');
  const ends=[], labs=[];
  series.forEach(s=>{ const c=colors[s.key]; let seg=[], prev=null;
    years.forEach((y,i)=>{ const v=val(s,y,model,C);
      if(v==null){ prev=null; return; } // année non renseignée : pas de liaison artificielle
      if(prev){ const dash=y===C.inc?' stroke-dasharray="7 6"':''; seg.push(`<line x1="${x(prev.i)}" y1="${yy(prev.v)}" x2="${x(i)}" y2="${yy(v)}" stroke="${c}" stroke-width="${big?3.5:compact?2.5:3.5}" stroke-linecap="round"${dash}/>`); }
      prev={i,v}; });
    out+=seg.join('');
    years.forEach((y,i)=>{ const v=val(s,y,model,C); if(v==null) return; out+=`<circle cx="${x(i)}" cy="${yy(v)}" r="${big?5:compact?3:4.5}" fill="#fff" stroke="${c}" stroke-width="2.2"/>`;
      if(model.showValues&&(!compact||big)) labs.push({i,y:yy(v)-11,c,t:fmtV(v,model)}); });
    const li=years.map((y,i)=>[i,val(s,y,model,C)]).filter(p=>p[1]!=null).pop(); if(li) ends.push({s,c,y:yy(li[1]),x:x(li[0]),v:li[1]}); });
  // valeurs : étiquettes d'une même année écartées d'au moins une hauteur de texte
  const gapL=big?15:14; [...new Set(labs.map(l=>l.i))].forEach(i=>{ const L=labs.filter(l=>l.i===i).sort((a,b)=>a.y-b.y); for(let k=1;k<L.length;k++) if(L[k].y-L[k-1].y<gapL) L[k].y=L[k-1].y+gapL; });
  out+=labs.map(l=>`<text x="${x(l.i)}" y="${l.y}" text-anchor="middle" font-size="${big?14:13}" font-weight="700" fill="${l.c}" paint-order="stroke" stroke="#fff" stroke-width="3">${l.t}</text>`).join('');
  if(endLabels){ ends.sort((a,b)=>a.y-b.y); for(let i=1;i<ends.length;i++) if(ends[i].y-ends[i-1].y<20) ends[i].y=ends[i-1].y+20;
    ends.forEach(e=>{ out+=`<text x="${W-R+14}" y="${e.y+5}" font-size="15" font-weight="800" fill="${e.c}">${esc0(trunc(e.s.name,20))} ${fmtV(e.v,model)}</text>`; }); }
  return out+'</svg>';
}
const trunc=(s,n)=>String(s).length>n?String(s).slice(0,n-1)+'…':String(s);
function legend(series,colors,model){ return `<div class="mt-legend">${series.map(s=>`<span><i style="background:${colors[s.key]}"></i>${esc0(s.name)}</span>`).join('')}</div>`; }

/* ---------------- rendus ---------------- */
function html(type,model,h){
  if(!MT.has(type)) return baseHtml(type,model,h);
  const R=recsOf(type,model); if(!R||!R.length) return emptyPage(h,model,NOT_CONNECTED);
  try{ return RENDER[type](model,R,h); }catch(e){ console.error(e); return emptyPage(h,model,'Calcul impossible : '+esc0(e.message)); }
}
const RENDER={
  mtPerfHeatmap(model,R,h){ return RENDER.mtHeatmap(model,R,h); },
  mtFamilies(model,R,h){
    const C=compute(R,model); if(!C.years.length) return emptyPage(h,model,'Aucune opération dans ce périmètre.');
    const shown=selectSeries(C,model,Number(model.maxLines)||6), colors=colorMap(shown.map(s=>s.key),model.level,model);
    const focus=shown.find(s=>s.key===model.focus)||shown[0];
    let kpis='';
    if(focus){ const pts=C.years.map(y=>[y,val(focus,y,model,C)]).filter(p=>p[1]!=null), a=pts[0], b=pts[pts.length-1];
      if(a&&b){ const share=model.measure==='share'&&model.unit!=='occurrences', d=b[1]-a[1];
        const dl=share?`${d>=0?'+':''}${(d*100).toLocaleString('fr-FR',{maximumFractionDigits:1})} pt${Math.abs(d*100)>=2?'s':''}`:`${d>=0?'+':''}${fmtN(d)}`;
        kpis=`<div class="mt-kpis"><div class="mt-kpi"><span>${esc0(focus.name)} — ${a[0]}</span><b>${fmtV(a[1],model)}</b></div><div class="mt-kpi"><span>${esc0(focus.name)} — ${b[0]}${b[0]===C.inc?'*':''}</span><b>${fmtV(b[1],model)}</b></div><div class="mt-kpi"><span>Évolution ${a[0]} → ${b[0]}</span><b class="${d>=0?'up':'down'}">${dl}</b></div></div>`; } }
    const multiples=model.layout==='multiples'||(model.layout!=='lines'&&shown.length>(Number(model.maxLines)||6));
    let chart;
    if(!shown.length) chart='<div class="an-empty">Coche au moins une série dans le panneau de droite.</div>';
    else if(multiples){ const mx=Math.max(0.01,...shown.flatMap(s=>C.years.map(y=>val(s,y,model,C)||0)))*1.1;
      chart=`<div class="mt-multiples" style="grid-template-columns:repeat(${Math.min(4,Math.ceil(Math.sqrt(shown.length)))},1fr)">${shown.map(s=>`<div class="mt-mini"><h4 style="color:${colors[s.key]}">${esc0(s.name)}</h4>${lineSvg(C.years,[s],model,C,colors,{W:520,H:230,endLabels:false,compact:true,max:mx})}</div>`).join('')}</div>`; }
    else chart=lineSvg(C.years,shown,model,C,colors);
    return `${h.head(model.title,model.subtitle)}${kpis}<div class="mt-body ${kpis?'with-kpis':''}"><div class="mt-chart">${chart}</div>${multiples?'':legend(shown,colors,model)}</div>${foot(model,C)}`;
  },
  mtMovers(model,R,h){
    const base=compute(R,model,{sameDate:false}); const ys=base.allYears; if(ys.length<2) return emptyPage(h,model,'Il faut au moins deux années de données.');
    const yB=Number(model.yearB)||ys[ys.length-1], yA=Number(model.yearA)||ys[ys.indexOf(yB)-1]||ys[0];
    const C=compute(R,model,{years:[yA,yB]});
    const share=model.measure==='share'&&model.unit!=='occurrences', min=Number(model.minCount)||0;
    const rows=C.series.map(s=>{ const a=s.values[yA], b=s.values[yB], va=share?(a?.share||0):(a?.w||0), vb=share?(b?.share||0):(b?.w||0), na=a?.n||0, nb=b?.n||0;
      const d=model.metric==='rel'?(va?(vb-va)/va:null):(vb-va); return {s,va,vb,na,nb,d}; })
      .filter(r=>Math.max(r.na,r.nb)>=min&&r.d!=null&&Math.abs(r.d)>=(share&&model.metric!=='rel'?0.0005:model.metric==='rel'?0.005:0.5));
    const N=Number(model.topN)||5, up=rows.filter(r=>r.d>0).sort((a,b)=>b.d-a.d).slice(0,N), down=rows.filter(r=>r.d<0).sort((a,b)=>a.d-b.d).slice(0,N);
    const mx=Math.max(1e-9,...[...up,...down].map(r=>Math.abs(r.d)));
    const dl=r=>model.metric==='rel'?`${r.d>0?'+':''}${(r.d*100).toLocaleString('fr-FR',{maximumFractionDigits:0})} %`:share?`${r.d>0?'+':''}${(r.d*100).toLocaleString('fr-FR',{maximumFractionDigits:1})} pt${Math.abs(r.d*100)>=2?'s':''}`:`${r.d>0?'+':''}${fmtN(r.d)}`;
    const row=r=>`<div class="mt-div-row"><div class="mt-div-label"><b>${esc0(r.s.name)}</b><small>${share?`${fmtP(r.va,1)} → ${fmtP(r.vb,1)}`:`${fmtN(r.va)} → ${fmtN(r.vb)}`} · ${fmtN(r.na)} → ${fmtN(r.nb)} op.</small></div>
      <div class="mt-div-track"><div class="mt-div-half neg">${r.d<0?`<i style="width:${(Math.abs(r.d)/mx*100).toFixed(1)}%"></i><em>${dl(r)}</em>`:''}</div><div class="mt-div-axis"></div><div class="mt-div-half pos">${r.d>0?`<i style="width:${(r.d/mx*100).toFixed(1)}%"></i><em>${dl(r)}</em>`:''}</div></div></div>`;
    const sub=`${yA} → ${yB}${C.sameDate?` (au ${ddmm(C.cut)})`:''} · ${model.metric==='rel'?'variation relative':share?'variation en points de pourcentage':'variation absolue'} · effectif minimal ${min} op.`;
    const body=up.length||down.length?`${up.length?`<h3 class="mt-h3 pos">Top ${up.length} des progressions</h3>${up.map(row).join('')}`:''}${down.length?`<h3 class="mt-h3 neg">Top ${down.length} des reculs</h3>${down.map(row).join('')}`:''}`:'<div class="an-empty">Aucune variation au-dessus de l’effectif minimal.</div>';
    const extra=model.metric==='rel'?['Variation relative non calculée quand la valeur initiale est nulle']:[];
    return `${h.head(model.title,model.subtitle,sub)}<div class="mt-body"><div class="mt-diverging">${body}</div></div>${foot(model,C,extra)}`;
  },
  mtHeatmap(model,R,h){
    const C=compute(R,model); if(!C.years.length) return emptyPage(h,model,'Aucune opération dans ce périmètre.');
    const first=firstSeen(R,model,model.level), sorter={total:(a,b)=>b.period-a.period,name:(a,b)=>a.name.localeCompare(b.name,'fr'),
      last:(a,b)=>(val(b,C.years[C.years.length-1],model,C)||0)-(val(a,C.years[C.years.length-1],model,C)||0),
      growth:(a,b)=>((val(b,C.years[C.years.length-1],model,C)||0)-(val(b,C.years[0],model,C)||0))-((val(a,C.years[C.years.length-1],model,C)||0)-(val(a,C.years[0],model,C)||0))}[model.sort]||((a,b)=>b.period-a.period);
    const sel=Array.isArray(model.selected)&&model.selected.length?C.series.filter(s=>model.selected.includes(s.key)):C.series;
    const all=sel.slice().sort(sorter), N=Number(model.topN)||15, pages=Math.max(1,Math.ceil(all.length/N)), page=Math.min(pages,Math.max(1,Number(model.page)||1)), rows=all.slice((page-1)*N,page*N);
    const mx=Math.max(1e-9,...rows.flatMap(s=>C.years.map(y=>val(s,y,model,C)||0)));
    const STEPS=['#eef6f1','#cfe6d8','#9fd0b2','#5fae84','#22825a','#06402B'];
    const cell=(s,y)=>{ const p=C.panel[y];
      if(!p||!p.ex) return `<td class="mt-na" title="Donnée non disponible">n.d.</td>`;
      if(first[s.key]&&y<first[s.key]) return `<td class="mt-before" title="Pas encore observée dans la base">—</td>`;
      const v=val(s,y,model,C)||0, k=v<=0?0:Math.min(5,1+Math.floor(v/mx*4.999)), low=p.ex<(Number(model.minPanel)||0);
      return `<td style="background:${STEPS[k]};color:${k>=4?'#fff':'#21302c'}" class="${low?'mt-low':''}">${model.showValues?fmtV(v,model):''}${low?'*':''}</td>`; };
    const share=model.measure==='share'&&model.unit!=='occurrences';
    return `${h.head(model.title,model.subtitle,`${model.level==='family'?'Familles':model.source==='performance'?'Niveaux de performance':'Mentions'} — ${all.length>N?`page ${page}/${pages}, `:''}${rows.length} sur ${all.length}`)}
      <div class="mt-body"><table class="mt-heat"><thead><tr><th></th>${C.years.map(y=>`<th>${y}${y===C.inc?'*':''}<small>n = ${fmtN(C.panel[y]?.ex||0)}</small></th>`).join('')}</tr></thead>
      <tbody>${rows.map(s=>`<tr><th title="${esc0(s.name)}">${esc0(trunc(s.name,58))}</th>${C.years.map(y=>cell(s,y)).join('')}</tr>`).join('')}</tbody></table>
      <div class="mt-scale"><span>${share?'0 %':'0'}</span>${STEPS.map(c=>`<i style="background:${c}"></i>`).join('')}<span>${fmtV(mx,model)}</span>
        <span class="mt-key"><i class="mt-k-na"></i>n.d. : année sans donnée</span><span class="mt-key"><i class="mt-k-before"></i>— : pas encore observée</span><span class="mt-key">* : panel < ${fmtN(model.minPanel)} op.</span><span class="mt-key"><i style="background:#eef6f1"></i>0 : zéro réel</span></div></div>${foot(model,C)}`;
  },
  mtEmerging(model,R,h){
    const C=compute(R,model); if(!C.years.length) return emptyPage(h,model,'Aucune opération dans ce périmètre.');
    const first=firstSeen(R,model,model.level), start=C.allYears.find(y=>C.panel[y].ex>=(Number(model.minPanel)||1))||C.allYears[0], last=C.years[C.years.length-1], share=model.measure==='share'&&model.unit!=='occurrences';
    const rows=C.series.filter(s=>first[s.key]>start&&(s.values[last]?.n||0)>=(Number(model.minCount)||0))
      .map(s=>({s,fy:first[s.key],n0:s.values[first[s.key]]?.w||0,n1:s.values[last]?.w||0,sh:s.values[last]?.share??0,last3:C.years.slice(-3).map(y=>[y,val(s,y,model,C)])}))
      .sort((a,b)=>b.n1-a.n1).slice(0,Number(model.topN)||10);
    const mx=Math.max(1,...rows.map(r=>Math.max(r.n0,r.n1)));
    const body=rows.length?`<div class="mt-emerg"><div class="mt-emerg-head"><span>Mention</span><span>1re année observée</span><span>Opérations : 1re année / ${last}${last===C.inc?'*':''}</span><span>Part ${last}</span><span>3 dernières années</span></div>
      ${rows.map(r=>`<div class="mt-emerg-row"><b title="${esc0(r.s.name)}">${esc0(trunc(r.s.name,48))}</b><span class="mt-fy">${r.fy}</span>
        <span class="mt-pair"><i class="a" style="width:${(r.n0/mx*100).toFixed(1)}%"></i><em>${fmtN(r.n0)}</em><i class="b" style="width:${(r.n1/mx*100).toFixed(1)}%"></i><em>${fmtN(r.n1)}</em></span>
        <span class="mt-share">${fmtP(r.sh,1)}</span><span class="mt-spark">${r.last3.map(([y,v])=>`<span><small>${y}</small>${v==null?'n.d.':fmtV(v,model)}</span>`).join('')}</span></div>`).join('')}</div>`
      :'<div class="an-empty">Aucune mention apparue après le début de la base au-dessus de l’effectif minimal.</div>';
    return `${h.head(model.title,model.subtitle,`Première apparition dans la base Prestaterre (depuis ${start}), pas la date de création officielle du label.`)}<div class="mt-body">${body}</div>${foot(model,C,[`Mentions déjà présentes en ${start} exclues (début de la base)`])}`;
  },
  mtTransition(model,R,h){
    const P=PRESETS[model.preset]||PRESETS.icConstruction;
    const m2={...model,source:P.source,nature:P.nature&&model.nature==='all'?P.nature:model.nature,level:'version'};
    const C=compute(R,m2); if(!C.years.length) return emptyPage(h,model,'Aucune opération dans ce périmètre.');
    // Séries de la génération : regroupement des intitulés d'origine selon les règles du préréglage.
    const groups=P.series.map(([name,re,color,reg])=>{ const vals={}; C.years.forEach(y=>{ const set=new Set(); C.series.filter(s=>re.test(norm(s.key))).forEach(s=>(s.ops[y]||[]).forEach(r=>set.add(r))); const w=[...set].reduce((a,r)=>a+weight(r,m2.unit),0); const d=C.panel[y]?.exW||0; vals[y]={n:set.size,w,share:d?w/d:null}; }); return {key:name,name,color,reg,values:vals}; });
    const share=m2.measure==='share'&&m2.unit!=='occurrences', v=(g,y)=>!C.panel[y]?.ex?null:share?g.values[y].share:g.values[y].w;
    const mx=Math.max(1e-9,...groups.flatMap(g=>C.years.map(y=>v(g,y)||0)));
    const bars=`<div class="mt-groups">${C.years.map(y=>`<div class="mt-group"><div class="mt-gbars">${groups.map(g=>{ const x=v(g,y); return `<div class="mt-gbar${g.reg&&x?' reg':''}" style="height:${x==null?0:(x/mx*100).toFixed(1)}%;background:${g.reg?'#ffffff':g.color};border-color:${g.color}"><em>${x==null?'n.d.':model.showValues?fmtV(x,m2):''}</em></div>`; }).join('')}</div><div class="mt-gyear">${y}${y===C.inc?'*':''}</div></div>`).join('')}</div>`;
    const leg=`<div class="mt-legend">${groups.map(g=>`<span><i class="${g.reg?'reg':''}" style="background:${g.reg?'#ffffff':g.color};border-color:${g.color}"></i>${esc0(g.name)}</span>`).join('')}</div>`;
    return `${h.head(model.title,model.subtitle,P.note)}<div class="mt-body"><div class="mt-chart">${bars}</div>${leg}</div>${foot(m2,C,['Catégories non exclusives : une opération peut figurer dans plusieurs séries'])}`;
  },
  mtCreatedCertified(model,R,h){
    const c1=compute(R,model,{axis:'created',sameDate:false}), c2=compute(R,model,{axis:'certified',sameDate:false});
    const yrs=c2.allYears.filter(y=>c1.allYears.includes(y)); if(!yrs.length) return emptyPage(h,model,'Aucune année commune aux créations et aux certifications.');
    const inc=incompleteYear(cutoffOf(R)), Y=Number(model.year)||yrs.filter(y=>y!==inc).pop()||yrs[yrs.length-1];
    const A=compute(R,model,{axis:'created',years:[Y]}), B=compute(R,model,{axis:'certified',years:[Y]});
    const share=model.measure==='share'&&model.unit!=='occurrences', keys=[...new Set([...A.series,...B.series].map(s=>s.key))];
    const get=(C,k)=>C.series.find(s=>s.key===k);
    let rows=keys.map(k=>{ const a=get(A,k), b=get(B,k); return {k,name:(a||b).name,va:a?val(a,Y,model,A)||0:0,vb:b?val(b,Y,model,B)||0:0,na:a?.values[Y]?.n||0,nb:b?.values[Y]?.n||0}; })
      .filter(r=>Math.max(r.na,r.nb)>=(Number(model.minCount)||0));
    if(Array.isArray(model.selected)&&model.selected.length) rows=rows.filter(r=>model.selected.includes(r.k));
    rows=rows.sort((a,b)=>Math.max(b.va,b.vb)-Math.max(a.va,a.vb)).slice(0,Number(model.topN)||10);
    const mx=Math.max(1e-9,...rows.flatMap(r=>[r.va,r.vb]));
    const pa=A.panel[Y]||{ex:0,cov:0}, pb=B.panel[Y]||{ex:0,cov:0};
    const lab=(v,n)=>share?`${fmtP(v,1)} (${fmtN(n)})`:fmtN(v);
    const body=`<div class="mt-paired-head"><span class="c">■ Créées en ${Y}${Y===A.inc?'*':''} : ${fmtN(pa.ex)} opérations avec mention</span><span class="t">■ Certifiées en ${Y}${Y===B.inc?'*':''} : ${fmtN(pb.ex)} opérations avec mention</span></div>
      ${rows.map(r=>`<div class="mt-paired-row"><b title="${esc0(r.name)}">${esc0(trunc(r.name,46))}</b><div class="mt-paired-bars"><div><i class="c" style="width:${(r.va/mx*100).toFixed(1)}%"></i><em>${lab(r.va,r.na)}</em></div><div><i class="t" style="width:${(r.vb/mx*100).toFixed(1)}%"></i><em>${lab(r.vb,r.nb)}</em></div></div></div>`).join('')}`;
    const extra=['Deux populations différentes : l’écart n’est ni un taux d’échec ni un taux d’obtention','Certifiées : mention enregistrée sur l’opération, pas une preuve d’obtention'];
    if(pb.cov<.75) extra.unshift(`Certifiées ${Y} : mention renseignée pour ${fmtP(pb.cov)} des opérations seulement`);
    const C={...A,years:[Y],panel:{[Y]:{all:pa.all+pb.all,ex:pa.ex+pb.ex,cov:1}}};
    return `${h.head(model.title,model.subtitle)}<div class="mt-body"><div class="mt-paired">${body}</div></div>${foot({...model,axis:'created'},C,extra,`créations ${Y} (date de création de l’affaire) et certifications ${Y} (décision CD, sinon ancienne date de décision)`)}`;
  },
  mtMoaFamilies(model,R,h){
    const C0=compute(R,model); if(!C0.years.length) return emptyPage(h,model,'Aucune opération dans ce périmètre.');
    const fams=[...new Set(baseFilter(R,model).map(r=>r.moaFam))];
    const panels=Array.isArray(model.moaPanels)&&model.moaPanels.length?model.moaPanels:['Promoteur','Bailleur social','Autres'];
    const shown=selectSeries(C0,model,Number(model.maxLines)||4), colors=colorMap(shown.map(s=>s.key),model.level,model);
    const per=panels.map(p=>{ const list=p==='Toutes'?fams:p==='Autres'?fams.filter(f=>!panels.includes(f)):[p]; const C=p==='Toutes'?C0:compute(R,{...model,moaFamilies:list},{years:C0.years}); return {p,list,C}; });
    const nP=per.length, pW=Math.round((1490-22*(nP-1))/nP-26), pH=nP>=3?505:nP===2?495:480; // vue = place réelle du panneau : pas de marges perdues
    const mx0=Math.max(0.01,...per.flatMap(x=>shown.map(s=>x.C.series.find(z=>z.key===s.key)).filter(Boolean).flatMap(s=>C0.years.map(y=>val(s,y,model,x.C)||0))))*1.1;
    const mx=model.measure==='share'&&model.unit!=='occurrences'?Math.min(1,Math.ceil(mx0*5)/5):mx0; // graduations rondes : maximum multiple de 20 %, repères tous les 5 % ou plus
    const body=`<div class="mt-moa" style="grid-template-columns:repeat(${per.length},1fr)">${per.map(x=>{ const ser=shown.map(s=>x.C.series.find(z=>z.key===s.key)||{key:s.key,name:s.name,values:{}});
      return `<div class="mt-moa-panel"><h4>${esc0(x.p==='Toutes'?'Toutes familles confondues':x.p==='Autres'?'Autres familles':x.p)}</h4>${lineSvg(C0.years,ser,model,x.C,colors,{W:pW,H:pH,endLabels:false,compact:true,big:true,max:mx})}
        <div class="mt-moa-den">${C0.years.map(y=>{ const n=x.C.panel[y]?.ex||0; return `<span class="${n<(Number(model.minPanel)||0)?'low':''}">${y} : ${fmtN(n)}${n<(Number(model.minPanel)||0)?'*':''}</span>`; }).join('')}</div></div>`; }).join('')}</div>`;
    return `${h.head(model.title,model.subtitle,'Même échelle, mêmes années et mêmes couleurs pour chaque famille ; effectif exploitable sous chaque graphique.')}<div class="mt-body">${body}${legend(shown,colors,model)}</div>${foot(model,C0,[...(per.some(x=>C0.years.some(y=>(x.C.panel[y]?.ex||0)<(Number(model.minPanel)||0)))?[`* panel de moins de ${model.minPanel} opérations : tendance fragile`]:[]),...(model.nature==='all'?['Neuf et rénovation mélangés : filtrer la nature pour comparer les familles à type de projet égal']:[])])}`;
  }
};
function firstSeen(R,model,level){ const f={}; baseFilter(R,model).forEach(r=>{ if(!known(r,model)||!r.cy) return; const y=model.axis==='certified'?r.ty:r.cy; if(!y) return; itemsOf(r,model,level).forEach(([k])=>{ if(!f[k]||y<f[k]) f[k]=y; }); }); return f; }
const PRESETS={
  rtRe:{label:'Neuf : RT 2012 → RE 2020',source:'performance',nature:'neuf',note:'Niveaux de performance du champ « Performance » (opérations neuves).',series:[['Niveaux RT 2012',/rt ?2012/,'#9aa5a1'],['RE 2020 — niveau réglementaire',/reglementaire|^re 2020$/,'#9fd0b2',true],['RE 2020 — niveaux renforcés',/(?=.*(re ?2020|ic |cep|bbio))(?!.*reglementaire)(?!^re 2020$)/,'#06402B']]},
  icConstruction:{label:'Seuils carbone IC Construction 2025 → 2028 → 2031',source:'performance',nature:'neuf',note:'Seuil réglementaire en contour pointillé ; niveaux anticipés en vert, du plus clair (2025) au plus foncé (2031).',series:[['IC Construction 2025 réglementaire',/ic construction 2025 reglementaire/,'#cfe6d8',true],['IC Construction 2025',/^ic construction 2025$/,'#9fd0b2'],['IC Construction 2028',/ic construction 2028/,'#22825a'],['IC Construction 2031',/ic construction 2031/,'#06402B']]},
  icEnergie:{label:'IC Énergie 2025 → 2028',source:'performance',nature:'neuf',note:'Seuil réglementaire en contour pointillé ; niveaux anticipés en vert.',series:[['IC Énergie 2025 réglementaire',/ic energie 2025 reglementaire/,'#cfe6d8',true],['IC Énergie 2025',/^ic energie 2025$/,'#5fae84'],['IC Énergie 2028',/ic energie 2028/,'#06402B']]},
  bbcReno:{label:'BBC Effinergie Rénovation : anciennes versions → 2024',source:'mentions',nature:'',note:'Versions du label BBC Effinergie Rénovation (logement) et première étape 2024.',series:[['BBC Effinergie Rénovation (version 2011)',/bbc effinergie renovation \(version du \d+\/\d+\/2011/,'#e9d9a6'],['BBC Effinergie Rénovation (version 2021)',/bbc effinergie renovation \(version du \d+\/\d+\/2021/,'#c9a227'],['BBC Effinergie Rénovation 2024',/bbc effinergie renovation 2024 \(/,'#8f6f12'],['BBC Effinergie Rénovation 2024 – Première étape',/renovation 2024 - premiere/,'#5a4608']]},
  bbca:{label:'BBCA : versions V1.x, V3.x, V4.x',source:'mentions',nature:'',note:'Versions des référentiels BBCA telles qu’indiquées dans l’intitulé de la mention ; référentiels distincts, pas une suite unique.',series:[['BBCA V1.x',/bbca.*\(v1\./,'#bcd0e6'],['BBCA V3.x',/bbca.*\(v3\./,'#6f97c4'],['BBCA V4.x',/bbca.*\(v4\./,'#2f5682']]},
  biosource:{label:'Label Bâtiment Biosourcé 2013 → 2024',source:'mentions',nature:'',note:'Versions 2013 et 2024 du label Bâtiment Biosourcé, tous niveaux.',series:[['Biosourcé 2013',/biosourc.*2013/,'#b7c58a'],['Biosourcé 2024',/biosourc.*2024/,'#5f6e22']]}
};

/* ---------------- réglages ---------------- */
let ACTIVE=null, cfg={};
function configure(o){ cfg=o||{}; }
function controls(type,model,h){
  if(!MT.has(type)) return baseControls(type,model,h);
  ACTIVE={type,model};
  const {field,selectField,toggleField}=h, p=k=>`${type}.${k}`, R=recsOf(type,model)||[];
  const texts=`<div class="control-section"><h3>Textes</h3>${field('Titre',p('title'),'text')}${field('Sous-titre',p('subtitle'),'text')}</div>`;
  const opt=(a)=>a.map(([value,label])=>({value,label}));
  const axis=selectField('Axe temporel',p('axis'),opt([['created','Année de création (nouvelles demandes)'],['certified','Année de certification (production)']]));
  const measure=selectField('Valeur',p('measure'),opt([['share','Part des opérations du panel'],['count','Volume']]));
  const unit=selectField('Unité',p('unit'),opt([['operations','Opérations uniques'],['contracts','Contrats uniques'],['occurrences','Occurrences de mentions'],['dwellings','Logements'],['buildings','Bâtiments']]));
  const level=selectField('Niveau de lecture',p('level'),opt([['family','Famille consolidée'],['mention','Mention précise'],['version','Version (intitulé d’origine)']]));
  const source=selectField('Suivre',p('source'),opt([['mentions','Mentions et labels'],['performance','Niveaux de performance']]));
  const regions=[...new Set(R.map(r=>r.region).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
  const fams=[...new Set(R.map(r=>r.moaFam))].sort((a,b)=>a.localeCompare(b,'fr'));
  const famSel=Array.isArray(model.moaFamilies)?new Set(model.moaFamilies):null;
  const perim=`<div class="control-section"><h3>Périmètre</h3>
    ${selectField('Neuf / rénovation / exploitation',p('nature'),opt([['all','Tous'],['neuf','Neuf'],['reno','Rénovation'],['exploit','Exploitation']]))}
    ${toggleField('Inclure les annulations et abandons',p('includeCancelled'))}${toggleField('Inclure les versions préliminaires',p('includePrelim'))}
    ${selectField('Région',p('region'),[{value:'',label:'Toutes'},...regions.map(r=>({value:r,label:r}))])}
    ${field('Client ou groupe (contient)',p('client'),'text')}
    <div class="field"><label>Familles de maître d’ouvrage</label><div class="mt-checks">${fams.map(f=>`<label><input type="checkbox" data-mt-moa="${esc0(f)}" ${!famSel||famSel.has(f)?'checked':''}> ${esc0(f)}</label>`).join('')}</div></div>
    <p class="help">Statut d’évaluation, référentiel et client précis : filtres de la slide (barre au-dessus).</p></div>`;
  const yearsF=`${field('Première année (vide = auto)',p('yearFrom'),'number',{step:1,allowBlank:true})}${field('Dernière année (vide = auto)',p('yearTo'),'number',{step:1,allowBlank:true})}${toggleField('Comparaison à date équivalente',p('sameDate'))}`;
  const disp=`${toggleField('Afficher les valeurs',p('showValues'))}${field('Effectif minimal (opérations)',p('minCount'),'number',{step:1,min:0})}${field('Panel minimal par année',p('minPanel'),'number',{step:1,min:0})}`;
  let specific='';
  if(type==='mtFamilies') specific=`${selectField('Disposition',p('layout'),opt([['auto','Automatique (petits graphiques au-delà du maximum)'],['lines','Courbes superposées'],['multiples','Petits graphiques multiples']]))}${field('Courbes au maximum',p('maxLines'),'number',{step:1,min:1,max:12})}`;
  if(type==='mtMovers'){ const ys=compute(R,model,{sameDate:false}).allYears; specific=`${selectField('Année de départ',p('yearA'),[{value:'',label:'Auto (année précédente)'},...ys.map(y=>({value:String(y),label:String(y)}))])}${selectField('Année d’arrivée',p('yearB'),[{value:'',label:'Auto (dernière année)'},...ys.map(y=>({value:String(y),label:String(y)}))])}
    ${selectField('Variation',p('metric'),opt([['pts','En points de pourcentage'],['abs','Absolue (volume)'],['rel','Relative (%)']]))}${selectField('Classement',p('topN'),[5,10,15].map(n=>({value:n,label:'Top '+n})))}`; }
  if(type==='mtHeatmap'||type==='mtPerfHeatmap') specific=`${selectField('Lignes par page',p('topN'),[10,15].map(n=>({value:n,label:'Top '+n})))}${field('Page',p('page'),'number',{step:1,min:1})}${selectField('Tri',p('sort'),opt([['total','Volume sur la période'],['last','Dernière année'],['growth','Progression sur la période'],['name','Ordre alphabétique']]))}`;
  if(type==='mtEmerging') specific=`${selectField('Classement',p('topN'),[5,10,15].map(n=>({value:n,label:'Top '+n})))}`;
  if(type==='mtTransition') specific=selectField('Transition',p('preset'),Object.entries(PRESETS).map(([k,v])=>({value:k,label:v.label})));
  if(type==='mtCreatedCertified'){ const ys=compute(R,model,{axis:'certified',sameDate:false}).allYears; specific=`${selectField('Année',p('year'),[{value:'',label:'Auto (dernière année complète)'},...ys.map(y=>({value:String(y),label:String(y)}))])}${selectField('Classement',p('topN'),[5,10,15].map(n=>({value:n,label:'Top '+n})))}<p class="help">Recommandé : 2024 et après (mentions renseignées pour au moins 86 % des certifications).</p>`; }
  if(type==='mtMoaFamilies'){ const pn=Array.isArray(model.moaPanels)&&model.moaPanels.length?model.moaPanels:['Promoteur','Bailleur social','Autres'];
    specific=`<div class="field"><label>Colonnes (familles de MOA)</label><div class="mt-checks">${['Toutes',...fams,'Autres'].map(f=>`<label><input type="checkbox" data-mt-panel="${esc0(f)}" ${pn.includes(f)?'checked':''}> ${esc0(f==='Toutes'?'Toutes familles confondues':f==='Autres'?'Autres familles (regroupées)':f)}</label>`).join('')}</div></div>${field('Mentions suivies au maximum',p('maxLines'),'number',{step:1,min:1,max:8})}`; }
  const dataSec=`<div class="control-section"><h3>Données</h3>${type==='mtTransition'?'':source}${type==='mtCreatedCertified'||type==='mtTransition'?'':axis}${measure}${unit}${type==='mtTransition'?'':level}${yearsF}${disp}${specific}</div>`;
  return texts+dataSec+seriesSection(type,model,R)+perim+checkSection(type,model,R)+rulesSection(R);
}
function seriesSection(type,model,R){
  if(type==='mtTransition') return '';
  const C=compute(R,model,{axis:type==='mtCreatedCertified'?'created':model.axis}); const list=C.series.slice().sort((a,b)=>b.period-a.period);
  const sel=Array.isArray(model.selected)&&model.selected.length?new Set(model.selected):null;
  const auto=type==='mtFamilies'||type==='mtMoaFamilies'?new Set(selectSeries(C,model,Number(model.maxLines)||6).map(s=>s.key)):null;
  return `<div class="control-section"><h3>Séries</h3><input type="search" class="mt-search" data-mt-search placeholder="Rechercher une mention…">
    <div class="mt-checks mt-series">${list.map(s=>`<label data-mt-name="${esc0(norm(s.name))}"><input type="checkbox" data-mt-sel="${esc0(s.key)}" ${sel?(sel.has(s.key)?'checked':''):(auto?(auto.has(s.key)?'checked':''):'checked')}> ${esc0(s.name)} <small>(${fmtN(s.period)})</small></label>`).join('')}</div>
    <button type="button" class="ghost" data-mt-action="clearSel">Sélection automatique</button></div>`;
}
let lastCsv=null;
function checkSection(type,model,R){
  const C=compute(R,model,{axis:type==='mtCreatedCertified'?'certified':model.axis}); const ys=C.years;
  return `<div class="control-section"><h3>Contrôle des chiffres</h3><p class="help">Numérateur / dénominateur par année (${UNIT[model.unit]}). Le CSV permet de refaire chaque calcul.</p>
    <div class="mt-check-table"><table><tr><th>Année</th><th>Opérations</th><th>Exploitables</th><th>Couverture</th></tr>${ys.map(y=>`<tr><td>${y}</td><td>${fmtN(C.panel[y].all)}</td><td>${fmtN(C.panel[y].ex)}</td><td>${fmtP(C.panel[y].cov)}</td></tr>`).join('')}</table></div>
    <button type="button" data-mt-action="csv">Exporter le tableau (CSV)</button>
    <div class="field"><label>Voir les opérations d’un chiffre</label><select data-mt-drill-s>${C.series.sort((a,b)=>b.period-a.period).map(s=>`<option value="${esc0(s.key)}">${esc0(s.name)}</option>`).join('')}</select>
    <select data-mt-drill-y>${ys.map(y=>`<option>${y}</option>`).join('')}</select><button type="button" class="ghost" data-mt-action="drill">Afficher</button></div><div class="mt-drill" data-mt-drill-out></div></div>`;
}
function rulesSection(R){
  const labels=[...new Map(R.flatMap(r=>r.m).map(l=>[l,l])).keys()].sort((a,b)=>a.localeCompare(b,'fr'));
  return `<div class="control-section"><details><summary><b>Règles de regroupement des mentions</b> (${labels.length} intitulés)</summary>
    <p class="help">Famille consolidée de chaque intitulé d’origine. Les intitulés d’origine sont toujours conservés (niveau « Version »). Réglage gardé dans ce navigateur.</p>
    <div class="mt-rules">${labels.map(l=>`<div class="mt-rule"><span title="${esc0(l)}">${esc0(l)}</span><select data-mt-rule="${esc0(l)}">${FAMILIES.map(f=>`<option ${family(l)===f?'selected':''}>${esc0(f)}</option>`).join('')}</select></div>`).join('')}</div>
    <button type="button" class="ghost" data-mt-action="resetRules">Rétablir les règles par défaut</button></details></div>`;
}
function refresh(withControls=true){ cfg.refresh?.(withControls); }
function csvFor(type,model,R){
  const rows=[['niveau','serie','annee','numerateur_operations','numerateur_ponderé','denominateur_ponderé','part','unite','axe']];
  const C=compute(R,model,{axis:type==='mtCreatedCertified'?'created':model.axis});
  C.series.forEach(s=>C.years.forEach(y=>{ const v=s.values[y]; rows.push([model.level,s.name,y,v?.n||0,v?.w||0,C.panel[y]?.exW||0,v?.share!=null?String(v.share.toFixed(4)).replace('.',','):'',UNIT[model.unit],model.axis]); }));
  return rows.map(r=>r.map(c=>/[;"\n]/.test(String(c))?`"${String(c).replace(/"/g,'""')}"`:c).join(';')).join('\n');
}
document.addEventListener('change',e=>{
  const t=e.target; if(!ACTIVE||!t?.closest) return; const {type,model}=ACTIVE, R=recsOf(type,model)||[];
  if(t.matches('[data-mt-sel]')){ const boxes=[...document.querySelectorAll('[data-mt-sel]')]; model.selected=boxes.filter(b=>b.checked).map(b=>b.dataset.mtSel); refresh(false); }
  else if(t.matches('[data-mt-moa]')){ const boxes=[...document.querySelectorAll('[data-mt-moa]')], on=boxes.filter(b=>b.checked).map(b=>b.dataset.mtMoa); model.moaFamilies=on.length===boxes.length?null:on; refresh(true); }
  else if(t.matches('[data-mt-panel]')){ model.moaPanels=[...document.querySelectorAll('[data-mt-panel]')].filter(b=>b.checked).map(b=>b.dataset.mtPanel); refresh(false); }
  else if(t.matches('[data-mt-rule]')){ const l=t.dataset.mtRule, def=(FAMILY_RULES.find(r=>r[1].test(norm(l)))||[])[0]; if(t.value===def) delete overrides[l]; else overrides[l]=t.value; saveOverrides(); refresh(false); }
});
document.addEventListener('input',e=>{ const t=e.target; if(!t?.matches?.('[data-mt-search]')) return; const q=norm(t.value); document.querySelectorAll('.mt-series [data-mt-name]').forEach(l=>{ l.style.display=!q||l.dataset.mtName.includes(q)?'':'none'; }); });
document.addEventListener('click',e=>{
  const b=e.target?.closest?.('[data-mt-action]'); if(!b||!ACTIVE) return; const {type,model}=ACTIVE, R=recsOf(type,model)||[]; const act=b.dataset.mtAction;
  if(act==='clearSel'){ model.selected=null; refresh(true); }
  else if(act==='resetRules'){ overrides={}; saveOverrides(); refresh(true); }
  else if(act==='csv'){ const blob=new Blob(['﻿'+csvFor(type,model,R)],{type:'text/csv;charset=utf-8'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`obslide-${type}-donnees.csv`; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500); }
  else if(act==='drill'){ const k=document.querySelector('[data-mt-drill-s]')?.value, y=Number(document.querySelector('[data-mt-drill-y]')?.value), out=document.querySelector('[data-mt-drill-out]');
    const C=compute(R,model,{axis:type==='mtCreatedCertified'?'created':model.axis}), s=C.series.find(x=>x.key===k), list=(s?.ops[y]||[]);
    if(out) out.innerHTML=`<p class="help">${fmtN(list.length)} opération(s) — ${esc0(s?.name||'')} — ${y}</p><table>${list.slice(0,300).map(r=>`<tr><td>${esc0(r.code||'(sans code)')}</td><td>${esc0(r.name||'')}</td><td>${esc0(r.ref)}</td><td>${esc0(r.ev)}</td></tr>`).join('')}</table>${list.length>300?'<p class="help">300 premières affichées ; le CSV donne les totaux.</p>':''}`; }
});

const baseHtml=A.html, baseControls=A.controls, baseAggregate=A.aggregate;
A.html=html; A.controls=controls; A.aggregate=(type,ops,model,h)=>MT.has(type)?aggregate(type,ops,model,h):baseAggregate(type,ops,model,h);
window.OBSMarket={configure,TYPES,_test:{records,compute,family,mentionOf,versionTag,perfFamily,parseDate,PRESETS,FAMILY_RULES,setOverrides:o=>{overrides=o||{};},last:()=>LAST}};
})();
