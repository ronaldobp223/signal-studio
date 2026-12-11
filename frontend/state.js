import { bank } from '../data/question-bank/bank.js'
import { chapters, lessons, roadmap } from '../data/knowledge/curriculum.js'
export const storageKey='signal-studio-v1'
const ids=new Set(bank.map(q=>q.id))
const lessonIds=new Set(lessons.map(l=>l.id))
const qById=new Map(bank.map(q=>[q.id,q]))
export const reasons=['Không hiểu lý thuyết','Quên công thức','Nhận diện sai dạng bài','Tính toán sai','Sai dấu','Sai điều kiện áp dụng','Thiếu thời gian']
export const todayKey = (time=Date.now())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date(time))
const dateNum=(day)=>Date.parse(day+'T00:00:00+07:00')
const dayMs=86_400_000
export const daysBetween=(start,end)=>Math.round((dateNum(end)-dateNum(start))/dayMs)
export const addDays=(start,count)=>todayKey(dateNum(start)+count*dayMs)
export const defaultState=()=>({version:1,started:todayKey(),exam:'',hours:4,theme:'dark',focus:false,compact:false,lastLesson:'classify',
  lessons:[],attempts:{},mistakes:{},bookmarks:{},blocks:[],mocks:[],diagnostic:null,quizDraft:null})
