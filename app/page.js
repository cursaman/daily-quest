'use client'
import {useState,useEffect} from 'react'
import {Flag,Archive,ChevronLeft,ChevronRight,Plus,Check,Clock3,NotebookPen,X,Pencil,Repeat2,CalendarDays} from 'lucide-react'
import Scene from './scene'
import {stamp,key,fresh} from './tracker'
function shift(day,n){let d=new Date(day+'T12:00');d.setDate(d.getDate()+n);return stamp(d)}
const labels=['월','화','수','목','금','토','일']
function Result({note}){return <p>{note.split(/(https?:\/\/[^\s]+)/g).map((s,i)=>i%2?<a key={i} href={s} target="_blank" rel="noreferrer">{s}</a>:s)}</p>}
export default function Page(){
const [db,set]=useState(),[today,now]=useState(''),[date,pick]=useState(''),[modal,show]=useState(null),[filter,choose]=useState(0),[error,warn]=useState(false)
useEffect(()=>{
function read(){let d=stamp();now(d);try{let stored=localStorage.getItem(key);if(stored){set(JSON.parse(stored));return}}catch{warn(true)}
const initial=fresh(d);set(initial);try{localStorage.setItem(key,JSON.stringify(initial))}catch{warn(true)}}
read()
const query=new URLSearchParams(location.search)
if(query.get('history')==='1')show({mode:'결과 모음'})
const requested=query.get('day')
if(requested&&/^\d{4}-\d{2}-\d{2}$/.test(requested)&&requested!==stamp())pick(requested)
if(query.has('history')||requested)window.history.replaceState(null,'','/')
const sync=()=>now(stamp())
const timer=setInterval(sync,5000)
window.addEventListener('focus',sync)
window.addEventListener('pageshow',read)
window.addEventListener('storage',read)
return ()=>{clearInterval(timer);window.removeEventListener('focus',sync);window.removeEventListener('pageshow',read);window.removeEventListener('storage',read)}
},[])
useEffect(()=>{choose(0);pick(current=>current===today?'':current)},[today])
if(!db)return <main>미션을 불러오는 중…</main>
const day=date||today,d=new Date(day+'T12:00'),offset=(d.getDay()+6)%7
function save(next){set(next);try{localStorage.setItem(key,JSON.stringify(next));warn(false)}catch{warn(true)}}
const tasks=db.tasks.filter(t=>t.start<=day&&(t.daily||day===t.start)&&(!t.end||day<t.end))
const logs=db.logs[day]||{},done=t=>!!logs[t.id]?.done,count=tasks.filter(done).length,pct=tasks.length?Math.round(count/tasks.length*100):0
function record(t,data,when=day){const rows=db.logs[when]||{};save({...db,logs:{...db.logs,[when]:{...rows,[t.id]:{...rows[t.id],title:t.title,icon:t.icon,...data}}}})}
function go(s){pick(s===today?'':s);choose(0);show(null)}
const t=modal?.task,mode=modal?.mode
function update(item){
const list=db.tasks.flatMap(a=>a===t?(a.start<day?[{...a,end:day}]:[]):[a])
if(item)list.push(item)
save({...db,tasks:list.sort((a,b)=>a.id-b.id)});show(null);choose(0)
}
const history=Object.entries(db.logs).sort(([a],[b])=>b.localeCompare(a)).filter(([,rows])=>Object.values(rows).some(r=>r.done||r.note))
const shown=tasks.filter(a=>!filter||done(a)===(filter===2))
return <><header><nav><strong><i><Flag size={20} fill="white"/></i>1일 미션</strong><a href="/rpg" style={{marginLeft:'auto',color:'#473ac2',fontSize:14,fontWeight:700,textDecoration:'none'}}>🎮 달빛 원정대</a><a href={`/results.html?day=${day}`} style={{display:"flex",alignItems:"center",gap:4,fontSize:14,fontWeight:700,textDecoration:"none",color:"#244ac4"}}><Archive size={17}/>결과 모음</a></nav></header>
<main>{error&&<p role="alert">저장 공간을 확인해 주세요. 변경 내용이 저장되지 않았습니다.</p>}
<section className="hero"><Scene/><div className="status"><b>{day===today?'오늘의':(d.getMonth()+1)+'월 '+d.getDate()+'일'} 미션 진행률</b><h1>{pct}%</h1><div className="meter"><div style={{width:pct+'%'}}/></div><strong aria-live="polite">{count} / {tasks.length} 완료　·　{tasks.length&&count===tasks.length?'모두 성공!':(tasks.length-count)+'개 남음'}</strong></div></section>
<section className="week"><div className="bar"><button aria-label="지난주" onClick={()=>go(shift(day,-7))}><ChevronLeft/></button><label className="month">{day.slice(0,4)}년 {d.getMonth()+1}월 <CalendarDays/><input aria-label="날짜 선택" type="date" value={day} onChange={e=>e.target.value&&go(e.target.value)}/></label><button aria-label="다음 주" onClick={()=>go(shift(day,7))}><ChevronRight/></button><button className="today" onClick={()=>go(today)}>오늘</button></div>
<div className="days">{labels.map((l,i)=>{let s=shift(day,i-offset);return <button key={l} aria-pressed={s===day} onClick={()=>go(s)} className={s===day?'active':s===today?'current':''}>{l}<b>{Number(s.slice(-2))}</b>{Object.values(db.logs[s]||{}).some(r=>r.done)&&<u/>}</button>})}</div></section>
<div className="heading"><h2>{day===today?'오늘의 미션':(d.getMonth()+1)+'월 '+d.getDate()+'일 미션'} <em>{tasks.length}</em></h2><button className="primary" onClick={()=>show({mode:'미션 추가'})}><Plus/>미션 추가</button></div>
<div style={{display:'flex',justifyContent:'space-between',marginTop:10}}><button onClick={()=>go(shift(day,-1))}>이전 날</button><button onClick={()=>go(shift(day,1))}>다음 날</button></div>
<div className="filters">{['전체','미완료','완료'].map((l,i)=><button key={l} className={filter===i?'selected':''} onClick={()=>choose(i)}>{l} {[tasks.length,tasks.length-count,count][i]}</button>)}</div>
{shown.map(a=><article key={day+'-'+a.id} className={done(a)?'done':''}>
<button className="check" role="checkbox" aria-checked={done(a)} aria-label={a.title} onClick={()=>record(a,{done:!done(a)})}>{done(a)&&<Check/>}</button>
<span className="emoji">{a.icon}</span><div className="copy"><button className="title" onClick={()=>show({mode:'미션 수정',task:a})}>{a.title}{a.daily&&<Repeat2 size={15}/>}</button><small><Clock3/>{a.min}분 {a.goal&&' · '+a.goal}</small>{(day==='2026-12-27'||done(a))&&a.id===2&&<a href="/atlas" style={{display:'inline-block',marginTop:6,color:'#126a84',fontSize:14,fontWeight:700}}>🐙 지식 도감 · 문어의 세 심장</a>}{(day==='2026-12-27'||done(a))&&a.id===3&&<a href="/gallery" style={{display:'inline-block',marginTop:6,color:'#884622',fontSize:14,fontWeight:700}}>나의 사진집 열기</a>}{(day==='2026-12-27'||done(a))&&a.id===4&&<a href="/lunch" style={{display:"inline-block",marginTop:6,color:"#116750",fontSize:14,fontWeight:700}}>점심 메뉴 룰렛 돌리기</a>}{(day==='2026-12-27'||done(a))&&a.id===5&&<a href="/world" style={{display:"inline-block",marginTop:6,color:"#315675",fontSize:14,fontWeight:700}}>세계관 보관소 · 지하 100층 도시 해울</a>}{a.id===7&&<a href={`/walk?day=${day}`} style={{display:"inline-block",marginTop:6,color:"#126553",fontSize:14,fontWeight:700}}>{day==='2026-12-27'?'초읍 어린이대공원':day==='2026-12-28'?'사직동 야구장':'동네 산책'} · 방문 기록</a>}</div>
<button className="note" onClick={()=>show({mode:'미션 결과',task:a,day})}><NotebookPen/>{logs[a.id]?.note?'결과 수정':'결과 기록'}</button>
<button className="edit" aria-label={a.title+' 수정'} onClick={()=>show({mode:'미션 수정',task:a})}><Pencil/></button>
{logs[a.id]?.note&&<Result note={logs[a.id].note}/>}</article>)}
{!shown.length&&<section className="empty">{filter?'해당하는 미션이 없어요.':'이 날짜에 등록된 미션이 없어요.'}</section>}
<footer><button style={{margin:'auto'}} onClick={()=>show({mode:'결과 모음'})}>날짜별 기록 보기</button><a href="/lunch"  style={{color:'#116750',fontWeight:700}}>🍽️ 점심 메뉴 룰렛</a><br/>미션과 결과는 현재 브라우저에 저장돼요.</footer></main>
{modal&&<dialog ref={el=>{if(el&&!el.open)el.showModal()}} onCancel={()=>show(null)}><div className="heading"><h2>{mode}</h2><button aria-label="닫기" onClick={()=>show(null)}><X/></button></div>
{mode==='결과 모음'?<>{!history.length&&<p>완료한 미션과 기록한 결과가 여기에 모여요.</p>}{history.map(([s,rows])=><section key={s}><button className="link" onClick={()=>go(s)}>{s}</button>{Object.values(rows).filter(r=>r.done||r.note).map((r,i)=><div key={i}><b>{r.icon} {r.title} · {r.done?'완료':'미완료'}</b>{r.note&&<Result note={r.note}/>}</div>)}</section>)}</>:mode==='미션 결과'?<form onSubmit={e=>{e.preventDefault();let f=new FormData(e.currentTarget);record(t,{note:f.get('note').trim(),done:f.has('done')},modal.day);show(null)}}><b>{modal.day} · {t.title}</b><textarea name="note" autoFocus placeholder="오늘 만든 결과물, 배운 점 또는 링크를 남겨 보세요." defaultValue={logs[t.id]?.note}/><label><input type="checkbox" name="done" defaultChecked={done(t)}/> 미션 완료</label><button className="primary">결과 저장</button></form>:
<form onSubmit={e=>{e.preventDefault();let f=new FormData(e.currentTarget);update({...t,id:t?.id??Date.now(),start:day,title:f.get('title').trim(),goal:f.get('goal').trim(),min:Number(f.get('min')),icon:t?.icon||'🎯',daily:f.has('daily')})}}>
<label>미션 이름<input name="title" required pattern=".*\S.*" maxLength={80} defaultValue={t?.title}/></label><label>목표<input name="goal" maxLength={100} defaultValue={t?.goal}/></label><label>예상 시간(분)<input type="number" name="min" min="1" max="1440" required defaultValue={t?.min||15}/></label><label><input type="checkbox" name="daily" defaultChecked={t?.daily??true}/> {day}부터 매일 반복</label>
{t&&<button type="button" className="delete" onClick={()=>confirm('선택한 날짜부터 이 미션을 삭제할까요? 이전 기록은 유지됩니다.')&&update(null)}>미션 삭제</button>}<button className="primary">저장</button></form>}</dialog>}</>
}
