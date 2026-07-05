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

  // --- Hashing Functions ---
  vec2 hash2(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  // --- Voronoi Noise for Liquid Crystal Cells ---
  float voronoi(vec2 x) {
    vec2 n = floor(x);
    vec2 f = fract(x);
    float F1 = 1.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(i, j);
        vec2 o = hash2(n + g);
        vec2 r = g - f + o;
        float d = dot(r, r);
        F1 = min(F1, d);
      }
    }
    return F1;
  }

  // --- FBM for organic distortion ---
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f*f*(3.0-2.0*f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.0;
      a *= 0.5;
    }
    return v;
  }

  // --- The Main Shader ---
  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / uResolution.y;
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    
    // --- Hypnotic, Slow Motion ---
    float t = uTime * 0.05;

    // --- Domain Warping: The "Flow" ---
    // We use FBM to create a slow, swirling distortion field for the crystals
    vec2 warp = vec2(fbm(p + t), fbm(p + vec2(3.1, 8.7) - t));
    p += warp * 0.2;

    // --- Liquid Crystal Simulation ---
    // The core of the effect: warped Voronoi cells
    float v = voronoi(p * 5.0);
    v = pow(v, 4.0); // Increase contrast to get sharp crystal edges

    // --- Tritanopia Palette & Opto-Chromatic Color ---
    // Base is a deep, dark Prussian Blue
    vec3 baseColor = vec3(0.0, 0.1, 0.2);
    
    // The core energy is a vibrant, electric Cerulean Blue
    vec3 energyColor = vec3(0.1, 0.7, 1.0) * (1.0 - v);
    
    // The edges of the crystals get a shimmering Anodic Gold highlight
    // This is the "opto-chromatic" interference effect
    float edgeThickness = 0.03;
    float edgeIntensity = smoothstep(0.0, edgeThickness, v) * (1.0 - smoothstep(edgeThickness, edgeThickness * 2.0, v));
    vec3 edgeColor = vec3(1.0, 0.7, 0.3) * edgeIntensity * 1.5;
    
    vec3 color = baseColor + energyColor + edgeColor;

    // --- Final Cinematic Polish ---
    // Soft bloom from the most energetic areas
    float bloom = smoothstep(0.1, 0.4, length(energyColor + edgeColor));
    color += vec3(0.1, 0.3, 0.6) * bloom * 0.3;

    // Fine, cinematic film grain
    float grain = (hash(uv * uResolution + uTime) - 0.5) * 0.05;
    color += grain;

    // Subtle vignette to focus the eye
    float d = length(uv - 0.5);
    float vignette = smoothstep(0.7, 0.4, d);
    color *= vignette;
    
    // Final color grade for richness
    color = pow(color, vec3(1.1, 1.0, 1.0));
    color = clamp(color, 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`;

const AerospaceSurface = () => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const { size } = useThree();
  
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2() }
  }), []);

  useFrame((state, delta) => {
    meshRef.current.material.uniforms.uTime.value += delta * 0.4;
    meshRef.current.material.uniforms.uResolution.value.set(size.width, size.height);
  });

  const scale = Math.max(size.width, size.height);

  return (
    <mesh ref={meshRef} scale={[scale, scale, 1]}>
      <planeGeometry args={[2, 2]} />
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
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      background: '#000', 
      overflow: 'hidden',
      position: 'fixed',
      top: 0,
      left: 0
    }}>
      <Canvas 
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 1] }}
        gl={{ 
          antialias: true, 
          powerPreference: "high-performance"
        }}
      >
        <AerospaceSurface />
      </Canvas>
    </div>
  );
}
