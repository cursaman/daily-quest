'use client'
import {useState} from 'react'
import book from './book.json'
import {key,stamp,fresh} from '../tracker'
import './world.css'

export default function World(){
 const [floor,visit]=useState(5)
 const [msg,tell]=useState('')
 const zone=book.zones[floor]
 function save(){
  try{
   const date=stamp(),data=JSON.parse(localStorage.getItem(key))??fresh(date)
   const t=data.tasks.find(t=>t.id===5&&t.start<=date&&(t.daily||t.start===date)&&(!t.end||date<t.end))
   if(!t)return tell('오늘의 세계관 미션을 찾지 못했어요.')
   const rows=data.logs[date]??={},old=rows[5]?.note||''
   const line='《해울》 지하 100층 도시 설정집과 프롤로그 〈아래로 가는 버튼〉 '+location.origin+'/world'
   rows[5]={title:t.title,icon:t.icon,done:true,note:old.includes(line)?old:[old,line].filter(Boolean).join('\n')}
   localStorage.setItem(key,JSON.stringify(data))
   tell('오늘의 세계관 미션 결과에 저장했어요.')
  }catch{tell('저장할 수 없어요. 브라우저 저장 공간을 확인해 주세요.')}
 }
 return <div className="under"><main>
 <div className="rail"><a href="/">1일 미션</a><b>세계관 보관소</b><a href="#story">프롤로그 읽기</a></div>
 <div className="shaft">
 <a href="/haeul.png"><img src="/haeul.png" alt="정원 아래로 주거층과 펌프장이 이어지고 중앙에 주황색 승강기가 떠 있는 해울의 단면"/></a>
 <div><b>지하 100층 도시</b><h1>해울</h1><p>{book.intro}</p>
 <h2>승강기 행선지</h2><div className="levels">{book.zones.map(([num,name],i)=><button key={num} onClick={()=>visit(i)} aria-pressed={floor===i}><span>B{num}</span>{name}</button>)}</div>
 <div className="landing" aria-live="polite"><b>지하 {zone[0]}층　{zone[1]}</b><p>{zone[2]}</p></div>
 </div></div>
 {[[book.rules,'도시의 세 가지 규칙'],[book.cast,'마지막 승객들']].map(([items,title])=><div key={title} className="group"><h2>{title}</h2><div>{items.map(row=><div key={row[0]}><h3>{row[0]}</h3>{row.length===3&&<b>{row[1]}</b>}<p>{row.at(-1)}</p></div>)}</div></div>)}
 <div id="story"><b>프롤로그</b><h2>{book.chapter}</h2>{book.story.map((p,i)=><p key={i}>{p}</p>)}
 <button onClick={save}>오늘의 세계관 미션 완료하기</button><div role="status">{msg}</div><a href="/">1일 미션으로 돌아가기</a></div>
 </main></div>
}
