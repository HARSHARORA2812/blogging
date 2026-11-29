import React,{useEffect,useMemo,useRef,useState} from 'react';
import {motion,useReducedMotion} from 'framer-motion';
import Bookmark from 'lucide-react/dist/esm/icons/bookmark.js';
import ChevronLeft from 'lucide-react/dist/esm/icons/chevron-left.js';
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.js';
import Feather from 'lucide-react/dist/esm/icons/feather.js';
import Search from 'lucide-react/dist/esm/icons/search.js';
import SlidersHorizontal from 'lucide-react/dist/esm/icons/sliders-horizontal.js';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up.js';
import {Link, useSearchParams} from 'react-router-dom';
import {categories,deleteStory,getBookmarks,searchStories,toggleSaved} from '../data/service';
import {PageIntro,SiteFrame} from '../components/SiteShell';
import StoryCard from '../components/StoryCard';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function ExplorePage({initialCategory='All',archive=false}){
  const [params]=useSearchParams();
  const startCategory=params.get('category')||initialCategory;
  const [query,setQuery]=useState(params.get('q')||'');
  const [category,setCategory]=useState(startCategory);
  const [sort,setSort]=useState(archive?'oldest':'latest');
  const [page,setPage]=useState(1);
  const [databaseRevision,setDatabaseRevision]=useState(0);
  const [bookmarks,setBookmarks]=useState(getBookmarks());
  const archiveRef=useRef(null);
  const reducedMotion=useReducedMotion();
  const data=useMemo(()=>searchStories({query,category,sort,page,pageSize:6}),[query,category,sort,page,databaseRevision]);
  const featured=searchStories({sort:'latest',page:1,pageSize:1}).stories[0];
  const trending=searchStories({sort:'trending',page:1,pageSize:3}).stories;
  const save=(slug)=>setBookmarks(toggleSaved('shiv:bookmarks',slug));
  const chooseCategory=(value)=>{setCategory(value);setPage(1);};
  const removeArticle=async(slug)=>{const story=data.stories.find((item)=>item.slug===slug);if(!story||!window.confirm(`Move “${story.title}” to your archive? You can restore it for 10 days.`))return;try{await deleteStory(slug);}catch(error){window.alert(error.message||'This article could not be moved to the archive.')}};
  useEffect(()=>{const update=()=>setDatabaseRevision((value)=>value+1);window.addEventListener('shiv:articles-updated',update);return()=>window.removeEventListener('shiv:articles-updated',update);},[]);
  useEffect(()=>{
    if(!archive||!archiveRef.current||reducedMotion)return;
    const root=archiveRef.current;
    const ctx=gsap.context(()=>{
      gsap.fromTo('.memories-hero-copy > *',{y:24,opacity:0},{y:0,opacity:1,stagger:.1,duration:.8,ease:'power3.out',clearProps:'all'});
      gsap.fromTo('.memories-hero-art',{clipPath:'inset(10% 7% 10% 7% round 22px)',scale:1.04},{clipPath:'inset(0% 0% 0% 0% round 22px)',scale:1,duration:1.1,delay:.15,ease:'power3.inOut'});
      gsap.fromTo('.memories-index',{y:18,opacity:0},{y:0,opacity:1,duration:.7,delay:.32,ease:'power2.out',clearProps:'all'});
    },root);
    return()=>ctx.revert();
  },[archive,reducedMotion]);
  return <SiteFrame wide>
    <div className={`explore-page ${archive?'memories-page':''}`} ref={archive?archiveRef:undefined}>
      {archive?<>
        <header className="memories-hero">
          <motion.div className="memories-hero-aura" aria-hidden="true" animate={reducedMotion?undefined:{rotate:360}} transition={{duration:100,repeat:Infinity,ease:'linear'}}><i/><i/><i/></motion.div>
          <div className="memories-hero-copy"><span className="eyebrow-label"><i className="memories-live-dot"/> JOURNAL ARCHIVE · THE STORIES WE KEEP</span><h1>Memories<br/><em>gathered.</em></h1><p>Past stories, saved in one place. Wander back through the moments and voices that made their way into the journal.</p><div className="memories-hero-meta"><span><b>{data.total.toString().padStart(2,'0')}</b> STORIES HELD HERE</span><a href="#archive-grid">Walk the archive <i>↓</i></a></div><Link className="memories-create-button" to="/write"><Feather size={14}/> Start creating <span aria-hidden="true">↗</span></Link></div>
          {featured&&<Link to={`/article/${featured.slug}`} className="memories-hero-art" style={{backgroundImage:`linear-gradient(180deg,rgba(5,10,16,.02) 30%,rgba(5,10,16,.78)),url(${featured.image})`}} aria-label={`Read featured memory: ${featured.title}`}><svg className="memories-constellation" viewBox="0 0 300 300" fill="none" aria-hidden="true"><circle className="memories-orbit-ring" cx="150" cy="150" r="126"/><ellipse cx="150" cy="150" rx="94" ry="126"/><ellipse cx="150" cy="150" rx="126" ry="56"/><path d="m52 92 51 33 44-65 41 79 59-27m-144 13 27 64 58-14 28 61 45-37"/><circle className="memories-star-node" cx="52" cy="92" r="3"/><circle className="memories-star-node" cx="103" cy="125" r="2.5"/><circle className="memories-star-node" cx="147" cy="60" r="4"/><circle className="memories-star-node" cx="188" cy="139" r="2.5"/><circle className="memories-star-node" cx="247" cy="112" r="3"/><circle className="memories-star-node" cx="130" cy="189" r="2"/><circle className="memories-star-node" cx="188" cy="175" r="3"/><circle className="memories-star-node" cx="216" cy="236" r="2.5"/><circle className="memories-star-node" cx="261" cy="199" r="3"/></svg><span className="memories-glass-marker"><i>✳</i><span>FIELD NOTE <b>NO. 01</b></span></span><span className="memories-feature-tag">A MEMORY FROM THE JOURNAL <b>↗</b></span><span className="memories-image-caption"><small>FEATURED MEMORY · {featured.category.toUpperCase()}</small><strong>{featured.title}</strong><i>{featured.author.name} <b>·</b> {featured.readingTime} MIN READ</i></span></Link>}{!featured&&<div className="memories-hero-art memories-empty-feature"><span>THE FIRST STORY IS YOURS</span><p>Give a moment a place to live.</p><Link to="/write">Start creating ↗</Link></div>}
          <div className="memories-hero-foot"><span>01 — COLLECTED MOMENTS</span><span>TAKE YOUR TIME <i>✳</i></span></div>
        </header>
        <div className="memories-index"><span>THE ARCHIVE</span><i/><span>STORIES / PEOPLE / PLACES</span><b>SCROLL TO REMEMBER ↓</b></div>
      </>:<PageIntro eyebrow="A JOURNAL FOR THE CURIOUS" title={<>Explore <em>stories.</em></>} description="Ideas, people and places worth spending a little time with."/>}
      {!archive&&<section className="featured-story">
        <Link to={`/article/${featured.slug}`} className="featured-art" style={{backgroundImage:`linear-gradient(90deg,rgba(4,10,16,.05),rgba(4,10,16,.18)),url(${featured.image})`}}><span>EDITOR'S PICK · {featured.category.toUpperCase()}</span><i>↗</i></Link>
        <div className="featured-copy"><span className="eyebrow-label">{archive?'FROM THE JOURNAL ARCHIVE':"THIS WEEK'S FEATURE"}</span><h2><Link to={`/article/${featured.slug}`}>{featured.title}</Link></h2><p>{featured.subtitle}</p><div className="featured-byline"><span>{featured.author.avatar}</span><div>{featured.author.name}<small>{featured.readingTime} min read · {new Date(featured.publishedAt).toLocaleDateString('en-US',{month:'long',day:'numeric'})}</small></div></div><Link className="text-action" to={`/article/${featured.slug}`}>{archive?'Read this memory':'Read the story'} <span>↗</span></Link></div>
      </section>}
      {!archive&&<section className="trending-row"><div className="trending-label"><TrendingUp size={16}/><span>ON THE RADAR</span></div>{trending.map((story,index)=><Link className="trend-item" to={`/article/${story.slug}`} key={story.slug}><small>0{index+1}</small><span>{story.title}</span><b>↗</b></Link>)}</section>}
      <section className={`discover-section ${archive?'memories-discover':''}`} id={archive?'archive-grid':undefined}>
        <div className="discover-head"><div><span className="eyebrow-label">{archive?'RETURN TO A MOMENT':'FIND YOUR WAY IN'}</span><h2>{archive?<>A library of <em>lived moments.</em></>:<>Discover <em>something.</em></>}</h2></div><div className="result-count">{data.total} {archive?'memories':'stories to explore'}</div></div>
        <div className="category-scroll" aria-label="Story categories"><button className={category==='All'?'selected':''} onClick={()=>chooseCategory('All')}>All stories</button>{categories.map((item)=><button key={item} className={category===item?'selected':''} onClick={()=>chooseCategory(item)}>{item}</button>)}</div>
        <div className="explore-controls"><label className="search-box"><Search size={16}/><input value={query} placeholder="Search stories, topics or writers" onChange={(e)=>{setQuery(e.target.value);setPage(1)}}/><kbd>⌘ K</kbd></label><label className="sort-box"><SlidersHorizontal size={15}/><span>Sort</span><select value={sort} onChange={(e)=>setSort(e.target.value)}><option value="latest">Latest</option><option value="trending">Trending</option><option value="oldest">Oldest</option></select></label></div>
        {data.stories.length?<div className="editorial-grid">{data.stories.map((story,index)=><StoryCard key={story.id} story={story} variant={index===0?'lead':index===3?'wide':'standard'} archiveIndex={archive?(page-1)*6+index+1:null} saved={bookmarks.includes(story.slug)} onBookmark={save} onDelete={archive?removeArticle:undefined}/>)}</div>:<div className="empty-state"><span>{archive?'Your first memory is waiting.':'Nothing here yet.'}</span><p>{archive?'Write a story and it will appear in your memories.':'Try another search or category.'}</p>{archive?<Link className="outline-button" to="/write">Start creating ↗</Link>:<button className="outline-button" onClick={()=>{setQuery('');chooseCategory('All')}}>Clear filters</button>}</div>}
        {data.pages>1&&<div className="pagination"><button disabled={page===1} onClick={()=>setPage(page-1)}><ChevronLeft size={16}/> Previous</button><span>Page {page} <i>of</i> {data.pages}</span><button disabled={page===data.pages} onClick={()=>setPage(page+1)}>Next <ChevronRight size={16}/></button></div>}
      </section>
    </div>
  </SiteFrame>;
}
