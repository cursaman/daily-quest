'use client'
import {useEffect,useRef,useState} from 'react'
import {Swords,Coins,Crown,Flame,Gem,Moon,BookOpen} from 'lucide-react'
import {sprite,colors} from '../scene'
import {initial,health,turn,power,price,resume,reward,limit} from './combat.mjs'
import './game.css'

const slime=[
'       #####','     ##wwwaa##','    #wwaaaaaaa#','   #wwaaaaaaaaa#','  #waaaaaaaaaaaa#',
'  #aaa##aaaa##aa#',' #aaaa##aaaa##aaa#',' #apaa##aaaa##apa#','#aappaaavvvaaappaa#',
'#baaaaaaaaaaaaaaab#','#bbbbaaaaaaaaabbbb#',' #bbbbbbbbbbbbbbb#','  ###############']
function Pixel({monster,boss,stage}){
 const [a,b]=boss?['#f88441','#b93742']:[['#61edc4','#149aa5'],['#c39bff','#8450d2'],['#ff95b2','#da4b87']][(stage-1)%3]
 const palette={...colors,a,b,'#':'#191639'}
 return <svg aria-hidden="true" shapeRendering="crispEdges" viewBox="0 0 20 20" style={{overflow:'visible'}}>
 <g transform={monster?'translate(0 7)':'translate(18 1) scale(-1 1)'}>{(monster?slime:sprite).map((line,y)=>[...line].map((c,x)=>c!==' '&&<rect key={x} x={x} y={y} width="1" height="1" fill={palette[c]}/>))}</g>
 {boss&&<path d="M4 2L7 4 10 0 13 4 16 2 15 7H5Z" stroke="#563225" fill="#ffd54d"/>}
 {!monster&&<g transform="translate(15 16) rotate(35)"><path fill="#9cfaff" stroke="#112556" strokeWidth=".5" d="M-1 -1V-10L0 -12 1 -10V-1Z"/><path fill="#ffd340" d="M-3 -2H3V0H.5V2H-.5V0H-3Z"/></g>}
 </svg>
}
const id='daily-quest-moon-v1'
const fmt=n=>n.toLocaleString('ko-KR')
export default function Game(){
 const [ui,draw]=useState(null),[err,warn]=useState(false)
 const ref=useRef(null)
 function persist(s){try{localStorage.setItem(id,JSON.stringify(s))}catch{warn(true)}}
 function act(action){
 const res=turn(ref.current,action,Date.now())
 ref.current=res.s
 persist(res.s)
 draw(old=>({...res,msg:res.msg||old.msg}))
 }
 useEffect(()=>{
 const load=()=>{
 let old=null
 try{old=JSON.parse(localStorage.getItem(id))}catch{warn(true)}
 const s=old?resume(old,Date.now()):{...initial,time:Date.now()}
 ref.current=s
 const gain=s.gold-(old?.gold||0)
 draw({s,msg:gain?'자리 비운 동안 +'+fmt(gain)+' G 획득!':'자동 전투 중 · 달빛 베기로 6배 피해를 주세요.'})
 persist(s)
 }
 load()
 const timer=setInterval(()=>{if(!document.hidden)act('tick')},1000)
 const change=()=>{if(!document.hidden)load()}
 document.addEventListener('visibilitychange',change)
 return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',change)}
 },[])
 if(!ui)return <div className="moonGame"/>
 const {s,msg,hit,crit}=ui
 const max=health(s)*(s.boss?5:1)
 const stats=[['blade',Swords,'달빛 검','공격력 '+power(s)+' → '+(power(s)+3)],['ring',Gem,'별빛 반지','치명타 '+s.ring*5+'%'+(s.ring<16?' → '+(s.ring+1)*5+'%':'')],['charm',Coins,'황금 부적','처치 보상 '+reward(s)+' → '+(reward(s)+2)+' G']]
 return <div className="moonGame"><div className="shell">
 <div className="gameTop"><a href="/"><BookOpen size={17}/>1일 미션</a><b><Moon fill="#fbe395" color="#fbe395"/>달빛 원정대</b><span><Coins size={18}/>{fmt(s.gold)} G</span></div>
 <div className="arena">
 <div className="location">STAGE {String(s.stage).padStart(2,'0')}<b>{s.boss?'왕관의 시련':['달빛 숲','보랏빛 계곡','장미 정원'][(s.stage-1)%3]}</b></div>
 <div className="hunt">{s.boss?'남은 시간 '+s.boss+'초':'처치 '+s.kills+' / 5'}</div>
 <div className="fighter heroBun"><Pixel stage={s.stage}/></div>
 <div className={'fighter slime '+(s.boss?'king':'')}>
 <div className="target">{s.boss?'왕관 슬라임':['민트 슬라임','포도 슬라임','체리 슬라임'][(s.stage-1)%3]}<div className="life"><div style={{width:100*s.hp/max+'%'}}/></div>{s.hp} / {max}</div>
 <Pixel monster boss={!!s.boss} stage={s.stage}/>
 {hit>0&&<b key={s.time} className={'damage '+(crit?'crit':'')}>{crit?'✦ ':''}{hit}</b>}</div>
 <div className="hud"><div><b>Lv. {s.level}　토끼 기사</b><span>EXP　{s.xp} / {limit(s)}</span></div><div className="xp"><div style={{width:100*s.xp/limit(s)+'%'}}/></div></div>
 </div>
 <div className="feedback" aria-live="polite">{err?'저장할 수 없어요. 브라우저 저장 공간을 확인하세요.':msg}</div>
 <div className="moves"><button disabled={!!s.cool} onClick={()=>act('skill')}><Flame/>달빛 베기 {s.cool?s.cool+'초':''}</button><button disabled={s.kills<5||!!s.boss} onClick={()=>act('boss')}><Crown/>{s.boss?'보스 전투 중':'보스 도전'}</button></div>
 <h2>장비 강화</h2><div className="shop">{stats.map(([k,Icon,name,text])=>{
 const full=k==='ring'&&s.ring>=16
 return <div className="item" key={k}><Icon/><div><b>{name} <em>Lv.{s[k]}</em></b><span>{text}</span></div><button aria-label={name+' 강화'} disabled={full||s.gold<price(s,k)} onClick={()=>act(k)}>{full?'최대':fmt(price(s,k))+' G'}</button></div>
 })}</div>
 <details><summary>플레이 방법과 저장 안내</summary>초당 한 번 자동 공격해요. 일반 몬스터 5마리를 처치하면 15초 보스전에 도전할 수 있어요. 시간 안에 쓰러뜨리면 다음 스테이지로 이동합니다. 달빛 베기는 10초마다 사용할 수 있어요. 같은 브라우저에서 다시 열면 최대 8시간 동안의 일반 사냥 보상을 예상 속도의 65%로 지급해요. 한 탭에서 플레이해 주세요.</details>
 </div></div>
}
