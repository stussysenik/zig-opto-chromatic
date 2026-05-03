import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform vec2 uResolution;
  varying vec2 vUv;

  // Opto-chromatic Aerospace Palette
  vec3 palette(float t) {
    vec3 a = vec3(0.1, 0.1, 0.2); // Deep base
    vec3 b = vec3(0.4, 0.2, 0.6); // Violet shift
    vec3 c = vec3(0.2, 0.4, 0.8); // Blue shift
    vec3 d = vec3(0.8, 0.7, 0.3); // Gold peak
    
    // Linear interpolation through the aerospace spectrum
    if (t < 0.33) return mix(a, b, t / 0.33);
    if (t < 0.66) return mix(b, c, (t - 0.33) / 0.33);
    return mix(c, d, (t - 0.66) / 0.34);
  }

  float hash(float n) { return fract(sin(n) * 43758.5453123); }
  
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f*f*(3.0-2.0*f);
    float n = i.x + i.y*57.0;
    return mix(mix(hash(n+0.0), hash(n+1.0), f.x),
               mix(hash(n+57.0), hash(n+58.0), f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.2;
    
    // Complex field motion
    vec2 q = vec2(fbm(uv + t), fbm(uv + vec2(1.0)));
    vec2 r = vec2(fbm(uv + q + vec2(1.7, 9.2) + 0.15 * t), fbm(uv + q + vec2(8.3, 2.8) + 0.126 * t));
    float f = fbm(uv + r);
    
    // Thin-film interference simulation
    float interference = sin(f * 10.0 + t * 2.0) * 0.5 + 0.5;
    vec3 color = palette(clamp(f + interference * 0.3, 0.0, 1.0));
    
    // Aero-dynamic vignetting
    float dist = distance(uv, vec2(0.5));
    color *= 1.2 - dist * 1.5;
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

const AerospaceSurface = () => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const { viewport } = useThree();
  
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2() }
  }), []);

  useFrame((state) => {
    meshRef.current.material.uniforms.uTime.value = state.clock.getElapsedTime();
    meshRef.current.material.uniforms.uResolution.value.set(viewport.width, viewport.height);
  });

  return (
    <mesh ref={meshRef} scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  );
};

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <Canvas camera={{ position: [0, 0, 1] }}>
        <AerospaceSurface />
      </Canvas>
      
      <div style={{
        position: 'absolute',
        top: '40px',
        left: '40px',
        pointerEvents: 'none',
        textTransform: 'uppercase',
        letterSpacing: '0.2em'
      }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 900, margin: 0 }}>Opto-Chromatic</h1>
        <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>Aerospace Color Showcase // Zig + Bun + GLSL</p>
      </div>

      <div style={{
        position: 'absolute',
        bottom: '40px',
        right: '40px',
        textAlign: 'right'
      }}>
        <div style={{ fontSize: '0.7rem', opacity: 0.4 }}>
          RENDERED ARTIFACTS: <br />
          <a href="/showcase.mp4" style={{ color: 'inherit' }}>showcase.mp4</a> | 
          <a href="/showcase.gif" style={{ color: 'inherit' }}> showcase.gif</a>
        </div>
      </div>
    </div>
  );
}