export function restore(raw) {
 const base=defaultState()
 if(!raw||typeof raw!=='object'||raw.version!==1)return base
 const validDay=(v)=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(dateNum(v))&&todayKey(dateNum(v))===v
 const obj=(v)=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
 const attempt=(v)=>v&&typeof v.ok==='boolean'&&Number.isFinite(v.time)&&Number.isFinite(v.seconds)&&Number.isFinite(v.hints)
 const list=(m)=>Array.isArray(m)?m:[]
 return {
  ...base,started:validDay(raw.started)?raw.started:base.started,exam:validDay(raw.exam)?raw.exam:'',
  hours:[2,4,6].includes(raw.hours)?raw.hours:base.hours,theme:raw.theme==='light'?'light':'dark',focus:!!raw.focus,compact:!!raw.compact,
  lastLesson:lessonIds.has(raw.lastLesson)?raw.lastLesson:base.lastLesson,
  lessons:[...new Set(list(raw.lessons).filter(v=>lessonIds.has(v)))],
  attempts:Object.fromEntries(Object.entries(obj(raw.attempts)).filter(([k])=>ids.has(k)).map(([k,v])=>[k,list(v).filter(attempt).slice(-400)])),
  mistakes:Object.fromEntries(Object.entries(obj(raw.mistakes)).filter(([k,v])=>ids.has(k)&&v&&Number.isFinite(v.due)&&Number.isInteger(v.level)).map(([k,v])=>[k,{due:v.due,level:Math.max(0,Math.min(4,v.level)),reason:reasons.includes(v.reason)?v.reason:''}])),
  bookmarks:Object.fromEntries(Object.entries(obj(raw.bookmarks)).filter(([key,value])=>typeof key==='string' && Number.isInteger(value)&&value>0)),
  blocks:list(raw.blocks).filter(v=>v&&validDay(v.date)&&typeof v.id==='string'&&Number.isFinite(v.minutes)&&v.minutes>0&&v.minutes<=360).slice(-1000),
  mocks:list(raw.mocks).filter(v=>v&&Number.isInteger(v.id)&&Number.isInteger(v.score)&&Number.isInteger(v.total)&&v.total>0&&v.score>=0&&v.score<=v.total&&Number.isFinite(v.time)&&Number.isFinite(v.seconds)).slice(-200),
  diagnostic:raw.diagnostic&&Number.isFinite(raw.diagnostic.score)&&Number.isFinite(raw.diagnostic.total)?raw.diagnostic:null,
  quizDraft:raw.quizDraft&&['diagnostic','mock'].includes(raw.quizDraft.kind)&&Number.isFinite(raw.quizDraft.start)&&typeof raw.quizDraft.responses==='object'?raw.quizDraft:null,
 }
}
export function loadState(){try{return restore(JSON.parse(localStorage.getItem(storageKey)))}catch{return defaultState()}}
export const saveState = (s)=>localStorage.setItem(storageKey,JSON.stringify(s))
const diagnosticCoverage=(s,id)=>Array.isArray(s.diagnostic?.confirmed)&&s.diagnostic.confirmed.includes(id)
export function record(state,q,ok,seconds,hints,timestamp=Date.now()) {
 const past=state.attempts[q.id]||[]
 const attempts={...state.attempts,[q.id]:[...past,{ok,time:timestamp,seconds:Math.max(0,seconds),hints:Math.max(0,hints)}].slice(-400)}
 const mistakes={...state.mistakes}
 const prev=mistakes[q.id]
 if(!ok) mistakes[q.id]={level:0,due:timestamp+dayMs,reason:prev?.reason||''}
 if(ok&&prev) {
  const level=Math.min(prev.level+1,4)
  const days=[0,1,3,7,14][level]
  mistakes[q.id]={...prev,level,due:timestamp+days*dayMs}
 }
 return {...state,attempts,mistakes}
}
export function mastery(state,criterion) {
 const trials=Object.entries(state.attempts).filter(([id])=>qById.has(id)&&criterion(qById.get(id))).flatMap(([id,items])=>items.length?[[qById.get(id),items]]:[])
 if(!trials.length)return {score:0,count:0,reviewed:0,correct:0,patterns:0,mastered:false}
 const score=trials.reduce((sum,[q,items])=>{
  const last=items.at(-1)
  const success=items.reduce((n,x)=>n+Number(x.ok),0)/items.length
  const timing=last.seconds<=q.minutes*90?1:0.86
  const recall=items.length>1&&last.ok&&last.time-items[0].time>=20*60*60*1000?1:0
  return sum+(0.52*Number(last.ok)+0.33*success+0.08*recall+0.07*timing)*(1-Math.min(0.35,last.hints*0.12))
 },0)/trials.length
 const patterns=new Set(trials.filter(([,a])=>a.at(-1).ok).map(([q])=>q.pattern)).size
 const reviewed=trials.filter(([,items])=>items.length>1 && items.at(-1).ok && items.at(-1).time-items[0].time>=20*60*60*1000).length
 return {score:Math.round(score*100),count:trials.length,reviewed,correct:trials.filter(([,a])=>a.at(-1).ok).length,patterns,mastered:score>=0.75&&trials.length>=4&&patterns>=2}
}
export const chapterStats=(s)=>chapters.map(ch=>({...ch,...mastery(s,q=>q.chapter===ch.id)}))
export const totals=(s)=>{
 const all=Object.values(s.attempts).flat()
 return {correct:all.filter(a=>a.ok).length,attempts:all.length,read:s.lessons.length,
 minutes:s.blocks.reduce((n,item)=>n+item.minutes,0)+Math.round(all.reduce((n,a)=>n+Math.min(a.seconds,900),0)/60)}
}
export function schedule(state,today=todayKey()) {
 const plan=roadmap.flatMap(([name,...items],day)=>items.length?
  items.map((id,i)=>({id,day,order:i,name:lessons.find(l=>l.id===id).title})):
  [{day,id:day===12?'mock':'review',name}])
 const marked=new Set(state.blocks.map(x=>x.id))
 const daysLeft=Math.max(1,Math.min(14,daysBetween(today,state.exam||addDays(state.started,14))))
 const remaining=plan.filter(x=>{
  if(marked.has(x.id))return false
  if(!lessonIds.has(x.id))return true
  const evidence=mastery(state,q=>q.lesson===x.id)
  const passed=diagnosticCoverage(state,x.id)&&evidence.score>=75
  return !evidence.mastered&&!passed
 })
 const elapsed=Math.min(13,Math.max(0,daysBetween(state.started,today)))
 const calendar=Array.from({length:daysLeft},(_,i)=>({date:addDays(today,i),day:Math.min(14,elapsed+i+1),items:[]}))
 const scheduled=remaining.map((item,index)=>{
  const indexEven=Math.floor(index*daysLeft/Math.max(remaining.length,1))
  const original=Math.max(0,item.day-elapsed)
  const slot=Math.min(calendar.length-1,daysLeft<14-elapsed?indexEven:Math.max(indexEven,original))
  return {...item,slot}
 })
 for(const item of scheduled)calendar[item.slot].items.push(item)
 for(const day of calendar){
  const budget=state.hours*60
  const division=Math.floor(budget/Math.max(day.items.length,1))
  day.items=day.items.map((x,i)=>({...x,minutes:division+(i===0?budget%day.items.length:0)}))
 }
 return calendar
}
export function nextTask(state) {
 const stat=chapterStats(state)
 const pending=new Set(schedule(state).flatMap(d=>d.items).map(x=>x.id))
 const chosen=stat.filter(c=>!c.mastered).map(c=>{
   const prep=c.deps.filter(id=>{const d=stat.find(x=>x.id===id);return d.count===0||d.score<55}).length
   return {...c,weight:(c.rank==='S'?25:14)+(100-c.score)*0.7-prep*10}
 }).sort((a,b)=>b.weight-a.weight)
 for(const ch of chosen){
  const candidate=lessons.find(x=>x.chapter===ch.id&&pending.has(x.id)&&!state.lessons.includes(x.id))||
   lessons.find(x=>x.chapter===ch.id&&pending.has(x.id))
  if(candidate)return candidate
 }
 return null
}
