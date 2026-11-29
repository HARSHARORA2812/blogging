import React,{useMemo,useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import ArrowUpRight from 'lucide-react/dist/esm/icons/arrow-up-right.js';
import Globe from 'lucide-react/dist/esm/icons/globe.js';
import Instagram from 'lucide-react/dist/esm/icons/instagram.js';
import PenLine from 'lucide-react/dist/esm/icons/pen-line.js';
import UserPlus from 'lucide-react/dist/esm/icons/user-plus.js';
import UserRoundCheck from 'lucide-react/dist/esm/icons/user-round-check.js';
import {getCurrentUser,getStories,getSaved,toggleSaved,seedStories} from '../data/service';
import {PageIntro,SiteFrame} from '../components/SiteShell';
import StoryCard from '../components/StoryCard';

export default function ProfilePage(){
 const {handle}=useParams();const current=getCurrentUser();const author=useMemo(()=>{if(!handle||handle==='me'||handle===current?.handle)return current||{name:'Guest Writer',handle:'guest',avatar:'G',bio:'A curious mind, collecting stories.'};return seedStories.find((s)=>s.author.handle===handle)?.author||{name:handle.replace(/[-_]/g,' ').replace(/\b\w/g,(c)=>c.toUpperCase()),handle,avatar:handle[0]?.toUpperCase(),bio:'Writer, observer, and collector of small details.'}},[handle,current]);
 const [following,setFollowing]=useState(getSaved('shiv:follows').includes(author.handle));const stories=getStories({status:'published'}).filter((story)=>story.author.handle===author.handle);const toggleFollow=()=>{toggleSaved('shiv:follows',author.handle);setFollowing(!following)};
 return <SiteFrame><div className="profile-page"><div className="profile-cover"><div className="profile-avatar">{author.avatar||author.name?.[0]}</div><span>SHIV CONTRIBUTOR</span></div><div className="profile-head"><div><span className="eyebrow-label">WRITER PROFILE</span><h1>{author.name}</h1><p>{author.bio||'A curious mind, collecting stories.'}</p><div className="profile-socials">{author.website&&<a href={author.website}><Globe size={14}/> Website <ArrowUpRight size={12}/></a>}<a href={`https://instagram.com/${author.handle}`}><Instagram size={14}/> Instagram <ArrowUpRight size={12}/></a></div></div><div className="profile-buttons"><button className={`outline-button ${following?'is-following':''}`} onClick={toggleFollow}>{following?<UserRoundCheck size={15}/>:<UserPlus size={15}/>} {following?'Following':'Follow'}</button>{current?.handle===author.handle&&<Link to="/dashboard" className="outline-button"><PenLine size={15}/> Edit profile</Link>}</div></div>
  <div className="profile-stats"><span><strong>{stories.length}</strong> stories</span><span><strong>{following?'1,204':'1,203'}</strong> followers</span><span><strong>34</strong> following</span></div><section className="profile-stories"><div className="section-heading"><div><span className="eyebrow-label">RECENT WRITING</span><h2>Stories by <em>{author.name.split(' ')[0]}.</em></h2></div></div>{stories.length?<div className="related-grid">{stories.map((story)=><StoryCard key={story.slug} story={story}/>)}</div>:<div className="empty-state"><span>No published stories yet.</span><p>When {author.name.split(' ')[0]} shares something, it will appear here.</p></div>}</section></div></SiteFrame>;
}
