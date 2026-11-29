import React,{useEffect,useRef,useState} from 'react';
import {Navigate,Link,useParams} from 'react-router-dom';
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left.js';
import Bookmark from 'lucide-react/dist/esm/icons/bookmark.js';
import Check from 'lucide-react/dist/esm/icons/check.js';
import Heart from 'lucide-react/dist/esm/icons/heart.js';
import Share2 from 'lucide-react/dist/esm/icons/share-2.js';
import Clock3 from 'lucide-react/dist/esm/icons/clock-3.js';
import {AnimatePresence,motion} from 'framer-motion';
import {useReducedMotion} from 'framer-motion';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {getArticle,getLikes,getBookmarks,searchStories,toggleSaved} from '../data/service';
import {SiteFrame} from '../components/SiteShell';
import StoryCard from '../components/StoryCard';

gsap.registerPlugin(ScrollTrigger);

export default function ArticlePage(){
  const {slug}=useParams();const story=getArticle(slug);const articleRef=useRef(null);const reducedMotion=useReducedMotion();const [liked,setLiked]=useState(getLikes().includes(slug));const [saved,setSaved]=useState(getBookmarks().includes(slug));const [copied,setCopied]=useState(false);const [readingProgress,setReadingProgress]=useState(0);const [,setDatabaseRevision]=useState(0);
  useEffect(()=>{const update=()=>setDatabaseRevision((value)=>value+1);window.addEventListener('shiv:articles-updated',update);return()=>window.removeEventListener('shiv:articles-updated',update);},[]);
  useEffect(()=>{const update=()=>{const scrollable=document.documentElement.scrollHeight-window.innerHeight;setReadingProgress(scrollable>0?Math.min(100,Math.max(0,window.scrollY/scrollable*100)):0)};window.addEventListener('scroll',update,{passive:true});update();return()=>window.removeEventListener('scroll',update)},[]);
  useEffect(()=>{
    if(!articleRef.current||reducedMotion)return;
    const root=articleRef.current;
    const ctx=gsap.context(()=>{
      gsap.fromTo('.article-heading > *',{y:20,opacity:0},{y:0,opacity:1,stagger:.08,duration:.72,ease:'power3.out',clearProps:'all'});
      gsap.fromTo('.article-hero',{clipPath:'inset(8% 4% 8% 4% round 22px)',scale:1.025},{clipPath:'inset(0% 0% 0% 0% round 22px)',scale:1,duration:1.1,delay:.14,ease:'power3.inOut'});
      gsap.fromTo('.article-side-note',{y:20,opacity:0},{y:0,opacity:1,duration:.7,ease:'power2.out',scrollTrigger:{trigger:'.article-layout',start:'top 83%',once:true},clearProps:'all'});
      gsap.fromTo('.related-stories',{y:32,opacity:0},{y:0,opacity:1,duration:.8,ease:'power3.out',scrollTrigger:{trigger:'.related-stories',start:'top 88%',once:true},clearProps:'all'});
    },root);
    return()=>ctx.revert();
  },[slug,reducedMotion]);
  if(!story)return <Navigate to="/memories" replace/>;
  const related=searchStories({category:story.category,pageSize:3}).stories.filter((s)=>s.slug!==slug).slice(0,2);
  const toggle=(key,current,set)=>{toggleSaved(key,slug);set(!current)};
  const share=async()=>{try{if(navigator.share)await navigator.share({title:story.title,url:location.href});else{await navigator.clipboard.writeText(location.href);setCopied(true);setTimeout(()=>setCopied(false),1800)}}catch{}};
  return <SiteFrame wide><div className="reading-progress" role="progressbar" aria-label="Story reading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(readingProgress)}><span style={{width:`${readingProgress}%`}}/></div><article className="article-page article-glass" ref={articleRef}>
    <Link className="back-link" to="/memories"><ArrowLeft size={15}/> Back to stories</Link>
    <div className="article-heading"><Link className="article-category" to={`/memories?category=${encodeURIComponent(story.category)}`}>{story.category}</Link><h1>{story.title}</h1><p className="article-subtitle">{story.subtitle}</p>
      <div className="article-byline"><Link className="author-avatar" to={`/author/${story.author.handle}`}>{story.author.avatar}</Link><div><Link to={`/author/${story.author.handle}`} className="author-name">{story.author.name}</Link><small>{new Date(story.publishedAt).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})} <span>·</span> <Clock3 size={12}/> {story.readingTime} min read</small></div><div className="article-actions"><motion.button whileHover={{y:-2}} whileTap={{scale:.94}} className={liked?'is-liked':''} onClick={()=>toggle('shiv:likes',liked,setLiked)} aria-label={liked?'Unlike story':'Appreciate story'}><Heart size={17} fill={liked?'currentColor':'none'}/><span>{story.likes+(liked?1:0)}</span></motion.button><motion.button whileHover={{y:-2}} whileTap={{scale:.94}} className={saved?'is-saved':''} onClick={()=>toggle('shiv:bookmarks',saved,setSaved)} aria-label={saved?'Remove bookmark':'Bookmark story'}><Bookmark size={16} fill={saved?'currentColor':'none'}/></motion.button><motion.button whileHover={{y:-2}} whileTap={{scale:.94}} onClick={share} aria-label="Share story">{copied?<Check size={16}/>:<Share2 size={16}/>}</motion.button></div></div>
    </div>
    <figure className="article-hero"><img src={story.image} alt={`${story.title} — story artwork`}/><figcaption><span>{story.category}</span><i>A SHIV JOURNAL STORY</i></figcaption></figure>
    <div className="article-layout"><aside className="article-side-note"><span>IN THIS STORY</span><a href="#article-body">Begin reading</a><div className="tag-list">{story.tags?.map((tag)=><Link key={tag} to={`/memories?q=${encodeURIComponent(tag)}`}>#{tag}</Link>)}</div></aside><div className="article-body" id="article-body" dangerouslySetInnerHTML={{__html:story.content}}/></div>
    <div className="article-end-actions"><button className={`appreciate-button ${liked?'is-liked':''}`} onClick={()=>toggle('shiv:likes',liked,setLiked)}><Heart size={17} fill={liked?'currentColor':'none'}/> {liked?'You appreciated this':'Appreciate this story'} <span>{story.likes+(liked?1:0)}</span></button><button className="outline-button" onClick={share}><Share2 size={15}/> Share story</button></div>
    {related.length>0&&<section className="related-stories"><div className="section-heading"><div><span className="eyebrow-label">KEEP EXPLORING</span><h2>More in <em>{story.category}.</em></h2></div><Link className="text-action" to={`/memories?category=${encodeURIComponent(story.category)}`}>All {story.category} stories ↗</Link></div><div className="related-grid">{related.map((item)=><StoryCard key={item.slug} story={item}/>)}</div></section>}
  </article></SiteFrame>;
}
