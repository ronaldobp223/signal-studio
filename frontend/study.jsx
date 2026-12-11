import React,{useEffect,useMemo,useState} from 'react'
import { ArrowRight,BookOpen,Bookmark,Check,ChevronRight,ExternalLink,FileText,FlaskConical,FolderOpen,Search,Send,Timer } from 'lucide-react'
import { bank } from '../data/question-bank/bank.js'
import { chapters,foundations,lessons,portal,sourceItem,syllabus,publicStudio } from '../data/knowledge/curriculum.js'
import { evidence,portalDocs } from '../data/source-index/portal.js'
import { Formula,MathText } from './math-display.jsx'
import { ConvolutionLab,FourierLab,RocLab,SamplingLab,SignalLab,SystemLab } from './labs.jsx'
import { SingleQuestion } from './practice.jsx'

const clean=(s)=>String(s).toLocaleLowerCase('vi').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/đ/g,'d')
const byId=(id)=>lessons.find(l=>l.id===id)
const guideLabs={signal:SignalLab,conv:ConvolutionLab,system:SystemLab,fourier:FourierLab,sampling:SamplingLab,roc:RocLab}
const modes=['Mất gốc','Tiêu chuẩn','Ôn thi nhanh','Chuyên sâu']
const support={classify:'complex',period:'integrals',operations:'integrals',properties:'difference',convolution:'integrals',impulse:'series',equations:'ode',series:'euler',transform:'euler',dft:'series',sampling:'trig','laplace-roc':'complex','laplace-system':'ode','z-roc':'series','z-system':'difference'}
function LessonParagraph({title,text}){return <section className="lesson-section"><h3>{title}</h3><p><MathText>{text}</MathText></p></section>}
export function Learning({id,state,update,go}){
 const l=byId(id)||byId(state.lastLesson)||lessons[0]
 const [mode,M]=useState('Mất gốc'),[visual,V]=useState(false)
 const math=foundations.find(f=>f.id===support[l.id])
 const open=next=>{V(false);update(s=>({...s,lastLesson:next}));go('learn',next)}
 const chapter=chapters.find(x=>x.id===l.chapter)
 const idx=lessons.indexOf(l)
 const complete=state.lessons.includes(l.id)
 const Lab=guideLabs[l.lab]
 const mini=bank.find(q=>q.lesson===l.id&&q.kind==='choice'&&q.difficulty==='Lý thuyết')
 const next=lessons[idx+1]
 const last=lessons[idx-1]
 return <div className="learning-layout"><aside className="panel lesson-nav">
 {chapters.map(ch=><div key={ch.id}><h3>Chương {ch.n} · {ch.short}</h3>
  {lessons.filter(item=>item.chapter===ch.id).map(item=><button key={item.id} className={item.id===l.id?'selected':''} onClick={()=>open(item.id)}>
   <span>{item.title}</span>{state.lessons.includes(item.id)?<Check size={15}/>:<ChevronRight size={14}/>}</button>)}</div>)}
 </aside><article className="panel reading">
 <div className="reading-header"><div className="row between wrap"><span className="eyebrow">Chương {chapter.n} · UET ECE2057</span><span className={'rank rank-'+l.rank}>{l.rank}</span></div>
 <h2>{l.title}</h2><div className="reading-modes">{modes.map(m=><button key={m} className={m===mode?'selected':''} type="button" onClick={()=>M(m)}>{m}</button>)}</div></div>
 <div className="reading-body">
 {mode!=='Ôn thi nhanh'&&<><LessonParagraph title="Trực giác" text={l.intuition}/><LessonParagraph title="Ứng dụng" text={l.use}/></>}
 {mode==='Mất gốc'&&<div className="callout"><h3>Toán nền cần dùng</h3><p><MathText>{l.prereq}</MathText></p><p><MathText>{math?.example}</MathText></p><button className="text-action" onClick={()=>go('math',math?.id)}>Mở bài toán nền <ArrowRight size={15}/></button></div>}
 <LessonParagraph title="Bản chất và định nghĩa" text={l.definition}/>
 <section className="lesson-section"><h3>Công thức</h3><div className="formula-block"><Formula value={l.formula} display/></div><p><MathText>{l.variables}</MathText></p></section>
 {mode!=='Ôn thi nhanh'&&Lab&&<section className="lesson-section"><div className="row between wrap"><h3>Minh họa trên đồ thị</h3><button className="button quiet" onClick={()=>V(!visual)}>{visual?'Thu gọn đồ thị':'Mở đồ thị'} <FlaskConical size={15}/></button></div>{visual&&<div className="embedded-lab"><Lab key={l.id} initial={l.chapter==='z'?'z':l.id==='transform'?'transform':undefined}/></div>}</section>}
 <LessonParagraph title="Ví dụ từng bước" text={l.example}/>
 <LessonParagraph title="Quy trình giải" text={l.method}/>
 <LessonParagraph title="Dấu hiệu nhận diện" text={l.recognize}/>
 <LessonParagraph title="Lỗi thường gặp" text={l.mistake}/>
 {mode==='Chuyên sâu'&&<div className="callout"><h3>Kiểm lại điều kiện</h3><p><MathText>{l.definition+' '+l.variables}</MathText></p><p>Dùng ví dụ đối chứng bằng cách đổi một giả thiết rồi giải lại từ đầu. Đối chiếu với cách dùng công thức trong slide.</p></div>}
 <section className="lesson-section"><h3>Luyện tập & vận dụng</h3><p><MathText>{l.drill}</MathText></p><details><summary>Xem lời giải tự luyện</summary><p><MathText>{l.answer}</MathText></p></details></section>
 {mini&&mode!=='Ôn thi nhanh'&&<section className="lesson-section"><h3>Kiểm tra nhanh</h3><SingleQuestion key={mini.id} q={mini} state={state} update={update} go={go} compact/></section>}
 <section className="lesson-section"><h3>Tóm tắt</h3><p><MathText>{l.recognize+' '+l.method+' '+l.mistake}</MathText></p></section>
 {portal&&<div className="source-note"><a href={sourceItem(l.source)} target="_blank" rel="noreferrer">Slide UET {l.page?'· trang '+l.page:'· liên kết mô-đun'} <ExternalLink size={14}/></a><a href={syllabus} target="_blank" rel="noreferrer">Đề cương học phần <ExternalLink size={14}/></a></div>}
 <div className="row between wrap reading-actions">
 {last&&<button className="text-action" onClick={()=>open(last.id)}>← Bài trước</button>}
 <button className={'button '+(complete?'quiet':'primary')} onClick={()=>update(s=>({...s,lessons:complete?s.lessons.filter(x=>x!==l.id):[...s.lessons,l.id],lastLesson:l.id}))}><Check size={16}/> {complete?'Đã đọc · bỏ đánh dấu':'Đánh dấu đã đọc'}</button>
 {next&&<button className="text-action" onClick={()=>open(next.id)}>Bài tiếp theo <ArrowRight size={15}/></button>}
 </div></div></article>
 </div>
}
export function MathRoom({id}){
 return <div className="stack">{foundations.map(f=><details key={f.id} className="panel lesson-detail" open={id===f.id?true:undefined}><summary><BookOpen size={17}/><strong>{f.title}</strong><span className="muted small">{f.use}</span></summary>
 <div className="detail-body"><Formula value={f.formula} display/><p><MathText>{f.example}</MathText></p><h3>Tự kiểm tra</h3><p><MathText>{f.practice}</MathText></p>
 <details><summary>Mở lời giải</summary><p><MathText>{f.answer}</MathText></p></details></div></details>)}</div>
}
export function FormulaVault({go}){
 const [search,S]=useState(''),[chapter,C]=useState(''),[flash,F]=useState(false),[pos,P]=useState(0),[reveal,R]=useState(false)
 const shown=lessons.filter(x=>(!chapter||x.chapter===chapter)&&clean(x.title+' '+x.variables).includes(clean(search)))
 const card=shown[pos%Math.max(1,shown.length)]
 return <div className="stack"><div className="panel filters">
 <label className="search-field"><Search size={16}/><input aria-label="Tìm công thức" value={search} onChange={e=>{S(e.target.value);P(0);R(false)}} placeholder="Tìm công thức hoặc ký hiệu"/></label>
 <select aria-label="Lọc chương" value={chapter} onChange={e=>{C(e.target.value);P(0);R(false)}}><option value="">Mọi chương</option>{chapters.map(c=><option value={c.id} key={c.id}>{c.short}</option>)}</select>
 <button className={'button '+(flash?'primary':'quiet')} onClick={()=>{F(!flash);R(false)}}>{flash?'Về danh sách':'Mở flashcard'}</button>
 </div>
 {!card&&<div className="panel empty">Không có công thức khớp.</div>}
 {flash&&card&&<section className="panel panel-pad flashcard"><span className="eyebrow">{pos%shown.length+1} / {shown.length}</span><h2>{card.title}</h2>
 <p><MathText>{card.recognize}</MathText></p>{reveal?<div className="formula-block"><Formula value={card.formula} display/><p><MathText>{card.variables}</MathText></p></div>:<button className="button primary" onClick={()=>R(true)}>Lật thẻ</button>}
 <div className="row center"><button className="button quiet" onClick={()=>{P((pos+shown.length-1)%shown.length);R(false)}}>Thẻ trước</button><button className="button quiet" onClick={()=>{P((pos+1)%shown.length);R(false)}}>Thẻ tiếp</button></div></section>}
 {!flash&&shown.map(l=><article className="panel panel-pad formula-card" key={l.id}><div className="row between"><h2>{l.title}</h2><span className={'rank rank-'+l.rank}>{l.rank}</span></div><div className="formula-block"><Formula value={l.formula} display/></div>
 <p><MathText>{l.variables}</MathText></p><details><summary>Điều kiện, ví dụ và ghi nhớ</summary><p><MathText>{l.definition}</MathText></p><p><MathText>{l.example}</MathText></p><p><MathText>{l.mistake+' '+l.recognize}</MathText></p></details><button className="text-action" onClick={()=>go('learn',l.id)}>Mở bài học <ArrowRight size={14}/></button></article>)}
 </div>
}
export function Documents({state,update,id,go}){
 const [local,L]=useState([]),[status,S]=useState(publicStudio?'static':'loading'),[filter,F]=useState(''),[type,T]=useState(''),[saved,B]=useState(false),[page,P]=useState(1)
 useEffect(()=>{
  if(publicStudio)return
  const controller=new AbortController()
  fetch(import.meta.env.BASE_URL+'api/sources',{signal:controller.signal}).then(r=>r.ok&&r.headers.get('content-type')?.includes('json')?r.json():null).then(list=>{
   const valid=Array.isArray(list);L(valid?list:[]);S(valid?'local':'static')
  }).catch(e=>{if(e.name!=='AbortError')S('static')})
  return()=>controller.abort()
 },[])
 const docs=useMemo(()=>{
  const index=new Map(portalDocs.map(d=>[d.id,d]))
  local.forEach(d=>{const old=index.get(d.id);index.set(d.id,{...old,...d,description:old?.description||d.description})})
  return [...index.values()]
 },[local])
 const selected=docs.find(d=>d.id===id)
 useEffect(()=>P(state.bookmarks[id]||1),[id])
 const filtered=docs.filter(d=>(!type||d.type===type)&&(!saved||state.bookmarks[d.id])&&clean(d.title+' '+d.scope).includes(clean(filter)))
 const localUrl=(doc)=>import.meta.env.BASE_URL+'api/document?id='+encodeURIComponent(doc.id)
 const changeBookmark=()=>{
  if(state.bookmarks[selected.id]) update(s=>{const bookmarks={...s.bookmarks};delete bookmarks[selected.id];return {...s,bookmarks}})
  else update(s=>({...s,bookmarks:{...s.bookmarks,[selected.id]:page}}))
 }
 if(selected)return <div className="stack">
 <button className="text-action back-link" onClick={()=>go('documents')}>← Thư viện tài liệu</button>
 <section className="panel panel-pad doc-head"><span className="eyebrow">{selected.type} · {selected.scope}</span><h2>{selected.title}</h2>
 <p className="muted">{selected.status}{selected.pages?' · '+selected.pages+' trang':''}{selected.week?' · Tuần '+selected.week:''} · {selected.relevance||'Tham khảo'}</p>
 {selected.description&&<p>{selected.description}</p>}
 <div className="row wrap">
 {selected.format==='pdf'&&selected.pages&&selected.sourcePath&&<label className="inline-label">Đi tới trang<input aria-label="Số trang" type="number" min="1" max={selected.pages} value={page} onChange={e=>P(Math.max(1,Math.min(selected.pages,Number(e.target.value)||1)))}/></label>}
 <button className={'button '+(state.bookmarks[selected.id]?'primary':'quiet')} onClick={changeBookmark}><Bookmark size={16}/>{state.bookmarks[selected.id]?'Bỏ dấu trang '+state.bookmarks[selected.id]:'Đánh dấu trang '+page}</button>
 {selected.sourceUrl&&<a className="button quiet" href={selected.sourceUrl} target="_blank" rel="noreferrer"><ExternalLink size={15}/> Mở nguồn UET</a>}
 {selected.sourcePath&&<a className="button quiet" href={localUrl(selected)} target="_blank" rel="noreferrer"><FolderOpen size={15}/> Mở tệp local</a>}
 </div>
 {selected.outline?.length>0&&<details><summary>Mục lục PDF</summary><div className="doc-outline">{selected.outline.map((item,i)=><button className="text-action" style={{paddingLeft:Math.min(item.depth,5)*12}} onClick={()=>P(item.page)} key={i}>{item.title} · trang {item.page}</button>)}</div></details>}
 </section>
 {selected.sourcePath&&selected.format==='pdf'&&<iframe className="pdf-reader" title={'Xem '+selected.title} key={selected.id+':'+page} src={localUrl(selected)+'#page='+page}/>}
 </div>
 return <section className="panel"><div className="filters">
 <label className="search-field"><Search size={16}/><input aria-label="Tìm tài liệu" value={filter} onChange={e=>F(e.target.value)} placeholder="Tìm theo tên hoặc chương"/></label>
 <select aria-label="Loại tài liệu" value={type} onChange={e=>T(e.target.value)}><option value="">Mọi loại tài liệu</option>{[...new Set(docs.map(d=>d.type))].map(t=><option key={t}>{t}</option>)}</select>
 <label className="check inline-label"><input type="checkbox" checked={saved} onChange={e=>B(e.target.checked)}/> Đã đánh dấu</label></div>
 <div className="table-label"><span>{filtered.length} mục</span><span>{status==='local'?'Chỉ mục tệp local đang hoạt động':status==='loading'?'Đang tìm thư viện local':'Chỉ mục liên kết học phần'}</span></div>
 {filtered.map(d=><button className="table-row doc-row" onClick={()=>go('documents',d.id)} key={d.id}><FileText size={19}/><span><strong>{d.title}</strong><small>{d.scope} {d.pages?' · '+d.pages+' trang':''}</small></span><span className="muted hide-sm">{d.status}</span><span className="tag violet">{d.type}</span><ChevronRight size={16}/></button>)}
 {!filtered.length&&<div className="empty">{publicStudio?'Bản học công khai có bài học và công thức tự biên soạn.':'Không có tài liệu khớp.'}</div>}
 </section>
}

