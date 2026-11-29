import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function makeBeadGeometry() {
  const geometry=new THREE.SphereGeometry(1,144,112);
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const theta=Math.acos(Math.max(-1,Math.min(1,y)));
    const phi=Math.atan2(z,x);
    const ribs=Math.cos(phi*5+.16*Math.sin(theta*2.5));
    const facets=Math.cos(phi*10+.4*Math.sin(theta*4));
    const micro=Math.sin(phi*31+Math.sin(theta*13))*Math.sin(theta*7);
    const r=.91+.075*ribs*Math.pow(Math.sin(theta),.48)+.012*facets*Math.sin(theta)+.004*micro;
    p.setXYZ(i,x*r,y*r*1.18,z*r);
  }
  geometry.computeVertexNormals();
  return geometry;
}
function makeBeadTexture(){
  const size=1024,canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#61321d';ctx.fillRect(0,0,size,size);
  const grad=ctx.createRadialGradient(320,230,40,520,490,710);grad.addColorStop(0,'rgba(193,127,70,.62)');grad.addColorStop(.4,'rgba(120,66,37,.3)');grad.addColorStop(1,'rgba(20,10,7,.82)');ctx.fillStyle=grad;ctx.fillRect(0,0,size,size);
  let seed=173;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<7600;i++){
    const x=random()*size,y=random()*size,r=.35+random()*2.4,light=random()>.56;
    ctx.fillStyle=light?`rgba(231,174,111,${.025+random()*.12})`:`rgba(15,7,5,${.04+random()*.19})`;
    ctx.beginPath();ctx.ellipse(x,y,r,r*(1.1+random()*1.8),random()*Math.PI,0,Math.PI*2);ctx.fill();
  }
  for(let i=0;i<5;i++){
    const x=i*size/5+size/10+Math.sin(i*3)*14;
    ctx.lineCap='round';ctx.strokeStyle='rgba(22,10,7,.38)';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(x-3,-20);ctx.bezierCurveTo(x+36,240,x-34,680,x+4,size+20);ctx.stroke();
    ctx.strokeStyle='rgba(225,166,100,.19)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-11,-20);ctx.bezierCurveTo(x+20,240,x-49,680,x-5,size+20);ctx.stroke();
  }
  for(let i=0;i<130;i++){
    const x=random()*size,y=random()*size,r=1+random()*5;
    ctx.fillStyle='rgba(18,8,5,.28)';ctx.beginPath();ctx.ellipse(x,y,r*1.45,r,random()*Math.PI,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='rgba(221,164,103,.18)';ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(x-r*.22,y-r*.2,r,r*.66,random()*Math.PI,Math.PI*1.05,Math.PI*1.8);ctx.stroke();
  }
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.anisotropy=12;texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;return texture;
}
function Bead({rotationTarget}){
  const mesh=useRef();
  const geometry=useMemo(makeBeadGeometry,[]);
  const texture=useMemo(makeBeadTexture,[]);
  const material=useMemo(()=>new THREE.MeshPhysicalMaterial({map:texture,color:'#fff3e5',roughness:.62,metalness:.015,bumpMap:texture,bumpScale:.15,clearcoat:.22,clearcoatRoughness:.58,sheen:.22,sheenColor:new THREE.Color('#b56f43')}),[texture]);
  useFrame((_,delta)=>{if(mesh.current){mesh.current.rotation.y=THREE.MathUtils.damp(mesh.current.rotation.y,rotationTarget.current,10,delta);mesh.current.rotation.x=THREE.MathUtils.damp(mesh.current.rotation.x,.1+Math.sin(rotationTarget.current*.22)*.08,7,delta);}});
  return <mesh ref={mesh} geometry={geometry} material={material} scale={1.1} castShadow receiveShadow/>;
}

export function useRudrakshaScroll(scrollRef){
  const rotationTarget=useRef(0);
  useEffect(()=>{
    if(!scrollRef.current)return;
    const trigger=ScrollTrigger.create({trigger:scrollRef.current,start:'top top',end:'bottom bottom',invalidateOnRefresh:true,onUpdate:(self)=>{rotationTarget.current=self.progress*Math.PI*3.5;}});
    return()=>trigger.kill();
  },[scrollRef]);
  return rotationTarget;
}

export default function Rudraksha({rotationTarget}){
  return <div className="rudraksha-stage" aria-label="A rudraksha bead whose rotation follows page scroll"><Canvas dpr={[1,2]} camera={{position:[0,0,4.65],fov:35}} gl={{alpha:true,antialias:true,powerPreference:'high-performance'}}>
    <ambientLight intensity={1.05}/><directionalLight position={[-3,4,4]} intensity={2.15} color="#f5d7ac"/><directionalLight position={[3,1,-2]} intensity={.75} color="#719fc1"/><pointLight position={[3,-1,2]} intensity={1.2} color="#a5c9df"/><pointLight position={[-2,-1,2]} intensity={.55} color="#d29a63"/>
    <Suspense fallback={null}><Bead rotationTarget={rotationTarget}/></Suspense>
  </Canvas><span className="rudraksha-caption">ROTATES WITH YOUR JOURNEY</span></div>;
}
