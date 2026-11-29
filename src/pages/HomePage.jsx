import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import ArrowDown from 'lucide-react/dist/esm/icons/arrow-down.js';
import ArrowUp from 'lucide-react/dist/esm/icons/arrow-up.js';
import Trishul3D from '../components/Trishul3D';
import '../styles.css';

const sequenceFrames = [
  { src: '/images/shiva-meditation-v2.jpg', alt: 'Shiva in seated meditation' },
  { src: '/images/shiva-awakening.jpg', alt: 'Shiva beginning to awaken from meditation' },
  { src: '/images/shiva-standing.jpg', alt: 'Shiva standing in the Himalayan night' },
  { src: '/images/shiva-dissolve-start.jpg', alt: 'The first luminous particles lift from Shiva' },
  { src: '/images/shiva-dissolve-mid.jpg', alt: 'Shiva dissolving into cosmic particles' },
  { src: '/images/shiva-dissolve-end.jpg', alt: 'The particles fade into the empty Himalayan cosmos' },
];

const heroNotes = [
  { frame: 1, moment: 'Awakening', what: 'Awareness stirs; stillness becomes movement.', idea: 'Awareness', meaning: 'See clearly before you act.' },
  { frame: 2, moment: 'Presence', what: 'Shiva rises, steady within the changing world.', idea: 'Equanimity', meaning: 'Meet change without losing your center.' },
  { frame: 3, moment: 'Release', what: 'The edges of form begin to soften into light.', idea: 'Impermanence', meaning: 'Forms change; the essence remains.' },
  { frame: 4, moment: 'Dissolution', what: 'The figure returns to the vastness around it.', idea: 'Oneness', meaning: 'All life belongs to one whole.' },
];

function TrishulMark() {
  return <svg className="trishul-mark" viewBox="0 0 100 150" aria-hidden="true">
    <defs><linearGradient id="trishul-silver" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f3f6f4"/><stop offset=".45" stopColor="#91adbd"/><stop offset="1" stopColor="#e4c88e"/></linearGradient></defs>
    <g fill="none" stroke="url(#trishul-silver)" strokeLinecap="round" strokeLinejoin="round">
      <path strokeWidth="5" d="M50 143V43"/><path strokeWidth="4.5" d="M50 66C35 58 31 47 34 30c7 8 13 11 16 13M50 66c15-8 19-19 16-36-7 8-13 11-16 13"/>
      <path strokeWidth="4.5" d="M50 43C38 33 43 19 50 7c7 12 12 26 0 36Z"/>
      <path strokeWidth="1.2" opacity=".7" d="M50 72v61M34 37c0 11 4 17 12 22M66 37c0 11-4 17-12 22M50 15c-3 10-4 16 0 23"/>
    </g>
  </svg>;
}

function isShivaSilhouette(x, y) {
  if (y < .2) return x > .43 && x < .58;
  if (y < .3) return x > .37 && x < .64;
  if (y < .42) return (x > .37 && x < .64) || (y > .28 && y < .38 && (x > .28 && x < .42 || x > .59 && x < .73));
  if (y < .57) return x > .39 && x < .63;
  if (y < .7) return x > .37 && x < .65;
  return y < .91 && x > .35 && x < .67;
}

