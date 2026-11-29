import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import ArrowDown from 'lucide-react/dist/esm/icons/arrow-down.js';
import ArrowUpRight from 'lucide-react/dist/esm/icons/arrow-up-right.js';
import MoveUpRight from 'lucide-react/dist/esm/icons/move-up-right.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SiteFrame } from '../components/SiteShell';

const ideas = [
  { number: '01', name: 'Dharma', title: 'Live with care.', copy: 'Dharma can mean duty, right conduct, and the order that sustains life. Its meaning shifts with tradition and circumstance.', symbol: 'धर्म' },
  { number: '02', name: 'Karma', title: 'Actions matter.', copy: 'Karma describes how actions shape experience and carry consequences. It is a call to act with intention.', symbol: 'कर्म' },
  { number: '03', name: 'Moksha', title: 'Seek freedom.', copy: 'Moksha is liberation from samsara, the cycle of birth and rebirth. Hindu traditions describe this freedom in different ways.', symbol: 'मोक्ष' },
];

gsap.registerPlugin(ScrollTrigger);

export default function HinduismPage() {
  const pageRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!pageRef.current || reducedMotion) return;
    const root = pageRef.current;
    const ctx = gsap.context(() => {
      gsap.fromTo('.explore-hero-copy > *', { y: 22, opacity: 0 }, { y: 0, opacity: 1, stagger: .11, duration: .85, ease: 'power3.out', clearProps: 'all' });
      gsap.fromTo('.explore-hero-image', { clipPath: 'inset(12% 8% 12% 8% round 24px)', scale: 1.035 }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', scale: 1, duration: 1.25, delay: .18, ease: 'power3.inOut' });
      gsap.fromTo('.explore-idea-card', { y: 42, opacity: 0 }, { y: 0, opacity: 1, stagger: .13, duration: .8, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: '.explore-idea-grid', start: 'top 82%', once: true } });
      gsap.fromTo('.explore-shiva-note', { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: '.explore-shiva-note', start: 'top 84%', once: true } });
      gsap.to('.explore-image-light', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.explore-hero-art', start: 'top top', end: 'bottom top', scrub: .6 } });
    }, root);
    return () => ctx.revert();
  }, [reducedMotion]);

  return <SiteFrame>
    <article className="hinduism-page explore-glass" ref={pageRef}>
      <header className="explore-hero">
        <motion.div className="explore-hero-aura" aria-hidden="true" animate={reducedMotion ? undefined : { rotate: 360 }} transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}><i/><i/><i/></motion.div>
        <div className="explore-hero-copy">
          <span className="eyebrow-label"><i className="explore-live-dot"/> A LIVING, DIVERSE TRADITION</span>
          <h1>Many paths.<br/>An <em>unbounded</em><br/>mystery.</h1>
          <p>Hinduism holds many philosophies, practices and ways of worship. Begin with a few ideas, and leave room for the many voices that shape them.</p>
          <a className="explore-begin" href="#ideas">A few ideas to begin with <span><ArrowDown size={15}/></span></a>
        </div>
        <figure className="explore-hero-art">
          <img className="explore-hero-image" src="/images/shiva-meditation-v2.jpg" alt="Shiva in meditation beneath a deep blue cosmic sky" />
          <div className="explore-image-light" aria-hidden="true"/>
          <figcaption><span>STILLNESS / TRANSFORMATION</span><i>THE MANY FACETS OF SHIVA</i></figcaption>
          <span className="explore-art-index" aria-hidden="true">01 <b>—</b> 03</span>
        </figure>
        <div className="explore-hero-foot"><span>SCROLL TO WANDER</span><span>01 — A FEW DOORWAYS</span></div>
      </header>

      <section className="explore-context glass-panel">
        <span className="explore-context-mark" aria-hidden="true">ॐ</span>
        <div><span className="eyebrow-label">MANY PATHS, MANY VOICES</span><h2>No single story<br/>holds it <em>all.</em></h2></div>
        <p>Hinduism is a broad family of traditions with varied philosophies, rituals and ways of worship. This is a small introduction, not a complete account; meanings can differ across communities and lineages.</p>
      </section>

      <section className="hinduism-ideas explore-ideas" id="ideas">
        <div className="hinduism-section-title explore-section-title"><div><span className="eyebrow-label">A FEW IDEAS TO BEGIN WITH</span><h2>Three doorways.<br/><em>Many ways through.</em></h2></div><p>These ideas connect in different ways<br/>across Hindu traditions.</p></div>
        <div className="hinduism-idea-grid explore-idea-grid">{ideas.map((idea)=><motion.article key={idea.number} className="hinduism-idea explore-idea-card" whileHover={reducedMotion ? undefined : { y: -7, borderColor: 'rgba(194,216,227,.35)' }} transition={{ duration: .25 }}><div className="explore-card-top"><span>{idea.number} <i> / </i> 03</span><b aria-hidden="true">{idea.symbol}</b></div><span className="explore-card-name">{idea.name.toUpperCase()}</span><h3>{idea.title}</h3><p>{idea.copy}</p><span className="explore-card-line" aria-hidden="true"/></motion.article>)}</div>
      </section>

      <section className="shiva-traditions explore-shiva-note glass-panel">
        <div className="explore-shiva-symbol" aria-hidden="true"><span/><span/><span/></div>
        <div className="explore-shiva-copy"><span className="eyebrow-label">A NOTE ON SHIVA</span><h2>Stillness.<br/><em>Transformation.</em></h2><p>Shiva is revered in many Hindu traditions, including Shaivism, where devotees worship Shiva as the supreme reality. Stories and images show many facets: the yogi, the householder, and the force of transformation.</p><Link className="text-action" to="/memories">Return to the stories <ArrowUpRight size={14}/></Link></div>
        <MoveUpRight className="explore-note-arrow" size={20} aria-hidden="true"/>
      </section>
      <div className="explore-endnote"><span>AN OPENING, NOT AN ENDING</span><span>SHIV · EXPLORE</span></div>
    </article>
  </SiteFrame>;
}