export function Evidence({go}){
 return <div className="stack">
 <section className="panel panel-pad"><h2>Quan hệ giữa các chương</h2><div className="knowledge-map">
 {chapters.map(c=><button key={c.id} onClick={()=>go('learn',lessons.find(l=>l.chapter===c.id).id)}><span className={'rank rank-'+c.rank}>{c.rank}</span><span><b>{c.title}</b><small>{c.deps.length?'Cần '+c.deps.map(id=>chapters.find(x=>x.id===id).short).join(' · '):'Nền của các chương sau'}</small></span><ChevronRight size={16}/></button>)}
 </div></section>
 <section className="panel panel-pad"><h2>Căn cứ phạm vi và thứ tự ôn</h2>{evidence.map(([kind,body,url])=><div className="source-row" key={kind}><b>{kind}</b><p>{body}</p>{url&&<a target="_blank" rel="noreferrer" href={url}>Xem nguồn <ExternalLink size={13}/></a>}</div>)}</section>
 </div>
}
const sessions={
 15:[['3 phút','Đọc điều kiện nhân quả và BIBO','impulse'],['5 phút','Kiểm ROC trên trục ảo và đường tròn đơn vị','laplace-roc'],['4 phút','Nhắc lại dấu hồi tiếp và độ trễ','z-system'],['3 phút','Làm câu nhanh','quick']],
 30:[['5 phút','Phân loại hệ và dấu biến đổi thời gian','properties'],['8 phút','Vùng giao và chỉ số tích chập','convolution'],['7 phút','Đáp ứng tần số và số hóa','transform'],['7 phút','Phân biệt ROC và kiểm cực','z-roc'],['3 phút','Làm câu nhanh','quick']],
 60:[['8 phút','Tín hiệu, hệ thống và phép thử dịch','operations'],['12 phút','Tích chập và sai phân','convolution'],['12 phút','Fourier, DFT, lấy mẫu','sampling'],['12 phút','Cực và đáp ứng CT','laplace-system'],['11 phút','Hàm truyền DT và đáp ứng tần số','z-system'],['5 phút','Làm câu nhanh và xem lỗi','quick']],
}
export function Survival({state,update,go}){
 const [mode,M]=useState(30),[quick,Q]=useState(false),[check,C]=useState({})
 const todo=['Xác nhận giờ và phòng thi/PĐT','Kiểm tra giấy tờ dự thi và quy định vật dụng','Ôn lại lỗi sai về dấu, hệ số và ROC','Chừa thời gian kiểm tra đáp án trước khi nộp']
 const q=bank.find(q=>q.lesson==='z-roc'&&q.pattern==='Vành chứa đường tròn đơn vị')
 return <div className="stack"><section className="panel panel-pad">
 <div className="row between wrap"><h2>Chọn thời lượng Tổng ôn</h2><div className="row">{[15,30,60].map(n=><button className={'button '+(mode===n?'primary':'quiet')} key={n} onClick={()=>M(n)}>{n} phút</button>)}</div></div>
 <div className="survival-steps">{sessions[mode].map(([time,title,id])=><button key={title} onClick={()=>id==='quick'?Q(true):go('learn',id)}><Timer size={16}/><b>{time}</b><span>{title}</span><ArrowRight size={15}/></button>)}</div>
 </section>{quick&&q&&<SingleQuestion q={q} go={go} state={state} update={update}/>}
 <section className="panel panel-pad"><h2>Checklist trước khi thi</h2>{todo.map(t=><label className="check checklist" key={t}><input type="checkbox" checked={!!check[t]} onChange={e=>C({...check,[t]:e.target.checked})}/>{t}</label>)}
 <h3>Phân bổ thời gian</h3><p>Đọc nhanh câu hỏi và làm nhóm nhận diện trước. Đánh dấu những câu cần tính nhiều nếu hệ thống thi cho phép quay lại. Dành khoảng 10–15% thời gian cuối để soát đơn vị, dấu và điều kiện ROC.</p>
 <div className="row wrap"><button className="button quiet" onClick={()=>go('formulas')}>Kho công thức</button><button className="button quiet" onClick={()=>go('mistakes')}>Sổ sai</button>{portal&&<a className="button quiet" href={portal} target="_blank" rel="noreferrer">Kiểm tra Portal <ExternalLink size={15}/></a>}</div></section></div>
}
const stop=new Set('cho tôi hay giúp vì sao giải thích với bài về các của những tín sau nào câu công thức học'.split(' '))
const tokens=(s)=>clean(s).split(/[^a-z0-9]+/).filter(w=>w.length>1&&!stop.has(w))
const tutorHints=[
 [/tich chap|convolution|mien giao/,'convolution'],[/nyquist|alias|lay mau/,'sampling'],[/laplace|truc ao/,'laplace-roc'],
 [/dft|fft|bin/,'dft'],[/bien doi z|don vi|ham truyen z/,'z-roc'],[/fourier|pho/,'transform'],[/tuan hoan|nang luong|cong suat/,'period'],
 [/nhan qua|bat bien|bibo/,'properties'],[/sai phan|vi phan/,'equations']
]
function findLessons(query){
 const normed=clean(query)
 const preferred=tutorHints.find(([r])=>r.test(normed))?.[1]
 const keys=tokens(query)
 return lessons.map(l=>[l,(l.id===preferred?12:0)+keys.reduce((sum,t)=>sum+(tokens(l.title).includes(t)?5:tokens(l.definition+' '+l.recognize).includes(t)?1:0),0)]).filter(([,s])=>s>0).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([l])=>l)
}
export function Tutor({go}){
 const [prompt,P]=useState(''),[mode,M]=useState('offline'),[image,I]=useState(null),[busy,B]=useState(false),[messages,MSG]=useState([]),[err,E]=useState(''),[online,O]=useState(false)
 useEffect(()=>{if(publicStudio)return;const ac=new AbortController();fetch(import.meta.env.BASE_URL+'api/tutor/status',{signal:ac.signal}).then(r=>r.json()).then(x=>O(!!x.available)).catch(()=>{});return()=>ac.abort()},[])
 const submit=async(e)=>{
  e.preventDefault()
  const query=prompt.trim()
  if((!query&&!image)||busy)return
  const refs=findLessons(query)
  P('');E('');I(null)
  if(mode==='offline'){MSG(prev=>[{query,refs},...prev]);return}
  B(true)
  try{
   let imageData=''
   if(image)imageData=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(image)})
   const response=await fetch(import.meta.env.BASE_URL+'api/tutor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:query,lessons:refs.map(x=>x.id),image:imageData})})
   const data=await response.json()
   if(!response.ok)throw Error(data.error||'Không nhận được phản hồi.')
   MSG(prev=>[{query,refs,answer:data.answer},...prev])
  }catch(error){E(error.message);P(query);I(image)}finally{B(false)}
 }
 return <div className="stack"><section className="panel panel-pad tutor">
 <div className="row between wrap"><h2>Hỏi về một bước đang vướng</h2>{online&&<select aria-label="Chế độ gia sư" value={mode} onChange={e=>M(e.target.value)}><option value="offline">Tra cứu tại máy</option><option value="online">Gửi đến API đã cấu hình</option></select>}</div>
 <form className="stack" onSubmit={submit}><label>Câu hỏi<textarea rows={3} value={prompt} maxLength={4000} onChange={e=>P(e.target.value)} placeholder="Ví dụ: Vì sao ROC của Laplace phải chứa trục ảo khi hệ ổn định?"/></label>
 {online&&mode==='online'&&<label>Ảnh bài tập tùy chọn, gửi đến API đã cấu hình<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const f=e.target.files[0];if(f&&f.size>3_000_000){E('Ảnh tối đa 3 MB.');I(null)}else{E('');I(f||null)}}}/></label>}
 {err&&<p role="alert" className="danger">{err}</p>}
 <div className="row between wrap"><small className="muted">{mode==='offline'?'Tra cứu bài học, công thức, ví dụ và nguồn đã biên soạn lưu tại máy.':'Chế độ API dùng câu hỏi, ảnh đã chọn và bài học tự biên soạn có liên quan.'}</small><button className="button primary" disabled={busy||(!prompt.trim()&&!image)}><Send size={15}/> {busy?'Đang trả lời…':'Gửi câu hỏi'}</button></div></form></section>
 {messages.map(({query,refs,answer},i)=><section className="panel panel-pad tutor-message" key={messages.length-i}><h2>{query||'Ảnh bài tập'}</h2>
 {answer?<div className="tutor-response"><MathText>{answer}</MathText></div>:refs[0]?<><p><MathText>{refs[0].intuition}</MathText></p><div className="formula-block"><Formula value={refs[0].formula} display/></div><h3>Ví dụ</h3><p><MathText>{refs[0].example}</MathText></p><h3>Thử giải tiếp</h3><p><MathText>{refs[0].drill}</MathText></p><details><summary>So với lời giải</summary><p><MathText>{refs[0].answer}</MathText></p></details></>:<p>Chưa tìm thấy bài khớp. Thử nêu tên phép biến đổi, chẳng hạn tích chập, ROC, DFT hoặc lấy mẫu.</p>}
 {refs.map(l=><div className="source-note" key={l.id}><button className="text-action" onClick={()=>go('learn',l.id)}>{l.title} <ArrowRight size={14}/></button>{portal&&<a href={sourceItem(l.source)} target="_blank" rel="noreferrer">Slide UET {l.page?'· trang '+l.page:''} <ExternalLink size={13}/></a>}</div>)}</section>)}
 </div>
}
