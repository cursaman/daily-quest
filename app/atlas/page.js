'use client'
import {useState} from 'react'
import './ocean.css'
import {stamp,key,fresh} from '../tracker'

const fact='문어의 심장 두 개는 아가미로 피를 보내고, 나머지 하나는 산소를 받은 피를 온몸으로 보낸다.'
function saveResult(){
 const day=stamp()
 const db=JSON.parse(localStorage.getItem(key))??fresh(day)
 const task=db?.tasks.find(t=>t.id===2&&t.start<=day&&(t.daily||t.start===day)&&(!t.end||day<t.end))
 if(!task)return false
 const rows=db.logs[day]??={}
 const prev=rows[2]?.note||''
 const note=prev.includes(fact)?prev:[prev,fact+'\n'+location.origin+'/atlas'].filter(Boolean).join('\n')
 rows[2]={title:task.title,icon:task.icon,done:true,note}
 localStorage.setItem(key,JSON.stringify(db))
 return true
}
export default function Atlas(){
 const [choice,choose]=useState(0)
 const [status,report]=useState('')
 function collect(){
 try{
 if(!saveResult()){
 report('오늘의 잡지식 미션이 없어요. 카드 이미지는 따로 저장할 수 있어요.')
 return
 }
 report('오늘의 미션을 완료하고 결과에 카드를 저장했어요.')
 }catch{report('저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.')}
 }
 return <div className="ocean">
 <div className="shelf"><div className="bar"><a href="/">1일 미션</a><b>지식 도감</b><a href="/octopus.png" download>카드 저장</a></div>
 <div className="spread">
 <img src="/octopus.png" width="1122" height="1402" alt="문어는 왜 심장이 3개일까? 두 개는 아가미로, 한 개는 온몸으로"/>
 <div className="story"><b>바다 도감　/　001</b>
 <h1>심장 셋이 나눠 맡은 일</h1>
 <h2>두 개는 아가미 담당</h2>
 <p>몸을 돌고 돌아온 피는 산소가 부족해요. 아가미심장 두 개가 양쪽 아가미에 하나씩 피를 밀어 보내요. 피는 아가미를 지나며 이산화탄소를 내보내고 물속의 산소를 받아요.</p>
 <h2>하나는 온몸 담당</h2>
 <p>산소를 듬뿍 받은 피가 온몸심장에 모여요. 이 심장이 한 번 더 힘을 줘서 머리와 팔 끝까지 피를 보내죠.</p>
 <section><b>깜짝 퀴즈</b><h2>문어의 피가 산소를 얻는 곳은?</h2>
 <div className="answers">{['팔의 빨판','아가미','먹물주머니'].map((v,i)=><button key={v} aria-pressed={choice===i+1} onClick={()=>choose(i+1)}>{v}</button>)}</div>
 <div role="status">{choice===2?'정답! 아가미에서 산소를 받은 피가 온몸심장으로 가요.':choice?'다시 골라 보세요. 두 심장이 피를 보내는 곳이에요.':''}</div>
 {choice===2&&!status&&<button className="primary" onClick={collect}>오늘의 잡지식 미션 완료하고 기록하기</button>}
 {status&&<p role="status">{status} <a href="/">미션 보기</a></p>}</section>
 <details><summary>쇼츠 대본 읽기</summary><p>문어한테 심장이 세 개나 있대요. 하나가 고장 날 때를 대비한 예비 심장일까요? 세 심장에는 저마다 할 일이 있어요. 두 개는 양쪽 아가미에 피를 보내요. 여기서 산소를 받아 온 피를 마지막 심장이 팔 끝까지 힘껏 밀어 주죠. 문어의 심장 셋, 알고 보면 한 팀입니다.</p></details>
 <div className="refs">참고 자료　<a href="https://www.aquariumofpacific.org/onlinelearningcenter/species/day_octopus">태평양 수족관</a> · <a href="https://www.smithsonianmag.com/science-nature/ten-wild-facts-about-octopuses-they-have-three-hearts-big-brains-and-blue-blood-7625828/">스미스소니언 매거진</a></div>
 </div></div></div></div>
}
