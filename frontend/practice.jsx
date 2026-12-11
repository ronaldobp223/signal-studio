import React,{useEffect,useMemo,useState} from 'react'
import { ArrowLeft,ArrowRight,Check,ChevronRight,CircleHelp,Clock3,FlaskConical,Lightbulb,Search,Timer,TriangleAlert } from 'lucide-react'
import { bank,diagnostic,mocks,patterns } from '../data/question-bank/bank.js'
import { judge } from '../data/question-bank/math.js'
import { chapters,lessons,sourceItem,publicStudio } from '../data/knowledge/curriculum.js'
import { worked } from '../data/knowledge/worked.js'
import { MathText,Formula } from './math-display.jsx'
import { WaveThumb } from './labs.jsx'
import { record,reasons } from './state.js'

const chapterName=(id)=>chapters.find(c=>c.id===id)?.short||'Toán nền'
const qmap = new Map(bank.map(q=>[q.id,q]))
const norm = (s)=>s.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/đ/g,'d')
const pretty=(s)=>Math.max(0,Math.floor(s/60)).toString().padStart(2,'0')+':'+Math.max(0,s%60).toString().padStart(2,'0')

export function AnswerBox({q,value,onChange,disabled=false,checked=null}){
 if(q.kind==='choice'||q.kind==='graph') return <div className={q.kind==='graph'?'answers graph-answers':'answers'}>
  {q.options.map((o,i)=><button key={i} type="button" disabled={disabled} onClick={()=>onChange(String(i))} aria-pressed={String(i)===value}
    className={'answer-option '+(String(i)===value?'selected ':'')+(checked===null?'':i===q.answer?'correct':String(i)===value?'incorrect':'')}>
    <i>{'ABCD'[i]}</i>{q.kind==='graph'?<WaveThumb shape={o}/>:<MathText>{o}</MathText>}</button>)}
 </div>
 return <label className="answer-input">Đáp án của bạn<input type="text" value={value} onChange={e=>onChange(e.target.value)} disabled={disabled} autoComplete="off"
   placeholder={q.kind==='vector'?'Ví dụ 1; 0; -1':'Ví dụ 1/2 hoặc sqrt(2)'}/><small>{q.kind==='vector'?'Nhập theo thứ tự, tách các giá trị bằng dấu chấm phẩy.':'Hỗ trợ số, pi, căn bậc hai, lũy thừa và bốn phép tính.'}</small></label>
}
function Solution({q,value,ok}){
 const chosen=(q.kind==='choice'||q.kind==='graph') && value!=='' ? q.options[Number(value)] : value
 const answer=q.kind==='choice'?q.options[q.answer]:q.kind==='graph'?'Đồ thị '+'ABCD'[q.answer]:Array.isArray(q.answer)?q.answer.map(x=>Number(x.toPrecision(9))).join('; '):Number(q.answer.toPrecision(9))
 return <section className={'answer-result '+(ok?'good':'wrong')} aria-live="polite">
   <b>{ok?'Chính xác':'Cần xem lại'}</b><p>Đáp án <strong><MathText>{answer}</MathText></strong>{!ok&&chosen?' · Bạn chọn '+(q.kind==='graph'?'ABCD'[Number(value)]:value):''}</p>
   <p><MathText>{q.solution}</MathText></p>
   <details><summary>Phương pháp và lỗi thường gặp</summary><p><MathText>{q.method}</MathText></p><p><MathText>{q.commonError}</MathText></p></details>
 </section>
}
export function SingleQuestion({q,update,state,go,compact=false}){
 const [value,V]=useState(''),[status,C]=useState(null),[hints,H]=useState(0),[start,T]=useState(Date.now),[tries,R]=useState(0)
 const submit=e=>{
  e.preventDefault()
  if(value.trim()===''||status!==null)return
  const ok=judge(q,value)
  update(prev=>record(prev,q,ok,Math.round((Date.now()-start)/1000),hints))
  C(ok);R(tries+1)
 }
 const similar=bank.find(o=>o.id!==q.id && o.lesson===q.lesson && o.pattern!==q.pattern && !(state.attempts[o.id]||[]).at(-1)?.ok)
 return <section className={compact?'inline-practice':'panel panel-pad question'}>
  <div className="row wrap"><span className="mono muted">{q.id}</span><span className="tag violet">{q.difficulty}</span><span className="muted small row"><Clock3 size={14}/>{q.minutes} phút · {q.pattern}</span></div>
  <h2><MathText>{q.prompt}</MathText></h2>
  <form onSubmit={submit}>
   <AnswerBox q={q} value={value} onChange={V} disabled={status!==null} checked={status}/>
   <div className="row wrap q-controls">
    <button className="button primary" type="submit" disabled={!value.trim()||status!==null}><Check size={16}/> Kiểm tra</button>
    <button className="button quiet" type="button" disabled={hints>=2||status!==null} onClick={()=>H(hints+1)}><Lightbulb size={16}/> Gợi ý {hints<2?' '+(hints+1):'đã mở'}</button>
    {status!==null&&<button className="button quiet" type="button" onClick={()=>{C(null);V('');H(0);T(Date.now())}}>Làm lại</button>}
   </div>
  </form>
  {hints>0&&status===null&&<div className="callout"><p><MathText>{q.hint}</MathText></p>{hints>1&&<p><MathText>{q.method}</MathText></p>}</div>}
  {status!==null&&<Solution q={q} value={value} ok={status}/>}
  <footer className="row wrap question-foot"><span className="muted small">{q.source}{tries?' · '+tries+' lượt tại phiên này':''}</span>
   {similar&&status!==null&&<button className="text-action" onClick={()=>go('practice',similar.id)}>Luyện biến thể <ArrowRight size={15}/></button>}</footer>
 </section>
}
export function Arena({state,update,go,id}){
 const [chapter,C]=useState(''),[level,L]=useState(''),[kind,K]=useState(''),[filter,F]=useState(''),[page,P]=useState(0)
 const fit=useMemo(()=>bank.filter(q=>(!chapter||q.chapter===chapter)&&(!level||q.difficulty===level)&&(!kind||q.kind===kind)&&(!filter||norm(q.id+' '+q.prompt+' '+q.pattern).includes(norm(filter)))),[chapter,level,kind,filter])
 const active=qmap.get(id)
 if(active)return <div className="stack"><button className="text-action back-link" onClick={()=>go('practice')}><ArrowLeft size={16}/> Ngân hàng bài tập</button><SingleQuestion key={active.id} q={active} state={state} update={update} go={go}/></div>
 if(id==='written')return <WrittenPractice go={go}/>
 const maxPage=Math.max(0,Math.ceil(fit.length/20)-1), position=Math.min(maxPage,page)
 return <section className="panel">
  <div className="filters">
    <label className="search-field"><Search size={17}/><input aria-label="Tìm bài" placeholder="Tìm mã, nội dung hoặc dạng bài" value={filter} onChange={e=>{F(e.target.value);P(0)}}/></label>
    <select aria-label="Chương" value={chapter} onChange={e=>{C(e.target.value);P(0)}}><option value="">Mọi chương</option>{chapters.map(c=><option value={c.id} key={c.id}>{c.short}</option>)}</select>
    <select aria-label="Độ khó" value={level} onChange={e=>{L(e.target.value);P(0)}}><option value="">Mọi độ khó</option>{['Lý thuyết','Cơ bản','Vận dụng','Nâng cao'].map(a=><option key={a}>{a}</option>)}</select>
    <select aria-label="Loại bài" value={kind} onChange={e=>{K(e.target.value);P(0)}}><option value="">Mọi dạng trả lời</option><option value="choice">Trắc nghiệm</option><option value="number">Số / biểu thức số</option><option value="vector">Dãy hoặc cặp số</option><option value="graph">Đồ thị</option></select>
    <button className="button quiet" onClick={()=>go('practice','written')}>Bài tự luận</button>
  </div>
  <div className="table-label"><span>{fit.length} câu tự biên soạn</span><span>Chương · Độ khó · Tiến độ</span></div>
  {fit.slice(position*20,(position+1)*20).map(q=>{
    const a=state.attempts[q.id]?.at(-1)
    return <button className="table-row" key={q.id} onClick={()=>go('practice',q.id)}><span className="mono muted">{q.id}</span>
     <span><strong>{q.pattern}</strong><small><MathText>{q.prompt}</MathText></small></span>
     <span className="hide-sm">{chapterName(q.chapter)}</span><span className="tag violet">{q.difficulty}</span>
     <span className={a?.ok?'text-mint':'muted'} aria-label={a?.ok?'Đã đúng':a?'Cần ôn':'Chưa làm'}>{a?.ok?<Check size={18}/>:a?'Ôn':'·'}</span><ChevronRight size={16}/></button>
  })}
  {fit.length===0&&<div className="empty">Không tìm thấy bài phù hợp với bộ lọc.</div>}
  <div className="row between panel-pad"><span className="muted small">Trang {position+1} / {maxPage+1}</span><div className="row"><button aria-label="Trang trước" className="button quiet" disabled={position===0} onClick={()=>P(position-1)}><ArrowLeft size={15}/></button><button aria-label="Trang sau" className="button quiet" disabled={position===maxPage} onClick={()=>P(position+1)}><ArrowRight size={15}/></button></div></div>
 </section>
}
function WrittenPractice({go}){
 const [id,S]=useState(worked[0].id)
 const [answer,A]=useState('')
 const [show,R]=useState(false)
 const [checked,C]=useState([])
 const item=worked.find(w=>w.id===id)
 return <div className="stack">
 <button className="text-action back-link" onClick={()=>go('practice')}><ArrowLeft size={16}/> Ngân hàng chấm điểm</button>
 <section className="panel panel-pad stack">
  <div className="row between wrap"><h2>Bài tự luận đối chiếu từng bước</h2>
  <select aria-label="Chọn bài tự luận" style={{width:'auto',maxWidth:'100%'}} value={id} onChange={e=>{S(e.target.value);A('');R(false);C([])}}>{worked.map(w=><option key={w.id} value={w.id}>{w.title}</option>)}</select></div>
  <p><MathText>{item.prompt}</MathText></p>
  <label>Lời giải của bạn<textarea rows={6} value={answer} onChange={e=>A(e.target.value)} placeholder="Ghi các giả thiết, phép biến đổi và đáp số."/></label>
  <div className="row wrap"><button className="button primary" onClick={()=>R(!show)}>{show?'Ẩn lời giải':'Đối chiếu lời giải'}</button>{!publicStudio&&<a href={sourceItem(item.source)} target="_blank" rel="noreferrer">{item.ref}</a>}</div>
  {show&&<div className="callout stack"><ol>{item.lines.map(line=><li key={line}><p><MathText>{line}</MathText></p></li>)}</ol>
  <div><b>Tự chấm {checked.length}/{item.checks.length}</b>{item.checks.map(n=><label className="check checklist" key={n}><input type="checkbox" checked={checked.includes(n)} onChange={e=>C(e.target.checked?[...checked,n]:checked.filter(x=>x!==n))}/>{n}</label>)}</div>
  </div>}
 </section>
 </div>
}

