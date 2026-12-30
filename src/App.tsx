import { useEffect, useMemo, useState } from 'react'
import { Sprout, LayoutDashboard, Map, ScanLine, FolderLock, ShieldAlert, MessageCircle, Calculator, Settings as SettingsIcon, Plus, Trash2, Pencil, Search, Download, Eye, LogOut, X } from 'lucide-react'
import { supabase, supabaseConfigured } from './supabase'
import { heroImage } from './hero'

type Page = 'dashboard'|'land'|'scanner'|'locker'|'risk'|'assistant'|'calculator'|'settings'
type View = 'landing'|'auth'|'app'|'privacy'|'terms'|'contact'
interface Property { id:string; name:string; district:string; upazila:string; union_name:string; mouza:string; jl_number:string; khatian_number:string; dag_number:string; area_decimal:number; land_type:string; ownership:string; owner_name:string; notes:string; image_index:number; created_at?:string }
interface Doc { id:string; property_id:string|null; doc_type:string; title:string; file_name:string; mime_type:string; storage_path:string|null; status:string; extracted:any; created_at?:string; url?:string }
const LAND_TYPES=['কৃষি জমি','বসতভিটা','আবাসিক প্লট','বাণিজ্যিক জমি','পুকুর/জলাশয়','বাগান','অন্যান্য']
const DOC_TYPES:Record<string,string>={deed:'দলিল',cs_khatian:'CS খতিয়ান',sa_khatian:'SA খতিয়ান',rs_khatian:'RS খতিয়ান',bs_khatian:'BS/BRS খতিয়ান',mutation:'নামজারি',tax:'খাজনা রসিদ',inheritance:'উত্তরাধিকার নথি',other:'অন্যান্য'}
const CREDIT='এই অ্যাপটি তৈরি করেছেন আদিব মাহমুদ সাজিদ'
const emptyProp:Partial<Property>={name:'',district:'',upazila:'',union_name:'',mouza:'',jl_number:'',khatian_number:'',dag_number:'',area_decimal:0,land_type:'কৃষি জমি',ownership:'',owner_name:'',notes:'',image_index:0}

function Logo(){return <div className="logo"><span className="tile"><Sprout size={22}/></span><span>BHUMI<b>360</b></span></div>}
function Footer({go}:{go:(v:View)=>void}){return <footer><div className="row" style={{justifyContent:'center'}}><a href="#" onClick={e=>{e.preventDefault();go('privacy')}}>গোপনীয়তা নীতি</a><a href="#" onClick={e=>{e.preventDefault();go('terms')}}>শর্তাবলি</a><a href="#" onClick={e=>{e.preventDefault();go('contact')}}>যোগাযোগ</a></div><p>BHUMI360 সরকারি প্ল্যাটফর্ম নয়। AI পর্যবেক্ষণ প্রাথমিক মাত্র, আইনি যাচাই নয়।</p><p>{CREDIT}</p></footer>}

export default function App(){
  const [view,setView]=useState<View>('landing'); const [page,setPage]=useState<Page>('dashboard')
  const [user,setUser]=useState<any>(null); const [guest,setGuest]=useState(false)
  const [props,setProps]=useState<Property[]>([]); const [docs,setDocs]=useState<Doc[]>([])
  const [msg,setMsg]=useState(''); const [err,setErr]=useState('')
  useEffect(()=>{ supabase.auth.getSession().then(({data})=>{ if(data.session){setUser(data.session.user);setView('app')} })
    const {data:l}=supabase.auth.onAuthStateChange((_e,s)=>{ setUser(s?.user??null); if(s) setView('app') }); return ()=>l.subscription.unsubscribe() },[])
  async function load(){ if(!user) return
    const p=await supabase.from('properties').select('*').order('created_at',{ascending:false}); if(p.data) setProps(p.data)
    const d=await supabase.from('documents').select('*').order('created_at',{ascending:false})
    if(d.data){ const withUrls=await Promise.all(d.data.map(async (doc:Doc)=>{ if(doc.storage_path){ const s=await supabase.storage.from('land-documents').createSignedUrl(doc.storage_path,3600); return {...doc,url:s.data?.signedUrl} } return doc })); setDocs(withUrls) } }
  useEffect(()=>{ load() },[user])
  if(view==='privacy'||view==='terms'||view==='contact') return <Legal kind={view} back={()=>setView(user||guest?'app':'landing')}/>
  if(view==='landing') return <Landing go={setView} guest={()=>{setGuest(true);setView('app')}}/>
  if(view==='auth') return <Auth go={setView} guest={()=>{setGuest(true);setView('app')}}/>
  const nav:[Page,string,any][]=[['dashboard','ড্যাশবোর্ড',LayoutDashboard],['land','আমার জমি',Map],['scanner','AI স্ক্যানার',ScanLine],['locker','নথির লকার',FolderLock],['risk','ঝুঁকি বিশ্লেষণ',ShieldAlert],['assistant','AI সহকারী',MessageCircle],['calculator','জমির হিসাব',Calculator],['settings','সেটিংস',SettingsIcon]]
  return <div className="shell"><aside className="side"><Logo/><div style={{height:14}}/>
    {nav.map(([k,label,Icon])=><button key={k} className={page===k?'on':''} onClick={()=>setPage(k)}><Icon size={18}/>{label}</button>)}
    <div className="spacer" style={{flex:1}}/><p style={{fontSize:13,opacity:.85}}>{guest?'অতিথি হিসেবে দেখছেন':user?.email}</p><p style={{fontSize:12,opacity:.7}}>{CREDIT}</p></aside>
    <main className="main">{guest&&<div className="banner">অতিথি মোডে কোনো তথ্য সংরক্ষিত হয় না। নিজের জমি ও নথি রাখতে <a href="#" onClick={e=>{e.preventDefault();setView('auth')}}>অ্যাকাউন্ট খুলুন</a>।</div>}
    {!supabaseConfigured&&<div className="banner err">Supabase সংযোগ এখনো সেট করা হয়নি (environment variable বাকি)।</div>}
    {msg&&<div className="banner">{msg}</div>}{err&&<div className="banner err">{err}</div>}
    {page==='dashboard'&&<Dashboard props={props} docs={docs} go={setPage}/>}
    {page==='land'&&<Land props={props} docs={docs} user={user} reload={load} setMsg={setMsg} setErr={setErr}/>}
    {page==='scanner'&&<Scanner props={props} user={user} reload={load} setMsg={setMsg} setErr={setErr}/>}
    {page==='locker'&&<Locker docs={docs} props={props} reload={load} setErr={setErr}/>}
    {page==='risk'&&<Risk props={props} docs={docs}/>}
    {page==='assistant'&&<Assistant user={user}/>}
    {page==='calculator'&&<Calc/>}
    {page==='settings'&&<Settings user={user} guest={guest} go={setView} setMsg={setMsg} setErr={setErr}/>}
    <Footer go={setView}/></main></div>
}

