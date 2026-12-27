'use client'
import {useEffect,useState} from 'react'
import {Camera,Download,Trash2} from 'lucide-react'
import {stamp} from '../tracker'
import './style.css'

function photos(action){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('daily-photo-album',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id',autoIncrement:true})
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const db=req.result
   const tx=db.transaction('photos','readwrite')
   const store=tx.objectStore('photos')
   action?.(store)
   const all=store.getAll()
   tx.oncomplete=()=>{resolve(all.result.reverse());db.close()}
   tx.onabort=()=>{reject(tx.error);db.close()}
  }
 })
}
function Print({photo,remove}){
 const [url,set]=useState('')
 useEffect(()=>{
  const src=URL.createObjectURL(photo.file)
  set(src)
  return ()=>URL.revokeObjectURL(src)
 },[photo])
 return <figure>
 {url&&<a href={url} target="_blank" rel="noreferrer"><img src={url} alt={photo.title}/></a>}
 <figcaption><div><b>{photo.title}</b><small>{photo.date}</small></div>
 <a href={url} download={photo.file.name} aria-label={photo.title+' 저장'}><Download size={18}/></a>
 <button aria-label={photo.title+' 삭제'} onClick={()=>confirm('이 브라우저의 갤러리에서 삭제할까요?')&&remove()}><Trash2/></button></figcaption>
 </figure>
}
export default function Gallery(){
 const [items,set]=useState([]),[message,tell]=useState('')
 async function refresh(action){
  try{set(await photos(action));tell('')}
  catch{tell('브라우저의 저장 공간과 사이트 데이터 설정을 확인해 주세요.')}
 }
 useEffect(()=>{refresh()},[])
 async function add(e){
  const files=Array.from(e.target.files)
  e.target.value=''
  if(!files.length)return
  if(files.some(f=>!['image/png','image/jpeg','image/webp'].includes(f.type)))return tell('PNG, JPG, WebP 사진을 선택하세요.')
  await refresh(store=>files.forEach(file=>store.add({file,date:stamp(),title:file.name.replace(/\.[^.]+$/,'')})))
 }
 return <div className="album"><main>
 <a href="/">1일 미션으로 돌아가기</a>
 <div className="heading"><h1>나의 사진집</h1>
 <label><Camera size={19}/>사진 추가<input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={add}/></label></div>
 <div>사진 {items.length}장 · 이 브라우저에만 저장돼요. 사이트 데이터를 지우면 사진도 사라져요.</div>
 {message&&<p role="alert">{message}</p>}
 <div className="prints">{items.map(photo=><Print key={photo.id} photo={photo} remove={()=>refresh(store=>store.delete(photo.id))}/>)}</div>
 {!items.length&&<section><Camera size={38}/><h2>오늘의 첫 사진을 골라 보세요</h2>원본과 편집한 작품을 함께 선택할 수 있어요.</section>}
 </main></div>
}
