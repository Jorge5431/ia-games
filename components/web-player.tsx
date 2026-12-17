'use client';
import {useEffect,useState,useRef} from 'react';
export function WebPlayer({id,url,html}:{id:string;url?:string;html?:string}){
 const [active,setActive]=useState(true);const [notice,setNotice]=useState('');const [isFullscreen,setIsFullscreen]=useState(false);const player=useRef<HTMLElement>(null);

 const [open,setOpen]=useState(false);
 const [immersive,setImmersive]=useState(false);
 const install=useRef<(Event & {prompt:()=>Promise<void>})|null>(null);
 useEffect(()=>{
   const capture=(e:Event)=>{e.preventDefault();install.current=e as typeof install.current};
   const installed=()=>{install.current=null;setNotice('Atalho instalado.')};
   const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){setImmersive(false);setOpen(false)}};
   window.addEventListener('beforeinstallprompt',capture);
   window.addEventListener('appinstalled',installed);
   window.addEventListener('keydown',escape);
   return ()=>{window.removeEventListener('beforeinstallprompt',capture);window.removeEventListener('appinstalled',installed);window.removeEventListener('keydown',escape)};
 },[]);
 async function shortcut(){
   const event=install.current;
   if(event){install.current=null;try{await event.prompt();return}catch{}}
   const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
   setNotice(apple?'No Safari, toque em Compartilhar → Adicionar à Tela de Início. Ative Abrir como App, se disponível.':'No menu do navegador, escolha Adicionar à tela inicial ou Instalar aplicativo. Se a opção não aparecer, abra esta página no Chrome.');
 }
 async function fullscreen(){
  setNotice('');setOpen(false);
  if(document.fullscreenElement){await document.exitFullscreen().catch(()=>{});return}
  if(immersive){setImmersive(false);return}
  try{await player.current!.requestFullscreen()}catch{
    setImmersive(true);setNotice('Este navegador só permite ampliar a área do jogo. Tente o atalho na tela inicial.');
  }
 }
 useEffect(()=>{const syncFullscreen=()=>setIsFullscreen(document.fullscreenElement===player.current);document.addEventListener('fullscreenchange',syncFullscreen);return()=>document.removeEventListener('fullscreenchange',syncFullscreen);},[]);
 useEffect(()=>{if(!active)return;let sid:string|null=null,closed=false,busy=false;
 async function send(event:string){const r=await fetch('/api/telemetry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,event,session:sid}),keepalive:event==='end'});if(r.ok){const d=await r.json();sid=d.session;return true;}return false;}
 async function tick(){if(closed||busy||document.hidden)return;busy=true;try{if(!await send(sid?'heartbeat':'start')&&!closed){sid=null;await send('start');}}catch{}finally{busy=false;if(closed&&sid)void send('end').catch(()=>{});}}
 void tick();const timer=setInterval(tick,30000);return()=>{closed=true;clearInterval(timer);if(sid&&!busy)void send('end').catch(()=>{});};
 },[active,id]);
 const full=isFullscreen||immersive;
 return <section ref={player} className="web-game-player" aria-label="Jogo">
  {active?<iframe title="Jogo" src={html?undefined:url} srcDoc={html} sandbox="allow-scripts allow-pointer-lock" allow="fullscreen" allowFullScreen referrerPolicy="no-referrer"/>:<p>Sessão encerrada.</p>}
  <button type="button" className="game-toggle" aria-expanded={open} aria-controls="game-options" aria-label="Opções do jogo" onClick={()=>setOpen(!open)}>{open?'×':'•••'}</button>
  <div id="game-options" className="web-game-toolbar" hidden={!open}>
    <button type="button" className="button secondary" aria-pressed={full} onClick={()=>void fullscreen()}>{full?'Sair da tela cheia':'Tela cheia'}</button>
    <button type="button" className="button secondary" onClick={()=>void shortcut()}>Adicionar à tela inicial</button>
    {url&&<a className="button secondary" href={url}>Abrir jogo diretamente</a>}
    <button type="button" className="button secondary" onClick={()=>{setActive(!active);setOpen(active)}}>{active?'Encerrar sessão':'Jogar agora'}</button>
    {notice&&<p role="status">{notice}</p>}
    <small>O atalho abre este jogo e requer internet. Não informe senhas dentro do jogo.</small>
  </div>
 </section>;
}