function Landing({go,guest}:{go:(v:View)=>void;guest:()=>void}){
  const feats=[['আমার জমি','জেলা, উপজেলা, মৌজা, JL, খতিয়ান ও দাগসহ জমির তথ্য সাজিয়ে রাখুন।'],['AI নথি স্ক্যানার','দলিল ও খতিয়ানের ছবি/PDF থেকে খসড়া তথ্য পড়ে দেয় — যাচাই করে সংরক্ষণ করুন।'],['ডিজিটাল লকার','নথি private storage-এ নিরাপদে থাকবে, শুধু আপনিই দেখতে পারবেন।'],['ঝুঁকি বিশ্লেষণ','নাম, খতিয়ান, দাগ ও পরিমাণের অমিল প্রাথমিকভাবে ধরিয়ে দেয়।'],['বাংলা AI সহকারী','নামজারি, খতিয়ান, খাজনা নিয়ে সহজ বাংলায় উত্তর, সরকারি সূত্রসহ।'],['জমির হিসাব','শতাংশ, কাঠা, বিঘা, একর ও বর্গফুটের হিসাব এক ক্লিকে।']]
  return <div><section className="hero" style={{backgroundImage:`linear-gradient(rgba(15,42,67,.55),rgba(20,83,45,.55)),url(${heroImage})`}}><nav className="nav"><Logo/><div className="row"><button className="btn ghost" style={{color:'#fff',borderColor:'#ffffff66'}} onClick={()=>go('auth')}>লগইন</button><button className="btn" onClick={()=>go('auth')}>শুরু করুন</button></div></nav>
  <div className="hero-mid"><h1>আপনার জমির সব তথ্য,<br/>এখন এক জায়গায়</h1><p>আপনার জমি, আপনার তথ্য, আপনার নিয়ন্ত্রণ।</p>
  <div className="row" style={{justifyContent:'center'}}><button className="btn" onClick={()=>go('auth')}>ফ্রি অ্যাকাউন্ট খুলুন</button><button className="btn ghost" style={{color:'#fff',borderColor:'#ffffff66'}} onClick={guest}>অতিথি হিসেবে দেখুন</button></div></div></section>
  <section className="wrap"><h2>যা যা পাবেন</h2><div className="grid">{feats.map(([t,d])=><div className="card" key={t}><h3>{t}</h3><p className="muted">{d}</p></div>)}</div>
  <h2 style={{marginTop:48}}>কীভাবে কাজ করে</h2><div className="grid">{['অ্যাকাউন্ট খুলুন','জমির তথ্য যোগ করুন','নথি স্ক্যান ও সংরক্ষণ করুন','ঝুঁকি পর্যবেক্ষণ দেখুন'].map((s,i)=><div className="card" key={s}><b>ধাপ {i+1}</b><p>{s}</p></div>)}</div>
  <div className="banner" style={{marginTop:32}}>BHUMI360 কোনো সরকারি প্ল্যাটফর্ম নয় এবং মালিকানার আইনি যাচাই করে না। সরকারি সেবার জন্য <a href="https://land.gov.bd/" target="_blank" rel="noreferrer">land.gov.bd</a> দেখুন। ভূমি হটলাইন: ১৬১২২।</div></section>
  <Footer go={go}/></div>
}

