'use client'
import {useEffect,useState} from 'react'
import {MapPin,Camera,Footprints} from 'lucide-react'
import {stamp,key,fresh} from '../tracker'
import './walk.css'

const parkDay='2026-12-27',ballDay='2026-12-28'

const url=place=>'https://map.kakao.com/link/search/'+encodeURIComponent(place)
const forest=[
 ['10분','어린이대공원 입구에서 출발','성지곡수원지 방향 안내판을 따라 10분만 걸어 보세요. 수원지까지 가지 않아도 좋아요.'],
 ['5분','숲에서 나만의 액자 찾기','나무 두 그루 사이로 보이는 풍경을 한 장 찍어 보세요.'],
 ['15분','같은 길을 거꾸로 걷기','입구로 돌아오며 갈 때 놓친 소리나 색 하나를 찾아 후기에 적어 보세요.']
]
const stadium=[
 ['5분','최동원 동상 찾기','사직야구장 정문 옆에서 동상의 시선이 향하는 쪽을 살펴보세요.'],
 ['15분','외야 쪽 산책로 걷기','야구장 외곽을 따라 7분쯤 걸어간 뒤 돌아오세요. 처음 눈에 띈 무늬나 글자를 찾아보세요.'],
 ['10분','사직동 한 컷','동상의 실루엣이나 경기장의 곡선을 담아 보세요. 사진에 제목을 붙이고 한 줄로 남겨요.']
]
function archive(action){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('walk-album',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('walks',{keyPath:'date'})
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('walks','readwrite'),store=tx.objectStore('walks')
   if(action)store.put(action)
   const all=store.getAll()
   tx.oncomplete=()=>{db.close();resolve(all.result.reverse())}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
function Photo({file}){
 const [src,set]=useState('')
 useEffect(()=>{const u=URL.createObjectURL(file);set(u);return ()=>URL.revokeObjectURL(u)},[file])
 return src?<a href={src} target="_blank" rel="noreferrer"><img src={src} alt="탐방 사진"/></a>:null
}
export default function Walk(){
 const [day,choose]=useState('')
 useEffect(()=>{
  const q=new URLSearchParams(location.search).get('day')
  choose(q&&/^\d{4}-\d{2}-\d{2}$/.test(q)?q:stamp())
 },[])
 if(!day)return null
 return <Journal key={day} day={day} choose={d=>{history.replaceState(null,'','?day='+d);choose(d)}}/>
}
function Journal({day,choose}){
 const park=day===parkDay,ball=day===ballDay
 const start=park?'부산어린이대공원':ball?'사직야구장':''
 const steps=park?forest:stadium
 const planKey='walk-plan-'+day
 const [place,setPlace]=useState(start),[note,write]=useState(''),[file,attach]=useState(null)
 const [msg,tell]=useState(''),[rows,list]=useState([]),[busy,wait]=useState(false)
 useEffect(()=>{
  try{setPlace(localStorage.getItem(planKey)||start)}catch{tell('장소를 불러올 수 없어요.')}
  archive().then(list).catch(()=>tell('탐방 기록을 열지 못했어요.'))
 },[])
 function plan(){
  try{localStorage.setItem(planKey,place.trim());tell('다음 탐방 장소를 저장했어요.')}catch{tell('브라우저 저장 공간을 확인해 주세요.')}
 }
 async function finish(e){
  e.preventDefault()
  const date=day
  if(day>stamp())return tell('방문한 날에 기록해 주세요.')
  if(!note.trim()||!place.trim())return tell('방문한 장소와 후기를 입력해 주세요.')
  if(rows.some(r=>r.date===date)&&!confirm('해당 날짜의 기존 탐방 사진과 후기를 새 기록으로 교체할까요?'))return
  wait(true)
  let saved=false
  try{
   list(await archive({date,place:place.trim(),note:note.trim(),file}))
   saved=true
   const db=JSON.parse(localStorage.getItem(key))??fresh(date)
   const t=db.tasks.find(t=>t.id===7&&t.start<=date&&(t.daily||t.start===date)&&(!t.end||date<t.end))
   if(!t)return tell('탐방 기록을 저장했어요. 해당 날짜의 탐방 미션은 찾지 못했어요.')
   const logs=db.logs[date]??={},old=logs[7]?.note||''
   const line='[동네 탐방] '+place.trim()+' · '+note.trim().replace(/\s+/g,' ')+' '+url(place.trim())
   logs[7]={done:true,title:t.title,icon:t.icon,note:[...old.split('\n').filter(v=>v&&!v.startsWith('[동네 탐방] ')),line].join('\n')}
   localStorage.setItem(key,JSON.stringify(db))
   tell('탐방 기록을 저장하고 해당 날짜의 미션을 완료했어요.')
  }catch{tell(saved?'탐방은 저장했지만 미션 기록에 실패했어요.':'저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.')}
  finally{wait(false)}
 }
 return <div className="walk"><main>
 <a href="/">1일 미션으로 돌아가기</a>
 <div className="buttons">{[[parkDay,'12/27 초읍 어린이대공원'],[ballDay,'12/28 사직동']].map(([d,label])=><button key={d} disabled={busy} aria-pressed={day===d} onClick={()=>{if(day!==d&&(!(file||note||place!==start)||confirm('다른 날을 열면 저장하지 않은 입력이 사라집니다. 이동할까요?')))choose(d)}}>{label}</button>)}</div>
 <b>{day} 탐방 일정</b>
 {(park||ball)&&<section className="ticket"><Footprints/><b>{park?'부산 부산진구 · 초읍동':'부산 동래구 · 사직동'}</b><h1>{park?'어린이대공원 숲길 30분':'야구장 밖의 30분'}</h1>
 <div>{park?'새싹로 295 · 성지곡수원지 방향으로 걷는 왕복 산책':'사직로 45 · 정문에서 출발해 돌아오는 사진 산책'}</div>
 <div className="stops">{steps.map(([time,title,info])=><div key={time}><b>{time}</b><div><h2>{title}</h2><p>{info}</p></div></div>)}</div>
 <small>현장 통제 구간은 피해 주세요. 이동 시간은 현장 출발 기준의 제안이에요.</small>
 {park?<a href="https://www.busan.go.kr/kids/user/article/view.busan?articleIdx=1370">부산시 성지곡수원지 소개</a>:<><a href="https://www.busan.go.kr/depart/culture030302/view?curPage=41&sklthngNo=591">부산시 동상 안내</a> · <a href="https://www.busan.go.kr/kids/user/article/view.busan?articleIdx=2122">외곽 산책로 소개</a></>}</section>}
 <section><h2>나의 탐방 장소</h2>
 <label>장소나 주소<input value={place} maxLength={80} onChange={e=>{setPlace(e.target.value);tell('')}}/></label>
 <div className="buttons">{place.trim()&&<a href={url(place.trim())} target="_blank" rel="noreferrer"><MapPin size={17}/>카카오맵에서 찾기</a>}<button disabled={!place.trim()} onClick={plan}>계획 저장</button></div>
 {day>stamp()?<p>방문 기록은 탐방 당일부터 남길 수 있어요.</p>:<form onSubmit={finish}><label>다녀온 뒤 한 줄 후기<textarea required value={note} maxLength={300} placeholder="오늘 처음 발견한 풍경은 무엇인가요?" onChange={e=>write(e.target.value)}/></label>
 <label><Camera size={17}/> 사진 한 장 선택 (선택 사항)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>attach(e.target.files[0]||null)}/></label>
 {file&&<Photo file={file}/>}<button disabled={busy||!note.trim()||!place.trim()}>방문 기록하고 미션 완료</button></form>}
 <div role="status">{msg}</div><small>장소와 사진은 현재 브라우저에만 저장해요. 지도 링크를 열면 검색어가 카카오맵으로 전달돼요.</small></section>
 <h2>내 탐방 기록 · {rows.length}곳</h2>
 {!rows.length&&<p>다녀온 곳을 하루 한 곳씩 지도 링크와 함께 모아 보세요.</p>}
 {rows.map(r=><section key={r.date}><small>{r.date}</small><a href={url(r.place)} target="_blank" rel="noreferrer">{r.place} · 지도 보기</a><p>{r.note}</p>{r.file&&<Photo file={r.file}/>}</section>)}
 </main></div>
}
