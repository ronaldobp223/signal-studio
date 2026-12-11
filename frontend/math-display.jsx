import React from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'

export function MathText({children=''}) {
 return String(children).split(/(\$[^$]+\$)/g).map((piece,i)=>piece.startsWith('$')&&piece.endsWith('$')?<Formula key={i} value={piece.slice(1,-1)}/>:piece)
}

export function Formula({value,display=false}) {
 const html=katex.renderToString(value,{displayMode:display,throwOnError:false,strict:'ignore',output:'htmlAndMathml'})
 return <span className={display?'display-math':undefined} dangerouslySetInnerHTML={{__html:html}}/>
}