function Auth({go,guest}:{go:(v:View)=>void;guest:()=>void}){
  const [mode,setMode]=useState<'login'|'register'>('login'); const [f,setF]=useState({name:'',email:'',phone:'',pw:'',pw2:''}); const [err,setErr]=useState(''); const [busy,setBusy]=useState(false)
  async function submit(){ setErr(''); if(mode==='register'&&(f.name.trim().length<2||f.pw!==f.pw2)){setErr('নাম ও পাসওয়ার্ড ঠিকমতো দিন (দুই পাসওয়ার্ড মিলতে হবে)।');return}
    if(f.pw.length<6){setErr('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে।');return} setBusy(true)
    const r=mode==='register'?await supabase.auth.signUp({email:f.email,password:f.pw,options:{data:{full_name:f.name,phone:f.phone}}}):await supabase.auth.signInWithPassword({email:f.email,password:f.pw})
    setBusy(false); if(r.error) setErr('লগইন/রেজিস্ট্রেশন হয়নি: '+r.error.message) }
  return <div className="wrap" style={{maxWidth:520}}><Logo/><h1>{mode==='login'?'লগইন করুন':'অ্যাকাউন্ট খুলুন'}</h1>
  <p className="muted">আপনার জমি ও নথি শুধু আপনার অ্যাকাউন্টেই থাকবে।</p>{err&&<div className="banner err">{err}</div>}
  {mode==='register'&&<><label>পুরো নাম *</label><input value={f.name} onChange={e=>setF({...f,name:e.target.value})}/><label>মোবাইল নম্বর</label><input value={f.phone} onChange={e=>setF({...f,phone:e.target.value})}/></>}
  <label>ইমেইল *</label><input type="email" value={f.email} onChange={e=>setF({...f,email:e.target.value})}/>
  <label>পাসওয়ার্ড *</label><input type="password" value={f.pw} onChange={e=>setF({...f,pw:e.target.value})}/>
  {mode==='register'&&<><label>পাসওয়ার্ড আবার দিন *</label><input type="password" value={f.pw2} onChange={e=>setF({...f,pw2:e.target.value})}/><div className="banner">পাসওয়ার্ডটি লিখে রাখুন — ইমেইল দিয়ে পাসওয়ার্ড ফেরত পাওয়ার ব্যবস্থা নেই। অ্যাকাউন্ট খুললে আপনি <a href="#" onClick={e=>{e.preventDefault();go('terms')}}>শর্তাবলি</a> ও <a href="#" onClick={e=>{e.preventDefault();go('privacy')}}>গোপনীয়তা নীতি</a> মেনে নিচ্ছেন।</div></>}
  <button className="btn" style={{width:'100%',marginTop:16}} disabled={busy} onClick={submit}>{busy?'অপেক্ষা করুন…':mode==='login'?'লগইন':'রেজিস্ট্রেশন করুন'}</button>
  <p>{mode==='login'?<>অ্যাকাউন্ট নেই? <a href="#" onClick={e=>{e.preventDefault();setMode('register')}}>রেজিস্ট্রেশন করুন</a></>:<>অ্যাকাউন্ট আছে? <a href="#" onClick={e=>{e.preventDefault();setMode('login')}}>লগইন করুন</a></>}</p>
  <p className="muted">পাসওয়ার্ড ভুলে গেলে অ্যাডমিনের সঙ্গে যোগাযোগ করুন।</p>
  <button className="btn ghost" onClick={guest}>অতিথি হিসেবে দেখুন</button><Footer go={go}/></div>
}

function Dashboard({props,docs,go}:{props:Property[];docs:Doc[];go:(p:Page)=>void}){
  const findings=useMemo(()=>riskFindings(props,docs),[props,docs]); const potential=findings.filter(f=>f.level==='potential').length
  const total=props.reduce((s,p)=>s+Number(p.area_decimal||0),0)
  return <div><h1>ড্যাশবোর্ড</h1><p className="muted">আপনার জমি, আপনার তথ্য, আপনার নিয়ন্ত্রণ।</p>
  <div className="stats"><div className="card stat"><span className="muted">মোট জমি</span><b>{props.length}</b></div><div className="card stat"><span className="muted">মোট পরিমাণ (শতাংশ)</span><b>{total}</b></div><div className="card stat"><span className="muted">নথি</span><b>{docs.length}</b></div><div className="card stat"><span className="muted">সম্ভাব্য সমস্যা</span><b>{potential}</b></div></div>
  {potential>0&&<div className="banner">ঝুঁকি বিশ্লেষণে {potential}টি সম্ভাব্য সমস্যা পাওয়া গেছে। <a href="#" onClick={e=>{e.preventDefault();go('risk')}}>দেখুন</a></div>}
  <div className="row"><button className="btn" onClick={()=>go('land')}><Plus size={16}/> জমি যোগ করুন</button><button className="btn ghost" onClick={()=>go('scanner')}>নথি স্ক্যান করুন</button><button className="btn ghost" onClick={()=>go('assistant')}>AI সহকারীকে জিজ্ঞেস করুন</button></div>
  <h2>সাম্প্রতিক জমি</h2>{props.length===0?<div className="card">এখনো কোনো জমি যোগ করা হয়নি।</div>:<div className="grid">{props.slice(0,3).map(p=><PropCard key={p.id} p={p}/>)}</div>}
  <h2>সাম্প্রতিক নথি</h2>{docs.length===0?<div className="card">এখনো কোনো নথি নেই।</div>:docs.slice(0,5).map(d=><div className="card" key={d.id} style={{marginBottom:10}}><b>{d.title}</b> <span className="pill">{DOC_TYPES[d.doc_type]||d.doc_type}</span></div>)}</div>
}
function PropCard({p}:{p:Property}){return <div className="card"><h3>{p.name}</h3><p className="muted">{[p.mouza,p.upazila,p.district].filter(Boolean).join(', ')||'ঠিকানা দেওয়া হয়নি'}</p><p>খতিয়ান: {p.khatian_number||'—'} · দাগ: {p.dag_number||'—'}<br/>পরিমাণ: {p.area_decimal} শতাংশ · {p.land_type}</p></div>}

