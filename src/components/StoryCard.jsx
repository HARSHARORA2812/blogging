import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ArrowUpRight from 'lucide-react/dist/esm/icons/arrow-up-right.js';
import Bookmark from 'lucide-react/dist/esm/icons/bookmark.js';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js';

export default function StoryCard({story,variant='standard',saved=false,onBookmark,onDelete,archiveIndex}) {
  return <motion.article className={`story-card story-card-${variant}`} layout initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} whileHover={{y:-3}} transition={{duration:.24}}>
    <Link to={`/article/${story.slug}`} className="story-cover" style={{backgroundImage:`linear-gradient(180deg,transparent 46%,rgba(5,10,15,.35)),url("${story.image}")`}} aria-label={`Read ${story.title}`}>
      {archiveIndex&&<span className="archive-cover-index" aria-hidden="true"><i>MEMORY</i><b>{archiveIndex.toString().padStart(2,'0')}</b></span>}
      <span className="cover-category">{story.category}</span><span className="cover-open"><ArrowUpRight size={16}/></span>
    </Link>
    <div className="story-card-body"><div className="story-card-meta"><span>{new Date(story.publishedAt).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</span><span>{story.readingTime} min read</span></div>
      <h3><Link to={`/article/${story.slug}`}>{story.title}</Link></h3><p>{story.excerpt}</p>
      <div className="story-card-footer"><Link to={`/author/${story.author?.handle||'writer'}`} className="author-mini"><span>{story.author?.avatar||story.author?.name?.[0]||'W'}</span>{story.author?.name||'Guest Writer'}</Link><div className="story-card-actions">{onDelete&&<button className="icon-button story-delete-button" onClick={()=>onDelete(story.slug)} aria-label={`Delete ${story.title}`} title="Delete article"><Trash2 size={14}/></button>}{onBookmark&&<button className={`icon-button ${saved?'is-active':''}`} onClick={()=>onBookmark(story.slug)} aria-label={saved?'Remove bookmark':'Bookmark story'}><Bookmark size={15} fill={saved?'currentColor':'none'}/></button>}</div></div>
    </div>
  </motion.article>;
}
