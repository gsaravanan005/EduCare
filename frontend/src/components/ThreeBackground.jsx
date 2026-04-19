import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Text } from '@react-three/drei';
import * as THREE from 'three';

// 1. A 3D Animated Atom Model (Science/Physics)
function Atom({ position, scale = 1.8 }) {
  const group = useRef();
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = state.clock.getElapsedTime() * 0.2;
      group.current.rotation.z = state.clock.getElapsedTime() * 0.1;
    }
  });

  return (
    <group ref={group} position={position} scale={scale}>
      <mesh>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={0.6} />
      </mesh>
      <ElectronOrbit rotation={[0, 0, 0]} color="#3b82f6" speed={2} />
      <ElectronOrbit rotation={[Math.PI / 3, 0, 0]} color="#0ea5e9" speed={2.5} />
      <ElectronOrbit rotation={[-Math.PI / 3, 0, 0]} color="#8b5cf6" speed={1.5} />
    </group>
  );
}

function ElectronOrbit({ rotation, color, speed }) {
  const electronRef = useRef();
  useFrame((state) => {
    if (electronRef.current) {
      const t = state.clock.getElapsedTime() * speed;
      electronRef.current.position.set(Math.cos(t) * 2, Math.sin(t) * 2, 0);
    }
  });

  return (
    <group rotation={rotation}>
      <mesh>
        <torusGeometry args={[2, 0.02, 32, 100]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} />
      </mesh>
      <mesh ref={electronRef}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
}

// 2. A 3D Book (Literature/History)
function Book({ position, rotation, color, scale = 1 }) {
  return (
    <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
      <group position={position} rotation={rotation} scale={scale}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2, 2.7, 0.4]} />
          <meshStandardMaterial color={color} roughness={0.6} metalness={0.1} />
        </mesh>
        <mesh position={[0.08, 0, 0]}>
          <boxGeometry args={[1.9, 2.6, 0.36]} />
          <meshStandardMaterial color="#f1f5f9" roughness={1} />
        </mesh>
      </group>
    </Float>
  );
}

// 3. A 3D Globe/Polygons (Geography/Geometry)
function GeographyGlobe({ position, scale = 1.5, color }) {
  const globe = useRef();
  useFrame((state) => {
    if (globe.current) {
      globe.current.rotation.y = state.clock.getElapsedTime() * 0.15;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1.5}>
      <group position={position} scale={scale} ref={globe}>
        <mesh>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color="#0f172a" transparent opacity={0.7} />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.01, 16, 16]} />
          <meshBasicMaterial color={color} wireframe />
        </mesh>
      </group>
    </Float>
  );
}

// 4. Abstract Geometry (Math)
function PlatonicSolid({ position, scale = 1, color }) {
  const mesh = useRef();
  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.x = state.clock.getElapsedTime() * 0.2;
      mesh.current.rotation.y = state.clock.getElapsedTime() * 0.3;
    }
  });
  return (
    <Float speed={2} rotationIntensity={2} floatIntensity={2}>
      <mesh ref={mesh} position={position} scale={scale}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.7} wireframe />
      </mesh>
    </Float>
  );
}

