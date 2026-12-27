'use client'
import {useEffect,useState,useRef} from 'react'
import {Utensils,Plus,X,Check,RotateCw,BookOpen} from 'lucide-react'
import {stamp,key,fresh} from '../tracker'
import './lunch.css'

const defaults=['김치찌개','돈가스','비빔밥','쌀국수','제육볶음','초밥','짜장면','샐러드']
const icons=['🍲','🍛','🥗','🍜','🥘','🍣','🍝','🥬']
const palette=['#ffe190','#ffab90','#abdfcb','#ffcfdf','#ffe190','#b9d7fb','#ffab90','#abdfcb','#ffe190','#ffcfdf','#b9d7fb','#ffab90']
const storage='lunch-wheel-v1'
const initial={all:defaults,off:[],date:'',log:{}}
function Wheel({list,angle,spinning}){
 const n=list.length,step=360/n,r=196
 const x=r*Math.sin(Math.PI/n),y=r*Math.cos(Math.PI/n)
 return <div className="platter">
 <svg viewBox="-212 -212 424 424" aria-hidden="true" style={{transform:'rotate('+angle+'deg)',transition:spinning?'transform 3.4s cubic-bezier(.13,.67,.15,1)':'none'}}>
 <circle r="208" fill="white" stroke="#163f36" strokeWidth="6"/>
 {list.map((item,i)=><g key={item} transform={'rotate('+i*step+')'}>
 {n===1?<circle r={r} fill={palette[0]}/>:<path d={'M0 0 L'+(-x)+' '+(-y)+' A196 196 0 0 1 '+x+' '+(-y)+'Z'} fill={palette[i]} stroke="white" strokeWidth="2"/>}
 <text y="-148" fontSize="29" textAnchor="middle">{icons[defaults.indexOf(item)]||'🍽️'}</text>
 <text transform="translate(0 -103) rotate(90)" textAnchor="middle" fontWeight="800" fill="#183c32" fontSize={Math.min(21,96/Array.from(item).length)}>{item}</text>
 </g>)}
 </svg>
 <div className="hub"><Utensils size={30}/></div><div className="pin"/>
 </div>
}
export default function Lunch(){
 const [db,set]=useState(initial),[angle,rotate]=useState(0),[busy,spin]=useState(false)
 const [pick,select]=useState(''),[msg,say]=useState(''),[input,type]=useState(''),[error,warn]=useState(false)
 const timer=useRef()
 useEffect(()=>{
  try{const d=JSON.parse(localStorage.getItem(storage));if(d)set(d.date===stamp()?d:{...d,off:[],date:stamp()})}catch{warn(true)}
  const clock=setInterval(()=>set(old=>old.date&&old.date!==stamp()?{...old,date:stamp(),off:[]}:old),15000)
  return ()=>{clearInterval(timer.current);clearInterval(clock)}
 },[])
 const list=db.all.filter(x=>!db.off.includes(x))
 function save(next){
  const value={...next,date:stamp()}
  set(value)
  try{localStorage.setItem(storage,JSON.stringify(value))}catch{warn(true)}
 }
 function edit(next){
  if(busy)return
  if(next.all.every(x=>next.off.includes(x)))return say('메뉴를 한 가지 이상 남겨 주세요.')
  save(next);select('');rotate(0);say('')
 }
 function add(e){
  e.preventDefault()
  const name=input.trim()
  if(!name)return say('메뉴 이름을 입력해 주세요.')
  if(db.all.includes(name))return say('이미 목록에 있는 메뉴예요.')
  if(db.all.length>=12)return say('최대 12개까지 넣을 수 있어요. 메뉴를 하나 삭제해 주세요.')
  edit({...db,all:[...db.all,name]});type('')
 }
 function roll(){
  if(busy)return
  const index=Math.floor(Math.random()*list.length)
  const end=(Math.ceil(angle/360)+6)*360-index*360/list.length
  spin(true);rotate(end);select('');say('')
  timer.current=setTimeout(()=>{spin(false);select(list[index])},window.matchMedia('(prefers-reduced-motion: reduce)').matches?50:3450)
 }
 function confirmLunch(){
  const today=stamp()
  save({...db,log:{...db.log,[today]:pick}})
  say('오늘의 점심으로 '+pick+' 메뉴를 저장했어요.')
 }
 function record(){
  try{
   const day=stamp(),data=JSON.parse(localStorage.getItem(key))??fresh(day)
   const t=data.tasks.find(a=>a.id===4&&a.start<=day&&(a.daily||a.start===day)&&(!a.end||day<a.end))
   if(!t)return say('오늘의 프로그램 미션이 없어요.')
   const logs=data.logs[day]??={},prev=logs[4]?.note||''
   const note='점심 메뉴 룰렛 만들기 · '+location.origin+'/lunch'
   logs[4]={title:t.title,icon:t.icon,done:true,note:prev.includes(note)?prev:[prev,note].filter(Boolean).join('\n')}
   localStorage.setItem(key,JSON.stringify(data));say('오늘의 프로그램 미션을 완료하고 결과를 저장했어요.')
  }catch{warn(true)}
 }
 return <div className="lunch"><main>
 <div className="lunchNav"><a href="/"><BookOpen size={17}/>1일 미션</a><b>점심 메뉴 룰렛</b></div>
 <div className="tabletop"><div className="play">
 <h1 aria-live="polite">{busy?'고르는 중…':pick||'오늘 점심 뭐 먹지?'}</h1>
 <Wheel list={list} angle={angle} spinning={busy}/>
 <div className="lunchActions"><button disabled={busy} onClick={roll}><RotateCw size={20}/>{busy?'돌아가는 중':pick?'다시 돌리기':'룰렛 돌리기'}</button>
 {pick&&<button onClick={confirmLunch}><Check/>이걸로 결정</button>}</div>
 </div>
 <div className="controls">
 <h2>메뉴 후보 <em>{list.length}개</em></h2>
 <p>메뉴를 누르면 오늘만 빠져요. ×는 목록에서 삭제해요.</p>
 <div className="choices">{db.all.map(x=><div key={x}>
 <button disabled={busy} aria-pressed={list.includes(x)} onClick={()=>edit({...db,off:list.includes(x)?[...db.off,x]:db.off.filter(v=>v!==x)})}>{list.includes(x)&&<Check/>}{x}</button>
 <button aria-label={x+' 삭제'} disabled={busy} onClick={()=>edit({...db,all:db.all.filter(v=>v!==x),off:db.off.filter(v=>v!==x)})}><X/></button>
 </div>)}</div>
 <form onSubmit={add}><input aria-label="새 메뉴" placeholder="새 메뉴 입력" maxLength={8} value={input} disabled={busy} onChange={e=>type(e.target.value)}/><button disabled={busy}><Plus/>추가</button></form>
 <div role="status">{error?'브라우저 저장 공간을 확인해 주세요.':msg}</div>
 <h2>최근 점심</h2>
 {Object.keys(db.log).length?Object.keys(db.log).sort().reverse().slice(0,5).map(d=><div className="meal" key={d}><span>{d===stamp()?'오늘':d}</span><b>{db.log[d]}</b></div>):<p>룰렛을 돌리고 ‘이걸로 결정’을 누르면 하루에 한 개씩 기록돼요.</p>}
 <button className="record" onClick={record} disabled={busy}>프로그램 개발 미션 완료하기</button>
 </div></div>
 <footer>메뉴와 기록은 이 브라우저에만 저장돼요.</footer>
 </main></div>
}