function Land({props,docs,user,reload,setMsg,setErr}:any){
  const [q,setQ]=useState(''); const [form,setForm]=useState<any>(null)
  const list=props.filter((p:Property)=>(p.name+p.district+p.mouza+p.khatian_number+p.dag_number).toLowerCase().includes(q.toLowerCase()))
  async function save(){ if(!user){setErr('জমি সংরক্ষণ করতে লগইন করুন।');return} if(!form.name.trim()){setErr('জমির নাম দিন।');return}
    const payload={...form,area_decimal:Number(form.area_decimal)||0,user_id:user.id}; delete payload.created_at
    const r=form.id?await supabase.from('properties').update(payload).eq('id',form.id):await supabase.from('properties').insert(payload)
    if(r.error) setErr(r.error.message); else {setMsg('জমি সংরক্ষিত হয়েছে।');setForm(null);reload()} }
  async function del(id:string){ if(!confirm('এই জমি মুছে ফেলবেন? নথিগুলো লকারে থেকে যাবে।'))return; const r=await supabase.from('properties').delete().eq('id',id); if(r.error)setErr(r.error.message); else reload() }
  const F=(k:string,label:string,type='text')=><div><label>{label}</label><input type={type} value={form[k]??''} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>
  return <div><div className="row between"><h1>আমার জমি</h1><button className="btn" onClick={()=>setForm({...emptyProp})}><Plus size={16}/> নতুন জমি</button></div>
  <div className="row"><Search size={18}/><input placeholder="খুঁজুন (নাম, জেলা, মৌজা, খতিয়ান, দাগ)" value={q} onChange={e=>setQ(e.target.value)}/></div>
  {list.length===0?<div className="card" style={{marginTop:16}}>কোনো জমি পাওয়া যায়নি।</div>:<div className="grid" style={{marginTop:16}}>{list.map((p:Property)=><div key={p.id}><PropCard p={p}/><p className="muted">সংযুক্ত নথি: {docs.filter((d:Doc)=>d.property_id===p.id).length}টি</p><div className="row"><button className="btn ghost" onClick={()=>setForm(p)}><Pencil size={15}/> সম্পাদনা</button><button className="btn danger" onClick={()=>del(p.id)}><Trash2 size={15}/> মুছুন</button></div></div>)}</div>}
  {form&&<div className="modal-bg"><div className="modal"><div className="row between"><h2>{form.id?'জমি সম্পাদনা':'নতুন জমি'}</h2><button className="btn ghost" onClick={()=>setForm(null)}><X size={16}/></button></div>
  {F('name','জমির নাম *')}{F('owner_name','মালিকের নাম')}{F('district','জেলা')}{F('upazila','উপজেলা')}{F('union_name','ইউনিয়ন')}{F('mouza','মৌজা')}{F('jl_number','JL নম্বর')}{F('khatian_number','খতিয়ান নম্বর')}{F('dag_number','দাগ নম্বর')}{F('area_decimal','পরিমাণ (শতাংশ)','number')}
  <label>জমির ধরন</label><select value={form.land_type} onChange={e=>setForm({...form,land_type:e.target.value})}>{LAND_TYPES.map(t=><option key={t}>{t}</option>)}</select>
  {F('ownership','মালিকানার তথ্য')}<label>নোট</label><textarea value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/>
  <button className="btn" style={{marginTop:14}} onClick={save}>সংরক্ষণ করুন</button></div></div>}</div>
}

