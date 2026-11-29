import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

export function SiteFrame({children,wide=false}) {
  return <div className="site-frame"><main className={`site-main ${wide?'is-wide':''}`}>{children}</main><footer className="site-footer"><Link className="site-brand" to="/"><span>HOME</span></Link><span>THE ETERNAL WITHIN</span><span>Stories belong to everyone.</span></footer></div>;
}

export function PageIntro({eyebrow,title,description,children}) {
  return <div className="page-intro"><span className="eyebrow-label">{eyebrow}</span><div className="page-intro-row"><div><h1>{title}</h1>{description&&<p>{description}</p>}</div>{children}</div></div>;
}

export function Modal({children,onClose,label='Dialog'}) {
  return <motion.div className="modal-backdrop" role="presentation" onMouseDown={(e)=>e.target===e.currentTarget&&onClose()} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
    <motion.section className="modal-card" role="dialog" aria-modal="true" aria-label={label} initial={{opacity:0,y:16,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:10,scale:.98}} transition={{duration:.2}}>{children}</motion.section>
  </motion.div>;
}
