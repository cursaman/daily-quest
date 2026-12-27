export const sprite=[
'    ###   ###','   #www# #www#','   #wpw# #wpw#','   #wpw# #wpw#','  ##www###www##',' #wwwwwwwwwwwww#','#wwwwwwwwwwwwww#','#www#wwwww#wwww#','#www#wwwww#wwww#','#wppwwvvwwppwww#',' #wwwwwwwwwwww#','  ##wwwwwwww##rr#','  #rrrrrrrrrr#rrr#','  #ww#rrr#www# ##',' #www#www#www##','  #wwwwwwwwww#s#','  #wsswwwssww##','  ###ww##ww###','     ##  ##']
export const colors={'#':'#263453',w:'#fffef8',s:'#cedae9',p:'#ffa9ac',r:'#fa5749',v:'#6b3840'}
export default function Scene(){return <svg aria-hidden="true" className="scene" viewBox="0 0 240 52" preserveAspectRatio="xMaxYMax slice" shapeRendering="crispEdges">
<defs>
<g id="cloud" fill="#fff"><path d="M0 8h4V5h5V2h3V0h9v2h3v4h6v2h4v2H0z"/><path fill="#d9f4ff" d="M0 10h34v1H0z"/></g>
<g id="pine"><path fill="#257c72" d="M4 0h2v3h1v2h1v3H7v1h2v3h1v2H0v-2h1V9h2V8H2V5h1V3h1z"/><path fill="#48ae78" d="M4 2h1v5H3v1H2V5h1V3h1zM3 9h2v3H1v-1h2z"/></g>
<g id="flower"><path fill="#318449" d="M0 0h1v4H0z"/><path fill="white" d="M-1 0h3v1h-3zM0 -1h1v3H0z"/><path fill="#ffa82a" d="M0 0h1v1H0z"/></g>
</defs>
<use href="#cloud" x="104" y="6"/><use href="#cloud" x="216" y="3"/><use href="#cloud" x="153" y="18"/>
{[0,1,2].map(i=><path key={i} fill={['#85d4de','#5bbfbe','#46b391'][i]} d={'M0 52'+Array.from({length:121},(_,j)=>'H'+j*2+'V'+Math.round(34+i*4+Math.sin(j*.19+i*2)*4+Math.cos(j*.37+i)*2)).join('')+'V52Z'}/>)}
{[102,112,131,139,145,211,218,226,233].map((x,i)=><use key={x} href="#pine" transform={'translate('+x+' '+(30-i%3*3)+') scale('+(1+i%3*.2)+')'}/>)}
<path fill="#66b850" d="M0 46H97v-2h32v-2h25v-2h54v2h32v10H0z"/><path fill="#a5df52" d="M0 46H97v-2h32v-2h25v-2h54v2h32v5h-50v2H97v2H0z"/>
{Array.from({length:47},(_,i)=><rect key={i} x={105+i*37%136} y={44+i*7%8} width="2" height="1" fill={i%2?'#d5ef69':'#4da052'}/>)}
{[124,144,158,201,209,230].map(x=><use key={x} href="#flower" x={x} y={40+x%6}/>)}
<ellipse cx="180" cy="43" rx="15" ry="2" fill="#519d4c"/>
<g transform="translate(166 11) scale(1.7)">{sprite.map((row,y)=>[...row].map((c,x)=>c!=' '&&<rect key={x} x={x} y={y} width="1" height="1" fill={colors[c]}/>))}</g>
<path fill="#344052" d="M197 10h1v32h-1z"/><path fill="#fe654c" d="M198 11h8v2h6v-1h3v9h-7v-1h-5v-1h-5z"/><path fill="white" d="M202 13h2v1h2v2h-2v2h-2v-2h-2v-2h2z"/>
{[[158,13],[152,23],[217,25],[189,6]].map(([x,y])=><path key={x} transform={'translate('+x+' '+y+')'} fill="#fff69b" d="M0 -3h1v2h2v2H1v2H0V1h-2v-2h2z"/>)}</svg>}