function App() {
  const track = useRef(null);
  const canvas = useRef(null);
  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const progressUiRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [trishulOpen, setTrishulOpen] = useState(false);

  useEffect(() => {
    let frame;
    const snow = Array.from({ length: 95 }, (_, i) => ({ x: (i * 73 % 997) / 997, y: (i * 139 % 991) / 991, size: .4 + (i % 4) * .33, speed: .000035 + (i % 7) * .000008, drift: .000025 + (i % 5) * .00001 }));
    const particles = Array.from({ length: 1450 }, (_, i) => {
      const seed = (n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
      let x, y, attempt = 0;
      do {
        x = .28 + seed(attempt * 2 + 1) * .44; y = .04 + seed(attempt * 2 + 2) * .9; attempt++;
      } while (attempt < 18 && !isShivaSilhouette(x, y));
      return { x, y, dx: (x - .5) * 1.55 + (seed(3) - .5) * .32, dy: (seed(4) - .52) * 1.1, size: .35 + seed(5) * 1.8, phase: seed(6) * 7, hue: seed(7) };
    });
    const update = () => {
      if (!track.current) return;
      const rect = track.current.getBoundingClientRect();
      const total = track.current.offsetHeight - window.innerHeight;
      const p = Math.max(0, Math.min(1, -rect.top / total));
      targetProgressRef.current = p;
    };
    const draw = (time) => {
      if (!canvas.current) return;
      const difference = targetProgressRef.current - progressRef.current;
      progressRef.current = Math.abs(difference) < .0005 ? targetProgressRef.current : progressRef.current + difference * .22;
      if (Math.abs(progressRef.current - progressUiRef.current) > .003) {
        progressUiRef.current = progressRef.current;
        setProgress(progressUiRef.current);
      }
      const el = canvas.current, ctx = el.getContext('2d');
      const dpr = Math.min(window.devicePixelRatio || 1, 1.7);
      const w = el.clientWidth, h = el.clientHeight;
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) { el.width = w * dpr; el.height = h * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const dissolve = Math.max(0, Math.min(1, (progressRef.current - .57) / .28));
      snow.forEach((pt, i) => {
        const x = ((pt.x + Math.sin(time * pt.drift + i) * .018 + 1) % 1) * w;
        const y = ((pt.y + time * pt.speed) % 1) * h;
        ctx.beginPath(); ctx.fillStyle = `rgba(203,222,239,${.12 + (i % 4) * .055})`; ctx.arc(x, y, pt.size, 0, Math.PI * 2); ctx.fill();
      });
      if (dissolve > 0) particles.forEach((pt) => {
        const phase = Math.max(0, Math.min(1, dissolve * 1.25 - pt.phase * .055));
        if (phase <= 0) return;
        const x = pt.x * w + pt.dx * phase * w * .38 + Math.sin(phase * 8 + pt.phase) * 12;
        const y = pt.y * h + pt.dy * phase * h * .42;
        const alpha = Math.max(0, (1 - phase * .55) * dissolve * (1 - dissolve));
        ctx.beginPath(); ctx.fillStyle = pt.hue > .86 ? `rgba(198,169,111,${alpha})` : `rgba(185,220,255,${alpha})`;
        ctx.shadowBlur = pt.size * 5; ctx.shadowColor = 'rgba(112,174,255,.8)'; ctx.arc(x, y, pt.size * (1 - phase * .45), 0, Math.PI * 2); ctx.fill();
      });
      frame = requestAnimationFrame(draw);
    };
    const onScroll = () => update();
    update(); frame = requestAnimationFrame(draw); window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);

  const fade = (p, a, b) => p <= a ? 0 : p >= b ? 1 : (p - a) / (b - a);
  const framePosition = progress * (sequenceFrames.length - 1);
  const frameIndex = Math.min(Math.floor(framePosition), sequenceFrames.length - 1);
  const frameT = framePosition - frameIndex;
  const easedFrameT = frameT * frameT * (3 - 2 * frameT);
  const frameOpacities = sequenceFrames.map((_, i) => i === frameIndex ? 1 - easedFrameT : i === frameIndex + 1 ? easedFrameT : 0);
  const openingCopyOpacity = 1 - fade(progress, .10, .18);
  const firstFrameOpacity = frameOpacities[0];
  const middleFrameOpacity = Math.max(...frameOpacities.slice(1, -1));
  const trishulPresence = Math.min(1, firstFrameOpacity + middleFrameOpacity);
  const trishulPlacement = trishulPresence > 0 ? middleFrameOpacity / trishulPresence : 1;
  const canUseTrishul = middleFrameOpacity > .04;
  const finalFrameOpacity = frameOpacities[sequenceFrames.length - 1];

  useEffect(() => {
    if (middleFrameOpacity < .03) setTrishulOpen(false);
  }, [middleFrameOpacity]);

  return <>
    <main id="home">
      <section className="cinema-track" ref={track} aria-label="Cinematic introduction">
        <div className="cinema-sticky">
          <div className="visual-base">{sequenceFrames.map((frame, i) => <img key={frame.src} className={`shiva sequence-frame ${i === 0 ? 'shiva-seated' : ''}`} style={{ opacity: frameOpacities[i], transform: `scale(${1.04 + progress * .035}) translateY(${progress * -1.4}%)` }} src={frame.src} alt={frame.alt} loading={i === 0 ? 'eager' : 'lazy'} />)}<div className="wind wind-one"/><div className="wind wind-two"/><div className="visual-vignette"/><div className="visual-grain"/><canvas ref={canvas} className="particle-canvas"/></div>
          <div className="hero-copy" style={{ opacity: openingCopyOpacity, pointerEvents: openingCopyOpacity < .1 ? 'none' : 'auto' }}><h1>The eternal<br/><em>within.</em></h1><span className="round-link" aria-label="Begin the journey"><ArrowDown size={17}/></span></div>
          <div className="hero-notes" aria-label="The meaning of each moment">
            {heroNotes.map((note) => {
              const noteOpacity = frameOpacities[note.frame];
              return <div className="hero-note" key={note.frame} style={{ opacity: noteOpacity, visibility: noteOpacity > .02 ? 'visible' : 'hidden' }}>
                <div className="hero-note-side hero-note-left"><span>WHAT IT IS</span><h2>{note.moment}</h2><p>{note.what}</p></div>
                <div className="hero-note-side hero-note-right"><span>A SHIVA IDEA</span><h2>{note.idea}</h2><p>{note.meaning}</p></div>
              </div>;
            })}
          </div>
          <AnimatePresence>
            {trishulOpen && middleFrameOpacity > .03 && <motion.button className="hero-trishul-backdrop" aria-label="Close trident navigation" onClick={() => setTrishulOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .35 }} />}
          </AnimatePresence>
          <motion.div className={`hero-trishul-nav ${trishulOpen ? 'is-open' : ''}`} style={{ opacity: trishulPresence, pointerEvents: canUseTrishul ? 'auto' : 'none', left: trishulOpen ? '50%' : `${86 - 36 * trishulPlacement}%`, top: trishulOpen ? '50%' : 'auto', bottom: trishulOpen ? 'auto' : `calc(${40 * (1 - trishulPlacement)}% + ${90 * trishulPlacement}px)`, transform: trishulOpen ? 'translate(-50%,-50%)' : 'translateX(-50%)' }} aria-hidden={!canUseTrishul}>
            <div className={`trishul-stage ${trishulOpen ? 'is-open' : ''}`} style={!trishulOpen ? { transform: `scale(${2.05 - 1.05 * trishulPlacement})` } : undefined}>
              <Trishul3D open={trishulOpen}/>
              <button className="trishul-toggle" disabled={!canUseTrishul} onClick={() => setTrishulOpen((open) => !open)} aria-label={trishulOpen ? 'Close trident navigation' : 'Open trident navigation'} aria-expanded={trishulOpen}>
                {!trishulOpen && <TrishulMark/>}
                {canUseTrishul && <span>{trishulOpen ? 'CLOSE' : 'TOUCH THE TRISHUL'}</span>}
              </button>
            </div>
            <AnimatePresence>
              {trishulOpen && <motion.nav className="trishul-options" aria-label="Choose a path" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: .35, delay: .12 }}>
                <Link to="/memories"><span>01</span>Memories<i>↗</i></Link>
                <Link to="/write"><span>02</span>Creation<i>↗</i></Link>
                <Link to="/explore"><span>03</span>Explore<i>↗</i></Link>
                <Link to="/dashboard"><span>04</span>Dashboard<i>↗</i></Link>
              </motion.nav>}
            </AnimatePresence>
          </motion.div>
          <button className="hero-return" style={{ opacity: finalFrameOpacity, pointerEvents: finalFrameOpacity > .12 ? 'auto' : 'none', visibility: finalFrameOpacity > .02 ? 'visible' : 'hidden' }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="The end is the beginning. Return to the top.">
            <span>The end is the<br/><em>beginning.</em></span><i><ArrowUp size={16}/></i>
          </button>
          <div className="progress-rail"><div style={{ transform: `scaleY(${progress})` }}/></div>
        </div>
      </section>
    </main>
  </>;
}

export default App;
