'use client';

import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import Image from 'next/image';
import {
  Compass,
  Sliders,
  Sparkles,
  Eye,
  EyeOff,
  Maximize2,
  Volume2,
  VolumeX,
  X,
  Layers,
  Film,
  Disc,
  Shield,
  Sun,
  Activity,
  Play,
  Pause,
  RotateCcw,
  FastForward,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { soundEngine } from '../../lib/soundEngine';

export interface ChamberSpec {
  id: string;
  roman: string;
  name: string;
  title: string;
  frieze: string;
  plateSrc: string;
  alt: string;
  accentColor: string;
  lightSweepColor: string;
  zStart: number;
  zEnd: number;
  elevation: string;
  acousticFreq: number;
  motto: string;
  latinMotto: string;
}

export const KINGDOM_CHAMBERS: ChamberSpec[] = [
  {
    id: 'threshold',
    roman: 'I',
    name: 'THE THRESHOLD',
    title: 'The Gate of Obsidian & Rhodium',
    frieze: 'PORTA I · THE THRESHOLD · MMXXVI',
    plateSrc: '/THE GIRAGON.png',
    alt: 'The Grand Obsidian Monolith Portal',
    accentColor: '#b76e79',
    lightSweepColor: 'rgba(183, 110, 121, 0.40)',
    zStart: 0,
    zEnd: -280,
    elevation: '000m',
    acousticFreq: 432,
    motto: 'Not a rumor. Not a title. A name.',
    latinMotto: 'LIMEN SOVERANUM · AD AETERNITATEM',
  },
  {
    id: 'origins',
    roman: 'II',
    name: 'VAULT OF ORIGINS',
    title: 'The Sovereign Codex of Permanent Evidence',
    frieze: 'PORTA II · VAULT OF ORIGINS · MMXXVI',
    plateSrc: '/background ksp.png',
    alt: 'KingShadP High-Contrast Monolithic Genesis Core',
    accentColor: '#c5a07a',
    lightSweepColor: 'rgba(197, 160, 122, 0.38)',
    zStart: -280,
    zEnd: -590,
    elevation: '-280m',
    acousticFreq: 528,
    motto: 'Infrasonic Weight · Subtractive Geometry · Lossless Provenance',
    latinMotto: 'ORIGINES INDELEBILES · VERITAS VIVIT',
  },
  {
    id: 'records',
    roman: 'III',
    name: 'ROTUNDA OF RECORDS',
    title: 'Alabaster Acoustic Cathedral & Sound Pavilion',
    frieze: 'PORTA III · ROTUNDA OF RECORDS · MMXXVI',
    plateSrc: '/girgonglory.png',
    alt: 'Alabaster Glory Acoustic Cathedral',
    accentColor: '#d4af37',
    lightSweepColor: 'rgba(212, 175, 55, 0.42)',
    zStart: -590,
    zEnd: -920,
    elevation: '-590m',
    acousticFreq: 648,
    motto: 'Behold the Twisted Beast · 432 Hz Master Audio',
    latinMotto: 'ROTUNDA HARMONICA · OPUS MMXXVI',
  },
  {
    id: 'sanctuary',
    roman: 'IV',
    name: 'SANCTUARY OF FORM',
    title: 'The High Crypt of The Chimeric Guardian',
    frieze: 'PORTA IV · SANCTUARY OF FORM · MMXXVI',
    plateSrc: '/ROSE GOLD GIRAGON.png',
    alt: 'Rose Gold Giragon Architectural Alloy',
    accentColor: '#b76e79',
    lightSweepColor: 'rgba(183, 110, 121, 0.45)',
    zStart: -920,
    zEnd: -1240,
    elevation: '-920m',
    acousticFreq: 864,
    motto: 'The Giragon Master Monolith · Celestial Halo',
    latinMotto: 'SANCTUARIUM FORMAE · GIRAGON REGALIS',
  },
  {
    id: 'horizon',
    roman: 'V',
    name: 'OCEANIC HORIZON',
    title: 'The Colonnade Beyond the Edge of Stone',
    frieze: 'PORTA V · OCEANIC HORIZON · MMXXVI',
    plateSrc: '/THE GIRAGON.png',
    alt: 'The Trans-Oceanic Horizon Colonnade at Dawn',
    accentColor: '#e5b85a',
    lightSweepColor: 'rgba(229, 184, 90, 0.48)',
    zStart: -1240,
    zEnd: -1520,
    elevation: '-1240m',
    acousticFreq: 963,
    motto: 'Infinite Calm Ocean · Imperial Throne · Obsidian Hypercars',
    latinMotto: 'HORIZON INFINITUM · APOTHEOSIS AURORA',
  },
];

const PORTAL_THRESHOLDS = [-280, -590, -920, -1240];

interface Particle3D {
  x: number;
  y: number;
  z: number;
  size: number;
  baseAlpha: number;
  color: string;
  speed: number;
  driftAngle: number;
}

export function VirtualKingdomStage({ showHUD = true }: { showHUD?: boolean } = {}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMotesRef = useRef<HTMLCanvasElement | null>(null);
  const canvasCausticsRef = useRef<HTMLCanvasElement | null>(null);
  const cameraStageRef = useRef<HTMLDivElement | null>(null);
  const lensViewportRef = useRef<HTMLDivElement | null>(null);
  const lightSweepRef = useRef<HTMLDivElement | null>(null);
  const goldenVeilRef = useRef<HTMLDivElement | null>(null);
  const deepFogRef = useRef<HTMLDivElement | null>(null);
  const lowMistRef = useRef<HTMLDivElement | null>(null);

  // Telemetry references for real-time HUD rendering without React render thrashing
  const hudDepthLabelRef = useRef<HTMLSpanElement | null>(null);
  const hudChamberLabelRef = useRef<HTMLSpanElement | null>(null);
  const hudPitchLabelRef = useRef<HTMLSpanElement | null>(null);
  const hudFocalLabelRef = useRef<HTMLSpanElement | null>(null);
  const hudProgressBarRef = useRef<HTMLDivElement | null>(null);

  // States
  const [activeChamberIdx, setActiveChamberIdx] = useState(0);
  const [isPure3D, setIsPure3D] = useState(false);
  const [isOpticsOpen, setIsOpticsOpen] = useState(false);

  // Autopilot Cinematic Tour State
  const [isAutoTour, setIsAutoTour] = useState(false);
  const [tourSpeed, setTourSpeed] = useState<0.5 | 1 | 2>(1);

  // Optics settings
  const [fogDensity, setFogDensity] = useState(75); // 0% to 100%
  const [isLetterbox, setIsLetterbox] = useState(false);
  const [isStabilized, setIsStabilized] = useState(false);
  const [isChimeEnabled, setIsChimeEnabled] = useState(true);

  // Chamber IV Guardian Finish Toggle
  const [guardianFinish, setGuardianFinish] = useState<'obsidian' | 'gold' | 'platinum'>('gold');

  // Interactive 3D Audio State
  const [is3DAudioPlaying, setIs3DAudioPlaying] = useState(false);

  // Reduced motion preference
  const [isReducedMotion, setIsReducedMotion] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  // Camera Physics Vectors
  const scrollRef = useRef({
    currentZ: 0,
    targetZ: 0,
    progress: 0,
    lastScrollY: 0,
    lastChimeThresholdIdx: -1,
  });

  const mouseRef = useRef({
    targetX: 0,
    targetY: 0,
    smoothX: 0,
    smoothY: 0,
  });

  // Toggle Pure 3D View (collapses foreground DOM text, expands kingdom)
  const togglePure3D = useCallback(() => {
    soundEngine.playClick(720, 0.02, 0.02);
    setIsPure3D((prev) => {
      const next = !prev;
      if (typeof document !== 'undefined') {
        if (next) {
          document.body.classList.add('pure-3d-active');
        } else {
          document.body.classList.remove('pure-3d-active');
        }
      }
      return next;
    });
  }, []);

  // Jump to specific chamber with Google Earth flythrough
  const navigateToChamber = useCallback((idx: number) => {
    const chamber = KINGDOM_CHAMBERS[idx];
    if (isChimeEnabled) {
      soundEngine.playHarmonicChime(chamber.acousticFreq);
    }
    const sectionIds = [
      'chamber-threshold',
      'chamber-origins',
      'chamber-rotunda',
      'chamber-sanctuary',
      'chamber-horizon',
    ];
    const el = document.getElementById(sectionIds[idx]);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        const pct = idx / (KINGDOM_CHAMBERS.length - 1);
        window.scrollTo({
          top: pct * docHeight,
          behavior: 'smooth',
        });
      }
    }
  }, [isChimeEnabled]);

  // Toggle Autopilot Cinematic Tour
  const toggleAutoTour = useCallback(() => {
    soundEngine.playClick(840, 0.02, 0.02);
    setIsAutoTour((prev) => {
      const next = !prev;
      if (next && !isPure3D) {
        // Automatically enter pure 3D view for immersive tour
        setIsPure3D(true);
        if (typeof document !== 'undefined') {
          document.body.classList.add('pure-3d-active');
        }
      }
      return next;
    });
  }, [isPure3D]);

  // Play Chamber Harmonic Audio
  const auditionChamberFreq = useCallback((freq: number) => {
    soundEngine.playHarmonicChime(freq);
  }, []);

  // Reduced motion listener
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Keyboard shortcut listener (V for Pure 3D, O for Optics, P for Tour, 1-5 for Jump)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key.toLowerCase() === 'v') {
        e.preventDefault();
        togglePure3D();
      }
      if (e.key.toLowerCase() === 'o') {
        e.preventDefault();
        soundEngine.playClick(600, 0.02, 0.02);
        setIsOpticsOpen((prev) => !prev);
      }
      if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        toggleAutoTour();
      }
      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        navigateToChamber(parseInt(e.key, 10) - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePure3D, toggleAutoTour, navigateToChamber]);

  // Scroll and Mouse Tracking
  useEffect(() => {
    const handleScroll = () => {
      if (isAutoTour) return; // Ignore manual scroll events while on autopilot tour
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

      scrollRef.current.progress = progress;
      scrollRef.current.targetZ = -1520 * progress;

      // Determine active chamber index
      const chamberIdx = Math.min(
        KINGDOM_CHAMBERS.length - 1,
        Math.floor(progress * KINGDOM_CHAMBERS.length * 0.999)
      );
      setActiveChamberIdx(chamberIdx);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      mouseRef.current.targetX = nx;
      mouseRef.current.targetY = ny;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isAutoTour]);

  // MASTER ANIMATION & CAMERA LOOP (Optical Dolly Zoom, Architectural Dive & Pitch, Caustics, Volumetrics, AutoTour)
  useEffect(() => {
    const canvasMotes = canvasMotesRef.current;
    const canvasCaustics = canvasCausticsRef.current;
    if (!canvasMotes || !canvasCaustics) return;

    const ctxMotes = canvasMotes.getContext('2d');
    const ctxCaustics = canvasCaustics.getContext('2d');
    if (!ctxMotes || !ctxCaustics) return;

    let animId: number;
    let width = (canvasMotes.width = canvasCaustics.width = window.innerWidth);
    let height = (canvasMotes.height = canvasCaustics.height = window.innerHeight);

    const handleResize = () => {
      width = canvasMotes.width = canvasCaustics.width = window.innerWidth;
      height = canvasMotes.height = canvasCaustics.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Initialize 3D golden motes (restrained, elegant, non-chaotic)
    const particleCount = 56;
    const particles: Particle3D[] = [];
    const colors = [
      'rgba(212, 175, 55, ',  // Imperial gold
      'rgba(183, 110, 121, ', // Rose gold
      'rgba(244, 241, 236, ', // Alabaster silk
      'rgba(229, 184, 90, ',  // Warm solar gold
    ];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: (Math.random() - 0.5) * width * 1.8,
        y: (Math.random() - 0.5) * height * 1.8,
        z: Math.random() * 1000 - 350,
        size: Math.random() * 2.6 + 0.9,
        baseAlpha: Math.random() * 0.5 + 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        speed: Math.random() * 0.45 + 0.15,
        driftAngle: Math.random() * Math.PI * 2,
      });
    }

    let oceanPhase = 0;

    const render = () => {
      // 0. Handle Autopilot Tour Motion
      if (isAutoTour) {
        const tourStep = 1.2 * tourSpeed;
        scrollRef.current.targetZ -= tourStep;
        if (scrollRef.current.targetZ < -1520) {
          scrollRef.current.targetZ = 0; // Loop seamlessly back to entrance
        }
        const newProg = Math.abs(scrollRef.current.targetZ) / 1520;
        scrollRef.current.progress = newProg;
        const newIdx = Math.min(
          KINGDOM_CHAMBERS.length - 1,
          Math.floor(newProg * KINGDOM_CHAMBERS.length * 0.999)
        );
        setActiveChamberIdx(newIdx);
      }

      // 1. Mouse Spring Dampening
      const stabilizerFactor = isStabilized ? 0.018 : 0.055;
      mouseRef.current.smoothX += (mouseRef.current.targetX - mouseRef.current.smoothX) * stabilizerFactor;
      mouseRef.current.smoothY += (mouseRef.current.targetY - mouseRef.current.smoothY) * stabilizerFactor;

      // 2. Camera Z Interpolation (double-smoothed to prevent snapping)
      const zDelta = scrollRef.current.targetZ - scrollRef.current.currentZ;
      scrollRef.current.currentZ += zDelta * 0.075;
      const currentZ = scrollRef.current.currentZ;
      const scrollProgress = scrollRef.current.progress;

      // 3. Find Proximity to Nearest Portal Threshold
      let minThresholdDist = 9999;
      let nearestThresholdIdx = -1;
      for (let i = 0; i < PORTAL_THRESHOLDS.length; i++) {
        const dist = Math.abs(currentZ - PORTAL_THRESHOLDS[i]);
        if (dist < minThresholdDist) {
          minThresholdDist = dist;
          nearestThresholdIdx = i;
        }
      }

      // Compute Google Earth Optical Dolly Zoom & Architectural Dive/Pitch
      let dynamicPerspective = 1200; // 50mm standard focal length
      let diveY = 0;                 // Camera Y dip
      let upwardPitch = 0;           // Camera pitch upward
      let thresholdBloom = 0;        // Golden bloom veil
      let focalMM = 50;

      if (minThresholdDist < 48) {
        // Portal approach zone (< 48 meters)
        const portalFactor = 1 - minThresholdDist / 48; // 0.0 at 48m -> 1.0 at threshold

        // Optical Dolly Zoom: perspective lens expands from 1200px (50mm) down to 600px (24mm wide angle)
        dynamicPerspective = 1200 - portalFactor * 600;
        focalMM = Math.round(50 - portalFactor * 26);

        // Architectural Dive & Pitch: dips down to eye level (-32px) and pitches subtly upward (+4.0deg)
        diveY = -Math.pow(portalFactor, 1.8) * 32;
        upwardPitch = portalFactor * 4.0;

        // Threshold Penetration Bloom: blooms as camera pierces threshold within 18 meters
        if (minThresholdDist < 18) {
          thresholdBloom = Math.sin((1 - minThresholdDist / 18) * (Math.PI / 2));

          // Trigger Pentatonic Chime once per portal breach
          if (
            nearestThresholdIdx !== scrollRef.current.lastChimeThresholdIdx &&
            isChimeEnabled
          ) {
            scrollRef.current.lastChimeThresholdIdx = nearestThresholdIdx;
            const targetChamber = KINGDOM_CHAMBERS[nearestThresholdIdx + 1];
            if (targetChamber) {
              soundEngine.playPentatonicChime(targetChamber.acousticFreq);
            }
          }
        }
      } else {
        // Outside portal threshold transition zone
        if (minThresholdDist > 65) {
          scrollRef.current.lastChimeThresholdIdx = -1;
        }
      }

      // Apply Dynamic Perspective to Lens Viewport
      if (lensViewportRef.current) {
        lensViewportRef.current.style.perspective = `${dynamicPerspective.toFixed(1)}px`;
      }

      // Apply Dynamic Camera Push, Dive, and Pitch to Camera Stage
      if (cameraStageRef.current && !isReducedMotion) {
        const mousePitch = isStabilized ? 0 : mouseRef.current.smoothY * -1.8;
        const mouseYaw = isStabilized ? 0 : mouseRef.current.smoothX * 2.2;
        const totalPitch = mousePitch + upwardPitch;
        const scaleZoom = 1.0 + (Math.abs(currentZ) / 1520) * 0.35;

        cameraStageRef.current.style.transform = `translate3d(0, ${diveY.toFixed(1)}px, 0) scale(${scaleZoom.toFixed(4)}) rotateX(${totalPitch.toFixed(2)}deg) rotateY(${mouseYaw.toFixed(2)}deg)`;
      }

      // 4. Threshold Penetration Golden Bloom Veil
      if (goldenVeilRef.current) {
        goldenVeilRef.current.style.opacity = (thresholdBloom * 0.88).toFixed(3);
      }

      // 5. Independent Gold Sweep Light: Travels 60 meters ahead of camera
      if (lightSweepRef.current) {
        const leadZ = currentZ - 60;
        const sweepX = Math.sin(leadZ * 0.008) * 200 + mouseRef.current.smoothX * 40;
        const sweepY = Math.cos(leadZ * 0.006) * 140 + mouseRef.current.smoothY * 30;
        const sweepRotate = 16 + Math.sin(leadZ * 0.004) * 16;
        lightSweepRef.current.style.transform = `translate3d(${sweepX.toFixed(1)}px, ${sweepY.toFixed(1)}px, 0) rotate(${sweepRotate.toFixed(1)}deg)`;
      }

      // 6. Multi-Speed Differential Volumetrics (Mist and Fog)
      const fogDensityFactor = fogDensity / 100;
      if (deepFogRef.current) {
        // Moves at 0.78x scroll velocity
        const deepFogY = scrollProgress * 190;
        deepFogRef.current.style.transform = `translate3d(0, ${deepFogY.toFixed(1)}px, 0)`;
        deepFogRef.current.style.opacity = (0.48 * fogDensityFactor).toFixed(3);
      }
      if (lowMistRef.current) {
        // Moves at 0.42x scroll velocity
        const lowMistY = scrollProgress * -150;
        lowMistRef.current.style.transform = `translate3d(0, ${lowMistY.toFixed(1)}px, 0)`;
        lowMistRef.current.style.opacity = (0.58 * fogDensityFactor).toFixed(3);
      }

      // 7. Update HUD Telemetry in Real-Time
      if (hudDepthLabelRef.current) {
        hudDepthLabelRef.current.textContent = `Z: ${Math.round(currentZ)}m`;
      }
      if (hudPitchLabelRef.current) {
        hudPitchLabelRef.current.textContent = `${upwardPitch >= 0 ? '+' : ''}${upwardPitch.toFixed(1)}°`;
      }
      if (hudFocalLabelRef.current) {
        hudFocalLabelRef.current.textContent = `${focalMM}mm (${Math.round(dynamicPerspective)}px)`;
      }
      if (hudProgressBarRef.current) {
        hudProgressBarRef.current.style.height = `${Math.round(scrollProgress * 100)}%`;
      }

      // 8. Render 3D Cathedral Golden Dust Motes (1.35x scroll velocity)
      ctxMotes.clearRect(0, 0, width, height);
      const centerX = width / 2;
      const centerY = height / 2;
      const scrollDelta = window.scrollY - scrollRef.current.lastScrollY;
      scrollRef.current.lastScrollY = window.scrollY;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.z -= scrollDelta * 1.35 + p.speed;
        p.driftAngle += 0.005;
        p.x += Math.cos(p.driftAngle) * 0.24;
        p.y += Math.sin(p.driftAngle) * 0.24;

        if (p.z < -dynamicPerspective + 60) {
          p.z = 650;
          p.x = (Math.random() - 0.5) * width * 1.8;
          p.y = (Math.random() - 0.5) * height * 1.8;
        } else if (p.z > 650) {
          p.z = -dynamicPerspective + 70;
        }

        const perspective = dynamicPerspective / (dynamicPerspective + p.z);
        if (perspective <= 0) continue;

        const screenX = centerX + p.x * perspective + mouseRef.current.smoothX * 32 * perspective;
        const screenY = centerY + p.y * perspective + mouseRef.current.smoothY * 26 * perspective;
        const radius = Math.max(0.6, p.size * perspective);
        const depthAlpha = Math.min(1, Math.max(0, 1 - Math.abs(p.z) / 550));
        const finalAlpha = p.baseAlpha * depthAlpha * fogDensityFactor;

        if (screenX >= -20 && screenX <= width + 20 && screenY >= -20 && screenY <= height + 20) {
          ctxMotes.beginPath();
          ctxMotes.arc(screenX, screenY, radius, 0, Math.PI * 2);
          ctxMotes.fillStyle = `${p.color}${finalAlpha})`;
          ctxMotes.fill();

          if (perspective > 1.25 && finalAlpha > 0.22) {
            ctxMotes.beginPath();
            ctxMotes.arc(screenX, screenY, radius * 2.8, 0, Math.PI * 2);
            ctxMotes.fillStyle = `${p.color}${finalAlpha * 0.25})`;
            ctxMotes.fill();
          }
        }
      }

      // 9. Chamber V: Render Procedural Dawn Golden Wave Caustics on Sea Horizon
      ctxCaustics.clearRect(0, 0, width, height);
      if (currentZ <= -1050) {
        oceanPhase += 0.026;
        const horizonFade = Math.min(1, (-currentZ - 1050) / 280);
        const oceanTop = height * 0.52;
        const oceanHeight = height - oceanTop;

        // Base dawn oceanic ambient fill
        const oceanGrad = ctxCaustics.createLinearGradient(0, oceanTop, 0, height);
        oceanGrad.addColorStop(0, `rgba(18, 28, 40, ${0.88 * horizonFade})`);
        oceanGrad.addColorStop(0.3, `rgba(12, 18, 28, ${0.94 * horizonFade})`);
        oceanGrad.addColorStop(1, `rgba(4, 8, 14, ${0.98 * horizonFade})`);
        ctxCaustics.fillStyle = oceanGrad;
        ctxCaustics.fillRect(0, oceanTop, width, oceanHeight);

        // Shimmering Golden Caustics Wave Lines
        const waveCount = 18;
        ctxCaustics.lineWidth = 1.3;

        for (let w = 0; w < waveCount; w++) {
          const waveNorm = w / waveCount;
          const waveY = oceanTop + Math.pow(waveNorm, 1.7) * oceanHeight;
          const waveAlpha = (0.22 + waveNorm * 0.55) * horizonFade;
          const waveSpeed = oceanPhase * (0.8 + waveNorm * 1.3);

          ctxCaustics.beginPath();
          for (let x = 0; x <= width; x += 10) {
            const angle = (x / width) * Math.PI * 6 + waveSpeed + w;
            const causticsOffset = Math.sin(angle) * (1.8 + waveNorm * 6.5) + Math.cos(angle * 1.6) * 2.5;
            if (x === 0) {
              ctxCaustics.moveTo(x, waveY + causticsOffset);
            } else {
              ctxCaustics.lineTo(x, waveY + causticsOffset);
            }
          }
          ctxCaustics.strokeStyle = `rgba(229, 184, 90, ${waveAlpha.toFixed(3)})`;
          ctxCaustics.stroke();
        }

        // Sun disc specular reflection corridor down the ocean center
        const sunCenterX = width * 0.5 + mouseRef.current.smoothX * 45;
        const specularGrad = ctxCaustics.createRadialGradient(
          sunCenterX,
          oceanTop + 30,
          10,
          sunCenterX,
          height,
          width * 0.38
        );
        specularGrad.addColorStop(0, `rgba(255, 225, 140, ${0.52 * horizonFade})`);
        specularGrad.addColorStop(0.4, `rgba(212, 175, 55, ${0.25 * horizonFade})`);
        specularGrad.addColorStop(1, 'transparent');
        ctxCaustics.fillStyle = specularGrad;
        ctxCaustics.fillRect(0, oceanTop, width, oceanHeight);
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [fogDensity, isLetterbox, isStabilized, isChimeEnabled, isAutoTour, tourSpeed, isReducedMotion]);

  const currentChamber = KINGDOM_CHAMBERS[activeChamberIdx] || KINGDOM_CHAMBERS[0];

  return (
    <>
      {/* ========================================================================= */}
      {/* 2.39:1 ANAMORPHIC CINEMA LETTERBOX MATTE BARS (OPTICS FEATURE)            */}
      {/* ========================================================================= */}
      {isLetterbox && (
        <div className="fixed inset-0 z-50 pointer-events-none transition-all duration-700">
          <div className="absolute top-0 inset-x-0 h-[8.5vh] bg-[#050505] border-b border-[#d4af37]/20 shadow-2xl flex items-center justify-between px-8 text-[9px] font-mono text-[#d4af37]/60 tracking-[0.3em] uppercase">
            <span>KINGSHADP ATELIER · 2.39:1 ANAMORPHIC MASTER</span>
            <span>432 HZ ACOUSTIC CODEC</span>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-[8.5vh] bg-[#050505] border-t border-[#d4af37]/20 shadow-2xl flex items-center justify-between px-8 text-[9px] font-mono text-[#d4af37]/60 tracking-[0.3em] uppercase">
            <span>SPATIAL KINGDOM CORRIDOR</span>
            <span>LATITUDE: 34.0522° N · LONGITUDE: 118.2437° W</span>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MASTER 3D PERSPECTIVE VIEWPORT (DYNAMIC GOOGLE EARTH DOLLY ZOOM)           */}
      {/* ========================================================================= */}
      <div
        ref={lensViewportRef}
        className="fixed inset-0 pointer-events-none -z-20 overflow-hidden select-none bg-[#050505]"
        aria-hidden="true"
        style={{
          perspective: '1200px',
          perspectiveOrigin: '50% 48%',
          transition: 'perspective 0.05s ease-out',
        }}
      >
        {/* ======================================================================= */}
        {/* 3D CAMERA STAGED RIG (DIVE, PITCH, Z-TRAVERSE, AND ROTATION)            */}
        {/* ======================================================================= */}
        <div
          ref={cameraStageRef}
          className="absolute inset-0 w-full h-full will-change-transform"
          style={{
            transformStyle: 'preserve-3d',
            transformOrigin: '50% 48%',
          }}
        >
          {/* LAYER 1: VOID HORIZON GRADIENT */}
          <div
            className="absolute inset-0 z-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 42%, #12100e 0%, #0a0908 45%, #040403 100%)',
            }}
          />

          {/* ===================================================================== */}
          {/* 3D ARCHITECTURAL ROOM VOLUME: OVERHEAD COFFERED CEILING               */}
          {/* ===================================================================== */}
          <div
            className="absolute inset-x-0 top-0 h-[70vh] pointer-events-none opacity-45 transition-opacity duration-1000"
            style={{
              transformStyle: 'preserve-3d',
              transform: 'rotateX(86deg) translateZ(-42vh)',
              transformOrigin: '50% 0%',
              background:
                'linear-gradient(180deg, rgba(16,14,12,0.95) 0%, rgba(24,20,18,0.85) 60%, rgba(8,7,6,0.98) 100%)',
              borderBottom: '2px solid rgba(212,175,55,0.25)',
              display: activeChamberIdx === 4 ? 'none' : 'block', // Dissolves at Chamber V to reveal open sky!
            }}
          >
            {/* Coffered Ceiling Beams and Rosette Tiles */}
            <div className="w-full h-full grid grid-cols-6 gap-3 p-6 opacity-30">
              {Array.from({ length: 18 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded border border-[#d4af37]/40 flex items-center justify-center bg-black/40 shadow-[inset_0_0_20px_rgba(212,175,55,0.15)]"
                >
                  <span className="text-[#d4af37]/30 text-[10px]">✦</span>
                </div>
              ))}
            </div>
          </div>

          {/* ===================================================================== */}
          {/* 3D ARCHITECTURAL ROOM VOLUME: MIRRORED BLACK RHODIUM MARBLE FLOOR     */}
          {/* ===================================================================== */}
          <div
            className="absolute inset-x-0 bottom-0 h-[70vh] pointer-events-none opacity-55"
            style={{
              transformStyle: 'preserve-3d',
              transform: 'rotateX(-86deg) translateZ(-44vh)',
              transformOrigin: '50% 100%',
              background:
                'linear-gradient(0deg, rgba(10,8,7,0.98) 0%, rgba(20,16,14,0.8) 50%, rgba(5,4,3,0.95) 100%)',
              borderTop: '2px solid rgba(212,175,55,0.25)',
            }}
          >
            {/* Polished Marble Floor Joint Slabs & Sheen Reflection Corridor */}
            <div className="w-full h-full grid grid-cols-5 gap-4 p-8 opacity-25">
              {Array.from({ length: 15 }).map((_, i) => (
                <div
                  key={i}
                  className="border border-[#d4af37]/30 bg-black/50 shadow-[inset_0_0_30px_rgba(212,175,55,0.1)]"
                />
              ))}
            </div>
          </div>

          {/* ===================================================================== */}
          {/* LAYER 2: 5 DISTINCT ARCHITECTURAL CHAMBER PLATES & 3D IN-ROOM OBJECTS */}
          {/* ===================================================================== */}
          <div className="absolute inset-0 z-10" style={{ transformStyle: 'preserve-3d' }}>
            {/* CHAMBER I: THE THRESHOLD (Z: 0 to -280m) */}
            <div
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                activeChamberIdx === 0 ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <Image
                src="/THE GIRAGON.png"
                alt="Chamber I Plate"
                fill
                priority
                sizes="100vw"
                className="object-cover object-center mix-blend-screen opacity-90 scale-105"
              />
              {/* Chamber I 3D Feature: Towering KingShadP Duotone Monolith Stele */}
              <div
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                style={{ transform: 'translateZ(-90px)' }}
              >
                <div className="flex flex-col items-center text-center max-w-xl p-8 rounded-2xl bg-black/55 backdrop-blur-2xl border border-[#b76e79]/40 shadow-[0_0_80px_rgba(183,110,121,0.35)]">
                  {/* Monogram Crest with breathing aura */}
                  <div className="relative w-16 h-16 rounded-full border-2 border-[#b76e79] flex items-center justify-center mb-5 bg-[#12100e] shadow-[0_0_35px_#b76e79]">
                    <span className="font-serif text-2xl text-[#faf8f5]">K</span>
                    <span className="absolute -inset-1 rounded-full border border-[#b76e79]/30 animate-ping" />
                  </div>
                  <span className="text-[10px] tracking-[0.38em] font-mono text-[#b76e79] uppercase mb-2 font-medium">
                    MONOLITH STELE Nº 01 · 432 HZ
                  </span>
                  <blockquote className="font-serif italic text-2xl sm:text-3xl text-[#faf8f5] leading-snug mb-4">
                    &ldquo;Not a rumor. Not a title. A name.&rdquo;
                  </blockquote>
                  <p className="text-xs text-[#faf8f5]/65 max-w-sm mb-5 font-light leading-relaxed">
                    Carved from solid obsidian and rhodium alloy. An interdisciplinary declaration anchored in permanent evidence.
                  </p>
                  <div className="flex items-center gap-3 pt-4 border-t border-white/10 w-full justify-center">
                    <span className="text-[9px] font-mono tracking-widest text-[#faf8f5]/50 uppercase">
                      PORTA I · 000M
                    </span>
                    <span className="text-white/20">·</span>
                    <button
                      type="button"
                      onClick={() => auditionChamberFreq(432)}
                      className="text-[9px] font-mono text-[#b76e79] hover:text-white uppercase tracking-wider flex items-center gap-1.5 pointer-events-auto cursor-pointer"
                    >
                      <Volume2 size={11} />
                      <span>AUDITION 432 HZ</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* CHAMBER II: VAULT OF ORIGINS (Z: -280 to -590m) */}
            <div
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                activeChamberIdx === 1 ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <Image
                src="/background ksp.png"
                alt="Chamber II Plate"
                fill
                sizes="100vw"
                className="object-cover object-center mix-blend-screen opacity-85 scale-105"
              />
              {/* Chamber II 3D Feature: Royal Crest Shield on Black Marble Dais & 4 Inscribed Steles */}
              <div
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                style={{ transform: 'translateZ(-110px)' }}
              >
                <div className="flex flex-col items-center text-center max-w-2xl p-8 rounded-2xl bg-black/60 backdrop-blur-2xl border border-[#c5a07a]/40 shadow-[0_0_80px_rgba(197,160,122,0.3)]">
                  <div className="w-16 h-16 rounded-full border-2 border-[#c5a07a] flex items-center justify-center mb-4 bg-[#141210] shadow-[0_0_35px_#c5a07a]">
                    <Shield size={28} className="text-[#c5a07a]" />
                  </div>
                  <span className="text-[10px] tracking-[0.34em] font-mono text-[#c5a07a] uppercase mb-1.5">
                    SOVEREIGN VAULT ARCHIVE · 528 HZ
                  </span>
                  <h3 className="font-serif text-3xl sm:text-4xl text-[#faf8f5] mb-2 font-light">
                    The Creed of Permanent Evidence
                  </h3>
                  <p className="font-serif italic text-sm text-[#c5a07a] mb-5">
                    &ldquo;Everything I make leaves evidence.&rdquo;
                  </p>

                  {/* 4 Inscribed Archival Steles in Grid */}
                  <div className="grid grid-cols-2 gap-3.5 w-full text-left mb-4">
                    <div className="p-3.5 rounded-lg bg-white/5 border border-white/10 hover:border-[#c5a07a]/50 transition-colors">
                      <span className="text-[9px] font-mono text-[#c5a07a] block mb-0.5">STELE I</span>
                      <span className="text-sm text-[#faf8f5] font-serif block">Infrasonic Weight</span>
                      <p className="text-[10px] text-[#faf8f5]/60 mt-0.5 font-light">28 Hz physical gravity & sub-drone resonance</p>
                    </div>
                    <div className="p-3.5 rounded-lg bg-white/5 border border-white/10 hover:border-[#c5a07a]/50 transition-colors">
                      <span className="text-[9px] font-mono text-[#c5a07a] block mb-0.5">STELE II</span>
                      <span className="text-sm text-[#faf8f5] font-serif block">Subtractive Geometry</span>
                      <p className="text-[10px] text-[#faf8f5]/60 mt-0.5 font-light">Obsidian pure mass stripped of ornament</p>
                    </div>
                    <div className="p-3.5 rounded-lg bg-white/5 border border-white/10 hover:border-[#c5a07a]/50 transition-colors">
                      <span className="text-[9px] font-mono text-[#c5a07a] block mb-0.5">STELE III</span>
                      <span className="text-sm text-[#faf8f5] font-serif block">Lossless Provenance</span>
                      <p className="text-[10px] text-[#faf8f5]/60 mt-0.5 font-light">Authenticated studio manuscripts & dates</p>
                    </div>
                    <div className="p-3.5 rounded-lg bg-white/5 border border-white/10 hover:border-[#c5a07a]/50 transition-colors">
                      <span className="text-[9px] font-mono text-[#c5a07a] block mb-0.5">STELE IV</span>
                      <span className="text-sm text-[#faf8f5] font-serif block">Pythagorean Tuning</span>
                      <p className="text-[10px] text-[#faf8f5]/60 mt-0.5 font-light">528 Hz natural frequency calibration</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-3 border-t border-white/10 w-full justify-center">
                    <button
                      type="button"
                      onClick={() => auditionChamberFreq(528)}
                      className="text-[9px] font-mono text-[#c5a07a] hover:text-white uppercase tracking-wider flex items-center gap-1.5 pointer-events-auto cursor-pointer"
                    >
                      <Volume2 size={11} />
                      <span>AUDITION 528 HZ GENESIS TONE</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* CHAMBER III: SOUND PAVILION & RECORDS (Z: -590 to -920m) */}
            <div
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                activeChamberIdx === 2 ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <Image
                src="/girgonglory.png"
                alt="Chamber III Plate"
                fill
                sizes="100vw"
                className="object-cover object-center mix-blend-screen opacity-90 scale-105"
              />
              {/* Chamber III 3D Feature: Concentric Floating Gold Acoustic Rings & Vinyl Master Player */}
              <div
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                style={{ transform: 'translateZ(-130px)' }}
              >
                <div className="relative flex items-center justify-center">
                  {/* Concentric Floating Gold Acoustic Rings with Gyro Spin */}
                  <div className="absolute w-[460px] h-[460px] rounded-full border border-[#d4af37]/25 animate-[spin_32s_linear_infinite]" />
                  <div className="absolute w-[360px] h-[360px] rounded-full border border-dashed border-[#d4af37]/40 animate-[spin_20s_linear_infinite_reverse]" />
                  <div className="absolute w-[270px] h-[270px] rounded-full border border-[#d4af37]/60 animate-[spin_14s_linear_infinite]" />

                  {/* Central Vinyl Master Vitrine Plinth */}
                  <div className="relative z-10 flex flex-col items-center p-8 rounded-2xl bg-black/65 backdrop-blur-2xl border border-[#d4af37]/45 shadow-[0_0_90px_rgba(212,175,55,0.35)]">
                    <div className="relative w-32 h-32 rounded-full bg-[#121110] border-2 border-[#d4af37] flex items-center justify-center shadow-2xl mb-4">
                      <Disc
                        size={56}
                        className={`text-[#d4af37] ${is3DAudioPlaying ? 'animate-spin' : ''}`}
                      />
                      <div className="absolute w-9 h-9 rounded-full bg-[#b76e79] border-2 border-white flex items-center justify-center text-[7px] font-mono text-white font-bold">
                        432Hz
                      </div>
                    </div>
                    <span className="text-[10px] font-mono tracking-[0.3em] text-[#d4af37] uppercase font-semibold">
                      BEHOLD THE TWISTED BEAST
                    </span>
                    <span className="text-sm text-[#faf8f5] font-serif italic mt-1">
                      180g Lossless Audiophile Master · 648 Hz
                    </span>
                    <p className="text-[11px] text-[#faf8f5]/65 max-w-xs text-center mt-2 font-light">
                      Orchestral horns, cathedral chants, and 28 Hz subterranean fundamental bass.
                    </p>

                    {/* Interactive Play/Audition Trigger */}
                    <button
                      type="button"
                      onClick={() => {
                        auditionChamberFreq(648);
                        setIs3DAudioPlaying((p) => !p);
                      }}
                      className="mt-4 px-5 py-2 rounded-full bg-[#d4af37] hover:bg-white text-black text-[9px] font-mono font-bold tracking-widest uppercase transition-colors pointer-events-auto cursor-pointer shadow-lg flex items-center gap-2"
                    >
                      <Play size={10} />
                      <span>AUDITION MASTER AUDIO</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* CHAMBER IV: GIRAGON SANCTUARY (Z: -920 to -1240m) */}
            <div
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                activeChamberIdx === 3 ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <Image
                src="/ROSE GOLD GIRAGON.png"
                alt="Chamber IV Plate"
                fill
                sizes="100vw"
                className="object-cover object-center mix-blend-screen opacity-90 scale-105"
              />
              {/* Chamber IV 3D Feature: Chimeric Guardian with Rotating Celestial Halo & Domed Downlight */}
              <div
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                style={{ transform: 'translateZ(-150px)' }}
              >
                {/* Domed Volumetric Downlight Shaft */}
                <div
                  className="absolute top-0 w-[460px] h-[85vh] opacity-45 mix-blend-screen pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(255,245,220,0.65) 0%, rgba(183,110,121,0.25) 55%, transparent 100%)',
                    clipPath: 'polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)',
                  }}
                />

                <div className="relative flex flex-col items-center p-8 rounded-2xl bg-black/65 backdrop-blur-2xl border border-[#b76e79]/45 shadow-[0_0_100px_rgba(183,110,121,0.4)]">
                  {/* Rotating Triple Celestial Halo Crown */}
                  <div className="absolute -top-14 w-48 h-14 rounded-full border-2 border-[#b76e79] shadow-[0_0_40px_#b76e79] animate-[spin_12s_linear_infinite]" />
                  <div className="absolute -top-10 w-36 h-10 rounded-full border border-[#d4af37] shadow-[0_0_25px_#d4af37] animate-[spin_8s_linear_infinite_reverse]" />

                  <span className="text-[10px] font-mono tracking-[0.34em] text-[#b76e79] uppercase mb-2 font-medium">
                    SANCTUARY OF THE CHIMERIC GUARDIAN · 864 HZ
                  </span>
                  <h3 className="font-serif text-3xl sm:text-4xl text-white font-light mb-3">
                    The Giragon Sovereign Form
                  </h3>
                  <p className="text-xs text-[#faf8f5]/75 max-w-md text-center font-light leading-relaxed mb-5">
                    Subtractive geometry celebrating raw mass. Cast in {guardianFinish} alloy and illuminated by celestial oculus downlights.
                  </p>

                  {/* 3-Way Finish Material Switcher */}
                  <div className="flex items-center gap-2 p-1.5 rounded-full bg-white/10 border border-white/15 pointer-events-auto">
                    <button
                      type="button"
                      onClick={() => setGuardianFinish('obsidian')}
                      className={`px-3 py-1.5 rounded-full text-[9px] font-mono tracking-widest uppercase transition-all ${
                        guardianFinish === 'obsidian'
                          ? 'bg-[#181614] text-white shadow-md border border-white/30'
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      Obsidian
                    </button>
                    <button
                      type="button"
                      onClick={() => setGuardianFinish('gold')}
                      className={`px-3 py-1.5 rounded-full text-[9px] font-mono tracking-widest uppercase transition-all ${
                        guardianFinish === 'gold'
                          ? 'bg-[#b76e79] text-white shadow-md'
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      Rose Gold
                    </button>
                    <button
                      type="button"
                      onClick={() => setGuardianFinish('platinum')}
                      className={`px-3 py-1.5 rounded-full text-[9px] font-mono tracking-widest uppercase transition-all ${
                        guardianFinish === 'platinum'
                          ? 'bg-white text-black font-bold shadow-md'
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      Platinum
                    </button>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/10 w-full flex justify-center">
                    <button
                      type="button"
                      onClick={() => auditionChamberFreq(864)}
                      className="text-[9px] font-mono text-[#b76e79] hover:text-white uppercase tracking-wider flex items-center gap-1.5 pointer-events-auto cursor-pointer"
                    >
                      <Volume2 size={11} />
                      <span>AUDITION 864 HZ HARMONIC ZENITH</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* CHAMBER V: THE TRANS-OCEANIC HORIZON COLONNADE (Z: -1240 to -1520m) */}
            <div
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                activeChamberIdx === 4 ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {/* Sky and Horizon Dawn Gradient */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 48%, #2a221b 0%, #16120e 45%, #050504 100%)',
                }}
              />

              {/* Radiant Dawn Sun Disc on Sea Horizon */}
              <div className="absolute top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none">
                {/* Anamorphic Horizontal Lens Flare Line */}
                <div className="absolute w-[200vw] h-[2px] bg-gradient-to-r from-transparent via-[#f5d07a] to-transparent opacity-85 blur-[0.5px]" />
                {/* Outer Corona Flare */}
                <div className="w-64 h-64 rounded-full bg-[#e5b85a]/25 blur-3xl animate-pulse" />
                {/* Core Dawn Sun Disc */}
                <div className="absolute w-24 h-24 rounded-full bg-[#fff6dc] shadow-[0_0_100px_#e5b85a]" />
              </div>

              {/* Colonnade Fluted Columns Opening Outward into Infinite Space */}
              <div className="absolute inset-0 flex justify-between pointer-events-none px-6 md:px-16">
                {/* Left Colonnade Pillars */}
                <div className="flex gap-4 md:gap-8 h-full opacity-70">
                  <div className="w-8 md:w-16 h-full bg-gradient-to-r from-[#0c0a08] via-[#2a241e] to-[#0c0a08] border-r border-[#e5b85a]/35 shadow-2xl" />
                  <div className="w-8 md:w-16 h-full bg-gradient-to-r from-[#0c0a08] via-[#2a241e] to-[#0c0a08] border-r border-[#e5b85a]/35 shadow-2xl" />
                  <div className="w-8 md:w-16 h-full bg-gradient-to-r from-[#0c0a08] via-[#2a241e] to-[#0c0a08] border-r border-[#e5b85a]/35 shadow-2xl hidden lg:block" />
                </div>
                {/* Right Colonnade Pillars */}
                <div className="flex gap-4 md:gap-8 h-full opacity-70">
                  <div className="w-8 md:w-16 h-full bg-gradient-to-l from-[#0c0a08] via-[#2a241e] to-[#0c0a08] border-l border-[#e5b85a]/35 shadow-2xl hidden lg:block" />
                  <div className="w-8 md:w-16 h-full bg-gradient-to-l from-[#0c0a08] via-[#2a241e] to-[#0c0a08] border-l border-[#e5b85a]/35 shadow-2xl" />
                  <div className="w-8 md:w-16 h-full bg-gradient-to-l from-[#0c0a08] via-[#2a241e] to-[#0c0a08] border-l border-[#e5b85a]/35 shadow-2xl" />
                </div>
              </div>

              {/* Imperial Golden Throne & Twin Obsidian Hypercars on Marble Promontory */}
              <div
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                style={{ transform: 'translateZ(-160px)' }}
              >
                <div className="relative flex flex-col items-center text-center p-8 rounded-2xl bg-black/65 backdrop-blur-2xl border border-[#e5b85a]/45 shadow-[0_0_120px_rgba(229,184,90,0.4)]">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#e5b85a]/50 bg-[#e5b85a]/15 text-[#e5b85a] text-[9px] font-mono tracking-[0.3em] uppercase mb-3">
                    <Sun size={12} className="animate-spin" />
                    <span>THE DAWN APOTHEOSIS · 963 HZ SOLAR HARMONIC</span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-5xl text-[#faf8f5] font-light mb-2">
                    The Trans-Oceanic Colonnade
                  </h2>
                  <p className="text-xs text-[#faf8f5]/75 max-w-lg font-light leading-relaxed mb-6">
                    Where stone architecture dissolves into infinite calm water. Flanked by the Imperial Golden Throne and twin obsidian speedforms.
                  </p>

                  {/* Twin Obsidian Hypercars & Golden Throne Schematic */}
                  <div className="grid grid-cols-3 gap-4 items-center w-full max-w-md pt-4 border-t border-white/10">
                    <div className="p-3 rounded-xl bg-black/60 border border-white/10 text-center">
                      <span className="text-[8px] font-mono text-[#e5b85a] block uppercase font-semibold">SPEEDFORM I</span>
                      <span className="text-xs text-white font-serif block mt-0.5">Obsidian GT</span>
                      <span className="text-[8px] text-white/50 block font-mono mt-0.5">Forged gold rims</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#e5b85a]/20 border border-[#e5b85a]/60 text-center shadow-[0_0_25px_rgba(229,184,90,0.35)]">
                      <span className="text-[8px] font-mono text-[#e5b85a] block uppercase font-bold">MONARCH DAIS</span>
                      <span className="text-sm text-white font-serif block mt-0.5 font-medium">Golden Throne</span>
                      <span className="text-[8px] text-[#e5b85a] block font-mono mt-0.5">5-tiered marble</span>
                    </div>
                    <div className="p-3 rounded-xl bg-black/60 border border-white/10 text-center">
                      <span className="text-[8px] font-mono text-[#e5b85a] block uppercase font-semibold">SPEEDFORM II</span>
                      <span className="text-xs text-white font-serif block mt-0.5">Obsidian GT</span>
                      <span className="text-[8px] text-white/50 block font-mono mt-0.5">Forged gold rims</span>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-white/10 w-full flex justify-center">
                    <button
                      type="button"
                      onClick={() => auditionChamberFreq(963)}
                      className="text-[9px] font-mono text-[#e5b85a] hover:text-white uppercase tracking-wider flex items-center gap-1.5 pointer-events-auto cursor-pointer"
                    >
                      <Volume2 size={11} />
                      <span>AUDITION 963 HZ SOLAR APOTHEOSIS</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ===================================================================== */}
          {/* LAYER 3: 3D PHYSICAL STONE PORTAL JAMBS & ROMAN FRIEZES (8M DEPTH)    */}
          {/* ===================================================================== */}
          <div
            className="absolute inset-0 z-20 pointer-events-none will-change-transform"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Monumental Classical Roman Frieze at Top Archway Lintel */}
            <div
              className="absolute top-0 inset-x-0 h-[12vh] max-h-[110px] flex items-center justify-center border-b border-[#d4af37]/35 shadow-2xl transition-all duration-700"
              style={{
                background:
                  'linear-gradient(180deg, rgba(8,7,6,0.98) 0%, rgba(18,16,14,0.88) 75%, transparent 100%)',
                transform: 'translateZ(0px)',
              }}
            >
              {/* Roman Classical Engraved Inscription Plate */}
              <div className="flex items-center gap-4 px-7 py-2.5 rounded-sm border border-[#d4af37]/45 bg-black/70 backdrop-blur-md shadow-[0_0_35px_rgba(212,175,55,0.25)]">
                <span className="text-[#d4af37] text-xs">✦</span>
                <span className="font-serif tracking-[0.42em] uppercase text-xs sm:text-sm text-[#faf8f5] font-medium drop-shadow-md">
                  {currentChamber.frieze}
                </span>
                <span className="text-[#d4af37] text-xs">✦</span>
              </div>
            </div>

            {/* Left Fluted Black Marble Column with 8m Physical Depth Facets */}
            <div
              className="absolute top-0 bottom-0 left-0 w-[14vw] max-w-[190px] pointer-events-none"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Outer Column Face (translateZ: 0px) */}
              <div
                className="absolute inset-0 border-r border-[#d4af37]/40 shadow-2xl"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(5,5,5,0.98) 0%, rgba(24,20,18,0.85) 60%, rgba(12,10,9,0.7) 100%)',
                }}
              >
                {/* Fluted Vertical Striations */}
                <div className="w-full h-full flex justify-around opacity-35">
                  <div className="w-[1px] h-full bg-[#d4af37]" />
                  <div className="w-[1px] h-full bg-[#d4af37]" />
                  <div className="w-[1px] h-full bg-[#d4af37]" />
                </div>
              </div>
              {/* Recessed Inner Stone Jamb (translateZ: -60px) */}
              <div
                className="absolute inset-0 w-[85%] border-r border-[#b76e79]/25 opacity-55"
                style={{
                  transform: 'translateZ(-60px)',
                  background: 'linear-gradient(90deg, rgba(4,4,4,0.95) 0%, rgba(14,12,10,0.6) 100%)',
                }}
              />
              {/* Deep Shadow Jamb (translateZ: -120px) */}
              <div
                className="absolute inset-0 w-[70%] border-r border-white/10 opacity-35"
                style={{
                  transform: 'translateZ(-120px)',
                  background: 'rgba(2,2,2,0.95)',
                }}
              />
            </div>

            {/* Right Fluted Black Marble Column with 8m Physical Depth Facets */}
            <div
              className="absolute top-0 bottom-0 right-0 w-[14vw] max-w-[190px] pointer-events-none"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Outer Column Face (translateZ: 0px) */}
              <div
                className="absolute inset-0 border-l border-[#d4af37]/40 shadow-2xl"
                style={{
                  background:
                    'linear-gradient(270deg, rgba(5,5,5,0.98) 0%, rgba(24,20,18,0.85) 60%, rgba(12,10,9,0.7) 100%)',
                }}
              >
                {/* Fluted Vertical Striations */}
                <div className="w-full h-full flex justify-around opacity-35">
                  <div className="w-[1px] h-full bg-[#d4af37]" />
                  <div className="w-[1px] h-full bg-[#d4af37]" />
                  <div className="w-[1px] h-full bg-[#d4af37]" />
                </div>
              </div>
              {/* Recessed Inner Stone Jamb (translateZ: -60px) */}
              <div
                className="absolute inset-0 left-auto right-0 w-[85%] border-l border-[#b76e79]/25 opacity-55"
                style={{
                  transform: 'translateZ(-60px)',
                  background: 'linear-gradient(270deg, rgba(4,4,4,0.95) 0%, rgba(14,12,10,0.6) 100%)',
                }}
              />
              {/* Deep Shadow Jamb (translateZ: -120px) */}
              <div
                className="absolute inset-0 left-auto right-0 w-[70%] border-l border-white/10 opacity-35"
                style={{
                  transform: 'translateZ(-120px)',
                  background: 'rgba(2,2,2,0.95)',
                }}
              />
            </div>
          </div>

          {/* ===================================================================== */}
          {/* LAYER 4: INDEPENDENT GOLD LIGHT SWEEP BEAMS (40M-80M AHEAD OF CAMERA) */}
          {/* ===================================================================== */}
          <div
            ref={lightSweepRef}
            className="absolute -inset-[35vw] z-25 pointer-events-none mix-blend-color-dodge will-change-transform"
          >
            {/* Main Diagonal Luminous Caustic Beam */}
            <div
              className="w-[180vw] h-[45vw] rounded-full blur-[110px] opacity-45"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(212,175,55,0.1) 18%, rgba(229,184,90,0.42) 50%, rgba(183,110,121,0.28) 75%, transparent 100%)',
              }}
            />
            {/* Secondary Forward Specular Corona */}
            <div
              className="absolute top-[25vh] left-[25vw] w-[65vw] h-[65vw] rounded-full blur-[160px] opacity-35"
              style={{
                background:
                  'radial-gradient(circle, rgba(229,184,90,0.45) 0%, rgba(183,110,121,0.2) 50%, transparent 75%)',
              }}
            />
          </div>

          {/* ===================================================================== */}
          {/* LAYER 5: THRESHOLD PENETRATION GOLDEN BLOOM VEIL                      */}
          {/* ===================================================================== */}
          <div
            ref={goldenVeilRef}
            className="absolute inset-0 z-28 pointer-events-none mix-blend-screen opacity-0 transition-opacity duration-300"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(255,220,140,0.6) 0%, rgba(212,175,55,0.35) 40%, rgba(183,110,121,0.15) 70%, transparent 100%)',
            }}
          />

          {/* ===================================================================== */}
          {/* LAYER 6: MULTI-SPEED DIFFERENTIAL VOLUMETRICS (MIST & FOG)             */}
          {/* ===================================================================== */}
          {/* Chamber Volumetric Fog (Midground 0.78x velocity) */}
          <div
            ref={deepFogRef}
            className="absolute inset-0 z-30 pointer-events-none mix-blend-screen will-change-transform"
            style={{
              backgroundImage:
                'radial-gradient(ellipse 90% 65% at 50% 60%, rgba(197, 160, 122, 0.16) 0%, rgba(15, 14, 13, 0.48) 60%, transparent 100%)',
            }}
          />

          {/* Low Floor Mist (Creeps along floor 0.42x velocity) */}
          <div
            ref={lowMistRef}
            className="absolute bottom-0 inset-x-0 h-[48vh] z-35 pointer-events-none mix-blend-screen will-change-transform"
            style={{
              background:
                'linear-gradient(to top, rgba(16,14,12,0.94) 0%, rgba(183,110,121,0.16) 40%, rgba(212,175,55,0.06) 75%, transparent 100%)',
              filter: 'blur(35px)',
            }}
          />

          {/* ===================================================================== */}
          {/* LAYER 7: 3D RESTLESS GOLDEN DUST MOTES CANVAS (PARALLAX AT 1.35X)     */}
          {/* ===================================================================== */}
          <canvas
            ref={canvasMotesRef}
            className="absolute inset-0 z-40 w-full h-full block pointer-events-none mix-blend-screen opacity-95"
          />

          {/* ===================================================================== */}
          {/* LAYER 8: PROCEDURAL DAWN OCEAN CAUSTICS CANVAS (CHAMBER V)            */}
          {/* ===================================================================== */}
          <canvas
            ref={canvasCausticsRef}
            className="absolute inset-0 z-42 w-full h-full block pointer-events-none mix-blend-screen"
          />

          {/* ===================================================================== */}
          {/* LAYER 9: LUXURY ARCHIVAL FILM GRAIN & CONTRAST PRESERVATION SCRIM      */}
          {/* ===================================================================== */}
          <div
            className="absolute inset-0 z-50 opacity-[0.03] pointer-events-none mix-blend-overlay bg-repeat"
            style={{
              backgroundImage:
                'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")',
            }}
          />

          {/* Editorial Contrast Scrim */}
          <div
            className="absolute inset-0 z-55 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(7,6,5,0.12) 0%, rgba(7,6,5,0.58) 75%, rgba(4,4,3,0.92) 100%)',
            }}
          />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PURE 3D VIEW TOGGLE RETURN PILL (ACTIVE WHEN PAGE CONTENT HIDDEN)         */}
      {/* ========================================================================= */}
      {isPure3D && (
        <aside
          aria-label="Pure 3D View Controls"
          className="fixed top-8 left-1/2 -translate-x-1/2 z-50 pointer-events-auto flex items-center gap-3 px-6 py-2.5 rounded-full bg-black/90 backdrop-blur-2xl border border-[#d4af37]/60 shadow-[0_0_40px_rgba(212,175,55,0.35)]"
        >
          <div className="w-2.5 h-2.5 rounded-full bg-[#d4af37] animate-pulse" />
          <span className="text-[10px] font-mono tracking-[0.28em] text-[#faf8f5] uppercase font-semibold">
            SPATIAL KINGDOM FLYTHROUGH · CHAMBER {currentChamber.roman}
          </span>

          <div className="flex items-center gap-2 pl-3 border-l border-white/20">
            {/* Autopilot Tour Button */}
            <button
              type="button"
              onClick={toggleAutoTour}
              className={`px-3 py-1 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                isAutoTour
                  ? 'bg-[#d4af37] text-black shadow-lg animate-pulse'
                  : 'bg-white/10 hover:bg-white/20 text-[#faf8f5]'
              }`}
            >
              {isAutoTour ? <Pause size={10} /> : <Play size={10} />}
              <span>{isAutoTour ? 'PAUSE TOUR' : 'AUTO TOUR (P)'}</span>
            </button>

            {/* Exit 3D View */}
            <button
              type="button"
              onClick={togglePure3D}
              className="px-3 py-1 rounded-full bg-white/10 hover:bg-white text-white hover:text-black text-[9px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              EXIT (V)
            </button>
          </div>
        </aside>
      )}

      {/* ========================================================================= */}
      {/* SPATIAL KINGDOM ELEVATION CROSS-SECTION HUD & REAL-TIME TELEMETRY         */}
      {/* ========================================================================= */}
      {showHUD && (
        <>
          <aside
            aria-label="Spatial Kingdom Telemetry & Navigation"
            className="fixed bottom-6 left-6 z-40 pointer-events-auto flex flex-col gap-2.5 p-3.5 sm:p-4 rounded-2xl bg-[#0c0b0a]/92 backdrop-blur-2xl border border-[rgba(245,242,237,0.16)] text-[#faf8f5] shadow-2xl max-w-[360px] sm:max-w-lg transition-all duration-300 hover:border-[#d4af37]/50"
          >
            {/* Top Telemetry Header */}
            <div className="flex items-center justify-between gap-3 pb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="relative flex items-center justify-center w-2.5 h-2.5">
                  <span
                    className="absolute w-full h-full rounded-full animate-ping opacity-60"
                    style={{ backgroundColor: currentChamber.accentColor }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: currentChamber.accentColor }}
                  />
                </div>
                <span
                  ref={hudChamberLabelRef}
                  className="text-[10px] font-mono tracking-[0.24em] uppercase font-bold text-[#d4af37]"
                >
                  CHAMBER {currentChamber.roman}
                </span>
                <span className="text-white/20 text-xs">/</span>
                <span className="text-[10px] font-mono tracking-widest text-[#faf8f5]/85 uppercase truncate max-w-[140px]">
                  {currentChamber.name}
                </span>
              </div>

              {/* Z-Depth Realtime Telemetry Display */}
              <div className="flex items-center gap-2">
                <span
                  ref={hudDepthLabelRef}
                  className="text-[11px] font-mono font-bold tracking-widest text-[#e5b85a] bg-black/70 px-2.5 py-0.5 rounded border border-[#e5b85a]/40 shadow-sm"
                >
                  Z: 000m
                </span>
              </div>
            </div>

            {/* Cross-Section Elevation Track Profile (5 Chamber Nodes) */}
            <div className="py-1.5">
              <div className="flex items-center justify-between text-[8px] font-mono text-[#faf8f5]/50 mb-1.5 tracking-wider uppercase">
                <span>ELEVATION CROSS-SECTION</span>
                <span>Z: 0m → -1520m</span>
              </div>

              {/* Stepped Elevation Track */}
              <div className="grid grid-cols-5 gap-1.5">
                {KINGDOM_CHAMBERS.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => navigateToChamber(i)}
                    title={`Google Earth Flythrough to Chamber ${c.roman}: ${c.name} (${c.zStart}m)`}
                    className={`group relative flex flex-col p-2 rounded-lg border text-left transition-all duration-300 cursor-pointer ${
                      activeChamberIdx === i
                        ? 'border-[#d4af37] bg-[#d4af37]/20 shadow-[0_0_18px_rgba(212,175,55,0.35)] scale-[1.02]'
                        : 'border-white/10 bg-black/50 hover:border-white/35'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9px] font-mono font-bold text-[#faf8f5]">
                        {c.roman}
                      </span>
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          activeChamberIdx === i ? 'bg-[#d4af37] animate-ping' : 'bg-white/20'
                        }`}
                      />
                    </div>
                    <span className="text-[7px] font-mono text-[#faf8f5]/60 truncate">
                      {c.elevation}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Camera Metrics & Autopilot Actions Bar */}
            <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[9px] font-mono text-[#faf8f5]/70">
              <div className="flex items-center gap-3">
                <span title="Camera pitch angle">
                  PITCH: <span ref={hudPitchLabelRef} className="text-[#faf8f5] font-semibold">+0.0°</span>
                </span>
                <span title="Optical dolly zoom focal length">
                  LENS: <span ref={hudFocalLabelRef} className="text-[#faf8f5] font-semibold">50mm (1200px)</span>
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {/* Autopilot Tour Button */}
                <button
                  type="button"
                  onClick={toggleAutoTour}
                  title="Autopilot Cinematic Tour (P)"
                  className={`p-1.5 px-2.5 rounded-md border text-[9px] uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer ${
                    isAutoTour
                      ? 'border-[#d4af37] bg-[#d4af37] text-black font-bold shadow-md'
                      : 'border-white/15 bg-white/5 text-[#faf8f5] hover:border-white/40'
                  }`}
                >
                  {isAutoTour ? <Pause size={11} /> : <Play size={11} />}
                  <span className="hidden sm:inline">{isAutoTour ? 'PAUSE' : 'TOUR'}</span>
                </button>

                {/* Pure 3D Toggle */}
                <button
                  type="button"
                  onClick={togglePure3D}
                  title="Toggle Pure 3D View (V)"
                  className={`p-1.5 px-2 rounded-md border text-[9px] uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer ${
                    isPure3D
                      ? 'border-[#d4af37] bg-[#d4af37] text-black font-bold'
                      : 'border-white/15 bg-white/5 text-[#faf8f5] hover:border-white/40'
                  }`}
                >
                  <Eye size={11} />
                  <span className="hidden sm:inline">{isPure3D ? '3D ON' : '3D'}</span>
                </button>

                {/* Optics Menu Toggle */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick(600, 0.02, 0.02);
                    setIsOpticsOpen((prev) => !prev);
                  }}
                  title="Optics & Atmosphere Settings (O)"
                  className={`p-1.5 px-2 rounded-md border text-[9px] uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer ${
                    isOpticsOpen
                      ? 'border-[#b76e79] bg-[#b76e79]/35 text-white'
                      : 'border-white/15 bg-white/5 text-[#faf8f5] hover:border-white/40'
                  }`}
                >
                  <Sliders size={11} />
                  <span className="hidden sm:inline">OPTICS</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Right Edge Depth Scrubber */}
          <div
            className="fixed right-5 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-center gap-3 pointer-events-none"
            aria-hidden="true"
          >
            <span className="text-[8px] font-mono tracking-widest uppercase text-[#faf8f5]/45 -rotate-90 origin-center mb-4 font-semibold">
              DEPTH -1520M
            </span>
            <div className="w-[2px] h-40 bg-[rgba(245,242,237,0.15)] relative overflow-hidden rounded-full">
              <div
                ref={hudProgressBarRef}
                className="w-full bg-gradient-to-b from-[#b76e79] via-[#c5a07a] to-[#e5b85a] transition-all duration-150 ease-out shadow-[0_0_10px_#e5b85a]"
                style={{ height: '0%' }}
              />
            </div>
            <span className="text-[8px] font-mono text-[#d4af37] mt-2 font-bold">
              PORTA {currentChamber.roman}
            </span>
          </div>
        </>
      )}

      {/* ========================================================================= */}
      {/* OPTICS & ATMOSPHERE MODAL / DRAWER                                        */}
      {/* ========================================================================= */}
      {isOpticsOpen && (
        <aside
          role="dialog"
          aria-modal="true"
          aria-labelledby="optics-title"
          className="fixed bottom-24 right-6 sm:right-8 z-50 pointer-events-auto w-80 sm:w-96 rounded-2xl bg-[#0c0b0a]/95 backdrop-blur-2xl border border-[#d4af37]/45 text-[#faf8f5] p-5 shadow-2xl animate-fade-in"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Sliders size={14} className="text-[#d4af37]" />
              <h2 id="optics-title" className="text-xs font-mono tracking-[0.22em] text-[#faf8f5] uppercase font-semibold">
                Camera Optics & Atmosphere
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIsOpticsOpen(false)}
              aria-label="Close optics menu"
              className="p-1 rounded-full text-white/50 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>

          <div className="space-y-4">
            {/* Autopilot Speed Controls */}
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                <span className="text-white/70 uppercase">Autopilot Tour Speed</span>
                <span className="text-[#d4af37]">{tourSpeed}x</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {([0.5, 1, 2] as const).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setTourSpeed(spd)}
                    className={`py-1.5 rounded-lg text-[9px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                      tourSpeed === spd
                        ? 'bg-[#d4af37] text-black font-bold shadow-md'
                        : 'bg-white/10 text-white/70 hover:text-white'
                    }`}
                  >
                    {spd}x Speed
                  </button>
                ))}
              </div>
            </div>

            {/* Fog Density Slider */}
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                <span className="text-white/70 uppercase">Volumetric Fog Density</span>
                <span className="text-[#d4af37]">{fogDensity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={fogDensity}
                onChange={(e) => setFogDensity(parseInt(e.target.value, 10))}
                className="w-full accent-[#d4af37] bg-white/10 h-1.5 rounded-full cursor-pointer"
              />
            </div>

            {/* Anamorphic 2.39:1 Cinema Letterbox Mode */}
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <div>
                <span className="text-[10px] font-mono text-white block uppercase">2.39:1 Cinema Letterbox</span>
                <span className="text-[9px] text-white/50">Panavision anamorphic matte bars</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick(800, 0.02, 0.02);
                  setIsLetterbox((prev) => !prev);
                }}
                className={`px-3 py-1 rounded-full text-[9px] font-mono font-bold uppercase transition-all cursor-pointer ${
                  isLetterbox
                    ? 'bg-[#d4af37] text-black shadow-md'
                    : 'bg-white/10 text-white/60 hover:text-white'
                }`}
              >
                {isLetterbox ? 'ACTIVE' : 'OFF'}
              </button>
            </div>

            {/* Camera Stabilizer */}
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <div>
                <span className="text-[10px] font-mono text-white block uppercase">Camera Stabilizer</span>
                <span className="text-[9px] text-white/50">Dampens mouse tilt for smooth flythrough</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick(800, 0.02, 0.02);
                  setIsStabilized((prev) => !prev);
                }}
                className={`px-3 py-1 rounded-full text-[9px] font-mono font-bold uppercase transition-all cursor-pointer ${
                  isStabilized
                    ? 'bg-[#b76e79] text-white shadow-md'
                    : 'bg-white/10 text-white/60 hover:text-white'
                }`}
              >
                {isStabilized ? 'LOCKED' : 'FREE'}
              </button>
            </div>

            {/* Pentatonic Portal Chime */}
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <div>
                <span className="text-[10px] font-mono text-white block uppercase">Portal Acoustic Chime</span>
                <span className="text-[9px] text-white/50">Web Audio pentatonic chime on entrance</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick(800, 0.02, 0.02);
                  setIsChimeEnabled((prev) => !prev);
                }}
                className={`px-3 py-1 rounded-full text-[9px] font-mono font-bold uppercase transition-all cursor-pointer ${
                  isChimeEnabled
                    ? 'bg-[#c5a07a] text-black shadow-md'
                    : 'bg-white/10 text-white/60 hover:text-white'
                }`}
              >
                {isChimeEnabled ? 'ACTIVE' : 'MUTED'}
              </button>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
