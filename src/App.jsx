import { useState, useEffect, useRef } from "react";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,900;1,400;1,700&family=Space+Mono:wght@400;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --moss: #2d4a1e;
    --sage: #7a9e5f;
    --cream: #f5f0e8;
    --rust: #c4571a;
    --ochre: #d4a017;
    --bark: #3d2b1f;
    --mist: #e8ede0;
    --ink: #1a1a14;
  }

  html { scroll-behavior: smooth; }

  body {
    background: var(--ink);
    color: var(--cream);
    font-family: 'Space Mono', monospace;
    cursor: none;
    overflow-x: hidden;
  }

  .cursor {
    position: fixed;
    width: 12px; height: 12px;
    background: var(--ochre);
    border-radius: 50%;
    pointer-events: none;
    z-index: 9999;
    transform: translate(-50%, -50%);
    transition: transform 0.1s ease, width 0.3s ease, height 0.3s ease, background 0.3s ease;
    mix-blend-mode: difference;
  }
  .cursor-ring {
    position: fixed;
    width: 40px; height: 40px;
    border: 1px solid rgba(212,160,23,0.5);
    border-radius: 50%;
    pointer-events: none;
    z-index: 9998;
    transform: translate(-50%, -50%);
    transition: transform 0.15s ease, width 0.4s ease, height 0.4s ease;
  }
  .cursor.hovering { width: 6px; height: 6px; }
  .cursor-ring.hovering { width: 60px; height: 60px; border-color: var(--rust); }

  /* Blob canvas */
  canvas.blobs {
    position: fixed;
    inset: 0;
    z-index: 0;
    opacity: 0.18;
    pointer-events: none;
  }

  /* Noise overlay */
  .noise {
    position: fixed;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    opacity: 0.04;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    background-size: 200px 200px;
  }

  /* Sections */
  section { position: relative; z-index: 2; }

  /* Hero */
  .hero {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0 6vw;
    position: relative;
    overflow: hidden;
  }

  .hero-eyebrow {
    font-family: 'Space Mono', monospace;
    font-size: 0.7rem;
    letter-spacing: 0.25em;
    text-transform: uppercase;
    color: var(--sage);
    margin-bottom: 2rem;
    opacity: 0;
    animation: fadeUp 0.8s forwards 0.3s;
  }

  .hero-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(4rem, 12vw, 11rem);
    font-weight: 900;
    line-height: 0.9;
    letter-spacing: -0.03em;
    color: var(--cream);
    position: relative;
    opacity: 0;
    animation: fadeUp 1s forwards 0.5s;
  }

  .hero-title em {
    font-style: italic;
    color: var(--ochre);
    display: block;
  }

  .hero-title .stroke {
    -webkit-text-stroke: 1px var(--cream);
    color: transparent;
  }

  .hero-sub {
    margin-top: 3rem;
    max-width: 42ch;
    font-size: 0.85rem;
    line-height: 1.8;
    color: rgba(245,240,232,0.55);
    opacity: 0;
    animation: fadeUp 0.8s forwards 0.9s;
  }

  .hero-cta {
    margin-top: 3rem;
    display: flex;
    gap: 1.5rem;
    align-items: center;
    opacity: 0;
    animation: fadeUp 0.8s forwards 1.1s;
  }

  .btn-primary {
    background: var(--rust);
    color: var(--cream);
    border: none;
    padding: 1rem 2.5rem;
    font-family: 'Space Mono', monospace;
    font-size: 0.75rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    cursor: none;
    position: relative;
    overflow: hidden;
    transition: transform 0.3s ease;
    clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px));
  }

  .btn-primary::after {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--ochre);
    transform: translateX(-100%);
    transition: transform 0.4s ease;
  }
  .btn-primary:hover::after { transform: translateX(0); }
  .btn-primary span { position: relative; z-index: 1; }

  .btn-ghost {
    background: none;
    border: none;
    color: var(--sage);
    font-family: 'Space Mono', monospace;
    font-size: 0.75rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    cursor: none;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: color 0.3s ease, gap 0.3s ease;
  }
  .btn-ghost:hover { color: var(--cream); gap: 1rem; }

  .hero-float {
    position: absolute;
    right: 6vw;
    top: 50%;
    transform: translateY(-50%);
    width: clamp(200px, 30vw, 440px);
    aspect-ratio: 1;
    opacity: 0;
    animation: fadeIn 1.2s forwards 1.3s;
  }

  .scroll-hint {
    position: absolute;
    bottom: 3rem;
    left: 6vw;
    display: flex;
    align-items: center;
    gap: 1rem;
    font-size: 0.65rem;
    letter-spacing: 0.2em;
    color: rgba(245,240,232,0.3);
    text-transform: uppercase;
    opacity: 0;
    animation: fadeIn 1s forwards 1.8s;
  }
  .scroll-line {
    width: 40px; height: 1px;
    background: rgba(245,240,232,0.3);
    position: relative;
    overflow: hidden;
  }
  .scroll-line::after {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--ochre);
    transform: translateX(-100%);
    animation: scanLine 2s ease-in-out infinite 2s;
  }

  /* About */
  .about {
    padding: 12vh 6vw;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8vw;
    align-items: center;
  }

  .about-label {
    font-size: 0.65rem;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: var(--sage);
    margin-bottom: 1.5rem;
  }

  .about-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(2.5rem, 5vw, 4.5rem);
    font-weight: 400;
    font-style: italic;
    line-height: 1.1;
    color: var(--cream);
    margin-bottom: 2rem;
  }

  .about-body {
    font-size: 0.8rem;
    line-height: 2;
    color: rgba(245,240,232,0.5);
  }

  .about-visual {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }

  .about-card {
    background: rgba(245,240,232,0.03);
    border: 1px solid rgba(245,240,232,0.07);
    padding: 2rem 1.5rem;
    position: relative;
    overflow: hidden;
    transition: border-color 0.4s ease, background 0.4s ease;
  }
  .about-card:hover {
    border-color: rgba(212,160,23,0.3);
    background: rgba(212,160,23,0.04);
  }
  .about-card:nth-child(2) { margin-top: 3rem; }
  .about-card:nth-child(4) { margin-top: -3rem; }

  .card-num {
    font-family: 'Playfair Display', serif;
    font-size: 3rem;
    font-weight: 900;
    color: var(--ochre);
    opacity: 0.3;
    line-height: 1;
    margin-bottom: 0.5rem;
  }
  .card-title {
    font-size: 0.7rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--cream);
    margin-bottom: 0.5rem;
  }
  .card-desc {
    font-size: 0.7rem;
    color: rgba(245,240,232,0.4);
    line-height: 1.7;
  }

  /* Marquee */
  .marquee-wrap {
    border-top: 1px solid rgba(245,240,232,0.07);
    border-bottom: 1px solid rgba(245,240,232,0.07);
    padding: 1.5rem 0;
    overflow: hidden;
    white-space: nowrap;
    background: rgba(196,87,26,0.06);
  }
  .marquee-track {
    display: inline-flex;
    gap: 4rem;
    animation: marquee 20s linear infinite;
  }
  .marquee-item {
    font-family: 'Playfair Display', serif;
    font-size: 1.5rem;
    font-style: italic;
    color: rgba(245,240,232,0.2);
    flex-shrink: 0;
  }
  .marquee-item.highlight { color: var(--ochre); }

  /* Work section */
  .work {
    padding: 12vh 6vw;
  }
  .work-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 5rem;
  }
  .section-label {
    font-size: 0.65rem;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: var(--sage);
    margin-bottom: 1rem;
  }
  .section-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(2.5rem, 5vw, 4rem);
    font-weight: 900;
    line-height: 1;
    color: var(--cream);
  }
  .work-count {
    font-family: 'Playfair Display', serif;
    font-size: 5rem;
    font-weight: 900;
    color: rgba(245,240,232,0.06);
    line-height: 1;
  }

  .work-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    grid-template-rows: auto auto;
    gap: 1.5rem;
  }

  .work-item {
    background: rgba(245,240,232,0.03);
    border: 1px solid rgba(245,240,232,0.06);
    padding: 3rem;
    position: relative;
    overflow: hidden;
    cursor: none;
    transition: border-color 0.4s ease;
    group: true;
  }
  .work-item:hover { border-color: rgba(196,87,26,0.4); }
  .work-item:first-child { grid-row: span 2; }

  .work-item::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(196,87,26,0.06) 0%, transparent 60%);
    opacity: 0;
    transition: opacity 0.5s ease;
  }
  .work-item:hover::before { opacity: 1; }

  .work-tag {
    font-size: 0.6rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--rust);
    margin-bottom: 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .work-tag::before {
    content: '';
    width: 16px; height: 1px;
    background: var(--rust);
  }
  .work-name {
    font-family: 'Playfair Display', serif;
    font-size: clamp(1.5rem, 3vw, 2.8rem);
    font-weight: 900;
    color: var(--cream);
    line-height: 1.05;
    margin-bottom: 1.5rem;
  }
  .work-desc {
    font-size: 0.75rem;
    line-height: 1.9;
    color: rgba(245,240,232,0.4);
    max-width: 38ch;
    margin-bottom: 3rem;
  }
  .work-arrow {
    width: 48px; height: 48px;
    border: 1px solid rgba(245,240,232,0.15);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: border-color 0.3s ease, background 0.3s ease, transform 0.3s ease;
    font-size: 1.2rem;
    color: var(--cream);
  }
  .work-item:hover .work-arrow {
    border-color: var(--rust);
    background: var(--rust);
    transform: rotate(45deg);
  }

  .work-item-sm .work-name { font-size: clamp(1.2rem, 2.5vw, 1.8rem); }

  /* Process */
  .process {
    padding: 12vh 6vw;
    border-top: 1px solid rgba(245,240,232,0.07);
  }
  .process-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 2px;
    margin-top: 5rem;
  }
  .process-step {
    padding: 2.5rem 2rem;
    background: rgba(245,240,232,0.02);
    border: 1px solid rgba(245,240,232,0.06);
    position: relative;
    transition: background 0.4s ease;
  }
  .process-step:hover { background: rgba(122,158,95,0.06); }
  .step-num {
    font-family: 'Playfair Display', serif;
    font-size: 4rem;
    font-weight: 900;
    color: rgba(245,240,232,0.04);
    line-height: 1;
    position: absolute;
    top: 1rem; right: 1.5rem;
  }
  .step-icon {
    font-size: 1.5rem;
    margin-bottom: 1.5rem;
  }
  .step-title {
    font-family: 'Playfair Display', serif;
    font-size: 1.3rem;
    font-weight: 700;
    color: var(--cream);
    margin-bottom: 0.75rem;
    line-height: 1.2;
  }
  .step-body {
    font-size: 0.72rem;
    line-height: 1.8;
    color: rgba(245,240,232,0.4);
  }

  /* CTA */
  .cta-section {
    padding: 15vh 6vw;
    text-align: center;
    position: relative;
    overflow: hidden;
  }
  .cta-bg {
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse 80% 60% at 50% 50%, rgba(196,87,26,0.12) 0%, transparent 70%);
    pointer-events: none;
  }
  .cta-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(3rem, 8vw, 7rem);
    font-weight: 900;
    line-height: 0.95;
    color: var(--cream);
    margin-bottom: 1.5rem;
    position: relative;
  }
  .cta-title em { font-style: italic; color: var(--ochre); }
  .cta-sub {
    font-size: 0.8rem;
    color: rgba(245,240,232,0.4);
    margin-bottom: 3rem;
    letter-spacing: 0.05em;
  }
  .cta-input-group {
    display: flex;
    justify-content: center;
    gap: 0;
    max-width: 440px;
    margin: 0 auto;
  }
  .cta-input {
    flex: 1;
    background: rgba(245,240,232,0.05);
    border: 1px solid rgba(245,240,232,0.12);
    border-right: none;
    padding: 1rem 1.5rem;
    color: var(--cream);
    font-family: 'Space Mono', monospace;
    font-size: 0.75rem;
    outline: none;
    cursor: none;
  }
  .cta-input::placeholder { color: rgba(245,240,232,0.25); }
  .cta-input:focus { border-color: rgba(212,160,23,0.4); }
  .cta-btn {
    background: var(--ochre);
    border: none;
    padding: 1rem 1.5rem;
    color: var(--ink);
    font-family: 'Space Mono', monospace;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    cursor: none;
    transition: background 0.3s ease;
  }
  .cta-btn:hover { background: var(--rust); color: var(--cream); }

  /* Footer */
  footer {
    border-top: 1px solid rgba(245,240,232,0.07);
    padding: 3rem 6vw;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .footer-logo {
    font-family: 'Playfair Display', serif;
    font-size: 1.5rem;
    font-weight: 900;
    font-style: italic;
    color: var(--cream);
  }
  .footer-links {
    display: flex;
    gap: 2rem;
  }
  .footer-link {
    font-size: 0.65rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: rgba(245,240,232,0.3);
    text-decoration: none;
    transition: color 0.3s ease;
    cursor: none;
  }
  .footer-link:hover { color: var(--cream); }
  .footer-copy {
    font-size: 0.65rem;
    color: rgba(245,240,232,0.2);
    letter-spacing: 0.1em;
  }

  /* Nav */
  nav {
    position: fixed;
    top: 0; left: 0; right: 0;
    z-index: 100;
    padding: 1.5rem 6vw;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: linear-gradient(to bottom, rgba(26,26,20,0.9), transparent);
    backdrop-filter: blur(1px);
  }
  .nav-logo {
    font-family: 'Playfair Display', serif;
    font-size: 1.3rem;
    font-weight: 900;
    font-style: italic;
    color: var(--cream);
    letter-spacing: -0.02em;
  }
  .nav-links {
    display: flex;
    gap: 2.5rem;
    align-items: center;
  }
  .nav-link {
    font-size: 0.65rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: rgba(245,240,232,0.5);
    text-decoration: none;
    cursor: none;
    transition: color 0.3s ease;
  }
  .nav-link:hover { color: var(--cream); }
  .nav-cta {
    background: none;
    border: 1px solid rgba(245,240,232,0.2);
    padding: 0.6rem 1.2rem;
    color: var(--cream);
    font-family: 'Space Mono', monospace;
    font-size: 0.65rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    cursor: none;
    transition: border-color 0.3s ease, background 0.3s ease;
  }
  .nav-cta:hover { border-color: var(--ochre); background: rgba(212,160,23,0.1); }

  /* Animations */
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(30px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes scanLine {
    from { transform: translateX(-100%); }
    to { transform: translateX(100%); }
  }
  @keyframes marquee {
    from { transform: translateX(0); }
    to { transform: translateX(-50%); }
  }
  @keyframes float {
    0%, 100% { transform: translateY(-50%) rotate(0deg); }
    33% { transform: translateY(calc(-50% - 20px)) rotate(2deg); }
    66% { transform: translateY(calc(-50% + 15px)) rotate(-1.5deg); }
  }
  @keyframes morph {
    0%, 100% { border-radius: 40% 60% 70% 30% / 40% 50% 60% 50%; }
    25% { border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%; }
    50% { border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%; }
    75% { border-radius: 65% 35% 55% 45% / 30% 65% 35% 70%; }
  }
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  .morph-shape {
    animation: morph 8s ease-in-out infinite;
  }
  .float-anim {
    animation: float 6s ease-in-out infinite;
  }

  /* Reveal on scroll */
  .reveal {
    opacity: 0;
    transform: translateY(40px);
    transition: opacity 0.8s ease, transform 0.8s ease;
  }
  .reveal.visible {
    opacity: 1;
    transform: translateY(0);
  }
  .reveal-delay-1 { transition-delay: 0.1s; }
  .reveal-delay-2 { transition-delay: 0.25s; }
  .reveal-delay-3 { transition-delay: 0.4s; }
  .reveal-delay-4 { transition-delay: 0.55s; }

  @media (max-width: 768px) {
    .about { grid-template-columns: 1fr; }
    .work-grid { grid-template-columns: 1fr; }
    .work-item:first-child { grid-row: span 1; }
    .process-grid { grid-template-columns: 1fr 1fr; }
    .hero-float { display: none; }
    .about-visual { display: none; }
    footer { flex-direction: column; gap: 1.5rem; text-align: center; }
  }
`;

// Organic floating shape SVG
function OrganicShape({ size = 400, color1 = "#7a9e5f", color2 = "#d4a017", color3 = "#c4571a" }) {
  return (
    <svg viewBox="0 0 400 400" width={size} height={size} style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id="rg1" cx="40%" cy="40%">
          <stop offset="0%" stopColor={color2} stopOpacity="0.8" />
          <stop offset="100%" stopColor={color3} stopOpacity="0.2" />
        </radialGradient>
        <radialGradient id="rg2" cx="60%" cy="60%">
          <stop offset="0%" stopColor={color1} stopOpacity="0.6" />
          <stop offset="100%" stopColor={color2} stopOpacity="0.1" />
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      <ellipse cx="200" cy="200" rx="160" ry="140" fill="url(#rg1)" filter="url(#glow)"
        style={{ animation: 'morph 10s ease-in-out infinite' }} />
      <ellipse cx="180" cy="190" rx="100" ry="90" fill="url(#rg2)" style={{ opacity: 0.5, animation: 'morph 7s ease-in-out infinite 2s' }} />
      <circle cx="260" cy="150" r="40" fill={color2} fillOpacity="0.15" style={{ animation: 'morph 5s ease-in-out infinite 1s' }} />
    </svg>
  );
}

// Blob canvas background
function BlobCanvas() {
  const canvasRef = useRef(null);
  const blobs = useRef([]);
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = ['#7a9e5f', '#d4a017', '#c4571a', '#2d4a1e', '#3d2b1f'];
    for (let i = 0; i < 5; i++) {
      blobs.current.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: 200 + Math.random() * 300,
        color: colors[i],
        phase: Math.random() * Math.PI * 2,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      blobs.current.forEach(b => {
        b.phase += 0.008;
        b.x += b.vx + Math.sin(b.phase) * 0.3;
        b.y += b.vy + Math.cos(b.phase * 0.7) * 0.3;
        if (b.x < -b.r) b.x = canvas.width + b.r;
        if (b.x > canvas.width + b.r) b.x = -b.r;
        if (b.y < -b.r) b.y = canvas.height + b.r;
        if (b.y > canvas.height + b.r) b.y = -b.r;

        const grd = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        grd.addColorStop(0, b.color + 'cc');
        grd.addColorStop(1, b.color + '00');
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();
      });
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return <canvas ref={canvasRef} className="blobs" />;
}

const marqueeItems = [
  "Design Systems", "✦", "Motion", "✦", "Interaction", "✦", "Typography", "✦",
  "Organic UI", "✦", "Living Interfaces", "✦", "Wild & Experimental", "✦",
  "Design Systems", "✦", "Motion", "✦", "Interaction", "✦", "Typography", "✦",
  "Organic UI", "✦", "Living Interfaces", "✦", "Wild & Experimental", "✦",
];

export default function App() {
  const cursorRef = useRef(null);
  const ringRef = useRef(null);
  const [hovering, setHovering] = useState(false);

  // Custom cursor
  useEffect(() => {
    const move = e => {
      if (cursorRef.current) {
        cursorRef.current.style.left = e.clientX + 'px';
        cursorRef.current.style.top = e.clientY + 'px';
      }
      if (ringRef.current) {
        setTimeout(() => {
          if (ringRef.current) {
            ringRef.current.style.left = e.clientX + 'px';
            ringRef.current.style.top = e.clientY + 'px';
          }
        }, 60);
      }
    };
    window.addEventListener('mousemove', move);

    const over = () => setHovering(true);
    const out = () => setHovering(false);
    document.querySelectorAll('button, a, .work-item, .about-card').forEach(el => {
      el.addEventListener('mouseenter', over);
      el.addEventListener('mouseleave', out);
    });

    return () => window.removeEventListener('mousemove', move);
  }, []);

  // Scroll reveal
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible');
      });
    }, { threshold: 0.15 });
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <style>{style}</style>
      <div className={`cursor ${hovering ? 'hovering' : ''}`} ref={cursorRef} />
      <div className={`cursor-ring ${hovering ? 'hovering' : ''}`} ref={ringRef} />
      <BlobCanvas />
      <div className="noise" />

      {/* Nav */}
      <nav>
        <div className="nav-logo">Flux</div>
        <div className="nav-links">
          <a href="#about" className="nav-link">About</a>
          <a href="#work" className="nav-link">Work</a>
          <a href="#process" className="nav-link">Process</a>
          <button className="nav-cta">Start a Project</button>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero" id="hero">
        <div className="hero-eyebrow">Studio for Organic Digital Experiences</div>
        <h1 className="hero-title">
          <span className="stroke">Think</span>
          <em>Outside</em>
          <span>the Grid.</span>
        </h1>
        <p className="hero-sub">
          We build interfaces that breathe. Motion-first, emotion-driven,
          architecturally sound. Where systems thinking meets organic form.
        </p>
        <div className="hero-cta">
          <button className="btn-primary"><span>Explore Work →</span></button>
          <button className="btn-ghost">Watch Reel ▶</button>
        </div>
        <div className="hero-float float-anim">
          <OrganicShape size={440} />
        </div>
        <div className="scroll-hint">
          <div className="scroll-line" />
          Scroll to explore
        </div>
      </section>

      {/* Marquee */}
      <div className="marquee-wrap">
        <div className="marquee-track">
          {marqueeItems.map((item, i) => (
            <span key={i} className={`marquee-item ${item === '✦' ? 'highlight' : ''}`}>{item}</span>
          ))}
        </div>
      </div>

      {/* About */}
      <section className="about" id="about">
        <div>
          <div className="about-label reveal">What We Do</div>
          <h2 className="about-title reveal reveal-delay-1">
            Interfaces that feel<br />
            genuinely alive.
          </h2>
          <p className="about-body reveal reveal-delay-2">
            We're not building websites. We're crafting living systems — each interaction
            a breath, each scroll a heartbeat. Our work sits at the intersection of
            rigorous engineering and expressive design.<br /><br />
            Motion is not decoration. It's the language of intent, the carrier of meaning,
            the thing that transforms a product into an experience you remember.
          </p>
        </div>
        <div className="about-visual">
          {[
            { n: "01", t: "Motion-First", d: "Every interaction is choreographed before a single pixel is placed." },
            { n: "02", t: "Systems Thinking", d: "Architecture that scales without losing its soul." },
            { n: "03", t: "Organic Form", d: "Breaking the grid where it needs breaking. Holding it where it counts." },
            { n: "04", t: "Living UI", d: "Interfaces that respond, adapt, and evolve with their users." },
          ].map((c, i) => (
            <div key={i} className={`about-card reveal reveal-delay-${i % 3 + 1}`}>
              <div className="card-num">{c.n}</div>
              <div className="card-title">{c.t}</div>
              <div className="card-desc">{c.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Work */}
      <section className="work" id="work">
        <div className="work-header reveal">
          <div>
            <div className="section-label">Selected Work</div>
            <h2 className="section-title">What we've<br />shipped.</h2>
          </div>
          <div className="work-count">06</div>
        </div>
        <div className="work-grid">
          <div className="work-item reveal">
            <div className="work-tag">Branding + Motion</div>
            <h3 className="work-name">Verdant<br />Identity System</h3>
            <p className="work-desc">
              A full identity redesign built on organic geometry and kinetic typography.
              Every touchpoint breathes the brand's commitment to natural systems.
            </p>
            <div className="work-arrow">→</div>
          </div>
          <div className="work-item work-item-sm reveal reveal-delay-1">
            <div className="work-tag">Product Design</div>
            <h3 className="work-name">Helio Dashboard</h3>
            <p className="work-desc">Data made sensory. Real-time telemetry with physics-based transitions.</p>
            <div className="work-arrow">→</div>
          </div>
          <div className="work-item work-item-sm reveal reveal-delay-2">
            <div className="work-tag">Interactive + Web</div>
            <h3 className="work-name">Archive Ritual</h3>
            <p className="work-desc">A scroll-driven narrative experience for a cultural institution.</p>
            <div className="work-arrow">→</div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="process" id="process">
        <div className="section-label reveal">How We Work</div>
        <h2 className="section-title reveal reveal-delay-1">The Method<br />in the Motion.</h2>
        <div className="process-grid">
          {[
            { icon: "◎", n: "01", t: "Research & Feel", b: "We spend time understanding not just what you need, but what it should feel like to use." },
            { icon: "⬡", n: "02", t: "System Architecture", b: "Before visual design, we define the structural skeleton — components, states, interactions." },
            { icon: "◑", n: "03", t: "Motion Language", b: "We define a motion vocabulary: how the product enters, transitions, responds to intent." },
            { icon: "✦", n: "04", t: "Craft & Ship", b: "Production-grade implementation. We don't hand off to devs — we are the devs." },
          ].map((s, i) => (
            <div key={i} className={`process-step reveal reveal-delay-${i + 1}`}>
              <div className="step-num">{s.n}</div>
              <div className="step-icon">{s.icon}</div>
              <div className="step-title">{s.t}</div>
              <div className="step-body">{s.b}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-bg" />
        <h2 className="cta-title reveal">
          Ready to build<br />
          <em>something wild?</em>
        </h2>
        <p className="cta-sub reveal reveal-delay-1">Get early access. No noise. Just work worth seeing.</p>
        <div className="cta-input-group reveal reveal-delay-2">
          <input className="cta-input" placeholder="your@email.com" />
          <button className="cta-btn">Join</button>
        </div>
      </section>

      {/* Footer */}
      <footer>
        <div className="footer-logo">Flux</div>
        <div className="footer-links">
          <a href="#" className="footer-link">Work</a>
          <a href="#" className="footer-link">Studio</a>
          <a href="#" className="footer-link">Journal</a>
          <a href="#" className="footer-link">Contact</a>
        </div>
        <div className="footer-copy">© 2026 Flux Studio</div>
      </footer>
    </>
  );
}
