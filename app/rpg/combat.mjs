export const initial={stage:1,kills:0,gold:0,level:1,xp:0,blade:1,ring:1,charm:1,hp:35,boss:0,cool:0}
export const power=s=>5+s.blade*3+(s.level-1)*2
export const health=s=>Math.round(35*1.27**(s.stage-1))
export const reward=s=>6+s.stage*2+s.charm*2
export const price=(s,k)=>Math.ceil(({blade:20,ring:35,charm:25})[k]*1.3**(s[k]-1))
export const limit=s=>20+10*s.level
export function earn(s,n){
 s.gold+=n*reward(s)
 s.xp+=n*5
 while(s.xp>=limit(s)){s.xp-=limit(s);s.level++}
}
export function resume(prev,at){
 const s={...prev}
 const elapsed=Math.max(0,Math.min(28800,Math.floor((at-s.time)/1000)))
 s.cool=Math.max(0,s.cool-elapsed)
 if(s.boss && elapsed>=s.boss){s.boss=0;s.hp=health(s)}
 else if(s.boss)s.boss-=elapsed
 if(!s.boss && elapsed>=10){
 const n=Math.floor(elapsed/Math.ceil(health(s)/power(s))*.65)
 earn(s,n);s.kills=Math.min(5,s.kills+n)
 }
 s.time=at
 return s
}
export function turn(prev,action,now,roll=Math.random()){
 const s={...prev,time:now}
 let msg='',hit=0,crit=false
 if(action==='boss' && !s.boss && s.kills===5){
 s.boss=15;s.hp=health(s)*5;msg='15초 안에 왕관 슬라임을 처치하세요!'
 }else if(['blade','ring','charm'].includes(action)){
 const cost=price(s,action)
 if(s.gold>=cost){s.gold-=cost;s[action]++;msg='강화 성공!'}
 }else if(action==='tick'||(action==='skill'&&!s.cool)){
 const special=action==='skill'
 if(special)s.cool=10
 else s.cool=Math.max(0,s.cool-1)
 crit=roll<Math.min(.8,.05*s.ring)
 hit=power(s)*(special?6:1)*(crit?2:1)
 s.hp-=hit
 if(s.hp<=0){
 const win=!!s.boss
 const amount=win?10:1
 msg=(win?'보스 처치!  ':'')+'+'+reward(s)*amount+' G  ·  +'+amount*5+' EXP'
 earn(s,amount)
 if(win){s.stage++;s.kills=0;s.boss=0;s.cool=0}
 else s.kills=Math.min(5,s.kills+1)
 s.hp=health(s)
 if(s.level!==prev.level)msg+='  ·  레벨 상승!'
 }else if(!special&&s.boss&&!--s.boss){
 s.hp=health(s);msg='시간 초과! 강화 후 다시 도전하세요.'
 }
 }
 return {s,msg,hit,crit}
}
