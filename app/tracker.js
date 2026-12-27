const initial=[
['🎬','AI 쇼츠 한 편 만들기',30,'채널에 올릴 영상 쌓기'],
['🎮','내 게임에 기능 하나 구현하기',30,'직접 만든 게임 출시'],
['💡','흥미로운 잡지식 하나 정리하기',15,'콘텐츠 소재 축적'],
['📷','오늘의 사진 한 장 찍기',10,'나만의 사진집 완성'],
['💻','생활 자동화 코드 한 가지 작성하기',30,'나만의 도구 완성'],
['🌏','가상 세계의 설정 하나 쓰기',20,'소설이나 웹툰 제작'],
['💰','부업 아이디어 하나 실험하고 기록하기',30,'새로운 수입원 발굴'],
['🗺️','새로운 장소 한 곳 탐방하고 후기 쓰기',30,'나만의 동네 지도 만들기']
]
export const key='daily-quest-v1'
export function stamp(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export function fresh(d){return {tasks:initial.map(([icon,title,min,goal],id)=>({icon,title,min,goal,id,start:d,daily:true})),logs:{}}}
