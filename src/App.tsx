import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

const paths: Record<string,string> = {
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  chat:'M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.4-4A8.5 8.5 0 1 1 21 11.5Z M8 10h8m-8 4h5',
  books:'M4 5h4v15H4zM10 4h4v16h-4zM16 6l3-1 4 14-4 1z',
  search:'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
  chart:'M3 3v18h18M8 16v-5m5 5V7m5 9v-8',
  settings:'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z M9 3h6l.4 2.5 2 .9 2.2-1 2 3.5-2 1.6v2.8l2 1.6-2 3.5-2.2-1-2 .9L15 21H9l-.4-2.7-2-.9-2.2 1-2-3.5 2-1.6v-2.8l-2-1.6 2-3.5 2.2 1 2-.9Z',
  plus:'M12 5v14M5 12h14', chevron:'m9 18 6-6-6-6', down:'m6 9 6 6 6-6', left:'m15 18-6-6 6-6', arrow:'M4 12h15m-6-6 6 6-6 6', send:'M12 19V5m-6 6 6-6 6 6',
  file:'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6', layers:'m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20m-10-10a18 18 0 0 1 0 20 18 18 0 0 1 0-20Z',
  sparkle:'M10 2l2.2 5.8L18 10l-5.8 2.2L10 18l-2.2-5.8L2 10l5.8-2.2L10 2Zm9 12 1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z',
  shield:'m12 22-3-1.8C5.9 18.4 4 15.5 4 12V5l8-3 8 3v7c0 3.5-1.9 6.4-5 8.2L12 22Zm-3-10 2 2 4-4',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2',
  external:'M13 4h7v7m0-7-9 9m7 0v7H4V6h7', copy:'M8 8h12v12H8zM16 4H4v12',
  refresh:'M20 7a9 9 0 1 0 1 8m-1-12v5h-5', like:'M7 10 11 4c1-1 3 0 3 2l-1 4h5a2 2 0 0 1 2 2l-2 7H7m0-9H3v9h4m0-9v9',
  check:'m5 12 4 4L19 6', info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10h.01',
  menu:'M4 6h16M4 12h16M4 18h16', close:'m6 6 12 12M18 6 6 18', database:'M21 6c0 2-4 4-9 4S3 8 3 6s4-4 9-4 9 2 9 4ZM3 6v12c0 2 4 4 9 4s9-2 9-4V6M3 12c0 2 4 4 9 4s9-2 9-4',
  pulse:'M2 12h5l3-7 4 14 3-7h5', target:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-5 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
}
function Icon({name, size=18, className=''}:{name:string;size?:number;className?:string}) {
  return <svg aria-hidden="true" className={`shrink-0 ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
function Mark({small=false}:{small?:boolean}) {
  return <span className={`grid shrink-0 place-items-center rounded-[11px] ${small?'size-9 bg-soft text-brand':'size-10 bg-[#397db8] text-white shadow-sm'}`}>
    <svg aria-hidden="true" viewBox="0 0 32 32" width={small?22:25} fill="none"><path d="M12 4.5h8v7.5h7.5v8H20v7.5h-8V20H4.5v-8H12z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="M6 16h6l2-4 3 8 2-4h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
  </span>
}

type Lang='en'|'fr'|'ar'
type LocaleText=[string,string,string]
const tr=(lang:Lang, en:string, fr:string, ar:string)=>[en,fr,ar][['en','fr','ar'].indexOf(lang)]
const nav = [
  ['overview','grid','Overview','Vue d’ensemble','نظرة عامة'],['assistant','chat','Clinical Assistant','Assistant clinique','المساعد السريري'],
  ['library','books','Documents Library','Bibliothèque','مكتبة الوثائق'],['search','search','Search & Explore','Recherche','البحث والاستكشاف'],
  ['evaluation','chart','Evaluation Center','Centre d’évaluation','مركز التقييم'],['settings','settings','Settings','Paramètres','الإعدادات'],
] as const
type View = typeof nav[number][0] | 'viewer' | 'question'
type Evidence = { id:number; title:string; short:string; org:string; year:number; page:number; pages:number; section:string; match:number; passage:LocaleText; url:string; language:string; tags:string }
const sources:Evidence[] = [
  { id:1,title:'Guideline for the pharmacological treatment of hypertension in adults',short:'WHO Hypertension Guideline',org:'World Health Organization',year:2021,page:18,pages:60,section:'3.1 · Threshold for treatment',match:98,language:'English',tags:'diagnosis diagnostic criteria adult hypertension blood pressure treatment seuil hypertension ضغط الدم',
    passage:['The guideline sets a threshold for starting medication once hypertension has been confirmed. The threshold depends on measured blood pressure and cardiovascular risk.','Le guide fixe un seuil pour commencer un traitement après confirmation de l’hypertension. Ce seuil dépend de la pression artérielle et du risque cardiovasculaire.','يحدد الدليل عتبة لبدء العلاج بعد تأكيد ارتفاع ضغط الدم. وتعتمد العتبة على قياس ضغط الدم ومخاطر القلب والأوعية الدموية.'],
    url:'https://www.who.int/publications/i/item/9789240033986' },
  { id:2,title:'HEARTS technical package: Evidence-based treatment protocols',short:'WHO HEARTS Technical Package',org:'World Health Organization',year:2018,page:12,pages:40,section:'2 · Standardized treatment protocols',match:94,language:'English',tags:'first line medication treatment protocol adult hypertension blood pressure traitement علاج',
    passage:['Standardized treatment protocols outline how teams select and adjust medicines. The protocol should be adapted to the local formulary.','Les protocoles standardisés décrivent comment choisir et ajuster les médicaments. Le protocole doit être adapté au formulaire local.','توضح بروتوكولات العلاج الموحدة كيفية اختيار الأدوية وتعديلها. ويجب تكييف البروتوكول مع قائمة الأدوية المحلية.'],
    url:'https://www.who.int/publications/i/item/WHO-NMH-NVI-18.2' },
  { id:3,title:'Guideline for the pharmacological treatment of hypertension in adults',short:'WHO Hypertension Guideline',org:'World Health Organization',year:2021,page:31,pages:60,section:'3.7 · Follow-up intervals',match:91,language:'English',tags:'monitoring patient clinical follow up hypertension blood pressure traitement suivi متابعة مراقبة',
    passage:['Follow-up is more frequent after starting or changing medication and can be spaced out once blood pressure is stable.','Le suivi est plus fréquent après le début ou la modification du traitement. Il peut être espacé lorsque la pression artérielle est stable.','تكون المتابعة أكثر تكراراً بعد بدء العلاج أو تغييره، ويمكن إطالة الفاصل بين الزيارات بعد استقرار ضغط الدم.'],
    url:'https://www.who.int/publications/i/item/9789240033986' },
]
const welcome:LocaleText=['Clinical knowledge, grounded in evidence.','Des connaissances cliniques fondées sur des preuves.','معرفة سريرية تستند إلى الأدلة.']
const subtitle:LocaleText=['Ask questions about official clinical protocols and receive answers supported by traceable medical sources.','Posez vos questions sur les protocoles cliniques officiels et recevez des réponses appuyées par des sources médicales vérifiables.','اطرح أسئلة عن البروتوكولات السريرية الرسمية وتلقّ إجابات مدعومة بمصادر طبية قابلة للتحقق.']
const initial:LocaleText=['What does the WHO recommend for the initial management of hypertension in adults?','Que recommande l’OMS pour la prise en charge initiale de l’hypertension chez l’adulte ?','ماذا توصي منظمة الصحة العالمية للتدبير الأولي لارتفاع ضغط الدم لدى البالغين؟']
const prompts: [string,LocaleText,LocaleText][] = [
  ['target',['Diagnostic criteria','Critères diagnostiques','معايير التشخيص'],['How is hypertension diagnosed in adults?','Comment diagnostiquer l’hypertension chez l’adulte ?','كيف يُشخّص ارتفاع ضغط الدم لدى البالغين؟']],
  ['file',['Treatment recommendations','Recommandations thérapeutiques','توصيات العلاج'],initial],
  ['pulse',['Patient monitoring','Surveillance du patient','مراقبة المريض'],['How should patients with hypertension be monitored?','Comment surveiller les patients hypertendus ?','كيف تتم مراقبة مرضى ارتفاع ضغط الدم؟']],
  ['clock',['Clinical follow-up','Suivi clinique','المتابعة السريرية'],['When should hypertension treatment be reviewed?','Quand réévaluer le traitement antihypertenseur ?','متى ينبغي مراجعة علاج ارتفاع ضغط الدم؟']],
]
const takeaways:LocaleText[]=[
  ['Confirm hypertension before starting medication','Confirmer l’hypertension avant le traitement','تأكيد ارتفاع ضغط الدم قبل بدء العلاج'],
  ['Choose a standardized first-line regimen','Choisir un traitement initial standardisé','اختيار نظام علاجي موحد من الخط الأول'],
  ['Arrange regular follow-up','Organiser un suivi régulier','تنظيم متابعة منتظمة'],
]
const details:LocaleText[]=[
  ['Use confirmed blood pressure readings and assess cardiovascular risk before selecting a treatment threshold.','Utiliser des mesures confirmées et évaluer le risque cardiovasculaire avant de retenir un seuil de traitement.','استخدم قراءات ضغط الدم المؤكدة وقيّم مخاطر القلب والأوعية الدموية قبل تحديد عتبة العلاج.'],
  ['Use a protocol-based approach. Consider the patient’s clinical context and which medicines are available locally.','Suivre un protocole adapté au contexte clinique du patient et aux médicaments disponibles localement.','اتبع نهجاً مبنياً على بروتوكول وراعِ السياق السريري للمريض والأدوية المتوفرة محلياً.'],
  ['Review more frequently after starting or changing therapy, then space out visits once blood pressure is stable.','Rapprocher les contrôles après le début ou la modification du traitement, puis espacer les visites après stabilisation.','كثّف المتابعة بعد بدء العلاج أو تعديله، ثم باعد بين الزيارات بعد استقرار ضغط الدم.'],
]
const metrics = [['Recall@5','94.2%'],['MRR','0.88'],['Faithfulness','96.1%'],['Answer correctness','91.4%'],['Citation precision','93.8%'],['Abstention accuracy','89.3%'],['OCR CER','2.7%'],['OCR WER','6.4%']]
const panel='rounded-xl border border-line bg-white shadow-[0_1px_2px_#152c4606]'
const button='inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-ink transition-colors hover:bg-soft'
const primary='inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#27679e] px-4 text-sm font-semibold text-white transition-colors hover:bg-ink'
const iconButton='inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-soft hover:text-ink'
const inputClass='min-h-11 w-full min-w-0 rounded-lg border border-line bg-white px-3 text-sm text-ink placeholder:text-muted'
const words=(s:string)=>s.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter(v=>v.length>2) ?? []
function retrieve(query:string) {
  if(!query.trim()) return sources.map(source=>({source, exact:false, score:1}))
  const tokens=words(query)
  const generic=['what','does','the','how','should','when','for','who','recommend','initial','management','which','does','about','with','que','pour','dans','chez','les','des','une','qui','comment','ماذا','كيف','منظمة','الصحة','العالمية','لدى','على','البالغين']
  const keyword=tokens.filter(w=>!generic.includes(w))
  return sources.map(source=>{
    const text=words(source.tags)
    const exact=[source.title,source.section,...source.passage].some(text=>text.toLowerCase().includes(query.trim().toLowerCase()))
    return {source,exact,score:keyword.filter(w=>text.some(t=>t===w || (w.length>4 && (t.startsWith(w)||w.startsWith(t))))).length+(exact?10:0)}
  }).filter(item=>item.score>0).sort((a,b)=>b.score-a.score)
}
type Turn = { question:string; ids:number[]; ready:number; lang:Lang; demo?:boolean; feedback?:'up'|'down' }
type Thread = {id:number; title:string; turns:Turn[] }
const baseThreads:Thread[] = [
  {id:1,title:'Hypertension management',turns:[{ question:initial[0], ids:[1,2,3], ready:3, lang:'en',demo:true }]},
  {id:2,title:'Blood pressure monitoring',turns:[{question:prompts[2][2][0], ids:[3,1], ready:2, lang:'en',demo:true}]},
  {id:3,title:'Follow-up intervals',turns:[{question:prompts[3][2][0], ids:[3], ready:1, lang:'en',demo:true}]},
]
const localeIndex:Record<Lang,number>={en:0,fr:1,ar:2}
function demoPdf(source:Evidence) {
  const pages=Math.max(source.page,source.pages)
  const enc=(value:string)=>value.replace(/[\\()]/g,'\\$&')
  const objects=['<< /Type /Catalog /Pages 2 0 R >>',`<< /Type /Pages /Count ${pages} /Kids [${Array.from({length:pages},(_,i)=>`${4+i*2} 0 R`).join(' ')}] >>`,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
  for(let i=1;i<=pages;i++){
    const matches=sources.filter(s=>s.title===source.title && s.page===i)
    let stream='0.08 0.17 0.27 rg\n'
    if(matches.length) stream+='0.99 0.93 0.68 rg 52 547 505 70 re f 0.08 0.17 0.27 rg\n'
    const line=(v:string,x:number,y:number,size:number)=>`BT /F1 ${size} Tf ${x} ${y} Td (${enc(v)}) Tj ET\n`
    stream+=line('CLINICA / SAMPLE EVIDENCE DOCUMENT',54,735,12)+line(source.short,54,700,22)+line('Demonstration only. Not the original publication or clinical guidance.',54,665,12)+line(`Page ${i} of ${pages}`,54,50,11)
    if(matches.length){
      stream+=line(matches[0].section.replace('·','/'),54,628,12)
      const chunks=matches[0].passage[0].match(/.{1,75}(?:\s|$)|\S+/g)??[]
      chunks.forEach((text,index)=>{stream+=line(text.trim(),62,596-index*15,12)})
    }else stream+=line('No sample passage is indexed on this page.',54,595,12)
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5+(i-1)*2} 0 R >>`,`<< /Length ${stream.length} >>\nstream\n${stream}endstream`)
  }
  let pdf='%PDF-1.4\n'
  const offsets=objects.map((object,i)=>{const pos=pdf.length;pdf+=`${i+1} 0 obj\n${object}\nendobj\n`;return pos})
  const xref=pdf.length
  pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n${offsets.map(n=>`${String(n).padStart(10,'0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}))
}
function Pill({children,blue=false}:{children:ReactNode;blue?:boolean}){
  return <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ${blue?'bg-soft text-brand':'bg-[#eaf5f1] text-teal-ink'}`}>{children}</span>
}
function Heading({eyebrow,title,subtitle:sub,children}:{eyebrow:string;title:string;subtitle:string;children?:ReactNode}){
  return <div className="flex flex-wrap items-end justify-between gap-4"><div><div className="mb-2 text-xs font-bold tracking-[.13em] text-brand uppercase">{eyebrow}</div><h1 className="font-display text-[clamp(1.9rem,3vw,2.45rem)] leading-[1.18] font-extrabold tracking-[-.035em] text-ink">{title}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{sub}</p></div>{children}</div>
}
function EvidenceCard({source,open,toggle,visit,passage,labels}:{source:Evidence;open:boolean;toggle:()=>void;visit:()=>void;passage:string;labels:{page:string;relevance:string;verify:string}}){
  return <article className={`${panel} ${open?'border-[#b9d2e7] ring-1 ring-[#e3eef7]':''}`}>
    <button type="button" aria-expanded={open} onClick={toggle} className="flex w-full items-start gap-2.5 rounded-t-xl p-3.5 text-start">
      <span className="grid size-7 shrink-0 place-items-center rounded-md bg-soft text-xs font-bold text-brand">{source.id}</span>
      <span className="min-w-0 flex-1"><span className="block text-sm leading-[1.45] font-bold text-ink">{source.short}</span><span className="mt-1 block text-xs leading-5 text-muted">{source.org} · {source.year}</span></span>
      <Icon name="down" size={15} className={`mt-1 text-muted transition-transform ${open?'rotate-180':''}`}/>
    </button>
    <div className="flex flex-wrap gap-2 px-3.5 pb-3.5"><Pill blue>{labels.page} {source.page}</Pill><Pill><span className="size-1.5 rounded-full bg-[#4d9a86]"/>{source.match}% {labels.relevance}</Pill></div>
    {open&&<div className="border-t border-line px-3.5 pt-3 pb-2"><div className="text-sm font-semibold text-ink">{source.section}</div><div className="mt-2 border-s-2 border-[#9ac2e3] bg-canvas px-2.5 py-2 text-sm leading-6 text-muted">{passage}</div><button className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand hover:underline" onClick={visit}>{labels.verify}<Icon name="external" size={15}/></button></div>}
  </article>
}

export default function App(){
  const [view,setView]=useState<View>('assistant')
  const [lang,setLang]=useState<Lang>('en')
  const [answerLang,setAnswerLang]=useState('auto')
  const tx=(en:string,fr:string,ar:string)=>tr(lang,en,fr,ar)
  const local=(value:LocaleText)=>value[localeIndex[lang]]
  const [threads,setThreads]=useState(baseThreads)
  const [threadId,setThreadId]=useState(1)
  const [draft,setDraft]=useState('')
  const [expanded,setExpanded]=useState<number[]>([1])
  const [showEvidence,setShowEvidence]=useState(true)
  const [showMenu,setShowMenu]=useState(false)
  const [toast,setToast]=useState('')
  const [run,setRun]=useState<{id:number; index:number; total:number}|null>(null)
  const [query,setQuery]=useState('')
  const [searchMode,setSearchMode]=useState('all')
  const [libraryQuery,setLibraryQuery]=useState('')
  const [libraryLang,setLibraryLang]=useState('all')
  const [selected,setSelected]=useState<Evidence>(sources[0])
  const [page,setPage]=useState(sources[0].page)
  const [pdfQuery,setPdfQuery]=useState('')
  const [showText,setShowText]=useState(true)
  const [evalIndex,setEvalIndex]=useState(0)
  const [evalFilter,setEvalFilter]=useState('all')
  const [lastView,setLastView]=useState<View>('assistant')
  const [pdfUrl,setPdfUrl]=useState('')
  const [recentDocs,setRecentDocs]=useState([1,2])
  const [comparison,setComparison]=useState('hybrid')
  const conversationEnd=useRef<HTMLDivElement>(null)
  const mainTitle=useRef<HTMLDivElement>(null)
  const navigated=useRef(false)
  const thread=threads.find(t=>t.id===threadId)
  const current=thread?.turns.at(-1)
  const busy=run?.id===threadId
  const evidence=current&&(!busy||current.ready>0)?current.ids.map(id=>sources[id-1]):[]
  const labels={page:tx('Page','Page','صفحة'),relevance:tx('match','pertinence','تطابق'),verify:tx('Open PDF at page','Ouvrir le PDF à la page','فتح صفحة المستند')}
  const locateTitle=(t:Thread)=>t.id===1?tx('Hypertension management','Prise en charge de l’hypertension','تدبير ارتفاع ضغط الدم'):t.id===2?local(prompts[2][1]):t.id===3?local(prompts[3][1]):t.title
  useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr'},[lang])
  useEffect(()=>{if(!toast)return;const timer=window.setTimeout(()=>setToast(''),2600);return()=>window.clearTimeout(timer)},[toast])
  useEffect(()=>{
    if(!run)return
    let count=0
    const timer=window.setInterval(()=>{
      count++
      setThreads(prev=>prev.map(t=>t.id===run.id?{...t,turns:t.turns.map((v,i)=>i===run.index?{...v,ready:count}:v)}:t))
      if(count>=Math.max(run.total,1)){window.clearInterval(timer);setRun(null)}
    },380)
    return()=>window.clearInterval(timer)
  },[run])
  useEffect(()=>{
    if(view!=='viewer')return
    const url=demoPdf(selected);setPdfUrl(url)
    return()=>{URL.revokeObjectURL(url);setPdfUrl('')}
  },[selected,view])
  useEffect(()=>{if(navigated.current){mainTitle.current?.focus({preventScroll:true});window.scrollTo(0,0)}},[view])
  useEffect(()=>{if(view==='assistant'&&(thread?.turns.length??0)>1)conversationEnd.current?.scrollIntoView({block:'nearest'})},[view,thread?.turns.length])
  function go(next:View){navigated.current=true;setView(next);setShowMenu(false)}
  function start(){setThreadId(0);setDraft('');setExpanded([1]);go('assistant')}
  function openThread(id:number){setThreadId(id);setExpanded([1]);setShowEvidence(true);setDraft('');go('assistant')}
  function send(value:string,newThread=false){
    const text=value.trim()
    if(!text||run)return
    const target=newThread?undefined:thread
    const id=target?.id??Date.now()
    const detected:Lang=/\p{Script=Arabic}/u.test(text)?'ar':/\b(quel|quelle|comment|traitement|suivi|pression|hypertension chez)\b/i.test(text)?'fr':lang
    const matches=retrieve(text)
    const ids=text===local(initial)?[1,2,3]:matches.map(m=>m.source.id)
    const turn:Turn={question:text, ids, ready:0, lang:answerLang==='auto'?detected:answerLang as Lang}
    setThreads(prev=>target?prev.map(t=>t.id===id?{...t,turns:[...t.turns,turn]}:t):[{id,title:text,turns:[turn]},...prev])
    setThreadId(id);setExpanded(ids.slice(0,1));setDraft('');setShowEvidence(true);setRun({id,index:target?.turns.length??0,total:ids.length});go('assistant')
  }
  function updateTurn(index:number, patch:Partial<Turn>){
    setThreads(prev=>prev.map(t=>t.id===threadId?{...t,turns:t.turns.map((v,i)=>i===index?{...v,...patch}:v)}:t))
  }
  function visit(source:Evidence){
    setLastView(view);setSelected(source);setPage(source.page);setShowText(true);setPdfQuery('');setRecentDocs(prev=>[source.id===3?1:source.id,...prev.filter(id=>id!==(source.id===3?1:source.id))]);go('viewer')
  }
  function toggle(id:number){setExpanded(prev=>prev.includes(id)?prev.filter(n=>n!==id):[...prev,id])}
  const languageOptions=<><option value="en">English</option><option value="fr">Français</option><option value="ar">العربية</option></>
  const statusLabel=tx('Sample workspace','Espace de démonstration','مساحة تجريبية')
  const pageName=view==='viewer'?tx('PDF Viewer','Lecteur PDF','عارض المستندات'):view==='question'?tx('Question details','Détail de la question','تفاصيل السؤال'):tr(lang,...nav.find(n=>n[0]===view)!.slice(2) as LocaleText)
  const composer=(onSend:(v:string)=>void, prompt=tx('Ask a clinical question…','Posez une question clinique…','اطرح سؤالاً سريرياً…'))=><form className="rounded-xl border border-[#cedde9] bg-white p-1.5 shadow-[0_3px_12px_#152c4609]" onSubmit={(e:FormEvent)=>{e.preventDefault();onSend(draft)}}>
    <div className="flex items-center gap-2 ps-2.5"><Icon name="sparkle" className="text-brand"/><input aria-label={prompt} placeholder={prompt} value={draft} onChange={e=>setDraft(e.target.value)} className="h-11 w-full min-w-0 rounded px-1 text-sm focus-visible:outline-offset-0"/><button aria-label={tx('Send question','Envoyer la question','إرسال السؤال')} className={`${primary} size-11 shrink-0 px-0 disabled:bg-[#3b76aa]`} disabled={!draft.trim()||!!run}><Icon name="send" size={19}/></button></div>
  </form>
  const sourceCards=(items:Evidence[])=>items.map(source=><EvidenceCard key={source.id} source={source} open={expanded.includes(source.id)} toggle={()=>toggle(source.id)} visit={()=>visit(source)} passage={local(source.passage)} labels={labels}/>)
  const action=(name:string,label:string,fn:()=>void,pressed?:boolean)=><button type="button" title={label} aria-label={label} aria-pressed={pressed} onClick={fn} className={`${iconButton} ${pressed?'bg-soft text-brand':''}`}><Icon name={name} size={17} className={label===tx('Not helpful','Peu utile','غير مفيد')?'rotate-180':''}/></button>
  const docTile=(s:Evidence)=><button key={s.id} className={`${panel} flex w-full items-center gap-3 p-3 text-start hover:border-[#a1bed7]`} onClick={()=>visit(s)}><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-soft text-brand"><Icon name="file"/></span><span className="min-w-0 flex-1"><span className="block text-sm font-bold text-ink">{s.short}</span><span className="mt-1 block text-sm text-muted">{s.org} · {s.year}</span></span><Icon name="chevron" size={15} className="rtl:rotate-180"/></button>
  return <div className="min-h-screen lg:grid lg:grid-cols-[226px_minmax(0,1fr)] xl:grid-cols-[244px_minmax(0,1fr)]">
    {showMenu&&<button aria-label={tx('Close navigation','Fermer le menu','إغلاق التنقل')} onClick={()=>setShowMenu(false)} className="fixed inset-0 z-20 bg-ink/40 lg:hidden"/>}
    <aside className={`${showMenu?'flex':'hidden'} fixed inset-y-0 start-0 z-30 w-[252px] flex-col bg-[#152c46] px-4 pt-6 pb-4 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-auto`}>
      <button className="mb-7 flex min-h-12 items-center gap-3 rounded-lg px-1 text-start" onClick={()=>go('overview')}><Mark/><span><span className="block font-display text-[25px] leading-7 font-extrabold tracking-[-.045em]">Clinica<span className="text-[#8fc6ef]">.</span></span><span className="block text-xs leading-5 font-medium text-[#c5d6e8]">{tx('Clinical Protocol Intelligence','Intelligence clinique','ذكاء البروتوكولات السريرية')}</span></span></button>
      <button onClick={start} className="mb-7 flex min-h-11 items-center gap-2.5 rounded-lg border border-[#5687b4] bg-[#285e8b] px-3 text-start text-sm font-bold transition-colors hover:bg-[#3275a8]"><Icon name="plus" size={18}/>{tx('New conversation','Nouvelle conversation','محادثة جديدة')}</button>
      <div className="overflow-y-auto pb-2">
        <h2 className="mb-2 px-2 text-xs font-bold tracking-[.13em] text-[#b6cade] uppercase">{tx('Workspace','Espace de travail','مساحة العمل')}</h2>
        <nav aria-label={tx('Workspace','Espace de travail','مساحة العمل')} className="space-y-1">{nav.map(([id,icon,en,fr,ar])=>{
          const active=view===id||(view==='viewer'&&id===lastView)||(view==='question'&&id==='evaluation')
          return <button aria-current={active?'page':undefined} onClick={()=>{if(id==='assistant'&&!thread) openThread(1);else go(id)}} key={id} className={`relative flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-start text-sm font-semibold ${active?'bg-[#294866] text-white before:absolute before:inset-y-2 before:start-0 before:w-[3px] before:rounded-full before:bg-[#86c5f4]':'text-[#d4e1ee] hover:bg-[#203d59]'}`}><Icon name={icon} size={17} className={active?'text-[#9ed3fa]':''}/>{tx(en,fr,ar)}</button>
        })}</nav>
        <div className="mt-7 border-t border-[#34506c] pt-5"><h2 className="mb-1 px-2 text-xs font-bold tracking-[.13em] text-[#b6cade] uppercase">{tx('Recent conversations','Conversations récentes','المحادثات الأخيرة')}</h2>
          {threads.slice(0,5).map(t=><button key={t.id} onClick={()=>openThread(t.id)} aria-current={t.id===threadId&&view==='assistant'?'true':undefined} className={`flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2 text-start text-sm ${t.id===threadId&&view==='assistant'?'bg-[#203d59] text-white':'text-[#c5d6e8] hover:bg-[#203d59]'}`}><Icon name="chat" size={15}/><span className="truncate">{locateTitle(t)}</span></button>)}
        </div>
      </div>
      <button onClick={()=>go('settings')} className="mt-auto flex min-h-14 items-center gap-2.5 rounded-lg border-t border-[#34506c] px-1 pt-3 text-start hover:bg-[#203d59]"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#365471] text-xs font-bold text-[#f1f7ff]">AM</span><span className="min-w-0 flex-1"><span className="block text-sm font-bold">{tx('Dr. Amina Mansour','Dr Amina Mansour','د. أمينة منصور')}</span><span className="block text-xs leading-5 text-[#c5d6e8]">{tx('Clinical workspace','Espace clinique','مساحة العمل السريرية')}</span></span><Icon name="down" size={15} className="text-[#b6cade]"/></button>
    </aside>
    <main className="min-w-0">
      <header className="flex min-h-[68px] flex-wrap items-center justify-between gap-x-3 gap-y-0 border-b border-line bg-white px-4 sm:px-6 xl:px-8">
        <div ref={mainTitle} tabIndex={-1} className="flex min-w-0 items-center gap-2.5 rounded text-sm">
          <button className={`${iconButton} lg:hidden`} onClick={()=>setShowMenu(!showMenu)} aria-label={tx('Open navigation','Ouvrir le menu','فتح قائمة التنقل')} aria-expanded={showMenu}><Icon name="menu"/></button>
          <span className="hidden text-muted sm:inline">{tx('Workspace','Espace de travail','مساحة العمل')}</span><Icon name="chevron" size={14} className="hidden text-muted sm:block rtl:rotate-180"/><span className="font-bold text-ink">{pageName}</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden sm:inline-flex"><Pill blue><span className="size-1.5 rounded-full bg-[#397db8]"/>{statusLabel}</Pill></span>
          <label className="flex min-h-11 items-center gap-1.5 rounded-lg border border-line px-2 text-ink"><Icon name="globe" size={16}/><select className="min-h-10 max-w-[100px] rounded bg-transparent text-sm font-semibold" aria-label={tx('Interface language','Langue de l’interface','لغة الواجهة')} value={lang} onChange={e=>setLang(e.target.value as Lang)}>{languageOptions}</select></label>
        </div>
      </header>
      {view==='assistant'&&<div className={`min-h-[calc(100vh-68px)] ${showEvidence?'xl:grid xl:grid-cols-[minmax(0,1fr)_330px] 2xl:grid-cols-[minmax(0,1fr)_360px]':''}`}>
        <section className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-white px-4 py-3 sm:px-7 xl:px-8">
            <div className="min-w-0"><h1 className="font-display text-[22px] font-extrabold tracking-tight text-ink">{tx('Clinical Assistant','Assistant clinique','المساعد السريري')}</h1><p className="text-sm leading-6 text-muted">{tx('Evidence-based answers from clinical protocols','Des réponses fondées sur les protocoles cliniques','إجابات قائمة على الأدلة من البروتوكولات السريرية')}</p></div>
            <button className={button} onClick={()=>setShowEvidence(v=>!v)} aria-expanded={showEvidence}><Icon name="layers" size={16}/>{tx('Evidence','Sources','الأدلة')}</button>
          </div>
          {thread?<div className="mx-auto w-full max-w-[900px] flex-1 px-4 pt-6 pb-3 sm:px-7 xl:px-8">
            <div className="mb-5 flex items-center gap-2 text-sm text-muted"><span className="h-px flex-1 bg-line"/><Icon name="clock" size={14}/><span>{thread.id<=3?tx('Sample conversation','Conversation de démonstration','محادثة تجريبية'):tx('This session','Cette session','هذه الجلسة')}</span><span className="h-px flex-1 bg-line"/></div>
            {thread.turns.map((turn,index)=>{
              const messageLocale=turn.demo?lang:turn.lang
              const mt=(en:string,fr:string,ar:string)=>tr(messageLocale,en,fr,ar)
              const get=(text:LocaleText)=>text[localeIndex[messageLocale]]
              const question=turn.demo?(thread.id===1?local(initial):local(prompts[thread.id===2?2:3][2])):turn.question
              const streaming=run?.id===threadId&&run.index===index
              return <div key={index} className="mb-5">
                <div className="mb-6 flex justify-end gap-2.5"><div dir="auto" className="max-w-[90%] rounded-2xl rounded-ee-[4px] border border-[#d9e8f4] bg-[#eaf3fa] px-4 py-3 text-sm leading-6 font-medium text-ink">{question}</div><div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#dce9f5] text-xs font-bold text-brand">AM</div></div>
                <div dir={messageLocale==='ar'?'rtl':'ltr'} className="flex items-start gap-2.5 sm:gap-3"><Mark small/><div className="min-w-0 flex-1">
                  <div className="flex min-h-9 flex-wrap items-center gap-2.5"><span className="text-sm font-bold text-ink">Clinica</span><Pill><Icon name={streaming?'search':'shield'} size={13}/>{streaming?mt('Retrieving evidence','Recherche des sources','جارٍ استرجاع الأدلة'):turn.ids.length?mt('Evidence retrieved','Sources retrouvées','تم استرجاع الأدلة'):mt('No matching evidence','Aucune source correspondante','لا توجد أدلة مطابقة')}</Pill></div>
                  <div className={`${panel} mt-2 px-4 py-4 sm:px-5`} aria-live="polite">
                    {streaming&&turn.ready===0?<p className="text-sm leading-6 text-muted">{mt('Searching the sample protocol index…','Recherche dans l’index de démonstration…','جارٍ البحث في فهرس البروتوكولات التجريبي…')}</p>:turn.ids.length===0?<p className="text-sm leading-6">{mt('I couldn’t find supporting evidence for that question in the sample library. Try a question about adult hypertension, treatment or follow-up.','La bibliothèque de démonstration ne contient pas de source pour cette question. Essayez l’hypertension, le traitement ou le suivi.','لم أجد أدلة داعمة في المكتبة التجريبية. جرّب سؤالاً عن ارتفاع ضغط الدم أو العلاج أو المتابعة.')}</p>:<>
                      <h2 className="font-display text-lg leading-7 font-extrabold tracking-tight text-ink">{mt('Managing hypertension in adults','Prise en charge de l’hypertension chez l’adulte','تدبير ارتفاع ضغط الدم لدى البالغين')}</h2>
                      <p className="mt-2 text-sm leading-6">{mt('WHO guidance takes a stepwise approach to hypertension in adults: confirm the diagnosis, choose treatment using a standardized protocol, and monitor the response.','L’OMS recommande une approche par étapes : confirmer le diagnostic, utiliser un protocole standardisé et suivre la réponse au traitement.','تعتمد إرشادات المنظمة نهجاً تدريجياً: تأكيد التشخيص واختيار العلاج وفق بروتوكول موحد ومراقبة الاستجابة.')}</p>
                      <ol className="my-4 space-y-3.5">{turn.ids.slice(0,turn.ready).map((id,i)=><li key={id} className="flex items-start gap-2.5"><span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-soft text-xs font-extrabold text-brand">{i+1}</span><div className="min-w-0 flex-1"><h3 className="text-sm leading-6 font-bold text-ink">{get(takeaways[id-1])}</h3><p className="text-sm leading-6 text-copy">{get(details[id-1])}</p></div><button type="button" className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-soft" aria-label={`${labels.page} ${sources[id-1].page} · ${sources[id-1].short}`} onClick={()=>visit(sources[id-1])}><span className="grid size-6 place-items-center rounded border border-[#cbdfef] bg-soft text-xs font-bold text-brand">{id}</span></button></li>)}</ol>
                      {!streaming&&<div className="flex items-start gap-2.5 rounded-lg border border-[#dbe8f3] bg-[#f1f7fc] p-3 text-sm leading-5 text-ink"><Icon name="info" size={16} className="mt-0.5 text-brand"/><p><strong>{mt('Clinical note:','Note clinique :','ملاحظة سريرية:')}</strong> {mt('Sample summary only. Verify the source and apply local protocols and clinical judgment.','Résumé de démonstration. Vérifiez la source et appliquez les protocoles locaux.','هذا ملخص تجريبي. تحقق من المصدر والتزم بالبروتوكولات المحلية والتقدير السريري.')}</p></div>}
                      {!streaming&&turn.ids.length>1&&<details className="mt-1 text-sm"><summary className="min-h-11 py-3 font-semibold text-brand">{mt('View as evidence table','Voir le tableau des sources','عرض جدول الأدلة')}</summary><table className="w-full table-fixed text-start text-sm"><thead><tr className="border-b border-line text-ink"><th scope="col" className="p-2 text-start">{mt('Recommendation','Recommandation','التوصية')}</th><th scope="col" className="w-[36%] p-2 text-start">{mt('Source','Source','المصدر')}</th></tr></thead><tbody>{turn.ids.map(id=><tr key={id} className="border-b border-line"><td className="p-2">{get(takeaways[id-1])}</td><td className="p-2"><button onClick={()=>visit(sources[id-1])} className="min-h-11 text-start font-semibold text-brand hover:underline">{labels.page} {sources[id-1].page}</button></td></tr>)}</tbody></table></details>}
                    </>}
                  </div>
                  {!streaming&&<div className="mt-1 flex flex-wrap items-center gap-0.5">
                    {action('copy',tx('Copy response','Copier la réponse','نسخ الإجابة'),()=>{const text=turn.ids.length?turn.ids.map(id=>`${get(takeaways[id-1])}\n${get(details[id-1])}\n${sources[id-1].short}, ${labels.page} ${sources[id-1].page} (${statusLabel})`).join('\n\n'):mt('No matching evidence','Aucune source correspondante','لا توجد أدلة مطابقة');void navigator.clipboard.writeText(text).then(()=>setToast(tx('Response copied','Réponse copiée','تم نسخ الإجابة')),()=>setToast(tx('Clipboard unavailable','Presse-papiers indisponible','الحافظة غير متاحة')))})}
                    {action('refresh',tx('Regenerate','Régénérer','إعادة الإنشاء'),()=>{if(run)return;updateTurn(index,{ready:0,feedback:undefined});setRun({id:threadId,index,total:turn.ids.length})})}
                    {action('like',tx('Helpful','Utile','مفيد'),()=>updateTurn(index,{feedback:turn.feedback==='up'?undefined:'up'}),turn.feedback==='up')}
                    {action('like',tx('Not helpful','Peu utile','غير مفيد'),()=>updateTurn(index,{feedback:turn.feedback==='down'?undefined:'down'}),turn.feedback==='down')}
                  </div>}
                </div></div>
              </div>
            })}
            <div ref={conversationEnd}/>
          </div>:<div className="mx-auto flex w-full max-w-[780px] flex-1 flex-col justify-center px-5 py-12 sm:px-9">
            <div className="mb-5 flex items-center gap-2"><Mark small/><Pill blue>{tx('Clinical protocol intelligence','Intelligence des protocoles','ذكاء البروتوكولات السريرية')}</Pill></div>
            <Heading eyebrow={tx('Ask Clinica','Interroger Clinica','اسأل Clinica')} title={local(welcome)} subtitle={local(subtitle)}/>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">{prompts.map(([ic,label,q])=><button key={ic} className={`${panel} flex items-start gap-3 p-3.5 text-start hover:border-[#a1bed7]`} onClick={()=>send(local(q))}><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-soft text-brand"><Icon name={ic}/></span><span><span className="block text-sm font-bold text-ink">{local(label)}</span><span className="mt-1 block text-sm leading-5 text-muted">{local(q)}</span></span></button>)}</div>
          </div>}
          <div className="sticky bottom-0 z-10 mt-auto border-t border-line bg-canvas px-4 pt-3 pb-2 sm:px-7 xl:px-8"><div className="mx-auto max-w-[838px]">
            {composer(send)}
            <div className="flex flex-wrap items-center justify-between gap-x-3"><p className="flex items-center gap-1.5 py-2 text-sm leading-5 text-muted"><Icon name="shield" size={14}/>{tx('For clinical reference. Always verify sources.','À titre indicatif. Vérifiez toujours les sources.','للمرجعية السريرية. تحقّق دائماً من المصادر.')}</p><label className="flex min-h-11 items-center gap-1.5 text-sm text-muted"><Icon name="globe" size={15}/><select value={answerLang} onChange={e=>setAnswerLang(e.target.value)} aria-label={tx('Answer language','Langue des réponses','لغة الإجابة')} className="min-h-11 rounded px-1 font-semibold text-ink"><option value="auto">{tx('Auto','Auto','تلقائي')}</option>{languageOptions}</select></label></div>
          </div></div>
        </section>
        {showEvidence&&<aside className="min-w-0 border-t border-line bg-white xl:border-s xl:border-t-0" aria-label={tx('Evidence panel','Panneau des sources','لوحة الأدلة')}>
          <div className="border-b border-line px-5 py-4.5"><div className="flex items-center justify-between gap-2"><div className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-lg bg-soft text-brand"><Icon name="layers" size={19}/></span><h2 className="font-display text-lg font-extrabold text-ink">{tx('Evidence panel','Panneau des sources','لوحة الأدلة')}</h2></div>{action('close',tx('Hide evidence panel','Masquer les sources','إخفاء لوحة الأدلة'),()=>setShowEvidence(false))}</div><p className="mt-1 text-sm leading-6 text-muted">{tx('Verify the sources behind the answer.','Vérifiez les sources de la réponse.','تحقق من المصادر الداعمة للإجابة.')}</p></div>
          <div className="space-y-3 px-5 py-5"><div className="mb-1 flex flex-wrap items-center justify-between gap-2"><h3 className="text-xs font-extrabold tracking-[.10em] text-muted uppercase">{tx('Retrieved passages','Passages retrouvés','المقاطع المسترجعة')}</h3><Pill blue>{evidence.length} {tx('sources','sources','مصادر')}</Pill></div>
            {evidence.length?sourceCards(evidence):<div className={`${panel} p-4 text-sm leading-6 text-muted`}>{tx('Supporting passages will appear here when an answer has matching evidence.','Les passages justificatifs apparaîtront ici lorsque des sources correspondent.','ستظهر المقاطع الداعمة هنا عند العثور على أدلة مطابقة.')}</div>}
            <div className="flex items-start gap-2.5 rounded-lg border border-line bg-canvas p-3 text-sm leading-5 text-muted"><Icon name="info" size={16} className="mt-0.5 text-brand"/><p>{tx('Sample passages and scores. Open a citation to inspect its highlighted page.','Passages et scores de démonstration. Ouvrez une citation pour voir le passage surligné.','مقاطع ودرجات تجريبية. افتح الاستشهاد لمراجعة الصفحة المميزة.')}</p></div>
          </div>
        </aside>}
      </div>}
      {view!=='assistant'&&<div className="mx-auto w-full max-w-[1360px] px-4 py-7 sm:px-8 sm:py-9">
        {view==='overview'&&<div className="space-y-6">
          <section className="relative isolate overflow-hidden rounded-2xl bg-ink px-5 py-8 text-white sm:px-9 sm:py-10">
            <svg aria-hidden="true" className="pointer-events-none absolute -end-12 -top-28 -z-10 w-[450px] text-[#496e92] rtl:scale-x-[-1]" viewBox="0 0 420 420" fill="none" stroke="currentColor">{[45,70,95,120,145,170,195].map(r=><circle key={r} cx="210" cy="210" r={r}/>) }<path d="M15 210h86l20-24 31 59 24-35h229"/></svg>
            <Pill blue>{statusLabel}</Pill><h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{tx('Welcome, Dr. Mansour','Bienvenue, Dr Mansour','أهلاً د. منصور')}</h1><p className="mt-2 max-w-[540px] text-sm leading-6 text-[#d4e1ee]">{local(subtitle)}</p><div className="mt-5 max-w-[575px] text-ink">{composer(v=>send(v,true))}</div>
          </section>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[['books','102',tx('Indexed documents','Documents indexés','وثائق مفهرسة')],['file','14,793',tx('Processed pages','Pages traitées','صفحات معالجة')],['globe','العربية / Français',tx('Sample corpus languages','Langues du corpus','لغات مجموعة البيانات')],['database','Qdrant',tx('Simulated operational status','État opérationnel simulé','حالة تشغيل محاكاة')]].map(([ic,val,label])=><div key={ic} className={`${panel} p-4`}><Icon name={ic} className="text-brand"/><div className="mt-3 font-display text-xl font-extrabold text-ink">{val}</div><div className="mt-1 text-sm leading-5 text-muted">{label}</div></div>)}</div>
          <div className="grid gap-5 xl:grid-cols-2"><section className={`${panel} space-y-2 p-4`}><h2 className="mb-3 font-display text-lg font-extrabold text-ink">{tx('Recent conversations','Conversations récentes','المحادثات الأخيرة')}</h2>{threads.slice(0,4).map(t=><button key={t.id} className={`${button} w-full !justify-start text-start`} onClick={()=>openThread(t.id)}><Icon name="chat" size={16}/><span className="line-clamp-2">{locateTitle(t)}</span><Icon name="chevron" size={15} className="ms-auto rtl:rotate-180"/></button>)}</section>
          <section className={`${panel} space-y-2 p-4`}><h2 className="mb-3 font-display text-lg font-extrabold text-ink">{tx('Recently accessed documents','Documents récemment ouverts','الوثائق المفتوحة مؤخراً')}</h2>{recentDocs.map(id=>docTile(sources[id-1]))}</section></div>
        </div>}
        {view==='library'&&<div className="space-y-6"><Heading eyebrow={statusLabel} title={pageName} subtitle={tx('Browse the sample protocol index and inspect document metadata and extracted passages.','Parcourez l’index de démonstration et consultez les métadonnées et passages extraits.','تصفح الفهرس التجريبي واعرض بيانات الوثائق والمقاطع المستخرجة.')}/><div className="flex flex-wrap gap-2"><input className={`${inputClass} max-w-[480px]`} aria-label={tx('Search documents','Rechercher des documents','البحث في الوثائق')} placeholder={tx('Search by title or organization…','Rechercher par titre ou organisme…','ابحث بالعنوان أو الجهة…')} value={libraryQuery} onChange={e=>setLibraryQuery(e.target.value)}/><select className={`${inputClass} w-auto`} value={libraryLang} onChange={e=>setLibraryLang(e.target.value)} aria-label={tx('Document language','Langue du document','لغة الوثيقة')}><option value="all">{tx('All languages','Toutes les langues','كل اللغات')}</option><option value="English">English</option><option value="French">Français</option><option value="Arabic">العربية</option></select></div>
          <div className="grid gap-4 md:grid-cols-2">{sources.slice(0,2).filter(s=>(libraryLang==='all'||s.language===libraryLang)&&`${s.title} ${s.short} ${s.org}`.toLowerCase().includes(libraryQuery.trim().toLowerCase())).map(s=><article key={s.id} className={`${panel} overflow-hidden`}><div className="flex min-h-32 items-center justify-center bg-[#eaf3fa]"><div className="w-20 rounded-md border border-[#c9ddec] bg-white p-2 text-brand shadow-sm"><Icon name="file" size={24}/><span className="mt-2 block h-1 w-full rounded bg-[#a4c4df]"/><span className="mt-1 block h-1 w-2/3 rounded bg-[#c1d8ea]"/><span className="mt-2 block text-xs font-bold">PDF</span></div></div><div className="space-y-3 p-4"><Pill>{tx('Sample OCR complete','OCR de démonstration terminé','اكتمل التعرف الضوئي التجريبي')}</Pill><h2 className="text-base font-bold text-ink">{s.title}</h2><p className="text-sm text-muted">{s.org} · {s.year} · {s.language} · {s.pages} {tx('sample pages','pages de démonstration','صفحة تجريبية')}</p><button className={button} onClick={()=>visit(s)}><Icon name="file" size={16}/>{tx('Document details','Détails du document','تفاصيل الوثيقة')}</button></div></article>)}
          {!sources.slice(0,2).some(s=>(libraryLang==='all'||s.language===libraryLang)&&`${s.title} ${s.short} ${s.org}`.toLowerCase().includes(libraryQuery.trim().toLowerCase()))&&<p className={`${panel} p-4 text-sm`}>{tx('No sample documents match these filters.','Aucun document ne correspond aux filtres.','لا توجد وثائق تجريبية مطابقة.')}</p>}</div></div>}
        {view==='viewer'&&<div className="space-y-5">
          <button onClick={()=>go(lastView)} className={button}><Icon name="left" size={16} className="rtl:rotate-180"/>{tx('Back','Retour','رجوع')}</button>
          <Heading eyebrow={tx('Sample document viewer','Lecteur de démonstration','عارض الوثائق التجريبي')} title={selected.short} subtitle={`${selected.org} · ${selected.year} · ${selected.language}`}><a className={button} href={selected.url} target="_blank" rel="noreferrer"><Icon name="external" size={16}/>{tx('Official publication','Publication officielle','المنشور الرسمي')}</a></Heading>
          <div className={`grid items-start gap-4 ${showText?'xl:grid-cols-[minmax(0,1fr)_300px]':''}`}>
            <section className={`${panel} min-w-0 overflow-hidden`}>
              <div className="flex flex-wrap items-center gap-2 p-2.5">
                <button className={iconButton} aria-label={tx('Previous page','Page précédente','الصفحة السابقة')} disabled={page===1} onClick={()=>setPage(p=>p-1)}><Icon name="left" className="rtl:rotate-180"/></button>
                <label className="flex items-center gap-2 text-sm"><span>{labels.page}</span><input type="number" className={`${inputClass} w-[65px] px-2`} min={1} max={selected.pages} value={page} onChange={e=>{const n=Number(e.target.value);if(n>=1&&n<=selected.pages)setPage(n)}}/></label><span className="text-sm text-muted">/ {selected.pages}</span>
                <button className={iconButton} aria-label={tx('Next page','Page suivante','الصفحة التالية')} disabled={page===selected.pages} onClick={()=>setPage(p=>p+1)}><Icon name="chevron" className="rtl:rotate-180"/></button>
                <button className={`${button} ms-auto`} aria-expanded={showText} onClick={()=>setShowText(v=>!v)}>{tx('Extracted text','Texte extrait','النص المستخرج')}</button>
              </div>
              <div className="bg-[#e8eff6] p-4 sm:p-7"><div className="mx-auto min-h-[435px] max-w-[580px] rounded-sm border border-line bg-white p-5 shadow-sm sm:p-10"><Pill blue>{statusLabel}</Pill><div className="mt-5 border-b border-line pb-4"><h2 className="font-display text-xl font-extrabold text-ink">{selected.title}</h2><p className="mt-2 text-sm leading-6 text-muted">{tx('Reconstructed sample page; not the original WHO PDF.','Page de démonstration reconstituée ; ce n’est pas le PDF original de l’OMS.','صفحة تجريبية معاد إنشاؤها وليست ملف المنظمة الأصلي.')}</p></div>
                {sources.filter(s=>s.title===selected.title&&s.page===page).map(s=><div key={s.id} className="mt-5"><div className="mb-2 text-sm font-bold text-ink">{s.section}</div><p className="rounded border-s-2 border-[#bc8100] bg-[#fff1bd] p-3 text-sm leading-6 text-ink">{local(s.passage)}</p></div>)}
                {!sources.some(s=>s.title===selected.title&&s.page===page)&&<p className="mt-5 text-sm text-muted">{tx('No sample text on this page.','Aucun texte de démonstration sur cette page.','لا يوجد نص تجريبي في هذه الصفحة.')}</p>}
                <div className="mt-10 text-sm text-muted">{labels.page} {page} / {selected.pages}</div>{pdfUrl&&<a className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand hover:underline" href={`${pdfUrl}#page=${page}`} target="_blank" rel="noreferrer">{tx('Open sample PDF at this page','Ouvrir le PDF de démonstration à cette page','فتح المستند التجريبي في هذه الصفحة')} <Icon name="external" size={15}/></a>}
              </div></div>
            </section>
            {showText&&<aside className={`${panel} space-y-4 p-4`}>
              <h2 className="font-display text-lg font-extrabold text-ink">{tx('Extracted text & metadata','Texte extrait et métadonnées','النص المستخرج وبياناته')}</h2>
              <Pill>{tx('Sample OCR complete','OCR de démonstration terminé','اكتمل التعرف الضوئي التجريبي')}</Pill>
              <input aria-label={tx('Search extracted text','Rechercher dans le texte','البحث في النص المستخرج')} placeholder={tx('Search extracted text…','Rechercher dans le texte…','ابحث في النص المستخرج…')} value={pdfQuery} onChange={e=>setPdfQuery(e.target.value)} className={inputClass}/>
              <p className="text-sm text-muted">{selected.org} · {selected.year}</p>
              <div className="border-t border-line pt-3 text-sm font-bold text-ink">{tx('Document outline','Plan du document','بنية الوثيقة')}</div>
              {sources.filter(s=>s.title===selected.title&&`${s.section} ${local(s.passage)}`.toLowerCase().includes(pdfQuery.trim().toLowerCase())).map(s=><button className={`flex min-h-11 w-full flex-col justify-center gap-1 rounded-lg border border-line p-2.5 text-start text-sm hover:bg-soft ${s.page===page?'bg-soft':''}`} key={s.id} aria-current={s.page===page?'location':undefined} onClick={()=>setPage(s.page)}><strong className="text-ink">{s.section} · {labels.page} {s.page}</strong>{pdfQuery&&<span>{local(s.passage)}</span>}</button>)}
              {!sources.some(s=>s.title===selected.title&&`${s.section} ${local(s.passage)}`.toLowerCase().includes(pdfQuery.trim().toLowerCase()))&&<p className="text-sm text-muted">{tx('No matching passages.','Aucun passage correspondant.','لا توجد مقاطع مطابقة.')}</p>}
            </aside>}
          </div>
        </div>}
        {view==='search'&&<div className="space-y-5"><Heading eyebrow={statusLabel} title={pageName} subtitle={tx('Explore sample passages by concept, condition, treatment or exact phrase. Concept matches use local topic tags.','Explorez les passages par concept, maladie, traitement ou expression exacte. Les concepts utilisent des mots-clés locaux.','استكشف المقاطع حسب المفهوم أو الحالة أو العلاج أو العبارة المطابقة. تعتمد المفاهيم على وسوم محلية.')}/>
          <div className="flex flex-wrap gap-2"><input className={`${inputClass} max-w-[550px]`} aria-label={tx('Search passages','Rechercher des passages','البحث في المقاطع')} value={query} onChange={e=>setQuery(e.target.value)} placeholder={tx('Try “follow up” or “blood pressure”…','Essayez « suivi » ou « hypertension »…','جرّب «متابعة» أو «ضغط الدم»…')}/><select className={`${inputClass} w-auto`} aria-label={tx('Match type','Type de correspondance','نوع التطابق')} value={searchMode} onChange={e=>setSearchMode(e.target.value)}><option value="all">{tx('All matches','Toutes les correspondances','كل النتائج')}</option><option value="keyword">{tx('Exact only','Exact uniquement','مطابقة تامة')}</option><option value="semantic">{tx('Concept only','Concept uniquement','مطابقة مفهومية')}</option></select></div>
          {(()=>{const results=retrieve(query).filter(x=>searchMode==='all'||(searchMode==='keyword'?x.exact:!x.exact));return <><p className="text-sm text-muted">{results.length} {tx('matching passages','passages correspondants','مقاطع مطابقة')}</p>{results.map(({source,exact})=><article key={source.id} className={`${panel} space-y-2 p-4`}><div className="flex flex-wrap items-center gap-2"><Pill blue>{exact?tx('Exact match','Correspondance exacte','تطابق تام'):tx('Concept match','Correspondance conceptuelle','تطابق مفهومي')}</Pill><Pill>{source.match}% {labels.relevance}</Pill></div><h2 className="font-bold text-ink">{source.short} · {labels.page} {source.page}</h2><p className="text-sm leading-6 text-muted">{local(source.passage)}</p><button className={button} onClick={()=>visit(source)}>{labels.verify}<Icon name="external" size={15}/></button></article>)}</>})()}
        </div>}
        {view==='evaluation'&&<div className="space-y-6"><Heading eyebrow={statusLabel} title={pageName} subtitle={tx('Illustrative retrieval, answer quality and OCR benchmarks. These are not measured results.','Exemples de scores de recherche, de réponse et d’OCR. Ces résultats ne sont pas mesurés.','أمثلة لمقاييس الاسترجاع وجودة الإجابات والتعرف الضوئي، وليست نتائج مقاسة.')}/>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><div className={`${panel} p-4`}><h2 className="text-sm font-bold text-muted">{tx('Evaluation dataset','Jeu d’évaluation','مجموعة التقييم')}</h2><div className="my-2 font-display text-3xl font-extrabold text-ink">240</div><p className="text-sm text-muted">{tx('Sample questions · 120 Arabic / 120 French','Questions exemples · 120 arabe / 120 français','سؤالاً تجريبياً · 120 بالعربية / 120 بالفرنسية')}</p></div><div className={`${panel} p-4`}><h2 className="text-sm font-bold text-ink">{tx('Question distribution','Distribution des questions','توزيع الأسئلة')}</h2>{[['Diagnosis',40],['Treatment',35],['Follow-up',25]].map(([k,v])=><div key={k} className="mt-2"><div className="flex justify-between text-sm text-muted"><span>{k}</span><span>{v}%</span></div><div className="mt-1 h-1.5 rounded-full bg-soft"><div className="h-full rounded-full bg-[#397db8]" style={{width:`${v}%`}}/></div></div>)}</div><div className={`${panel} p-4`}><h2 className="text-sm font-bold text-ink">{tx('Arabic vs French · Recall@5','Arabe et français · Recall@5','العربية والفرنسية · Recall@5')}</h2>{[['العربية',92.4],['Français',96]].map(([k,v])=><div key={k} className="mt-3"><div className="flex justify-between text-sm text-muted"><span>{k}</span><span>{v}%</span></div><div className="mt-1.5 h-1.5 rounded-full bg-soft"><div className="h-full rounded-full bg-[#397db8]" style={{width:`${v}%`}}/></div></div>)}</div></div>
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-xl font-extrabold text-ink">{tx('Model configuration comparison','Comparaison des configurations','مقارنة إعدادات النماذج')}</h2><select className={`${inputClass} w-auto`} aria-label={tx('Sample configuration','Configuration de démonstration','إعداد تجريبي')} value={comparison} onChange={e=>setComparison(e.target.value)}><option value="hybrid">Hybrid + reranker</option><option value="dense">Dense retrieval</option></select></div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{metrics.map(([label,value],i)=><div key={label} className={`${panel} p-3.5`}><p className="text-sm leading-5 text-muted">{label}</p><p className="mt-2 font-display text-xl font-extrabold text-ink">{comparison==='hybrid'?value:['89.6%','0.82','92.3%','87.0%','90.1%','84.6%','2.7%','6.4%'][i]}</p></div>)}</div>
          <section className={`${panel} space-y-3 p-4`}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-lg font-extrabold text-ink">{tx('Question explorer','Explorateur de questions','مستكشف الأسئلة')}</h2><select className={`${inputClass} w-auto`} value={evalFilter} onChange={e=>setEvalFilter(e.target.value)} aria-label={tx('Filter questions','Filtrer les questions','تصفية الأسئلة')}><option value="all">{tx('All sample questions','Toutes les questions','كل الأسئلة التجريبية')}</option><option value="fr">Français</option><option value="ar">العربية</option></select></div>{[0,1,2,3].filter(i=>evalFilter==='all'||(i%2===0?'fr':'ar')===evalFilter).map(i=><button className={`${button} w-full !justify-between text-start`} key={i} onClick={()=>{setEvalIndex(i);go('question')}}><span>Q0{i+1} · {prompts[i][2][i%2===0?1:2]}</span><Icon name="chevron" size={15} className="rtl:rotate-180"/></button>)}</section>
          <div className="grid gap-4 md:grid-cols-2"><section className={`${panel} p-4`}><h2 className="font-bold text-ink">{tx('Evaluation history','Historique des évaluations','سجل التقييم')}</h2><p className="mt-2 text-sm leading-6 text-muted">Run 02 · Hybrid + reranker · Recall@5 94.2%<br/>Run 01 · Dense retrieval · Recall@5 89.6%</p></section><section className={`${panel} p-4`}><h2 className="font-bold text-ink">{tx('Error analysis','Analyse des erreurs','تحليل الأخطاء')}</h2><p className="mt-2 text-sm leading-6 text-muted">{tx('8 OCR segmentation errors · 6 incomplete answers · 4 citation mismatches','8 erreurs de segmentation OCR · 6 réponses incomplètes · 4 citations incorrectes','8 أخطاء تجزئة · 6 إجابات ناقصة · 4 استشهادات غير متطابقة')}</p></section></div>
        </div>}
        {view==='question'&&(()=>{const s=sources[evalIndex<2?evalIndex:2];return <div className="space-y-5"><button onClick={()=>go('evaluation')} className={button}><Icon name="left" size={16} className="rtl:rotate-180"/>{tx('Back to evaluation','Retour aux évaluations','العودة إلى التقييم')}</button><Heading eyebrow={`${statusLabel} · Q0${evalIndex+1}`} title={prompts[evalIndex][2][evalIndex%2===0?1:2]} subtitle={tx('Question-level evidence audit and sample scoring.','Audit des preuves et exemple de notation.','مراجعة أدلة السؤال ودرجاته التجريبية.')}/>
          <div className="grid gap-4 md:grid-cols-2">{[[tx('Expected answer','Réponse attendue','الإجابة المتوقعة'),local(details[s.id-1])],[tx('Generated answer','Réponse générée','الإجابة المولدة'),local(s.passage)]].map(([title,value])=><section className={`${panel} p-4`} key={title}><h2 className="font-bold text-ink">{title}</h2><p className="mt-2 text-sm leading-6 text-muted">{value}</p></section>)}</div>
          <div className="grid gap-4 md:grid-cols-2">{[tx('Retrieved passage','Passage retrouvé','المقطع المسترجع'),tx('Gold evidence','Source de référence','الدليل المرجعي')].map(title=><section className={`${panel} space-y-2 p-4`} key={title}><h2 className="font-bold text-ink">{title}</h2><p className="text-sm leading-6 text-muted">{s.section} · {labels.page} {s.page}<br/>{local(s.passage)}</p><button className={button} onClick={()=>visit(s)}>{labels.verify}<Icon name="external" size={15}/></button></section>)}</div><div className="flex flex-wrap gap-2"><Pill>Faithfulness · 1.00</Pill><Pill>Citation precision · 1.00</Pill><Pill>Recall@5 · 1.00</Pill></div></div>})()}
        {view==='settings'&&<div className="max-w-3xl space-y-5"><Heading eyebrow={statusLabel} title={pageName} subtitle={tx('Manage language and evidence preferences for this session.','Gérez les préférences de langue et d’affichage pour cette session.','أدر تفضيلات اللغة وعرض الأدلة لهذه الجلسة.')}/>
          <div className={`${panel} space-y-5 p-5`}><label className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-ink">{tx('Interface language','Langue de l’interface','لغة الواجهة')}<select className={`${inputClass} w-auto`} value={lang} onChange={e=>setLang(e.target.value as Lang)}>{languageOptions}</select></label><label className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-ink">{tx('Default answer language','Langue de réponse par défaut','لغة الإجابة الافتراضية')}<select className={`${inputClass} w-auto`} value={answerLang} onChange={e=>setAnswerLang(e.target.value)}><option value="auto">{tx('Auto','Auto','تلقائي')}</option>{languageOptions}</select></label>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4"><div><h2 className="text-sm font-bold text-ink">{tx('Contextual evidence panel','Panneau contextuel des sources','لوحة الأدلة السياقية')}</h2><p className="mt-1 text-sm text-muted">{tx('Show retrieved passages alongside the assistant.','Afficher les passages à côté de l’assistant.','عرض المقاطع المسترجعة بجانب المحادثة.')}</p></div><button type="button" role="switch" aria-checked={showEvidence} aria-label={tx('Show evidence panel','Afficher les sources','عرض لوحة الأدلة')} className={showEvidence?primary:button} onClick={()=>setShowEvidence(v=>!v)}>{showEvidence?tx('On','Activé','مفعّل'):tx('Off','Désactivé','معطّل')}</button></div></div>
          <div className={`${panel} flex items-start gap-3 p-4 text-sm leading-6 text-muted`}><Icon name="info" className="mt-0.5 text-brand"/>{tx('Prototype only. Conversations, feedback, and preferences are kept in this browser session and are reset when you reload. Do not enter patient information.','Prototype uniquement. Les conversations, avis et préférences sont réinitialisés au rechargement. Ne saisissez aucune donnée patient.','هذا نموذج تجريبي. تُمسح المحادثات والتقييمات والتفضيلات عند إعادة التحميل. لا تدخل معلومات المرضى.')}</div>
        </div>}
      </div>}
    </main>
    {toast&&<div role="status" className="fixed end-4 bottom-4 z-40 flex items-center gap-2 rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white shadow-lg"><Icon name="info" size={16}/>{toast}</div>}
  </div>
}
