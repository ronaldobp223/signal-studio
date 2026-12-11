import React,{useEffect,useRef,useState} from 'react'
import { Play,Pause,RotateCcw } from 'lucide-react'
import { dft, overlap, step } from '../data/question-bank/math.js'
import { Formula,MathText } from './math-display.jsx'

export const blue='#a8a3ff', mint='#70e8bf', rose='#f29db9', amber='#ffc078'
const colors=[blue,mint,rose,amber]
const range=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1))
const nice=(x)=>String(Number(x.toFixed(3)))
const list=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
const TAU=2*Math.PI

export function Plot({series=[],xmin=-6,xmax=6,ymin=-1.6,ymax=1.6,height=250,label='Đồ thị tín hiệu',xLabel='t',yLabel='',shade,markers=[],decorative=false}) {
 const ref=useRef(null)
 const box=useRef(null)
 useEffect(()=>{
  const el=ref.current
  const parent=box.current
  const draw=()=>{
   const w=Math.max(100,parent.clientWidth)
   const scale=Math.min(window.devicePixelRatio||1,2)
   el.width=w*scale
   el.height=height*scale
   const ctx=el.getContext('2d')
   ctx.scale(scale,scale)
   const theme=getComputedStyle(el)
   const css=(name,fallback)=>theme.getPropertyValue(name).trim()||fallback
   const pad=decorative?{l:12,r:15,t:20,b:22}:{l:38,r:21,t:17,b:29}
   const plotW=w-pad.l-pad.r,plotH=height-pad.t-pad.b
   const X=x=>pad.l+(x-xmin)/(xmax-xmin)*plotW, Y=y=>height-pad.b-(y-ymin)/(ymax-ymin)*plotH
   const grid=css('--plot-grid','#282b48'), muted=css('--muted','#a1a6b9')
   ctx.clearRect(0,0,w,height)
   ctx.font='10px IBM Plex Mono, Consolas, monospace'
   ctx.textAlign='center'
   ctx.textBaseline='middle'
   for(let i=0;i<=8;i++){
    const v=xmin+(xmax-xmin)*i/8,x=X(v)
    ctx.strokeStyle=grid;ctx.beginPath();ctx.moveTo(x,pad.t);ctx.lineTo(x,height-pad.b);ctx.stroke()
    if(!decorative&&i%2===0){ctx.fillStyle=muted;ctx.fillText(nice(v),x,height-13)}
   }
   for(let i=0;i<=4;i++){
    const v=ymin+(ymax-ymin)*i/4,y=Y(v)
    ctx.strokeStyle=grid;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke()
    if(!decorative){ctx.fillStyle=muted;ctx.fillText(nice(v),Math.floor(pad.l/2),y)}
   }
   ctx.save();ctx.beginPath();ctx.rect(pad.l,pad.t,plotW,plotH);ctx.clip()
   if(shade){
    ctx.fillStyle=shade.color||'rgba(120,230,191,.13)'
    if(shade.kind==='stripe')ctx.fillRect(X(shade.lo),pad.t,X(shade.hi)-X(shade.lo),plotH)
    if(shade.kind==='ring'){
     ctx.beginPath();
     ctx.ellipse(X(0),Y(0),Math.max(plotW*shade.hi/(xmax-xmin),0.001),Math.max(plotH*shade.hi/(ymax-ymin),0.001),0,0,TAU)
     if(shade.lo>0)ctx.ellipse(X(0),Y(0),plotW*shade.lo/(xmax-xmin),plotH*shade.lo/(ymax-ymin),0,0,TAU,true)
     ctx.fill('evenodd')
    }
   }
   ctx.strokeStyle=css('--plot-axis','#646689')
   ctx.beginPath();ctx.moveTo(X(xmin),Y(0));ctx.lineTo(X(xmax),Y(0));ctx.moveTo(X(0),Y(ymin));ctx.lineTo(X(0),Y(ymax));ctx.stroke()
   for(const [i,{points,color,kind,fill,dashed}] of series.entries()){
    ctx.strokeStyle=color||colors[i%colors.length]
    ctx.fillStyle=color||colors[i%colors.length]
    ctx.lineWidth=kind==='stem'?1.6:2
    ctx.setLineDash(dashed?[5,4]:[])
    if(kind==='stem'){
     for(const [x,y] of points){
      ctx.beginPath();ctx.moveTo(X(x),Y(0));ctx.lineTo(X(x),Y(y));ctx.stroke()
      ctx.beginPath();ctx.arc(X(x),Y(y),2.6,0,TAU);ctx.fill()
     }
    }else if(points.length){
     ctx.beginPath()
     points.forEach(([x,y],j)=>j?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y)))
     if(fill){
      const gradient=ctx.createLinearGradient(0,pad.t,0,height-pad.b)
      gradient.addColorStop(0,fill);gradient.addColorStop(1,'rgba(110,100,240,0)')
      ctx.lineTo(X(points.at(-1)[0]),Y(0));ctx.lineTo(X(points[0][0]),Y(0));ctx.fillStyle=gradient;ctx.fill()
      ctx.beginPath();points.forEach(([x,y],j)=>j?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y)))
     }
     ctx.stroke()
    }
    ctx.setLineDash([])
   }
   for(const marker of markers){
    const x=X(marker.x), y=Y(marker.y??0)
    ctx.strokeStyle=marker.color||mint;ctx.fillStyle=marker.color||mint
    ctx.lineWidth=1.8
    if(marker.kind==='cross'){
     ctx.beginPath();ctx.moveTo(x-5,y-5);ctx.lineTo(x+5,y+5);ctx.moveTo(x+5,y-5);ctx.lineTo(x-5,y+5);ctx.stroke()
    }else if(marker.kind==='zero'){
     ctx.beginPath();ctx.arc(x,y,5,0,TAU);ctx.stroke()
    }else if(marker.kind==='cursor'){
     ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(x,pad.t);ctx.lineTo(x,height-pad.b);ctx.stroke();ctx.setLineDash([])
     ctx.beginPath();ctx.arc(x,y,3.5,0,TAU);ctx.fill()
    }else{
     ctx.beginPath();ctx.moveTo(x,Y(0));ctx.lineTo(x,y);ctx.lineTo(x-4,y+6);ctx.moveTo(x,y);ctx.lineTo(x+4,y+6);ctx.stroke()
    }
   }
   ctx.restore()
   if(!decorative){ctx.fillStyle=muted;ctx.fillText(xLabel,w-9,height-13);if(yLabel)ctx.fillText(yLabel,pad.l,9)}
  }
  const resize=new ResizeObserver(draw)
  resize.observe(parent)
  const themeObserver=new MutationObserver(draw)
  themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
  draw()
  return()=>{resize.disconnect();themeObserver.disconnect()}
 },[series,xmin,xmax,ymin,ymax,height,xLabel,yLabel,shade,markers,decorative])
 return <div className="plot-box" ref={box}><canvas ref={ref} role={decorative?'presentation':'img'} aria-label={decorative?undefined:label}/></div>
}
const waveform=(kind,t,discrete=false)=>{
 switch(kind){
  case 'sine':case 'sin': return Math.sin(t)
  case 'cos':return Math.cos(t)
  case 'step':return step(t)
  case 'rect':return Number(t>=-1&&t<1)
  case 'tri':return Math.max(0,1-Math.abs(t)*0.6)
  case 'exp':return t<0?0:Math.exp(-0.65*t)
  case 'delta':return discrete?Number(Math.abs(t)<1e-9):0
  default:return 0
 }
}
export function WaveThumb({shape}){
 return <Plot series={[{points:range(-6,6,201).map(x=>[x,waveform(shape,x)])}]} height={94} ymin={-1.15} ymax={1.35} label="Đồ thị phương án" decorative/>
}
export function HeroWave(){
 const xs=range(-8,8,270)
 return <Plot xmin={-8} xmax={8} ymin={-2} ymax={2} decorative height={245}
 series={[
   {points:xs.map(x=>[x,0.78*Math.sin(x*1.45)*Math.exp(-(x*x)/32)]),color:'#9b8dff',fill:'rgba(158,135,255,.22)'},
   {points:xs.map(x=>[x,0.5*Math.cos(x*1.4)*Math.exp(-(x*x)/35)]),color:'#5545ad',dashed:true},
   {points:xs.map(x=>[x,0.9*Math.sin(x*2.4+0.7)*Math.exp(-(x*x)/42)]),color:'#c3aeff'},
 ]}/>
}
export function Slider({label,value,onChange,min,max,step=1,format=nice}){
 return <label className="range"><span>{label}<b>{format(value)}</b></span><input type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))}/></label>
}
function Legend({items}){return <div className="legend">{items.map((s,i)=><span key={s}><i style={{background:colors[i]}}/>{s}</span>)}</div>}
const signals=[['sin','Sin'],['cos','Cos'],['step','Bước'],['delta','Xung đơn vị'],['rect','Chữ nhật'],['exp','Mũ suy giảm'],['tri','Tam giác']]
export function SignalLab(){
 const [shape,S]=useState('sin'),[secondary,S2]=useState('rect'),[op,O]=useState('single')
 const [discrete,D]=useState(false),[a,A]=useState(1),[scale,K]=useState(1),[shift,T]=useState(0),[reverse,R]=useState(false)
 const aa=scale*(reverse?-1:1)
 const xs=discrete?list(-8,8):range(-8,8,500)
 const isDelta=shape==='delta'&&!discrete
 const current=(t)=>a*waveform(shape,aa*(t-shift),discrete)
 const kind=discrete?'stem':'line'
 let series=[{points:xs.map(x=>[x,current(x)]),kind}]
 let names=['Tín hiệu đã biến đổi']
 const markers=isDelta?[{x:shift,y:a/Math.abs(aa),kind:'arrow',color:blue}]:[]
 if(op==='sum'||op==='product'){
  const second=(x)=>waveform(secondary,x,discrete)
  series.push({points:xs.map(x=>[x,second(x)]),kind,dashed:true})
  series.push({points:xs.map(x=>[x,op==='sum'?current(x)+second(x):current(x)*second(x)]),kind})
  if(isDelta)markers.push({x:shift,y:a/Math.abs(aa)*(op==='product'?second(shift):1),kind:'arrow',color:rose})
  names=['Tín hiệu 1','Tín hiệu 2','Kết quả']
 }
 if(op==='parity'){
  for(const [i,sign] of [1,-1].entries()){
   series.push({points:xs.map(x=>[x,(current(x)+sign*current(-x))/2]),kind})
   if(isDelta && shift!==0)markers.push({x:shift,y:a/Math.abs(aa)/2,kind:'arrow',color:colors[i+1]},
    {x:-shift,y:sign*a/Math.abs(aa)/2,kind:'arrow',color:colors[i+1]})
  }
  names=['Tín hiệu','Phần chẵn','Phần lẻ']
 }
 return <div className="lab-grid"><section className="panel plot-panel">
  <h2>Đồ thị tín hiệu</h2><Legend items={names}/><Plot series={series} markers={markers} xmin={-8} xmax={8} height={320} ymin={-4.1} ymax={4.1} xLabel={discrete?'n':'t'} label={discrete?'Đồ thị tín hiệu bằng các cọc mẫu':'Đường tín hiệu liên tục'}/>
  <Formula value={'y('+ (discrete?'n':'t') +')='+a+'\\,x\\left('+aa+'('+ (discrete?'n':'t') +'-('+shift+'))\\right)'} display/>
  {isDelta&&<p className="muted small">Mũi tên biểu diễn diện tích Dirac có trọng số. {op==='product'&&secondary==='rect'?'Tại điểm gián đoạn, mô phỏng dùng giá trị phía phải theo quy ước đã chọn.':''}</p>}
 </section><aside className="panel tools-panel">
  <h2>Tham số</h2>
  <label>Miền thời gian<select value={discrete?'dt':'ct'} onChange={e=>{D(e.target.value==='dt');K(1);T(0)}}><option value="ct">Liên tục (CT)</option><option value="dt">Rời rạc (DT)</option></select></label>
  <label>Dạng tín hiệu<select value={shape} onChange={e=>S(e.target.value)}>{signals.map(([id,n])=><option key={id} value={id}>{n}</option>)}</select></label>
  <Slider label="Biên độ" value={a} onChange={A} min={-3} max={3} step={0.25}/>
  <Slider label="Co giãn" value={scale} onChange={K} min={discrete?1:0.5} max={3} step={discrete?1:0.25}/>
  <Slider label="Dịch thời gian" value={shift} onChange={T} min={-5} max={5} step={discrete?1:0.25}/>
  <label className="check"><input type="checkbox" checked={reverse} onChange={e=>R(e.target.checked)}/> Đảo thời gian</label>
  <label>Phép toán<select value={op} onChange={e=>O(e.target.value)}><option value="single">Quan sát tín hiệu</option><option value="sum">Cộng hai tín hiệu</option><option value="product">Nhân với tín hiệu thứ hai</option><option value="parity">Tách chẵn và lẻ</option></select></label>
  {['sum','product'].includes(op)&&<label>Tín hiệu thứ hai<select value={secondary} onChange={e=>S2(e.target.value)}>{signals.filter(([id])=>id!=='delta').map(([id,n])=><option key={id} value={id}>{n}</option>)}</select></label>}
  <button className="button quiet" onClick={()=>{S('sin');S2('rect');O('single');D(false);A(1);K(1);T(0);R(false)}}><RotateCcw size={15}/> Đặt lại tham số</button>
 </aside></div>
}
export function ConvolutionLab(){
 const [disc,D]=useState(false),[a,A]=useState(2),[b,B]=useState(3),[t,T]=useState(1.5)
 const [playing,P]=useState(false),[speed,S]=useState(1),[phase,Q]=useState(3)
 const end=a+b+2
 useEffect(()=>{
  if(!playing)return
  const id=setInterval(()=>T(x=>x>=end?-2:Math.min(end,x+(disc?1:0.1))), (disc?420:55)/speed)
  return()=>clearInterval(id)
 },[playing,end,disc,speed])
 const endX=disc?a-1:a,endH=disc?b-1:b
 const xs=disc?list(-4,Math.ceil(end)+1):range(-4,end+1,400)
 const form=disc?'stem':'line'
 const signal=(x)=>Number(x>=0&&(disc?x<=endX:x<endX))
 const flipped=(x)=>phase===0?Number(x>=0&&(disc?x<=endH:x<endH)):phase===1?Number(x<=0&&x>=-endH):Number(t-x>=0&&(disc?t-x<=endH:t-x<endH))
 const area=overlap(t,a,b,disc)
 const lo=Math.max(0,t-endH),hi=Math.min(endX,t)
 const phaseName=['1. Tín hiệu ban đầu','2. Lật đáp ứng xung','3. Dịch theo thời gian','4. Nhân và lấy tổng hoặc tích phân']
 return <div className="lab-grid">
 <div className="stack">
  <section className="panel plot-panel"><h2>{phaseName[phase]}</h2>
  <Legend items={phase===3?['Đầu vào x','Đáp ứng đã lật và dịch','Tích hai tín hiệu']:['Đầu vào x',phase===0?'Đáp ứng h':phase===1?'Đáp ứng đã lật':'Đáp ứng đã lật và dịch']}/>
  <Plot series={[{points:xs.map(x=>[x,signal(x)]),kind:form},{points:xs.map(x=>[x,flipped(x)]),kind:form,dashed:true},
   ...(phase===3?[{points:xs.map(x=>[x,signal(x)*flipped(x)]),kind:form,fill:'rgba(247,151,191,.35)'}]:[])]}
   shade={phase>=2&&area>0?{kind:'stripe',lo:disc?lo-.22:lo,hi:disc?hi+.22:hi}:undefined} xmin={-4} xmax={end+1} ymin={-.25} ymax={1.35} xLabel={disc?'k':'τ'} height={245} label="Đầu vào, đáp ứng xung và vùng giao khi dịch"/>
  </section>
  <section className="panel plot-panel"><h2>Đầu ra tích chập</h2><Plot series={[{points:xs.map(x=>[x,overlap(x,a,b,disc)]),kind:form}]} markers={[{x:t,y:area,kind:'cursor',color:rose}]} xmin={-4} xmax={end+1} ymin={-.3} ymax={Math.min(a,b)+.8} xLabel={disc?'n':'t'} height={192}/><p><b>{disc?'Số mẫu giao':'Độ dài giao'} {nice(area)}</b>{area>0?' trong ['+nice(lo)+', '+nice(hi)+']':' · hai hỗ trợ tách nhau'}</p></section>
 </div>
 <aside className="panel tools-panel"><h2>Miền giao</h2>
   <label>Miền<select value={disc?'dt':'ct'} onChange={e=>{D(e.target.value==='dt');T(Math.round(t))}}><option value="ct">CT · tích phân</option><option value="dt">DT · tổng</option></select></label>
   <Slider label="Độ rộng x" value={a} onChange={v=>{A(v);T(x=>Math.min(x,v+b+2))}} min={1} max={5}/>
   <Slider label="Độ rộng h" value={b} onChange={v=>{B(v);T(x=>Math.min(x,a+v+2))}} min={1} max={5}/>
   <Slider label={disc?'Chỉ số n':'Thời điểm t'} value={t} onChange={T} min={-2} max={end} step={disc?1:0.1}/>
   <div className="row"><button className="button primary" onClick={()=>{P(!playing);Q(3)}}>{playing?<Pause size={15}/>:<Play size={15}/>} {playing?'Tạm dừng':'Chạy'}</button><button className="button quiet" onClick={()=>{P(false);T(disc?1:1.5);Q(0)}}>Về đầu</button></div>
   <label>Tốc độ<select value={speed} onChange={e=>S(Number(e.target.value))}><option value={0.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option></select></label>
   <div className="lab-steps">{phaseName.map((n,i)=><button className={phase===i?'selected':''} key={n} onClick={()=>{P(false);Q(i)}}>{n}</button>)}</div>
   <Formula value={disc?'y[n]=\\sum_k x[k]h[n-k]':'y(t)=\\int x(\\tau)h(t-\\tau)\\,d\\tau'} display/>
 </aside></div>
}
const synth=(shape,x,N)=> {
 if(shape==='square')return Array.from({length:N},(_,i)=>2*i+1).reduce((s,k)=>s+4*Math.sin(k*x)/(Math.PI*k),0)
 if(shape==='tri')return Array.from({length:N},(_,i)=>2*i+1).reduce((s,k,i)=>s+8*(-1)**i*Math.sin(k*x)/(Math.PI**2*k*k),0)
 return (Math.sin(x)+0.33*Math.cos(3*x))
}
const specText={square:'Sóng vuông có các hài lẻ với biên độ giảm theo 1/k. Khi tăng số hài, các đoạn phẳng rõ hơn và vùng lân cận bước nhảy vẫn có quá điều chỉnh.',tri:'Sóng tam giác có biên độ hài giảm theo bình phương bậc hài, nhanh hơn sóng vuông.',mixed:'Sin cơ bản và cos bậc ba tạo cặp vạch có pha khác nhau.'}
export function FourierLab({initial='series'}){
 const [mode,M]=useState(initial),[shape,S]=useState('square'),[terms,N]=useState(5),[omega,O]=useState(1),[delay,T]=useState(0),[amp,A]=useState(1)
 const xs=range(-Math.PI*2,Math.PI*2,475)
 const harmonics=Array.from({length:shape==='mixed'?2:terms},(_,i)=>shape==='mixed'?(i===0?1:3):2*i+1)
 const coeff=harmonics.map((k,i)=>{
  const h=shape==='square'?2/(Math.PI*k):shape==='tri'?4*(-1)**i/(Math.PI**2*k*k):i===0?0.5:.165
  const phase=(shape==='mixed'&&i===1?0:-Math.PI/2)+(h<0?Math.PI:0)-k*omega*delay
  return [k*omega,Math.abs(h*amp),Math.atan2(Math.sin(phase),Math.cos(phase))]
 })
 const twoSided=coeff.flatMap(([k,a,p])=>[[-k,a,p===Math.PI?Math.PI:-p],[k,a,p]])
 const bound=mode==='series'?Math.max(5, (harmonics.at(-1)+1)*omega):12
 const pulseWidth=omega*2
 const spectrum=mode==='series'?twoSided:[
  ...range(-12,12,420).map(w=>{const v=w===0?amp*pulseWidth:amp*2*Math.sin(w*pulseWidth/2)/w;return [w,Math.abs(v),Math.atan2(v*Math.sin(-w*delay),v*Math.cos(-w*delay))]})
 ]
 const kind=mode==='series'?'stem':'line'
 return <div className="lab-grid"><div className="stack">
  <section className="panel plot-panel"><h2>Miền thời gian</h2><Plot series={[{points:xs.map(x=>[x,mode==='series'?amp*synth(shape,omega*(x-delay),terms):amp*Number(Math.abs(x-delay)<pulseWidth/2)])}]} xmin={-7} xmax={7} ymin={-3.4} ymax={3.4} height={204}/></section>
  <section className="panel plot-panel"><h2>Phổ biên độ</h2><Plot series={[{points:spectrum.map(([x,y])=>[x,y]),kind,color:mint}]} xmin={-bound} xmax={bound} ymin={0} ymax={Math.max(.6,...spectrum.map(s=>s[1]))*1.15} xLabel="ω" height={188}/></section>
  <section className="panel plot-panel"><h2>Phổ pha</h2><Plot series={[{points:spectrum.filter(s=>s[1]>1e-5).map(([x,y,p])=>[x,p]),kind,color:rose}]} xmin={-bound} xmax={bound} ymin={-Math.PI} ymax={Math.PI} xLabel="ω" height={174}/></section>
 </div><aside className="panel tools-panel"><h2>Phân tích phổ</h2>
  <label>Phép biến đổi<select value={mode} onChange={e=>M(e.target.value)}><option value="series">Chuỗi Fourier</option><option value="transform">CTFT xung chữ nhật</option></select></label>
  {mode==='series'&&<><label>Tín hiệu<select value={shape} onChange={e=>S(e.target.value)}><option value="square">Sóng vuông</option><option value="tri">Sóng tam giác</option><option value="mixed">Hai hài hỗn hợp</option></select></label>
  {shape!=='mixed'&&<Slider label="Số hài lẻ" value={terms} onChange={N} min={1} max={22}/>}</>}
  <Slider label={mode==='series'?'Tần số góc cơ bản':'Nửa độ rộng xung'} value={omega} onChange={O} min={.5} max={2} step={.25}/>
  <Slider label="Dịch thời gian" value={delay} onChange={T} min={-2} max={2} step={.2}/>
  <Slider label="Biên độ" value={amp} onChange={A} min={.25} max={2.5} step={.25}/>
  <Formula value={mode==='series'?'x(t)\\approx\\sum_k c_k e^{jk\\omega_0(t-t_0)}':'X(j\\omega)=2A\\frac{\\sin(\\omega W/2)}{\\omega}e^{-j\\omega t_0}'} display/>
  <p className="muted">{mode==='series'?specText[shape]:'Xung rộng hơn tạo phổ có thùy chính hẹp hơn. Pha thay đổi khi dịch xung, còn biên độ giữ nguyên.'}</p>
 </aside></div>
}
export function SamplingLab(){
 const [f,F]=useState(4),[fs,S]=useState(7),[bins,B]=useState(16)
 const xs=range(0,2,550)
 const samples=Array.from({length:2*fs+1},(_,n)=>[n/fs,Math.cos(TAU*f*n/fs)])
 const fake=Math.abs(f-fs*Math.round(f/fs))
 const freq=dft(Array.from({length:bins},(_,n)=>Math.cos(TAU*f*n/fs)))
 return <div className="lab-grid"><div className="stack">
 <section className="panel plot-panel"><h2>Tín hiệu và mẫu quan sát</h2><Legend items={['Cos gốc','Mẫu thu','Cos biểu kiến']}/><Plot series={[
  {points:xs.map(t=>[t,Math.cos(TAU*f*t)])},{points:samples,kind:'stem'},{points:xs.map(t=>[t,Math.cos(TAU*fake*t)]),color:rose,dashed:true}
 ]} xmin={0} xmax={2} ymin={-1.4} ymax={1.4} height={240}/></section>
 <section className="panel plot-panel"><h2>DFT của các mẫu đầu</h2><Plot series={[{points:freq.map(([r,i],k)=>[k,Math.hypot(r,i)/bins]),kind:'stem',color:mint}]} xmin={0} xmax={bins-1} ymin={0} ymax={1.15} xLabel="k" height={190}/></section>
 </div><aside className="panel tools-panel"><h2>Lấy mẫu đều</h2>
 <Slider label="Tần số tín hiệu (Hz)" value={f} onChange={F} min={1} max={15}/>
 <Slider label="Tần số lấy mẫu (Hz)" value={fs} onChange={S} min={2} max={25}/>
 <Slider label="Số điểm DFT" value={bins} onChange={B} min={4} max={32}/>
 <p>{fake} Hz biểu kiến. {fs<2*f?'Chồng phổ xảy ra.':fs===2*f?'Đúng biên Nyquist, cần kiểm tra pha.':'Tốc độ lấy mẫu vượt ngưỡng Nyquist của tín hiệu.'}</p>
 <Formula value={'\\Delta f=f_s/N='+nice(fs/bins)+'\\,\\mathrm{Hz}'} display/>
 </aside></div>
}
const circle=(r)=>range(0,TAU,120).map(t=>[r*Math.cos(t),r*Math.sin(t)])
export function RocLab({initial='s'}){
 const [mode,M]=useState(initial),[p,P]=useState(initial==='s'?-1:.5),[q,Q]=useState(initial==='s'?1:1.5),[roc,R]=useState('mid')
 const [residue,W]=useState(.6)
 const disc=mode==='z'
 const [lo,hi]=(disc?[Math.abs(p),Math.abs(q)]:[p,q]).sort((x,y)=>x-y)
 const safeRoc=(lo===hi&&roc==='mid')?'right':roc
 const stable=(safeRoc==='left'?(disc?1:0)<lo:safeRoc==='right'?(disc?1:0)>hi:lo<(disc?1:0)&&(disc?1:0)<hi)
 const pSide=safeRoc==='right'||(safeRoc==='mid'&&(disc?Math.abs(p):p)===lo)
 const qSide=safeRoc==='right'||(safeRoc==='mid'&&(disc?Math.abs(q):q)===lo)
 const poleTerm=(pole,t,right)=>right?(t<0?0:disc?pole**t:Math.exp(pole*t)):
  (disc?t>=0?0:-(pole**t):t>0?0:-Math.exp(pole*t))
 const h=t=>poleTerm(p,t,pSide)+residue*poleTerm(q,t,qSide)
 const xs=disc?list(-9,9):range(-5,5,420)
 const max=Math.max(1,...xs.map(x=>Math.abs(h(x))))
 const zero=(q+residue*p)/(1+residue)
 return <div className="lab-grid"><div className="stack">
 <section className="panel plot-panel"><h2>Cực, điểm không và ROC</h2>
 <Plot xmin={-3} xmax={3} ymin={-3} ymax={3} height={280} xLabel={disc?'Re z':'Re s'} yLabel="Im"
  shade={disc?{kind:'ring',lo:safeRoc==='left'?0:safeRoc==='right'?hi:lo,hi:safeRoc==='right'?5:safeRoc==='mid'?hi:lo}:{kind:'stripe',lo:safeRoc==='left'?-3:safeRoc==='right'?hi:lo,hi:safeRoc==='right'?3:safeRoc==='mid'?hi:lo}}
  series={disc?[{points:circle(1),color:mint,dashed:true},{points:circle(lo),color:rose,dashed:true},{points:circle(hi),color:rose,dashed:true}]:[]}
  markers={[{x:p,kind:'cross',color:rose},...(p===q?[]:[{x:q,kind:'cross',color:rose},{x:zero,kind:'zero',color:mint}]),...(disc?[{x:0,kind:'zero',color:mint}]:[])]}
  label={'Cực tại '+p+' và '+q+', điểm không '+nice(zero)+', ROC '+safeRoc}/>
 <p className="muted small">Dấu × biểu thị cực, vòng ○ biểu thị điểm không, miền tô xanh là ROC. {p===q?'Hai cực trùng nên hai phân thức gộp thành một cực đơn.':''}</p></section>
 <section className="panel plot-panel"><h2>Đáp ứng xung</h2><Plot series={[{points:xs.map(x=>[x,h(x)]),kind:disc?'stem':'line'}]} xmin={xs[0]} xmax={xs.at(-1)} ymin={-max*1.1} ymax={max*1.1} xLabel={disc?'n':'t'} height={206}/></section>
 </div><aside className="panel tools-panel"><h2>Mô hình hai thành phần</h2>
 <label>Miền<select value={mode} onChange={e=>{M(e.target.value);P(e.target.value==='z'?.5:-1);Q(e.target.value==='z'?1.5:1);R('mid')}}><option value="s">Laplace (s)</option><option value="z">Z (z)</option></select></label>
 <Slider label="Cực thứ nhất" value={p} onChange={P} min={disc?.25:-2} max={2} step={.25}/>
 <Slider label="Cực thứ hai" value={q} onChange={Q} min={disc?.25:-2} max={2} step={.25}/>
 <Slider label="Hệ số phần dư thứ hai" value={residue} onChange={W} min={.2} max={2} step={.1}/>
 <label>ROC<select value={safeRoc} onChange={e=>R(e.target.value)}><option value="left">{disc?'Trong vòng nhỏ nhất':'Bên trái hai cực'}</option><option value="mid" disabled={lo===hi}>{disc?'Giữa hai vòng':'Giữa hai cực'}</option><option value="right">{disc?'Ngoài vòng lớn nhất':'Bên phải hai cực'}</option></select></label>
 <Formula value={disc?'H(z)=\\frac{1}{1-('+p+')z^{-1}}+\\frac{'+nice(residue)+'}{1-('+q+')z^{-1}}':'H(s)=\\frac{1}{s-('+p+')}+\\frac{'+nice(residue)+'}{s-('+q+')}'} display/>
 <div className="callout"><b>{stable?'Ổn định BIBO':'Không ổn định BIBO'}</b><p>ROC {stable?'chứa':'không chứa'} {disc?'đường tròn đơn vị':'trục ảo'}.</p><b>{safeRoc==='right'?'Nhân quả':'Phi nhân quả'}</b><p>{safeRoc==='right'?'Cả hai thành phần thuộc nhánh phải.':'Có ít nhất một thành phần khác 0 trước gốc.'}</p></div>
 <p className="muted small">Biến đổi ngược được tính theo ROC riêng của từng phân thức bậc nhất.</p>
 </aside></div>
}

const systems=[
 ['gain','y[n]=a x[n]',[1,1,1,1,1,1],[
  'Tách a ra khỏi tổng chồng chất.','Dịch mẫu ở cả hai vế cho cùng kết quả.','Chỉ dùng mẫu hiện tại.','Đầu ra chỉ phụ thuộc x[n].','Nếu đầu vào bị chặn bởi M, đầu ra bị chặn bởi |a|M.','Với a khác 0, chia đầu ra cho a.']],
 ['delay','y[n]=x[n-d]',[1,1,1,0,1,1],[
  'Chồng chất của các mẫu dịch giữ nguyên hệ số.','Hai phép trễ liên tiếp cộng độ dịch.','Với d dương, chỉ dùng mẫu quá khứ.','Thay mẫu quá khứ và giữ nguyên mẫu hiện tại sẽ làm đầu ra đổi.','Trễ giữ nguyên cận biên độ.','Trên dãy hai phía, lấy x[n] = y[n+d].']],
 ['advance','y[n]=x[n+d]',[1,1,0,0,1,1],[
  'Toán tử tiến mẫu phân phối với phép cộng.','Dịch đầu vào và đầu ra có cùng tác dụng.','Tại n=0, thay x[d] làm đổi y[0] dù quá khứ giữ nguyên.','Cần mẫu ngoài thời điểm hiện tại.','Cận biên độ giữ nguyên.','Khôi phục bằng x[n] = y[n−d].']],
 ['square','y[n]=x^2[n]',[0,1,1,1,1,0],[
  'Thay x bằng 2x làm đầu ra nhân 4.','Dịch rồi bình phương và bình phương rồi dịch giống nhau.','Chỉ dùng mẫu hiện tại.','Chỉ dùng mẫu hiện tại.','Cận đầu ra là M².','x và −x tạo ra cùng đầu ra.']],
 ['time','y[n]=n x[n]',[1,0,1,1,0,0],[
  'Hệ số n được đặt trước và độc lập với x.','Dịch đầu vào cho n x[n−1], dịch đầu ra cho (n−1)x[n−1].','Không dùng mẫu tương lai.','Chỉ dùng x[n].','Đầu vào hằng 1 cho đầu ra n không bị chặn.','Mẫu x[0] bị mất vì luôn cho y[0]=0.']],
 ['add','y[n]=x[n]+a',[0,1,1,1,1,1],[
  'Với x=0, đầu ra bằng a khác 0.','Một độ lệch hằng không đổi theo thời điểm.','Chỉ dùng mẫu hiện tại.','Chỉ cần x[n].','Cận đầu ra M+|a|.','Lấy x[n]=y[n]−a.']],
 ['echo','y[n]=x[n]+a x[n-1]',[1,1,1,0,1,0],[
  'Mỗi nhánh riêng tuyến tính, tổng giữ tuyến tính.','Các hệ số và độ trễ cố định.','Chỉ dùng mẫu hiện tại và một mẫu trước.','Nhánh trễ chứa mẫu khác thời điểm hiện tại.','Cận đều là (1+|a|)M.','Trên mọi dãy hai phía và a khác 0, dãy x[n]=(−a)^n nằm trong không gian nhân. Nếu giới hạn dãy hoặc đặt trạng thái đầu, cần xét riêng.']],
]
export function SystemLab(){
 const [sys,S]=useState('delay'),[value,V]=useState(2),[shape,W]=useState('cos')
 const [,formula,result,why]=systems.find(([key])=>key===sys)
 const a=sys==='delay'||sys==='advance'?value:value/2
 const xs=list(-8,8)
 const x=n=>waveform(shape,n,true)
 const y=n=>sys==='gain'?a*x(n):sys==='delay'?x(n-a):sys==='advance'?x(n+a):sys==='square'?x(n)**2:sys==='time'?n*x(n):sys==='echo'?x(n)+a*x(n-1):x(n)+a
 const cap=Math.max(1,...xs.map(n=>Math.abs(y(n))))*1.2
 return <div className="lab-grid"><div className="stack">
 <section className="panel plot-panel"><h2>Quan hệ vào–ra</h2><Formula value={formula} display/><Legend items={['Đầu vào','Đầu ra']}/>
 <Plot series={[{points:xs.map(n=>[n-.12,x(n)]),kind:'stem'},{points:xs.map(n=>[n+.12,y(n)]),kind:'stem'}]} xmin={-8.5} xmax={8.5} ymin={-cap} ymax={cap} xLabel="n" height={214}/>
 <p className="muted small">Hai cọc quanh một chỉ số được đặt lệch nhẹ để so sánh.</p></section>
 <section className="panel panel-pad"><h2>Kết luận và chứng minh</h2><div className="property-list">{['Tuyến tính','Bất biến','Nhân quả','Không nhớ','BIBO','Khả nghịch'].map((n,i)=><div key={n}><b>{n}</b><span className={'tag '+(result[i]?'mint':'violet')}>{result[i]===null?'Tùy miền':result[i]?'Có':'Không'}</span><p><MathText>{why[i]}</MathText></p></div>)}</div></section>
 </div><aside className="panel tools-panel"><h2>Chọn hệ</h2><label>Mô hình<select value={sys} onChange={e=>S(e.target.value)}>{systems.map(([id,f])=><option key={id} value={id}>{f}</option>)}</select></label>
 <label>Kiểu đầu vào<select value={shape} onChange={e=>W(e.target.value)}>{signals.map(([id,n])=><option key={id} value={id}>{n}</option>)}</select></label>
 {['delay','advance','gain','add','echo'].includes(sys)&&<Slider label={['delay','advance'].includes(sys)?'Độ dịch d':'Hệ số a'} value={value} onChange={V} min={1} max={5} format={v=>nice(['delay','advance'].includes(sys)?v:v/2)}/>}
 <p className="muted">Giải thích áp dụng cho miền dãy hai phía có giá trị hữu hạn tại mỗi chỉ số. BIBO xét mọi đầu vào bị chặn.</p></aside></div>
}
