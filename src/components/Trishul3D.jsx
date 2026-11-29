import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';

const makeTube = (points, radius) => {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  return new THREE.TubeGeometry(curve, 36, radius, 10, false);
};

function ProngTip({ at, direction, material }) {
  const quaternion = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...direction).normalize()), [direction]);
  return <mesh position={at} quaternion={quaternion} material={material}>
    <coneGeometry args={[0.048, 0.2, 12]} />
  </mesh>;
}

function TrishulModel({ open }) {
  const group = useRef(null);
  const shaftMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#a9c3d2', metalness: .88, roughness: .2, clearcoat: .8, clearcoatRoughness: .16 }), []);
  const edgeMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#d8e4e8', metalness: .9, roughness: .17, clearcoat: 1 }), []);
  const curves = useMemo(() => [
    makeTube([[0, .45, 0], [0, .73, 0], [0, 1.02, 0], [0, 1.2, 0]], .045),
    makeTube([[-.06, .5, 0], [-.16, .68, 0], [-.3, .76, 0], [-.34, .98, 0]], .04),
    makeTube([[.06, .5, 0], [.16, .68, 0], [.3, .76, 0], [.34, .98, 0]], .04),
  ], []);
  useFrame((_, delta) => {
    if (!group.current) return;
    const aimScale = open ? 1 : .001;
    const nextScale = THREE.MathUtils.damp(group.current.scale.x, aimScale, open ? 5.5 : 12, delta);
    group.current.scale.setScalar(nextScale);
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, open ? -.34 : .22, 5, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, open ? -.06 : 0, 5, delta);
  });
  return <group ref={group} scale={.001}>
    <mesh position={[0, -.19, 0]} material={shaftMaterial} castShadow>
      <cylinderGeometry args={[.035, .05, 1.43, 16]} />
    </mesh>
    <mesh position={[0, -.3, 0]} material={edgeMaterial} castShadow><torusGeometry args={[.09, .018, 10, 28]} /></mesh>
    <mesh position={[0, -.43, 0]} material={shaftMaterial}><torusGeometry args={[.07, .012, 8, 24]} /></mesh>
    {curves.map((geometry, index) => <mesh key={index} geometry={geometry} material={edgeMaterial} castShadow />)}
    <ProngTip at={[0, 1.19, 0]} direction={[0, 1, 0]} material={edgeMaterial}/>
    <ProngTip at={[-.34, .98, 0]} direction={[-.12, 1, 0]} material={edgeMaterial}/>
    <ProngTip at={[.34, .98, 0]} direction={[.12, 1, 0]} material={edgeMaterial}/>
  </group>;
}

export default function Trishul3D({ open }) {
  return <Canvas aria-hidden="true" dpr={[1, 1.5]} camera={{ position: [0, .12, 4.2], fov: 34 }} gl={{ alpha: true, antialias: true }}>
    <ambientLight intensity={.7}/>
    <directionalLight position={[-3, 4, 4]} intensity={2.4} color="#e4f2ff"/>
    <pointLight position={[2, -.4, 2]} intensity={1.6} color="#8fb9db"/>
    <pointLight position={[-2, 1, -1]} intensity={1.8} color="#d2b67e"/>
    <TrishulModel open={open}/>
  </Canvas>;
}
