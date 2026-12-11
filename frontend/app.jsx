import React,{useEffect,useMemo,useRef,useState} from 'react'
import { Activity,ArrowDownToLine,ArrowRight,AudioLines,Binary,BookOpen,BookOpenCheck,CalendarDays,Check,ChevronDown,ChevronLeft,ChevronRight,Clock3,Command,Focus,FolderOpen,GraduationCap,LayoutDashboard,ListChecks,Menu,Moon,PanelLeftClose,PanelLeftOpen,Search,Settings2,Sigma,Sparkles,Sun,Target,Timer,Trophy,Upload,Waypoints,X } from 'lucide-react'
import { bank,mocks } from '../data/question-bank/bank.js'
import { chapters,lessons,portal } from '../data/knowledge/curriculum.js'
import { HeroWave,SignalLab,ConvolutionLab,FourierLab,RocLab,SystemLab } from './labs.jsx'
import { Arena,Notebook,PatternLibrary,QuizCenter } from './practice.jsx'
import { Documents,Evidence,FormulaVault,Learning,MathRoom,Survival,Tutor } from './study.jsx'
import { addDays,chapterStats,daysBetween,defaultState,loadState,nextTask,restore,saveState,schedule,todayKey,totals } from './state.js'

const nav = [
 ['KHÔNG GIAN HỌC',[
  ['dashboard','Tổng quan',LayoutDashboard,'Theo dõi lộ trình, tiến độ và việc cần học tiếp.'],
  ['diagnostic','Kiểm tra đầu vào',Target,'Đánh giá kiến thức hiện tại và cập nhật gợi ý học tập.'],
  ['roadmap','Lộ trình 14 ngày',CalendarDays,'Chia ca theo thời gian còn lại và các bài cần ôn.'],
  ['learn','Bài học',BookOpen,'Học theo chương, đối chiếu công thức và ví dụ với nguồn UET.'],
  ['math','Toán nền',Sigma,'Ôn phần toán cần dùng trực tiếp trong học phần.'],
 ]],
 ['PHÒNG MÔ PHỎNG',[
  ['signals','Tín hiệu',Activity,'Thay đổi tham số để thấy tác động của từng phép biến đổi.'],
  ['convolution','Tích chập',Waypoints,'Theo dõi từng bước lật, dịch, nhân và tính vùng giao.'],
  ['fourier','Fourier',AudioLines,'Quan sát tín hiệu, vạch phổ, biên độ và pha.'],
  ['roc','Laplace & Z',Binary,'Di chuyển cực, thay ROC và kiểm tra đáp ứng xung.'],
  ['system','Phân tích hệ thống',Settings2,'Xem phép thử, phản ví dụ và đồ thị vào–ra.'],
 ]],
 ['LUYỆN THI',[
  ['practice','Ngân hàng bài tập',ListChecks,'Lọc theo chương, làm bài và kiểm tra lời giải.'],
  ['patterns','Dạng bài thi',Waypoints,'Nhận diện đề, chọn phương pháp và luyện biến thể.'],
  ['mock','Thi thử',Timer,'Mười đề mô phỏng, mỗi đề có chế độ học và chế độ thi.'],
  ['formulas','Kho công thức',Sigma,'Tra cứu công thức hoặc luyện bằng flashcard.'],
  ['mistakes','Sổ sai',BookOpenCheck,'Phân loại nguyên nhân và ôn lại theo lịch.'],
 ]],
 ['TÀI NGUYÊN',[
  ['tutor','Gia sư',Sparkles,'Tìm bài học và lời giải theo nội dung đang vướng.'],
  ['documents','Thư viện tài liệu',FolderOpen,'Tìm tài liệu địa phương, nguồn Portal và dấu trang.'],
  ['survival','Tổng ôn 24 giờ',Clock3,'Ôn cấp tốc và kiểm tra việc cần làm trước giờ thi.'],
 ]],
]
const labels = new Map(nav.flatMap(([,entries])=>entries.map(e=>[e[0],e])))
labels.set('scope',['scope','Bản đồ kiến thức',Waypoints,'Các chương, quan hệ phụ thuộc và căn cứ xếp thứ tự ôn.'])
labels.set('settings',['settings','Cài đặt',Settings2,'Đặt lịch thi và quản lý tiến độ trên trình duyệt này.'])
const dateText=(date)=>new Intl.DateTimeFormat('vi',{dateStyle:'medium',timeZone:'Asia/Ho_Chi_Minh'}).format(new Date(date+'T12:00:00+07:00'))