export function PatternLibrary({go}){
 return <div className="stack">
 {patterns.map(([lesson,title,recognition,doc,page])=>{
 const l=lessons.find(x=>x.id===lesson)
 const sample=bank.find(q=>q.lesson===lesson && q.difficulty==='Vận dụng')
 const variation=bank.find(q=>q.lesson===lesson && q.pattern!==sample?.pattern && q.difficulty==='Vận dụng')
 return <details className="panel lesson-detail" key={lesson}><summary><span className={'rank rank-'+l.rank}>{l.rank}</span><strong>{title}</strong><span className="small muted">{!publicStudio&&doc===238832?'Đề lịch sử':'Nội dung học phần'}</span></summary>
  <div className="detail-body"><p>{recognition}</p><p><MathText>{l.prereq}</MathText></p><Formula value={l.formula} display/><p><MathText>{l.method}</MathText></p>
   <b>Bài mẫu</b><p><MathText>{l.example}</MathText></p>
   <div className="row wrap">{!publicStudio&&<a href={sourceItem(doc)} target="_blank" rel="noreferrer">{doc===238832?'Đề cũ':'Slide UET'} · {page}</a>}
   {sample&&<button className="button quiet" onClick={()=>go('practice',sample.id)}>Luyện dạng này</button>}
   {variation&&<button className="button quiet" onClick={()=>go('practice',variation.id)}>Luyện biến thể</button>}
   {!publicStudio&&doc===238832&&<button className="text-action" onClick={()=>go('practice','written')}>Đối chiếu tự luận đề gốc <ArrowRight size={14}/></button>}</div>
  </div></details>
 })}
 </div>
}
export function Notebook({state,update,go}){
 const pairs=Object.entries(state.mistakes).filter(([id])=>qmap.has(id)).sort(([,a],[,b])=>a.due-b.due)
 const [filter,F]=useState('all')
 const now=Date.now()
 const shown=pairs.filter(([,s])=>filter==='all'||s.due<=now)
 return <section className="panel">
  <div className="filters"><select aria-label="Lọc sổ sai" value={filter} onChange={e=>F(e.target.value)}><option value="all">Tất cả bài sai</option><option value="due">Đến lịch ôn</option></select><span className="muted">{pairs.filter(([,x])=>x.due<=now).length} bài đến hạn</span></div>
  {!shown.length&&<div className="empty"><CircleHelp size={24}/><p>{pairs.length?'Chưa có bài đến hạn ôn.':'Bài trả lời sai sẽ xuất hiện ở đây sau khi chấm.'}</p><button className="button quiet" onClick={()=>go('practice')}>Vào luyện bài</button></div>}
  {shown.map(([id,s])=>{
   const q=qmap.get(id), similar=bank.find(x=>x.lesson===q.lesson&&x.id!==q.id&&x.pattern!==q.pattern)
   return <div className="notebook-row" key={id}><div><span className="mono muted small">{id} · {chapterName(q.chapter)}</span><h3>{q.pattern}</h3><small>{s.due<=now?'Đến hạn':new Intl.DateTimeFormat('vi',{dateStyle:'medium',timeZone:'Asia/Ho_Chi_Minh'}).format(s.due)} · Bậc ôn {s.level}</small></div>
   <select aria-label={'Nguyên nhân '+id} value={s.reason} onChange={e=>{const reason=e.target.value;update(p=>({...p,mistakes:{...p.mistakes,[id]:{...p.mistakes[id],reason}}}))}}><option value="">Chọn nguyên nhân</option>{reasons.map(r=><option key={r}>{r}</option>)}</select>
   <div className="row wrap"><button className="button quiet" onClick={()=>go('practice',id)}>Làm lại</button>{similar&&<button className="text-action" onClick={()=>go('practice',similar.id)}>Biến thể</button>}</div></div>
  })}
 </section>
}
function problemList(kind,id){return kind==='diagnostic'?diagnostic:mocks.find(x=>x.id===id)?.questions||[]}
export function QuizCenter({kind,state,update,go}){
 const saved=state.quizDraft?.kind===kind?state.quizDraft:null
 const [result,RES]=useState(null)
 const [staged,ST]=useState(null)
 const [clock,CLK]=useState(Date.now)
 const active=saved?problemList(kind,saved.id):[]
 const position=saved?Math.max(0,Math.min(active.length-1,Number(saved.position)||0)):0
 const q=active[position]
 const seconds=saved&&saved.mode==='exam'?Math.max(0,(mocks.find(m=>m.id===saved.id)?.minutes||35)*60-Math.floor((clock-saved.start)/1000)):null
 const answers=saved?.responses||{}
 const progress=active.filter((_,i)=>String(answers[i]??'').trim()!=='').length
 const closeResult=()=>RES(null)
 const start=(id,mode)=>{
   RES(null);ST(null);CLK(Date.now())
   update(p=>({...p,quizDraft:{kind,id,mode,start:Date.now(),position:0,responses:{},checks:{},timePer:{},opened:Date.now()}}))
 }
 const fin=(automatic=false)=>{
  if(!saved||!q)return
  const finishTime=Date.now()
  const items=active.map((q,i)=>({q,value:String(answers[i]??''),ok:judge(q,String(answers[i]??''))}))
  const score=items.filter(a=>a.ok).length
  const time=Math.min(Math.max(1,Math.floor((finishTime-saved.start)/1000)),saved.mode==='exam'?(mocks.find(m=>m.id===saved.id)?.minutes||35)*60:7200)
  const confirmed=kind==='diagnostic'?lessons.filter(lesson=>{
   const selected=items.filter(item=>item.q.lesson===lesson.id)
   return selected.length>=2&&selected.every(item=>item.ok)&&selected.some(item=>item.q.kind!=='choice')
  }).map(l=>l.id):[]
  const stats={id:saved.id,score,total:active.length,time:finishTime,seconds:time,mode:saved.mode,confirmed}
  RES({items,stats,automatic})
  update(prev=>{
   if(prev.quizDraft?.start!==saved.start)return prev
   let next=prev
   items.forEach(({q,value,ok},i)=>{
    if(!value.trim()||saved.checks?.[i])return
    const per=(saved.timePer?.[i]||0)+(position===i?Math.max(0,Math.floor((finishTime-saved.opened)/1000)):0)
    next=record(next,q,ok,per,0,finishTime)
   })
   return {...next,quizDraft:null,diagnostic:kind==='diagnostic'?stats:next.diagnostic,mocks:kind==='mock'?[stats,...next.mocks].slice(0,200):next.mocks}
  })
 }
 useEffect(()=>{
  if(seconds===null)return
  if(seconds<=0){fin(true);return}
  const timer=setInterval(()=>CLK(Date.now()),450)
  return()=>clearInterval(timer)
 },[saved?.start,seconds])
 const edit=(fields)=>update(p=>({...p,quizDraft:{...p.quizDraft,...fields}}))
 const nav=(next)=>{
  const now=Date.now()
  const time=(saved.timePer?.[position]||0)+Math.floor((now-saved.opened)/1000)
  edit({position:next,opened:now,timePer:{...saved.timePer,[position]:Math.max(0,time)}})
 }
 const check=()=>{
  const val=String(answers[position]??'')
  if(!val.trim()||saved.checks?.[position])return
  const ok=judge(q,val)
  update(p=>({...record(p,q,ok,(saved.timePer?.[position]||0)+Math.floor((Date.now()-saved.opened)/1000),0),
   quizDraft:{...p.quizDraft,checks:{...saved.checks,[position]:{ok}}}}))
 }
 if(result){
   const {items,stats,automatic}=result
   const groups=chapters.map(ch=>{const g=items.filter(it=>it.q.chapter===ch.id);return {...ch,yes:g.filter(i=>i.ok).length,total:g.length}})
   return <div className="stack"><section className="panel panel-pad"><div className="row between wrap"><div><span className="eyebrow">Kết quả {kind==='diagnostic'?'đầu vào':'đề '+stats.id}</span><h2>{stats.score} / {stats.total} câu đúng</h2><p className="muted">{Math.round(stats.score/stats.total*100)}% · {pretty(stats.seconds)} {automatic?'· đã nộp khi hết giờ':''}</p></div>
   <button className="button primary" onClick={()=>{closeResult();go('roadmap')}}>Mở lộ trình đã cập nhật <ArrowRight size={16}/></button></div>
   <div className="score-lines">{groups.map(ch=><div key={ch.id}><span>{ch.short}</span><progress max={ch.total||1} value={ch.yes}/><b>{ch.yes}/{ch.total}</b></div>)}</div>
   </section><section className="panel panel-pad"><h2>Xem lời giải</h2>{items.map(({q,value,ok},i)=><details key={i} className="result-detail"><summary>{i+1}. <MathText>{q.prompt}</MathText></summary><Solution q={q} value={value} ok={ok}/></details>)}</section></div>
 }
 if(saved&&q){
  const mark=saved.checks?.[position]
  return <div className="lab-grid"><section className="panel panel-pad question">
    <div className="row between wrap"><span className="eyebrow">Câu {position+1} / {active.length} · {chapterName(q.chapter)}</span>{seconds!==null&&<span className={'timer '+(seconds<60?'low':'')}><Timer size={16}/>{pretty(seconds)}</span>}</div>
    <h2><MathText>{q.prompt}</MathText></h2>
    <AnswerBox q={q} value={String(answers[position]??'')} onChange={value=>edit({responses:{...answers,[position]:value}})} disabled={!!mark} checked={mark?.ok??null}/>
    {mark&&<Solution q={q} value={String(answers[position]??'')} ok={mark.ok}/>}
    <div className="row wrap q-controls">
     <button className="button quiet" disabled={position===0} onClick={()=>nav(position-1)}><ArrowLeft size={15}/> Trước</button>
     {saved.mode==='study'&&<button className="button primary" disabled={!String(answers[position]??'').trim()||!!mark} onClick={check}>Chấm câu này</button>}
     <button className="button quiet" disabled={position===active.length-1} onClick={()=>nav(position+1)}>Tiếp <ArrowRight size={15}/></button>
    </div>
  </section><aside className="panel tools-panel"><h2>{saved.kind==='mock'?'Đề mô phỏng '+saved.id:'Kiểm tra đầu vào'}</h2>
    <p className="muted">{progress}/{active.length} đã trả lời</p><div className="quiz-index">{active.map((_,i)=><button key={i} className={(i===position?'current ':'')+(String(answers[i]??'').trim()?'answered':'')} onClick={()=>nav(i)} aria-label={'Câu '+(i+1)}>{i+1}</button>)}</div>
    {staged==='submit'?<div className="callout"><p>Còn {active.length-progress} câu trống.</p><div className="row wrap"><button className="button primary" onClick={()=>fin()}>Nộp ngay</button><button className="button quiet" onClick={()=>ST(null)}>Tiếp tục</button></div></div>:
     <button className="button primary" onClick={()=>progress===active.length?fin():ST('submit')}>Nộp bài</button>}
  </aside></div>
 }
 const backup=state.quizDraft
 const begin=(id,mode)=>backup?ST({id,mode}):start(id,mode)
 const confirm=staged&&typeof staged==='object'?<div className="callout"><p>Một bài làm khác đang lưu dở. Mở bài mới sẽ thay bản nháp đó.</p><div className="row"><button className="button primary" onClick={()=>start(staged.id,staged.mode)}>Mở bài mới</button><button className="button quiet" onClick={()=>ST(null)}>Quay lại</button></div></div>:null
 if(kind==='diagnostic')return <div className="stack">{confirm}<section className="panel panel-pad diagnostic-intro"><FlaskConical size={30}/><h2>{diagnostic.length} câu để xác định điểm xuất phát</h2><p>Kiểm tra cả toán nền, thao tác tín hiệu, LTI, Fourier, Laplace và Z. Bài làm được lưu tự động và cập nhật gợi ý trong lộ trình.</p>
 <button className="button primary" onClick={()=>begin(0,'diagnostic')}>{state.diagnostic?'Đánh giá lại':'Bắt đầu chẩn đoán'} <ArrowRight size={16}/></button></section>
 {state.diagnostic&&<section className="panel panel-pad"><h2>Kết quả gần nhất</h2><p>{state.diagnostic.score} / {state.diagnostic.total} câu đúng · {pretty(state.diagnostic.seconds)}</p></section>}</div>
 return <div className="stack">{confirm}<div className="callout row"><TriangleAlert size={18}/><p>Studio tự biên soạn các đề trắc nghiệm theo năm chương của học phần. Mỗi đề có 20 câu và mốc luyện 35 phút.</p></div><div className="exam-grid">
 {mocks.map(m=><section className="panel panel-pad exam-tile" key={m.id}><span className="eyebrow">Đề mô phỏng {String(m.id).padStart(2,'0')}</span><h2>{m.questions.length} câu trắc nghiệm</h2>
 <p className="muted">{m.minutes} phút · đủ năm chương</p>{state.mocks.find(s=>s.id===m.id)&&<p>Gần nhất {state.mocks.find(s=>s.id===m.id).score}/{m.questions.length}</p>}
 <div className="row wrap"><button className="button quiet" onClick={()=>begin(m.id,'study')}>Chế độ học</button>
 <button className="button primary" onClick={()=>begin(m.id,'exam')}><Timer size={15}/> Thi thử</button></div></section>)}</div></div>
}