async function fileToImageData(file:File):Promise<string>{
  if(file.type==='application/pdf'){ const pdfjs=await import('pdfjs-dist'); pdfjs.GlobalWorkerOptions.workerSrc=new URL('pdfjs-dist/build/pdf.worker.min.mjs',import.meta.url).toString()
    const pdf=await pdfjs.getDocument({data:await file.arrayBuffer()}).promise; const page=await pdf.getPage(1); const vp=page.getViewport({scale:1.6})
    const c=document.createElement('canvas'); c.width=vp.width;c.height=vp.height; await page.render({canvasContext:c.getContext('2d')!,viewport:vp} as any).promise; return c.toDataURL('image/jpeg',.88) }
  return new Promise((res,rej)=>{ const img=new Image(); img.onload=()=>{ const scale=Math.min(1,1600/img.width); const c=document.createElement('canvas'); c.width=img.width*scale;c.height=img.height*scale; c.getContext('2d')!.drawImage(img,0,0,c.width,c.height); res(c.toDataURL('image/jpeg',.85)) }; img.onerror=rej; img.src=URL.createObjectURL(file) })
}
function Scanner({props,user,reload,setMsg,setErr}:any){
  const [file,setFile]=useState<File|null>(null); const [preview,setPreview]=useState(''); const [docType,setDocType]=useState('deed'); const [propId,setPropId]=useState(''); const [title,setTitle]=useState('')
  const [ext,setExt]=useState<any>({ownerName:'',khatianNumber:'',dagNumber:'',areaDecimal:'',documentDate:'',notes:''}); const [busy,setBusy]=useState(false)
  async function pick(f:File){ if(f.size>10*1024*1024){setErr('ফাইল সর্বোচ্চ 10MB হতে পারবে।');return} setFile(f); setTitle(f.name.replace(/\.[^.]+$/,'')); try{setPreview(await fileToImageData(f))}catch{setPreview('')} }
  async function scan(){ if(!preview){setErr('আগে ছবি বা PDF বেছে নিন।');return} setBusy(true)
    const {data}=await supabase.auth.getSession(); const r=await fetch('/api/extract',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(data.session?.access_token||'')},body:JSON.stringify({image:preview,docType})})
    const j=await r.json().catch(()=>({})); setBusy(false); if(!r.ok){setErr(j.error||'AI স্ক্যান করা যায়নি। তথ্য হাতে লিখে সংরক্ষণ করতে পারবেন।');return} setExt({...ext,...j.extracted}); setMsg('AI খসড়া তথ্য দিয়েছে — যাচাই করে সংরক্ষণ করুন।') }
  async function save(){ if(!user){setErr('সংরক্ষণ করতে লগইন করুন।');return} if(!file||!title.trim()){setErr('ফাইল ও শিরোনাম দিন।');return} setBusy(true)
    const path=`${user.id}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g,'_')}`; const up=await supabase.storage.from('land-documents').upload(path,file)
    if(up.error){setBusy(false);setErr(up.error.message);return}
    const r=await supabase.from('documents').insert({user_id:user.id,property_id:propId||null,doc_type:docType,title,file_name:file.name,mime_type:file.type,storage_path:path,status:'pending_review',extracted:ext})
    setBusy(false); if(r.error){await supabase.storage.from('land-documents').remove([path]);setErr(r.error.message)} else {setMsg('নথি লকারে সংরক্ষিত হয়েছে।');reload()} }
  const E=(k:string,label:string)=><div><label>{label}</label><input value={ext[k]||''} onChange={e=>setExt({...ext,[k]:e.target.value})}/></div>
  return <div><h1>AI নথি স্ক্যানার</h1><p className="muted">দলিল, খতিয়ান, নামজারি বা খাজনা রসিদের ছবি/PDF দিন। AI শুধু খসড়া তথ্য দেবে — সংরক্ষণের আগে নিজে যাচাই করুন। এটি আইনি যাচাই নয়।</p>
  <div className="card"><label>নথির ফাইল (ছবি/PDF, সর্বোচ্চ 10MB)</label><input type="file" accept="image/*,application/pdf" onChange={e=>e.target.files?.[0]&&pick(e.target.files[0])}/>
  {preview&&<img src={preview} alt="নথির প্রিভিউ" style={{maxWidth:'100%',borderRadius:12,marginTop:12}}/>}
  <label>নথির ধরন</label><select value={docType} onChange={e=>setDocType(e.target.value)}>{Object.entries(DOC_TYPES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
  <label>সংযুক্ত জমি</label><select value={propId} onChange={e=>setPropId(e.target.value)}><option value="">— কোনোটিই নয় —</option>{props.map((p:Property)=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
  <label>শিরোনাম *</label><input value={title} onChange={e=>setTitle(e.target.value)}/>
  <button className="btn" style={{marginTop:14}} disabled={busy||!file} onClick={scan}>{busy?'পড়া হচ্ছে…':'AI দিয়ে তথ্য পড়ুন'}</button>
  {E('ownerName','মালিকের নাম')}{E('khatianNumber','খতিয়ান নম্বর')}{E('dagNumber','দাগ নম্বর')}{E('areaDecimal','পরিমাণ (শতাংশ)')}{E('documentDate','নথির তারিখ')}
  <label>নোট</label><textarea value={ext.notes||''} onChange={e=>setExt({...ext,notes:e.target.value})}/>
  <button className="btn" style={{marginTop:14}} disabled={busy} onClick={save}>লকারে সংরক্ষণ করুন</button></div></div>
}

function Locker({docs,props,reload,setErr}:any){
  const [q,setQ]=useState(''); const [view,setView]=useState<Doc|null>(null)
  const list=docs.filter((d:Doc)=>(d.title+DOC_TYPES[d.doc_type]).toLowerCase().includes(q.toLowerCase()))
  async function del(d:Doc){ if(!confirm('নথিটি মুছে ফেলবেন?'))return; if(d.storage_path) await supabase.storage.from('land-documents').remove([d.storage_path]); const r=await supabase.from('documents').delete().eq('id',d.id); if(r.error)setErr(r.error.message); else reload() }
  async function toggle(d:Doc){ await supabase.from('documents').update({status:d.status==='reviewed'?'pending_review':'reviewed'}).eq('id',d.id); reload() }
  return <div><h1>নথির লকার</h1><p className="muted">নথি private storage-এ থাকে; লিংক শুধু আপনার জন্য স্বল্প সময়ের জন্য তৈরি হয়।</p>
  <input placeholder="নথি খুঁজুন" value={q} onChange={e=>setQ(e.target.value)}/>
  {list.length===0?<div className="card" style={{marginTop:16}}>কোনো নথি নেই।</div>:<div className="grid" style={{marginTop:16}}>{list.map((d:Doc)=><div className="card" key={d.id}><h3>{d.title}</h3><p><span className="pill">{DOC_TYPES[d.doc_type]||d.doc_type}</span> <span className="pill">{d.status==='reviewed'?'যাচাই করা':'যাচাই বাকি'}</span></p>
  <p className="muted">{props.find((p:Property)=>p.id===d.property_id)?.name||'জমির সঙ্গে যুক্ত নয়'}</p>
  <div className="row"><button className="btn ghost" onClick={()=>setView(d)}><Eye size={15}/> দেখুন</button>{d.url&&<a className="btn ghost" href={d.url} download><Download size={15}/> ডাউনলোড</a>}<button className="btn ghost" onClick={()=>toggle(d)}>অবস্থা বদলান</button><button className="btn danger" onClick={()=>del(d)}><Trash2 size={15}/></button></div></div>)}</div>}
  {view&&<div className="modal-bg"><div className="modal"><div className="row between"><h2>{view.title}</h2><button className="btn ghost" onClick={()=>setView(null)}><X size={16}/></button></div>
  {view.mime_type==='application/pdf'&&view.url?<iframe title={view.title} src={view.url} style={{width:'100%',height:'60vh',border:0}}/>:view.url?<img src={view.url} alt={view.title} style={{maxWidth:'100%'}}/>:<p>প্রিভিউ পাওয়া যায়নি।</p>}
  <pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(view.extracted,null,2)}</pre></div></div>}</div>
}

interface Finding{level:'potential'|'review'|'ok';title:string;desc:string;next:string}
function riskFindings(props:Property[],docs:Doc[]):Finding[]{
  const out:Finding[]=[]
  for(const p of props){ const linked=docs.filter(d=>d.property_id===p.id)
    for(const [type,label] of [['deed','দলিল'],['rs_khatian','RS খতিয়ান'],['mutation','নামজারি'],['tax','খাজনা রসিদ']] as const)
      if(!linked.some(d=>d.doc_type===type)) out.push({level:'review',title:`${p.name}: ${label} নেই`,desc:'এই জমির সঙ্গে যুক্ত নথির মধ্যে এটি পাওয়া যায়নি।',next:'নথিটি স্ক্যান করে লকারে যোগ করুন।'})
    if(!p.ownership?.trim()) out.push({level:'review',title:`${p.name}: মালিকানার তথ্য ফাঁকা`,desc:'মালিকানা কীভাবে পেয়েছেন তা লেখা হয়নি।',next:'জমি সম্পাদনা করে মালিকানার তথ্য যোগ করুন।'})
    for(const d of linked){ const e=d.extracted||{}
      if(e.ownerName&&p.owner_name&&e.ownerName.trim()!==p.owner_name.trim()) out.push({level:'potential',title:`${p.name}: মালিকের নামে অমিল`,desc:`জমিতে “${p.owner_name}”, নথিতে “${e.ownerName}”।`,next:'মূল নথি দেখে বানান/নাম যাচাই করুন।'})
      if(e.khatianNumber&&p.khatian_number&&String(e.khatianNumber)!==String(p.khatian_number)) out.push({level:'potential',title:`${p.name}: খতিয়ান নম্বরে অমিল`,desc:`জমিতে ${p.khatian_number}, নথিতে ${e.khatianNumber}।`,next:'খতিয়ান নম্বর মূল নথি থেকে মিলিয়ে নিন।'})
      if(e.dagNumber&&p.dag_number&&String(e.dagNumber)!==String(p.dag_number)) out.push({level:'potential',title:`${p.name}: দাগ নম্বরে অমিল`,desc:`জমিতে ${p.dag_number}, নথিতে ${e.dagNumber}।`,next:'দাগ নম্বর মূল নথি থেকে মিলিয়ে নিন।'})
      if(e.areaDecimal&&Math.abs(Number(e.areaDecimal)-Number(p.area_decimal))>0.01) out.push({level:'potential',title:`${p.name}: পরিমাণে অমিল`,desc:`জমিতে ${p.area_decimal} শতাংশ, নথিতে ${e.areaDecimal} শতাংশ।`,next:'পরিমাণ মূল নথি ও মাপ থেকে যাচাই করুন।'})
      const y=parseInt(String(e.documentDate||'').slice(0,4)); if(y&&(y<1900||y>new Date().getFullYear())) out.push({level:'review',title:`${p.name}: নথির তারিখ সন্দেহজনক`,desc:`তারিখ: ${e.documentDate}`,next:'তারিখটি মূল নথি দেখে ঠিক করুন।'})
    } }
  const seen=new Set<string>(); for(const d of docs){ const k=`${d.doc_type}|${d.extracted?.khatianNumber}|${d.extracted?.dagNumber}`; if(d.extracted?.khatianNumber&&seen.has(k)) out.push({level:'review',title:'সম্ভাব্য একই নথি দুবার',desc:d.title,next:'লকারে দেখে অপ্রয়োজনীয়টি মুছুন।'}); seen.add(k) }
  if(props.length&&out.length===0) out.push({level:'ok',title:'কোনো অমিল ধরা পড়েনি',desc:'সংরক্ষিত তথ্যের মধ্যে অসংগতি পাওয়া যায়নি।',next:'তবু মূল নথি ও সরকারি রেকর্ড যাচাই করা উচিত।'})
  return out
}
function Risk({props,docs}:{props:Property[];docs:Doc[]}){
  const f=riskFindings(props,docs); const label={potential:'সম্ভাব্য সমস্যা',review:'পর্যালোচনা দরকার',ok:'অমিল ধরা পড়েনি'}
  return <div><h1>ঝুঁকি বিশ্লেষণ</h1><div className="banner">এটি প্রাথমিক নথি-পর্যবেক্ষণ মাত্র — মালিকানার আইনি যাচাই, জালিয়াতি প্রমাণ বা বিরোধমুক্ত থাকার নিশ্চয়তা নয়।</div>
  {props.length===0?<div className="card">আগে জমি ও নথি যোগ করুন।</div>:f.map((x,i)=><div className="card" key={i} style={{marginBottom:12}}><span className="pill">{label[x.level]}</span><h3>{x.title}</h3><p>{x.desc}</p><p className="muted">পরবর্তী ধাপ: {x.next}</p></div>)}</div>
}

function Assistant({user}:any){
  const [msgs,setMsgs]=useState<{role:string;text:string}[]>([]); const [q,setQ]=useState(''); const [busy,setBusy]=useState(false)
  const suggested=['নামজারি কী?','খতিয়ান ও দাগ নম্বরের পার্থক্য কী?','CS এবং RS খতিয়ানের পার্থক্য কী?','জমির পরিমাণ কীভাবে হিসাব করব?','দলিলে কোন কোন তথ্য থাকা প্রয়োজন?']
  async function ask(text:string){ if(!text.trim())return; setMsgs(m=>[...m,{role:'me',text}]); setQ(''); setBusy(true)
    const {data}=await supabase.auth.getSession(); const r=await fetch('/api/assistant',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(data.session?.access_token||'')},body:JSON.stringify({question:text})})
    const j=await r.json().catch(()=>({})); setBusy(false); setMsgs(m=>[...m,{role:'ai',text:j.answer||j.error||'দুঃখিত, উত্তর দেওয়া যায়নি।'}]) }
  return <div><h1>বাংলা AI সহকারী</h1><p className="muted">জমি ও নথি নিয়ে সাধারণ তথ্য — আইনি পরামর্শ নয়।</p>
  <div className="row">{suggested.map(s=><button key={s} className="btn ghost" onClick={()=>ask(s)}>{s}</button>)}</div>
  <div className="chat" style={{margin:'18px 0'}}>{msgs.map((m,i)=><div key={i} className={'msg '+m.role}>{m.text}</div>)}{busy&&<div className="msg ai">ভাবছি…</div>}</div>
  <div className="row"><input placeholder="আপনার প্রশ্ন লিখুন" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&ask(q)}/><button className="btn" onClick={()=>ask(q)}>পাঠান</button></div>
  <div className="card" style={{marginTop:18}}><h3>সরকারি সূত্র</h3><p><a href="https://land.gov.bd/" target="_blank" rel="noreferrer">ভূমি মন্ত্রণালয়</a> · <a href="https://mutation.land.gov.bd/" target="_blank" rel="noreferrer">ই-নামজারি</a> · <a href="https://dlrms.land.gov.bd/" target="_blank" rel="noreferrer">DLRMS</a> · <a href="http://portal.ldtax.gov.bd/" target="_blank" rel="noreferrer">ভূমি উন্নয়ন কর</a> · হটলাইন ১৬১২২</p></div></div>
}

