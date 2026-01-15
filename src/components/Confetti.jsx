import { useEffect, useState } from 'react';

const PARTICLE_COUNT = 50;
const COLORS = ['#BFFF00', '#FF9500', '#00ff88', '#ffffff', '#8BC34A'];

function createParticle(index) {
  return {
    id: index,
    x: Math.random() * 100,
    delay: Math.random() * 0.5,
    duration: 2 + Math.random() * 2,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    size: 4 + Math.random() * 8,
    rotation: Math.random() * 360,
    type: Math.random() > 0.5 ? 'circle' : 'rect',
  };
}

export default function Confetti({ active, onComplete }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    if (active) {
      setParticles(Array.from({ length: PARTICLE_COUNT }, (_, i) => createParticle(i)));
      const timeout = setTimeout(() => {
        setParticles([]);
        onComplete?.();
      }, 4000);
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [active, onComplete]);

  if (!active || particles.length === 0) return null;

  return (
    <div className="confetti-container" aria-hidden="true">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className={`confetti-particle confetti-${particle.type}`}
          style={{
            '--x': `${particle.x}%`,
            '--delay': `${particle.delay}s`,
            '--duration': `${particle.duration}s`,
            '--color': particle.color,
            '--size': `${particle.size}px`,
            '--rotation': `${particle.rotation}deg`,
          }}
        />
      ))}
    </div>
  );
}
