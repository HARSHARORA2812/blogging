import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {AnimatePresence,motion} from 'framer-motion';
import {BrowserRouter,Route,Routes,useLocation,Link} from 'react-router-dom';
import Volume2 from 'lucide-react/dist/esm/icons/volume-2.js';
import VolumeX from 'lucide-react/dist/esm/icons/volume-x.js';
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import ArticlePage from './pages/ArticlePage';
import WritePage from './pages/WritePage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import HinduismPage from './pages/HinduismPage';
import {SiteFrame} from './components/SiteShell';
import {syncArticles} from './data/service';
import './app.css';
import './polish.css';

function NotFound(){return <SiteFrame><div className="not-found"><span className="eyebrow-label">THAT PAGE HASN'T ARRIVED YET</span><h1>Let's find<br/><em>another story.</em></h1><Link className="primary-button" to="/">Return to the journey ↗</Link></div></SiteFrame>}
function ArticleDatabase(){useEffect(()=>{syncArticles().catch(()=>{});},[]);return null;}
function BackgroundAmbience(){
  const audioRef=useRef(null);const enabledRef=useRef(true);const [playing,setPlaying]=useState(false);const [blocked,setBlocked]=useState(false);
  useEffect(()=>{
    const audio=audioRef.current;if(!audio)return;audio.volume=.24;audio.muted=false;let disposed=false;let pending=false;
    const cleanup=()=>{window.removeEventListener('pointerdown',start);window.removeEventListener('keydown',start);window.removeEventListener('touchstart',start);window.removeEventListener('wheel',start)};
    const start=async(event)=>{
      if(event?.target?.closest?.('.ambience-toggle'))return;
      if(disposed||!enabledRef.current||pending)return;
      if(!audio.paused&&!audio.muted){setPlaying(true);setBlocked(false);cleanup();return;}
      pending=true;
      audio.muted=false;
      try{await audio.play();if(disposed)return;if(!enabledRef.current){audio.pause();return;}setPlaying(true);setBlocked(false);cleanup();}catch{setBlocked(true);}finally{pending=false;}
    };
    const onPlay=()=>{setPlaying(true);setBlocked(false)};const onPause=()=>setPlaying(false);audio.addEventListener('play',onPlay);audio.addEventListener('pause',onPause);
    window.addEventListener('pointerdown',start);window.addEventListener('keydown',start);window.addEventListener('touchstart',start,{passive:true});window.addEventListener('wheel',start,{passive:true});
    start();
    return()=>{disposed=true;cleanup();audio.removeEventListener('play',onPlay);audio.removeEventListener('pause',onPause);audio.pause();};
  },[]);
  const toggle=async()=>{
    const audio=audioRef.current;if(!audio)return;
    if(!audio.paused){enabledRef.current=false;audio.pause();setPlaying(false);setBlocked(false);return;}
    enabledRef.current=true;audio.muted=false;setBlocked(false);
    try{await audio.play();setPlaying(true);}catch{setPlaying(false);setBlocked(true);}
  };
  const label=blocked?'TAP FOR SOUND':playing?'SOUND ON':'SOUND OFF';
  const accessibleLabel=blocked?'Start ambient sound':playing?'Turn ambient sound off':'Turn ambient sound on';
  return <><audio ref={audioRef} src="/audio/maha-mrityunjaya.mp3" loop autoPlay preload="auto"/><button type="button" className={`ambience-toggle ${playing?'is-playing':''}`} onClick={toggle} aria-label={accessibleLabel} aria-pressed={playing} title={accessibleLabel}>{playing?<Volume2 size={15}/>:<VolumeX size={15}/>}<span>{label}</span><i aria-hidden="true"/></button></>;
}
function AnimatedRoutes(){const location=useLocation();useLayoutEffect(()=>{const root=document.documentElement;const previous=root.style.scrollBehavior;root.style.scrollBehavior='auto';window.scrollTo(0,0);root.style.scrollBehavior=previous;},[location.pathname]);return <AnimatePresence mode="wait" initial={false}><motion.div className="route-view" key={location.pathname} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-5}} transition={{duration:.2}}><Routes location={location}>
  <Route path="/" element={<HomePage/>}/>
  <Route path="/explore" element={<HinduismPage/>}/>
  <Route path="/memories" element={<ExplorePage archive/>}/>
  <Route path="/article/:slug" element={<ArticlePage/>}/>
  <Route path="/write" element={<WritePage/>}/>
  <Route path="/write/:slug" element={<WritePage/>}/>
  <Route path="/dashboard" element={<DashboardPage/>}/>
  <Route path="/profile" element={<ProfilePage/>}/>
  <Route path="/author/:handle" element={<ProfilePage/>}/>
  <Route path="*" element={<NotFound/>}/>
</Routes></motion.div></AnimatePresence>}

export default function App(){return <BrowserRouter><ArticleDatabase/><BackgroundAmbience/><AnimatedRoutes/></BrowserRouter>}