function Calc(){
  const [val,setVal]=useState(100); const [from,setFrom]=useState('decimal')
  const toDecimal:Record<string,number>={decimal:1,sqft:1/435.6,katha:720/435.6,bigha:20*720/435.6,acre:100}
  const dec=val*(toDecimal[from]||1)
  const out=[['শতাংশ',dec],['বর্গফুট',dec*435.6],['কাঠা',dec*435.6/720],['বিঘা',dec*435.6/720/20],['একর',dec/100]]
  return <div><h1>জমির হিসাব</h1><div className="card"><label>পরিমাণ</label><input type="number" value={val} onChange={e=>setVal(Number(e.target.value))}/>
  <label>একক</label><select value={from} onChange={e=>setFrom(e.target.value)}><option value="decimal">শতাংশ</option><option value="sqft">বর্গফুট</option><option value="katha">কাঠা</option><option value="bigha">বিঘা</option><option value="acre">একর</option></select>
  <div className="stats">{out.map(([k,v])=><div className="card stat" key={k as string}><span className="muted">{k}</span><b>{Number(v).toLocaleString('en-US',{maximumFractionDigits:4})}</b></div>)}</div>
  <p className="muted">হিসাব: ১ শতাংশ = ৪৩৫.৬ বর্গফুট, ১ কাঠা = ৭২০ বর্গফুট, ১ বিঘা = ২০ কাঠা, ১ একর = ১০০ শতাংশ। এলাকাভেদে স্থানীয় মাপের চল ভিন্ন হতে পারে।</p></div></div>
}

