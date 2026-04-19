import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Stars, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'framer-motion';

// Component for glowing neon light streaks
const NeonStreaks = ({ count = 6 }) => {
  const streaks = useMemo(() => {
    return new Array(count).fill(0).map(() => ({
      position: [
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 10 - 5
      ],
      rotation: [
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        0
      ],
      scale: Math.random() * 5 + 5,
      speed: Math.random() * 0.2 + 0.1,
      color: Math.random() > 0.5 ? '#22d3ee' : '#818cf8', // Cyan or Indigo
    }));
  }, [count]);

  return (
    <>
      {streaks.map((s, i) => (
        <Streak key={i} {...s} />
      ))}
    </>
  );
};

const Streak = ({ position, rotation, scale, speed, color }) => {
  const mesh = useRef();
  
  useFrame((state) => {
    if (mesh.current) {
      mesh.current.position.y += Math.sin(state.clock.getElapsedTime() * speed) * 0.01;
      mesh.current.rotation.z += 0.001;
    }
  });

  return (
    <mesh ref={mesh} position={position} rotation={rotation}>
      <cylinderGeometry args={[0.02, 0.02, scale, 8]} />
      <meshStandardMaterial 
        color={color} 
        emissive={color} 
        emissiveIntensity={2} 
        transparent 
        opacity={0.6} 
      />
    </mesh>
  );
};

// Component for the animated deep background waves/glow
const BackgroundGlow = () => {
  return (
    <motion.div
      className="fixed inset-0 z-0 pointer-events-none"
      initial={{ opacity: 0.8 }}
      animate={{ 
        opacity: [0.7, 0.9, 0.7],
        scale: [1, 1.05, 1],
      }}
      transition={{ 
        duration: 15, 
        repeat: Infinity, 
        ease: "easeInOut" 
      }}
      style={{
        background: 'radial-gradient(circle at 50% 50%, #1e1b4b 0%, #020617 70%, #000 100%)',
        zIndex: -2,
      }}
    />
  );
};

// Main Scene
const CinematicBackground = () => {
  return (
    <>
      <BackgroundGlow />
      
      {/* 
          Glassmorphism Overlay - Removed as it was causing excessive blur (fog)
          The cards now have their own localized blurs.
      */}

      <Canvas
        camera={{ position: [0, 0, 10], fov: 60 }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: -1, // Behind everything
          pointerEvents: 'none',
          background: 'transparent'
        }}
      >
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#06b6d4" />
        <pointLight position={[-10, -10, -5]} intensity={0.5} color="#4f46e5" />
        
        {/* Subtle floating particles */}
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <Sparkles count={80} scale={20} size={3} speed={0.5} color="#22d3ee" opacity={0.4} />
        
        {/* Neon Light Streaks - increased count and scale */}
        <NeonStreaks count={16} />
        
        {/* Decorative Floating Spheres for Depth */}
        <Float speed={2} rotationIntensity={1} floatIntensity={2}>
          <mesh position={[4, -3, -5]}>
            <sphereGeometry args={[1.5, 32, 32]} />
            <meshStandardMaterial color="#1e1b4b" emissive="#1e1b4b" emissiveIntensity={0.5} transparent opacity={0.5} />
          </mesh>
        </Float>
        
        <Float speed={3} rotationIntensity={0.5} floatIntensity={1.5}>
          <mesh position={[-5, 4, -8]}>
            <sphereGeometry args={[2, 32, 32]} />
            <meshStandardMaterial color="#0c4a6e" emissive="#0c4a6e" emissiveIntensity={0.3} transparent opacity={0.4} />
          </mesh>
        </Float>

        {/* Dynamic Light Pulsing */}
        <PulseLight />
      </Canvas>
    </>
  );
};

const PulseLight = () => {
  const light = useRef();
  useFrame((state) => {
    if (light.current) {
      light.current.intensity = 1.5 + Math.sin(state.clock.getElapsedTime() * 0.5) * 0.5;
    }
  });
  return <pointLight ref={light} position={[0, 0, 2]} color="#6366f1" />;
};

export default CinematicBackground;
