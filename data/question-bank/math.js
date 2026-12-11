export const nearly = (x,y,epsilon=1e-7) => Number.isFinite(x) && Number.isFinite(y) && Math.abs(x-y)<=epsilon*Math.max(1,Math.abs(y))
export const gcd = (a,b) => b === 0 ? Math.abs(a) : gcd(b,a%b)
export const mod = (n,m) => (n%m+m)%m
export const step = (x) => Number(x>=0)
export const overlap = (x,a,b,discrete=false) => Math.max(0, Math.min(x,a-(discrete?1:0))-Math.max(0,x-b+(discrete?1:0))+(discrete?1:0))
export const discreteConv = (x,h) => Array.from({length:x.length+h.length-1},(_,n)=>x.reduce((sum,a,k)=>sum+a*(h[n-k]??0),0))
export const dft = (x,N=x.length) => Array.from({length:N},(_,k)=>x.reduce(([r,i],v,n)=>[r+v*Math.cos(-2*Math.PI*k*n/N),i+v*Math.sin(-2*Math.PI*k*n/N)],[0,0]))
export const alias = (f,fs) => Math.abs(f-fs*Math.round(f/fs))
export const dtRecurrence = (a,b,input,initial=0) => input.reduce((y,x)=>(y.push(a*(y.at(-1)??initial)+b*x),y),[])
export const divideComplex = ([a,b],[c,d]) => [(a*c+b*d)/(c*c+d*d),(b*c-a*d)/(c*c+d*d)]

// This grammar accepts only arithmetic. It evaluates no JavaScript or user-provided names.
export function parseNumeric(input) {
  const raw = String(input).trim().replaceAll('−','-').replaceAll('×','*').replaceAll('÷','/').replaceAll('π','pi').replaceAll(',', '.')
  if (raw.length>150) return NaN
  const tokens = raw.match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|pi|sqrt|[()+\-*/^]|\s+/gi)
  if (!tokens || tokens.join('')!==raw) return NaN
  const t=tokens.filter(s=>s.trim())
  let i=0
  const eat = (s) => t[i]===s && (++i>0)
  function atom(){
    if(eat('(')){const x=add();if(!eat(')'))throw Error('group');return x}
    if(eat('sqrt')){if(!eat('('))throw Error('sqrt');const x=add();if(!eat(')'))throw Error('sqrt');return Math.sqrt(x)}
    const word=t[i++]
    if(word==='pi')return Math.PI
    if(word===undefined||!/^[\d.]/.test(word))throw Error('number')
    return Number(word)
  }
  function signed(){if(eat('-'))return -signed();if(eat('+'))return signed();const x=atom();return eat('^')?x**signed():x}
  function product(){let x=signed();for(;;){if(eat('*'))x*=signed();else if(eat('/'))x/=signed();else return x}}
  function add(){let x=product();for(;;){if(eat('+'))x+=product();else if(eat('-'))x-=product();else return x}}
  try{const answer=add();return i===t.length && Number.isFinite(answer)?answer:NaN}catch{return NaN}
}

export function judge(question, raw) {
  if (question.kind==='choice' || question.kind==='graph') return String(question.answer)===String(raw)
  const close=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=Math.max(1e-9,Math.abs(y)*1e-5)
  if (question.kind==='vector') {
    const parts=String(raw).trim().replace(/^\[|\]$/g,'').split(/\s*;\s*|\s*,\s*/)
    return parts.length===question.answer.length && parts.every((value,i)=>close(parseNumeric(value),question.answer[i]))
  }
  return close(parseNumeric(raw),question.answer)
}