// 5. DNA Helix (Biology)
function DNAHelix({ position, scale = 1 }) {
  const dna = useRef();
  useFrame((state) => {
    if (dna.current) {
      dna.current.rotation.y = state.clock.getElapsedTime() * 0.8;
      dna.current.position.y = position[1] + Math.sin(state.clock.getElapsedTime() * 1.5) * 0.5;
    }
  });

  const pairs = useMemo(() => {
    let arr = [];
    for (let i = 0; i < 15; i++) {
      const y = (i - 7.5) * 0.3;
      const angle = i * 0.4;
      arr.push({ y, angle });
    }
    return arr;
  }, []);

  return (
    <group ref={dna} position={position} scale={scale}>
      {pairs.map((p, i) => (
        <group key={i} position={[0, p.y, 0]}>
          <mesh position={[Math.cos(p.angle), 0, Math.sin(p.angle)]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color="#10b981" />
          </mesh>
          <mesh position={[-Math.cos(p.angle), 0, -Math.sin(p.angle)]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color="#3b82f6" />
          </mesh>
          {/* Connection line */}
          <mesh rotation={[0, -p.angle, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 2]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// 6. Floating Educational Text/Formulas
function FloatingText({ text, position, rotation, color, scale = 1, speed = 1.5 }) {
  return (
    <Float speed={speed} rotationIntensity={1} floatIntensity={1.5}>
      <Text
        position={position}
        rotation={rotation}
        fontSize={scale}
        color={color}
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
        fillOpacity={0.8}
        outlineWidth={0.01}
        outlineColor="#ffffff"
      >
        {text}
      </Text>
    </Float>
  );
}

function DenseEducationWorld() {
  return (
    <>
      {/* 1. Science/Physics */}
      <Atom position={[3.5, 2.5, -6]} scale={1.2} />
      
      {/* 2. Literature/Books */}
      <Book position={[-5, 3.5, -4]} rotation={[0.4, 0.6, 0.2]} color="#1d4ed8" scale={0.7} /> 
      <Book position={[6, -2, -5]} rotation={[-0.2, -0.5, 0.1]} color="#be123c" scale={1} /> 
      <Book position={[-6, -3, -3]} rotation={[0.5, -0.4, -0.2]} color="#047857" scale={0.8} /> 
      <Book position={[0, -4.5, -2]} rotation={[-0.3, 0.1, -0.4]} color="#d97706" scale={0.6} /> 

      {/* 3. Geography */}
      <GeographyGlobe position={[-3, -1, -5]} scale={1.8} color="#06b6d4" />

      {/* 4. Biology */}
      <DNAHelix position={[5, 1, -3]} scale={0.8} />

      {/* 5. Geometry/Math Props */}
      <PlatonicSolid position={[0, 4, -5]} scale={1.5} color="#ec4899" />
      <PlatonicSolid position={[-4, -4, -6]} scale={1.2} color="#a855f7" />

      {/* 6. Texts, Math, and Formulas */}
      {/* Math/Calculus */}
      <FloatingText text="E = mc^2" position={[0, 1.5, -3]} rotation={[0, 0.2, 0]} color="#fcd34d" scale={1.2} speed={2} />
      <FloatingText text="PI = 3.14159..." position={[3, -4, -4]} rotation={[0, -0.2, 0.1]} color="#f9a8d4" scale={0.8} speed={1.5} />
      <FloatingText text="calc: x^2" position={[-2, 3, -2]} rotation={[0, -0.1, 0.2]} color="#93c5fd" scale={1.2} speed={1.8} />
      <FloatingText text="SUM (n=1 to inf)" position={[5, 4, -4]} rotation={[0.1, -0.3, 0.1]} color="#fca5a5" scale={0.9} speed={1.2} />
      <FloatingText text="a^2 + b^2 = c^2" position={[-4, 1.5, -2]} rotation={[0, 0.3, -0.1]} color="#86efac" scale={0.8} speed={1.6} />

      {/* Chemistry */}
      <FloatingText text="H2O / CO2" position={[1, -2, -4]} rotation={[0.1, 0, -0.1]} color="#c4b5fd" scale={1} speed={1.2} />
      <FloatingText text="O3 / CH4" position={[-2, -5, -4]} rotation={[0, 0, 0]} color="#67e8f9" scale={1} speed={2} />

      {/* Code/Logic */}
      <FloatingText text="{ ...code }" position={[-6, 1, -5]} rotation={[0, 0.5, 0]} color="#fb923c" scale={1.1} speed={2.2} />
    </>
  );
}

function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 10], fov: 55 }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -2,
        // Premium dark academic background
        background: 'linear-gradient(135deg, #020617 0%, #1e1b4b 50%, #0f172a 100%)',
        pointerEvents: 'none'
      }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[10, 10, 8]} intensity={1.5} />
      <directionalLight position={[-10, -10, -8]} intensity={0.8} color="#a78bfa" />
      <pointLight position={[0, 0, 5]} intensity={0.5} color="#ffffff" />
      
      <DenseEducationWorld />
    </Canvas>
  );
}

export default Scene;
