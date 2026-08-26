import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Float } from '@react-three/drei';
import { useScroll } from 'framer-motion';

function PopIn({ delay = 0, duration = 1.4, children }) {
  const ref = useRef();
  const t = useRef(0);

  useFrame((_, delta) => {
    if (!ref.current) return;
    t.current += delta;
    const p = Math.min(Math.max((t.current - delay) / duration, 0), 1);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const eased = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
    ref.current.scale.setScalar(Math.max(eased, 0.0001));
  });

  return <group ref={ref} scale={0.0001}>{children}</group>;
}

function ScrollRig({ children }) {
  const group = useRef();
  const { scrollYProgress } = useScroll();

  useFrame(() => {
    const p = scrollYProgress.get();
    group.current.rotation.y = p * Math.PI * 1.5;
    group.current.position.y = p * 2.5;
  });

  return <group ref={group}>{children}</group>;
}

function Scene() {
  return (
    <ScrollRig>
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 5, 5]} intensity={1.5} color="#FAF6ED" />
      <directionalLight position={[-5, -5, -2]} intensity={0.8} color="#D98364" />

      <PopIn delay={0.2} duration={1.6}>
        <Float speed={1} rotationIntensity={0.3} floatIntensity={0.4}>
          <Sphere args={[1, 128, 128]} scale={[1.3, 1.9, 1.3]} position={[0, 2.0, -3]}>
            <MeshDistortMaterial color="#E8C374" distort={0.3} speed={1.5} roughness={0.2} metalness={0.1} />
          </Sphere>
        </Float>
      </PopIn>

      <PopIn delay={0.55} duration={1.6}>
        <Float speed={1.2} rotationIntensity={0.4} floatIntensity={0.3}>
          <Sphere args={[1, 128, 128]} scale={1.4} position={[-2.1, -1.2, -3]}>
            <MeshDistortMaterial color="#E8C374" distort={0.4} speed={2} roughness={0.2} metalness={0.1} />
          </Sphere>
        </Float>
      </PopIn>

      <PopIn delay={0.9} duration={1.6}>
        <Float speed={1.1} rotationIntensity={0.3} floatIntensity={0.3}>
          <Sphere args={[1, 128, 128]} scale={1.4} position={[2.1, -1.2, -3]}>
            <MeshDistortMaterial color="#E8C374" distort={0.4} speed={1.8} roughness={0.2} metalness={0.1} />
          </Sphere>
        </Float>
      </PopIn>
    </ScrollRig>
  );
}

export default function HeroScene() {
  const wrapRef = useRef(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      (entries) => setVisible(entries.some((entry) => entry.isIntersecting))
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapRef} style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        dpr={[1, 1.5]}
        frameloop={visible ? 'always' : 'never'}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