function Settings({user,guest,go,setMsg,setErr}:any){
  const [name,setName]=useState(user?.user_metadata?.full_name||''); const [phone,setPhone]=useState(user?.user_metadata?.phone||''); const [pw,setPw]=useState(''); const [pw2,setPw2]=useState(''); const [del,setDel]=useState('')
  async function saveProfile(){ const r=await supabase.auth.updateUser({data:{full_name:name,phone}}); if(r.error)setErr(r.error.message); else setMsg('প্রোফাইল সংরক্ষিত হয়েছে।') }
  async function changePw(){ if(pw.length<6||pw!==pw2){setErr('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর ও দুটো একই হতে হবে।');return} const r=await supabase.auth.updateUser({password:pw}); if(r.error)setErr(r.error.message); else {setMsg('পাসওয়ার্ড বদলানো হয়েছে।');setPw('');setPw2('')} }
  async function deleteAccount(){ if(del!=='DELETE'){setErr('নিশ্চিত করতে DELETE লিখুন।');return}
    const {data:files}=await supabase.storage.from('land-documents').list(user.id); if(files?.length) await supabase.storage.from('land-documents').remove(files.map(f=>`${user.id}/${f.name}`))
    const r=await supabase.rpc('delete_own_account'); if(r.error){setErr('অ্যাকাউন্ট মোছা যায়নি: '+r.error.message);return} await supabase.auth.signOut(); location.reload() }
  if(guest||!user) return <div><h1>সেটিংস</h1><div className="card">অতিথি মোডে সেটিংস নেই। <button className="btn" onClick={()=>go('auth')}>লগইন করুন</button></div></div>
  return <div><h1>সেটিংস</h1><div className="card"><h2>প্রোফাইল</h2><label>নাম</label><input value={name} onChange={e=>setName(e.target.value)}/><label>ইমেইল (লগইন)</label><input value={user.email} readOnly/><label>মোবাইল</label><input value={phone} onChange={e=>setPhone(e.target.value)}/><button className="btn" style={{marginTop:12}} onClick={saveProfile}>সংরক্ষণ করুন</button></div>
  <div className="card" style={{marginTop:16}}><h2>পাসওয়ার্ড পরিবর্তন</h2><p className="muted">পাসওয়ার্ড মনে রাখুন — ভুলে গেলে ইমেইল দিয়ে ফেরত পাওয়ার ব্যবস্থা নেই, অ্যাডমিনের সঙ্গে যোগাযোগ করতে হবে।</p><label>নতুন পাসওয়ার্ড</label><input type="password" value={pw} onChange={e=>setPw(e.target.value)}/><label>আবার দিন</label><input type="password" value={pw2} onChange={e=>setPw2(e.target.value)}/><button className="btn" style={{marginTop:12}} onClick={changePw}>পাসওয়ার্ড বদলান</button></div>
  <div className="card" style={{marginTop:16}}><h2>তথ্য ও নীতি</h2><div className="row"><button className="btn ghost" onClick={()=>go('privacy')}>গোপনীয়তা নীতি</button><button className="btn ghost" onClick={()=>go('terms')}>শর্তাবলি</button><button className="btn ghost" onClick={()=>go('contact')}>যোগাযোগ</button></div></div>
  <div className="card" style={{marginTop:16}}><button className="btn ghost" onClick={async()=>{await supabase.auth.signOut();location.reload()}}><LogOut size={16}/> লগআউট</button>
  <h2 style={{color:'var(--danger)'}}>অ্যাকাউন্ট ও সব তথ্য মুছুন</h2><p className="muted">এটি ফেরত আনা যাবে না। নিশ্চিত করতে DELETE লিখুন।</p><input value={del} onChange={e=>setDel(e.target.value)} placeholder="DELETE"/><button className="btn danger" style={{marginTop:12}} onClick={deleteAccount}>অ্যাকাউন্ট মুছুন</button></div></div>
}