function getRoute(){
 const [id,part]=location.hash.slice(1).split('/')
 let sub=''
 try{sub=decodeURIComponent(part||'')}catch{}
 return [labels.has(id)?id:'dashboard',sub]
}
function useRoute(){
 const [route,Set]=useState(getRoute)
 useEffect(()=>{const change=()=>{Set(getRoute());window.scrollTo(0,0)};window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[])
 const go=(id,sub)=>{const hash='#'+id+(sub?'/'+encodeURIComponent(sub):'');if(location.hash!==hash)location.hash=hash;else window.scrollTo(0,0)}
 return [route,go]
}
function Title({route,go}){
 const item=labels.get(route)
 return <header className="page-title"><div><div className="eyebrow route-line"><button className="text-action" onClick={()=>go('dashboard')}>Signal Studio</button><ChevronRight size={12}/>{item[1]}</div><h1>{item[1]}</h1><p>{item[3]}</p></div></header>
}
function Sidebar({route,state,update,go,open,close}){
 const toggle=()=>update(s=>({...s,compact:!s.compact}))
 return <>
 {open&&<button className="mobile-scrim" onClick={close} aria-label="Đóng điều hướng"/>}
 <aside className={'sidebar '+(open?'mobile-open':'')} aria-label="Điều hướng chính">
  <div className="brand-row"><button className="brand" onClick={()=>{go('dashboard');close()}} aria-label="Signal Studio"><span className="brand-mark"><Activity size={24} strokeWidth={2.2}/></span><span className="brand-text"><b>SIGNAL<span> STUDIO</span></b><small>UET EXAM SURVIVAL</small></span></button>
   <button aria-label="Thu gọn thanh bên" className="icon-button collapse-side" onClick={toggle}><PanelLeftClose size={17}/></button>
  </div>
  <div className="course-chip"><div className="course-icon"><GraduationCap size={17}/></div><div><b>Tín hiệu và Hệ thống</b><small>ECE2057 · Học kỳ I</small></div></div>
  <nav className="side-nav">{nav.map(([section,entries])=><div key={section} className="nav-section"><h2>{section}</h2>
   {entries.map(([id,name,Icon])=><button className={'nav-link '+(route===id?'active':'')} key={id} title={name} aria-current={route===id?'page':undefined} onClick={()=>{go(id);close()}}><Icon size={17}/><span>{name}</span>{route===id&&<i/>}</button>)}
  </div>)}</nav>
  <div className="side-foot"><button className={'nav-link '+(route==='settings'?'active':'')} onClick={()=>{go('settings');close()}} title="Cài đặt"><Settings2 size={17}/><span>Cài đặt</span></button></div>
 </aside></>
}
function Topbar({state,update,route,togglePalette,toggleMobile,go}){
 const [,label,Icon]=labels.get(route)
 return <div className="topbar">
 <div className="row">
  <button className="icon-button mobile-trigger" aria-label="Mở điều hướng" onClick={toggleMobile}><Menu size={20}/></button>
  {(state.compact||state.focus)&&<button className="icon-button desktop-expand" aria-label="Mở thanh bên" onClick={()=>update(s=>({...s,compact:false,focus:false}))}><PanelLeftOpen size={18}/></button>}
  <div className="top-crumb"><span>Không gian học</span><ChevronRight size={13}/><Icon size={15}/><b>{label}</b></div>
 </div>
 <div className="row top-actions">
  <button className="command-button" onClick={togglePalette}><Search size={16}/><span>Tìm nhanh…</span><kbd>Ctrl K</kbd></button>
  <button className={'icon-button '+(state.focus?'on':'')} aria-label={state.focus?'Thoát tập trung':'Chế độ tập trung'} onClick={()=>update(s=>({...s,focus:!s.focus}))}><Focus size={18}/></button>
  <button className="icon-button" aria-label={state.theme==='dark'?'Chuyển sang nền sáng':'Chuyển sang nền tối'} onClick={()=>update(s=>({...s,theme:s.theme==='dark'?'light':'dark'}))}>{state.theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button>
  <button className="avatar" aria-label="Cài đặt cá nhân" onClick={()=>go('settings')}>U</button>
 </div></div>
}
function CommandPalette({close,go}){
 const [search,S]=useState(''),[position,P]=useState(0)
 const terms=search.toLocaleLowerCase('vi')
 const items=[...labels.values().map(x=>[x[0],x[1],'',x[2]]),...lessons.map(l=>['learn',l.title,l.id,BookOpen])].filter(e=>e[1].toLocaleLowerCase('vi').includes(terms))
 const choose=(item)=>{if(!item)return;go(item[0],item[2]);close()}
 return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}>
 <section className="command-modal" role="dialog" aria-modal="true" aria-label="Tìm nhanh" onKeyDown={e=>{
  if(e.key==='ArrowDown'){e.preventDefault();P(n=>Math.min(items.length-1,n+1))}
  if(e.key==='ArrowUp'){e.preventDefault();P(n=>Math.max(0,n-1))}
  if(e.key==='Enter'){e.preventDefault();choose(items[position])}
 }}>
 <div className="command-search"><Search size={20}/><input autoFocus aria-label="Tìm tên bài học hoặc trang" placeholder="Tìm trang hoặc bài học…" value={search} onChange={e=>{S(e.target.value);P(0)}}/><button className="icon-button" aria-label="Đóng tìm kiếm" onClick={close}><X size={20}/></button></div>
 <div className="command-results">{items.map(([type,name,id,Icon],i)=><button key={type+id} className={i===position?'selected':''} onMouseEnter={()=>P(i)} onClick={()=>choose(items[i])}><Icon size={17}/><span>{name}</span><ChevronRight size={14}/></button>)}
 {!items.length&&<div className="empty">Không tìm thấy trang hoặc bài học.</div>}</div>
 </section></div>
}
function Stat({name,value,sub,Icon,color}){
 return <div className="stat panel"><div className="row between"><span>{name}</span><span className={'stat-icon '+color}><Icon size={16}/></span></div><strong>{value}</strong><small>{sub}</small></div>
}
function Dashboard({state,go}){
 const now=todayKey()
 const remaining=state.exam?Math.max(0,daysBetween(now,state.exam)):null
 const day=Math.min(14,Math.max(1,daysBetween(state.started,now)+1))
 const t=totals(state), percent=t.attempts?Math.round(t.correct/t.attempts*100):null
 const stats=chapterStats(state), task=nextTask(state)
 const scheduleNow=schedule(state,now)[0]?.items||[]
 const panelTasks=scheduleNow.slice(0,3)
 const mastered=stats.filter(x=>x.mastered).length
 return <div className="dashboard">
 <div className="dashboard-heading"><div><div className="row wrap dashboard-breadcrumb"><span className="session-dot"/> <span>KHÔNG GIAN ÔN THI</span><span className="separator"/> <span>ECE2057</span></div><h1>Tổng quan ôn thi</h1><p>Học, mô phỏng và luyện bài theo lộ trình 14 ngày.</p></div><button className="button quiet" onClick={()=>go('settings')}><CalendarDays size={16}/>{state.exam?dateText(state.exam):'Đặt ngày thi'} <ChevronDown size={14}/></button></div>
 <section className="hero">
  <div className="hero-graphic" aria-hidden="true"><HeroWave/></div>
  <div className="hero-content">
   <div className="hero-pill"><span className="session-dot"/> {remaining===null?'KẾ HOẠCH 14 NGÀY':remaining===0?'NGÀY THI ĐÃ ĐẾN':('CÒN '+remaining+' NGÀY ĐẾN KỲ THI')}</div>
   <h2>{state.lessons.length||t.attempts?'Tiếp tục ôn tập':'Bắt đầu từ nền tảng'}</h2>
   <p>{state.diagnostic?'Studio đã dùng kết quả đầu vào để gợi ý phần ôn tiếp theo.':'Kiểm tra nhanh điểm xuất phát, sau đó tập trung vào các dạng bài bạn còn yếu.'}</p>
   <div className="row wrap hero-actions">
    <button className="button hero-main" onClick={()=>state.diagnostic?go(task?'learn':'mock',task?.id):go('diagnostic')}>{state.diagnostic?'Học theo đề xuất':'Kiểm tra đầu vào'} <ArrowRight size={17}/></button>
    <button className="button hero-secondary" onClick={()=>go('roadmap')}>Xem lộ trình</button>
   </div>
  </div>
 </section>
 <div className="stat-grid">
  <Stat name="Tiến độ lộ trình" value={'Ngày '+day+'/14'} sub={state.hours+' giờ mỗi ngày theo kế hoạch'} Icon={CalendarDays} color="violet"/>
  <Stat name="Bài đã đọc" value={t.read+'/'+lessons.length} sub={mastered+' chương đạt mức thành thạo'} Icon={BookOpen} color="blue"/>
  <Stat name="Tỷ lệ làm đúng" value={percent===null?'—':percent+'%'} sub={t.correct+' đúng · '+t.attempts+' lượt trả lời'} Icon={Target} color="mint"/>
  <Stat name="Thời gian học" value={t.minutes<60?t.minutes+' phút':(t.minutes/60).toLocaleString('vi',{maximumFractionDigits:1})+' giờ'} sub={state.mocks.length+' lượt thi thử đã nộp'} Icon={Clock3} color="amber"/>
 </div>
 <div className="dash-columns">
 <section className="panel chapters-panel"><div className="panel-heading"><div><h2>Tiến độ theo chương</h2><p>Dựa trên các bài đã luyện và độ đa dạng của dạng bài.</p></div><button className="text-action" onClick={()=>go('scope')}>Bản đồ <ArrowRight size={14}/></button></div>
  {stats.map((ch,i)=><button className="chapter-row" key={ch.id} onClick={()=>go('learn',lessons.find(l=>l.chapter===ch.id).id)}>
   <div className={'chapter-symbol ch'+i}>{[<Activity size={19}/>,<Waypoints size={19}/>,<AudioLines size={19}/>,<Sigma size={19}/>,<Binary size={19}/>][i]}</div>
   <span className="chapter-name"><b>{ch.title}</b><small>Chương {ch.n}{ch.count?' · '+ch.correct+'/'+ch.count+' bài đúng gần nhất':' · Chưa luyện'}</small></span>
   <span className={'rank rank-'+ch.rank}>{ch.rank}</span>
   <div className="chapter-progress"><progress value={ch.score} max="100"/><span>{ch.score}%</span></div>
   <ChevronRight size={15}/>
  </button>)}
 </section>
 <div className="stack">
  <section className="panel day-panel"><div className="panel-heading"><div><h2>Nhiệm vụ hôm nay</h2><p>Ngày {day} · {state.hours} giờ dự kiến</p></div><CalendarDays size={19}/></div>
   {panelTasks.length?panelTasks.map((item,i)=><button className="task-row" onClick={()=>go(item.id==='mock'?'mock':item.id==='review'?'mistakes':'learn',item.id)} key={item.id}>
    <i>{i+1}</i><span><b>{item.name}</b><small>{item.minutes} phút dành cho học và luyện</small></span><ChevronRight size={14}/>
   </button>):<div className="panel-pad muted">Bạn đã hoàn thành các mục được xếp hôm nay.</div>}
   <button className="text-action panel-link" onClick={()=>go('roadmap')}>Mở lịch học <ArrowRight size={14}/></button>
  </section>
  <section className="panel weak-panel panel-pad"><div className="row"><Target size={18}/><h2>Ưu tiên tiếp theo</h2></div><p>{task?.title||'Luyện đề tổng hợp'}</p><div className="row wrap"><button className="text-action" onClick={()=>go(task?'learn':'mock',task?.id)}>Mở nội dung <ArrowRight size={14}/></button><button className="text-action" onClick={()=>go('learn',state.lastLesson)}>Tiếp tục bài đang học</button></div></section>
 </div></div>
 {state.mocks.length>0&&<section className="panel panel-pad"><div className="row between"><h2>Kết quả đề gần đây</h2><button className="text-action" onClick={()=>go('mock')}>Trung tâm thi thử <ArrowRight size={15}/></button></div>
 <div className="result-history">{state.mocks.slice(0,6).map((m,i)=><div key={i}><Trophy size={16}/><span>Đề {m.id} · {m.mode==='exam'?'Chế độ thi':'Chế độ học'}</span><b>{m.score}/{m.total}</b></div>)}</div></section>}
 </div>
}
function Roadmap({state,update,go}){
 const cal=schedule(state)
 const preferred=nextTask(state)
 const [history,H]=useState(false)
 return <div className="stack">
 <section className="panel panel-pad"><div className="row between wrap"><div><h2>Thời gian mỗi ngày</h2><p className="muted">Các việc chưa làm được xếp lại theo số ngày còn lại. Bài đã thành thạo được bỏ qua.</p></div>
 <div className="row">{[2,4,6].map(n=><button key={n} onClick={()=>update(s=>({...s,hours:n}))} className={'button '+(state.hours===n?'primary':'quiet')}>{n} giờ</button>)}</div></div>
 <div className="row between wrap"><label className="inline-label">Ngày thi<input type="date" value={state.exam} onChange={e=>{const exam=e.target.value;update(s=>({...s,exam}))}}/></label>
 <button className="text-action" onClick={()=>H(!history)}>{history?'Xem lịch sắp tới':'Xem ca đã ghi'} <ChevronDown size={15}/></button></div>
 {preferred&&<p className="callout">Đề xuất từ tiến độ làm bài <button className="text-action" onClick={()=>go('learn',preferred.id)}>{preferred.title} <ArrowRight size={15}/></button></p>}
 </section>
 {history?<section className="panel panel-pad"><h2>Ca đã ghi</h2>{state.blocks.length?state.blocks.slice().reverse().map(b=><div className="history-row" key={b.id}><span>{dateText(b.date)} · {lessons.find(l=>l.id===b.id)?.title||(b.id==='mock'?'Luyện đề':'Tổng ôn')}</span><span>{b.minutes} phút</span><button className="text-action" onClick={()=>update(s=>({...s,blocks:s.blocks.filter(x=>x.id!==b.id)}))}>Bỏ đánh dấu</button></div>):<p className="muted">Chưa ca nào được ghi thời lượng.</p>}</section>:
 cal.map((d,i)=><section className="panel roadmap-day" key={d.date}><div className="panel-heading"><div><h2>{i===0?'Hôm nay':'Ngày '+d.day}</h2><p>{dateText(d.date)}</p></div><span className="tag violet">{d.items.length} mục học</span></div>
 {d.items.length?d.items.map(item=><div className="plan-item" key={item.id}><div><b>{item.name}</b><div className="muted small"><Clock3 size={13}/> {item.minutes} phút · {Math.floor(item.minutes*.48)} phút học · {item.minutes-Math.floor(item.minutes*.48)} phút luyện và sửa</div></div>
 <div className="row wrap"><button className="button quiet" onClick={()=>go(item.id==='mock'?'mock':item.id==='review'?'mistakes':'learn',item.id)}>Mở</button>
 <button className="button quiet" onClick={()=>update(s=>s.blocks.some(x=>x.id===item.id)?s:{...s,blocks:[...s.blocks,{id:item.id,date:todayKey(),minutes:item.minutes}]})}><Check size={15}/> Đã học ca</button></div></div>):
 <div className="plan-item muted">Ôn sổ sai hoặc tự luyện thêm.</div>}</section>)}
 </div>
}
function Settings({state,update}){
 const fileRef=useRef(null)
 const [reset,R]=useState(false),[info,I]=useState('')
 const download=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='signal-studio-tien-do-'+todayKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 const load=async(event)=>{
  const file=event.target.files[0]
  event.target.value=''
  if(!file)return
  try{
   if(file.size>8_000_000)throw Error()
   const data=JSON.parse(await file.text())
   if(data?.version!==1 || !Array.isArray(data.lessons) || !data.attempts || typeof data.attempts!=='object')throw Error()
   update(()=>restore(data));I('Đã nhập tiến độ.')
  }catch{I('Tệp không phải bản sao tiến độ Signal Studio hợp lệ.')}
 }
 return <div className="stack">
 <section className="panel panel-pad"><h2>Lịch ôn cá nhân</h2><div className="filters plain"><label>Ngày bắt đầu<input type="date" value={state.started} onChange={e=>{const started=e.target.value;if(started)update(s=>({...s,started}))}}/></label>
 <label>Ngày thi theo lịch PĐT<input type="date" value={state.exam} onChange={e=>{const exam=e.target.value;update(s=>({...s,exam}))}}/></label></div>
 <p className="muted">{state.exam?'Lộ trình sẽ dùng ngày thi đã đặt.':'Studio đang dùng cửa sổ ôn 14 ngày kể từ ngày '+dateText(state.started)+'.'} {portal&&<a href={portal} target="_blank" rel="noreferrer">Mở Portal</a>}</p>
 </section>
 <section className="panel panel-pad"><h2>Tiến độ trên thiết bị</h2><p className="muted">Tiến độ lưu tự động theo trình duyệt và hồ sơ đang dùng. Khi đổi thiết bị hoặc địa chỉ chạy app, bạn có thể xuất rồi nhập lại tệp.</p>
 <div className="row wrap"><button className="button quiet" onClick={download}><ArrowDownToLine size={16}/> Xuất tiến độ</button>
 <button className="button quiet" onClick={()=>fileRef.current.click()}><Upload size={16}/> Nhập tiến độ</button><input type="file" accept="application/json,.json" hidden ref={fileRef} onChange={load}/>
 <button className="button danger-button" onClick={()=>R(true)}>Xóa tiến độ trên máy này</button></div>
 {info&&<p role="status">{info}</p>}{reset&&<div className="callout"><p>Xóa sẽ bỏ các lượt làm, dấu trang, ca học và lịch đã lưu trong hồ sơ trình duyệt hiện tại.</p><div className="row wrap"><button className="button danger-button" onClick={()=>{update(()=>defaultState());R(false);I('Đã đặt lại tiến độ.')}}>Xác nhận xóa</button><button className="button quiet" onClick={()=>R(false)}>Hủy</button></div></div>}
 </section></div>
}
export default function App(){
 const [state,Set]=useState(loadState)
 const [[route,id],go]=useRoute()
 const [palette,P]=useState(false),[mobile,M]=useState(false)
 const [savedError,ErrorState]=useState(false)
 const update=(fn)=>Set(s=>fn(s))
 useEffect(()=>{document.documentElement.dataset.theme=state.theme;try{saveState(state);ErrorState(false)}catch{ErrorState(true)}},[state])
 useEffect(()=>{
  const event=e=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();P(x=>!x)}
   if(e.key==='Escape'){P(false);M(false)}
  }
  window.addEventListener('keydown',event)
  return()=>window.removeEventListener('keydown',event)
 },[])
 useEffect(()=>{document.title=labels.get(route)[1]+' · Signal Studio'},[route])
 useEffect(()=>{
  if(route==='learn'&&lessons.some(l=>l.id===id))Set(s=>s.lastLesson===id?s:{...s,lastLesson:id})
 },[route,id])
 let view
 switch(route){
  case 'dashboard':view=<Dashboard state={state} go={go}/>;break
  case 'diagnostic':case 'mock':view=<QuizCenter key={route} kind={route} state={state} update={update} go={go}/>;break
  case 'roadmap':view=<Roadmap state={state} update={update} go={go}/>;break
  case 'learn':view=<Learning id={id} state={state} update={update} go={go}/>;break
  case 'math':view=<MathRoom id={id}/>;break
  case 'signals':view=<SignalLab/>;break
  case 'convolution':view=<ConvolutionLab/>;break
  case 'fourier':view=<FourierLab/>;break
  case 'roc':view=<RocLab/>;break
  case 'system':view=<SystemLab/>;break
  case 'practice':view=<Arena id={id} state={state} update={update} go={go}/>;break
  case 'patterns':view=<PatternLibrary go={go}/>;break
  case 'formulas':view=<FormulaVault go={go}/>;break
  case 'mistakes':view=<Notebook state={state} update={update} go={go}/>;break
  case 'tutor':view=<Tutor go={go}/>;break
  case 'documents':view=<Documents id={id} state={state} update={update} go={go}/>;break
  case 'survival':view=<Survival state={state} update={update} go={go}/>;break
  case 'scope':view=<Evidence go={go}/>;break
  case 'settings':view=<Settings state={state} update={update}/>;break
 }
 return <div className={'workspace '+(state.compact?'compact ':'')+(state.focus?'focus':'')}>
 <Sidebar route={route} state={state} update={update} go={go} open={mobile} close={()=>M(false)}/>
 <div className="main-shell"><Topbar route={route} state={state} update={update} togglePalette={()=>P(!palette)} toggleMobile={()=>M(!mobile)} go={go}/>
 <main className="page" id="main">{route!=='dashboard'&&<Title route={route} go={go}/>}
 {savedError&&<div className="callout" role="alert">Trình duyệt không lưu được tiến độ. Xuất tiến độ trước khi rời trang.</div>}
 {view}
 <footer className="page-footer"><span>Signal Studio · UET ECE2057</span><span>{bank.length} bài tự biên soạn · {mocks.length} đề mô phỏng</span></footer>
 </main></div>{palette&&<CommandPalette go={go} close={()=>P(false)}/>}
 </div>
}