function Legal({kind,back}:{kind:string;back:()=>void}){
  const content:Record<string,[string,string[]]>={privacy:['গোপনীয়তা নীতি',['আমরা আপনার নাম, ইমেইল, মোবাইল নম্বর, জমির তথ্য ও আপলোড করা নথি সংরক্ষণ করি — শুধু আপনার অ্যাকাউন্টের সেবার জন্য।','জাতীয় পরিচয়পত্র, ব্যাংক তথ্য বা সাধারণ লেখায় পাসওয়ার্ড সংরক্ষণ করা হয় না।','নথি private storage-এ থাকে এবং শুধু আপনার অ্যাকাউন্ট থেকে স্বল্পমেয়াদি signed link দিয়ে খোলা যায়।','AI স্ক্যানে নথির ছবি ও সহকারীতে আপনার প্রশ্ন AI সেবাদাতার কাছে পাঠানো হতে পারে; ফলাফল খসড়া মাত্র।','আপনার তথ্য বিক্রি বা বিজ্ঞাপনের জন্য ভাগ করা হয় না।','সেটিংস থেকে যেকোনো সময় অ্যাকাউন্ট ও সব তথ্য মুছে ফেলতে পারবেন।']],
  terms:['শর্তাবলি',['BHUMI360 সরকারি প্ল্যাটফর্ম নয় এবং সরকারি সেবার বিকল্প নয়।','AI ও ঝুঁকি বিশ্লেষণ প্রাথমিক পর্যবেক্ষণ মাত্র — মালিকানার আইনি যাচাই, দলিল প্রত্যয়ন, জালিয়াতি প্রমাণ বা বিরোধমুক্ত থাকার নিশ্চয়তা দেওয়া হয় না।','নথির সঠিকতা যাচাই ও সরকারি রেকর্ড মিলিয়ে দেখার দায়িত্ব ব্যবহারকারীর।','অতিথি মোড শুধু দেখার জন্য; তথ্য সংরক্ষিত হয় না।','জমির হিসাব প্রচলিত মানে করা হয়; স্থানীয় মাপ ভিন্ন হতে পারে।','সেবা “যেমন আছে” ভিত্তিতে দেওয়া হয়।']],
  contact:['যোগাযোগ',['সাপোর্ট ইমেইল শীঘ্রই প্রকাশ করা হবে।','ভূমি হটলাইন: ১৬১২২','সরকারি পোর্টাল: land.gov.bd, mutation.land.gov.bd, dlrms.land.gov.bd, portal.ldtax.gov.bd','পাসওয়ার্ড ভুলে গেলে অ্যাডমিনের সঙ্গে যোগাযোগ করুন।']]}
  const [title,paras]=content[kind]
  return <div className="wrap" style={{maxWidth:800}}><Logo/><h1>{title}</h1>{paras.map(p=><p key={p}>{p}</p>)}<button className="btn" onClick={back}>ফিরে যান</button><footer><p>{CREDIT}</p></footer></div>
}
