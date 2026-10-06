'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Play,
  Pause,
  Search,
  Volume2,
  VolumeX,
  ChevronRight,
  ArrowUpRight,
  ShieldCheck,
  Disc,
  Waves,
  Sliders,
  Sparkles,
  ArrowDown,
  Layers,
  Activity,
  Compass,
  Eye,
} from 'lucide-react';
import { soundEngine } from '../lib/soundEngine';
import { TransmissionModal } from '../components/TransmissionModal';
import { SearchOverlay } from '../components/ui/SearchOverlay';
import { HarmonicMatrixModal } from '../components/portal/HarmonicMatrixModal';
import { SpatialHUDModal } from '../components/portal/SpatialHUDModal';
import { MonolithDossierModal } from '../components/portal/MonolithDossierModal';
import { VirtualKingdomStage } from '../components/portal/VirtualKingdomStage';

const MONOLITH_MODES = [
  {
    id: 'obsidian',
    name: 'Sovereign Obsidian',
    image: '/THE GIRAGON.png',
    freq: 432,
    material: 'Matte Obsidian & Black Rhodium',
    density: '2.65 g/cm³',
    field: 'Vacuum Absorption',
    desc: 'Light absorption 99.4% • 432 Hz Pythagorean resonance',
  },
  {
    id: 'glory',
    name: 'Alabaster Glory',
    image: '/girgonglory.png',
    freq: 528,
    material: 'Calcified Marble & Platinum Leaf',
    density: '2.71 g/cm³',
    field: 'Harmonic Diffusion',
    desc: 'Crystalline diffusion • 528 Hz transformation harmonic',
  },
  {
    id: 'rose',
    name: 'Rose Alloy Sanctum',
    image: '/ROSE GOLD GIRAGON.png',
    freq: 648,
    material: 'Brushed Rose Gold #B76E79 & Oxblood',
    density: '15.5 g/cm³',
    field: 'Resonant Reflection',
    desc: 'Brushed #B76E79 rose gold alloy • 648 Hz master resonance',
  },
];

const STEM_DATA = [
  { name: '01 Orchestral Brass & Horns', freq: '320 - 4.2k Hz', role: 'Heroic Cadence' },
  { name: '02 28 Hz Sub-Modular Bass', freq: '28 - 90 Hz', role: 'Infrasonic Gravity' },
  { name: '03 Cathedral Regal Choir', freq: '440 - 3.8k Hz', role: 'Liturgical Chants' },
  { name: '04 Pythagorean Chimes', freq: '432 / 864 Hz', role: 'Harmonic Alignment' },
];

export default function Home() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(222); // 03:42 default
  const [activeModeIdx, setActiveModeIdx] = useState(0);
  const [isTransmissionOpen, setIsTransmissionOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isHarmonicsOpen, setIsHarmonicsOpen] = useState(false);
  const [isHUDOpen, setIsHUDOpen] = useState(false);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [isSubDroneActive, setIsSubDroneActive] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const togglePlayAudio = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      soundEngine.playClick(400, 0.02, 0.02);
    } else {
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          soundEngine.playHarmonicChime(432);
          if (audioRef.current) {
            soundEngine.connectAudioElement(audioRef.current);
          }
        })
        .catch(() => {
          setIsPlaying(true);
        });
    }
  }, [isPlaying]);

  // Keyboard Shortcuts Listener (Cmd+K, C, T, S, 1-3, ?)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        setIsTransmissionOpen(false);
        setIsSearchOpen(false);
        setIsHarmonicsOpen(false);
        setIsHUDOpen(false);
        setIsDossierOpen(false);
        return;
      }

      if (['1', '2', '3'].includes(e.key)) {
        const modeIdx = parseInt(e.key, 10) - 1;
        setActiveModeIdx(modeIdx);
        soundEngine.playHarmonicChime(MONOLITH_MODES[modeIdx].freq);
        return;
      }

      if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        soundEngine.playHarmonicChime(528);
        setIsHarmonicsOpen((prev) => !prev);
        return;
      }

      if (e.key === '?' || e.key.toLowerCase() === 'h') {
        e.preventDefault();
        soundEngine.playClick(900, 0.02, 0.02);
        setIsHUDOpen((prev) => !prev);
        return;
      }

      if (e.key.toLowerCase() === 't') {
        e.preventDefault();
        soundEngine.playHarmonicChime(540);
        setIsTransmissionOpen(true);
        return;
      }

      if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        soundEngine.playClick(520, 0.03, 0.02);
        const active = soundEngine.toggleSubHarmonic();
        setIsSubDroneActive(active);
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlayAudio();
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlayAudio]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      if (audioRef.current.duration && !isNaN(audioRef.current.duration)) {
        setDuration(audioRef.current.duration);
      }
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || duration === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    audioRef.current.currentTime = pct * duration;
    setCurrentTime(pct * duration);
    soundEngine.playClick(800, 0.015, 0.015);
  };

  const scrollToExhibition = () => {
    soundEngine.playHarmonicChime(528);
    const target =
      document.getElementById('chamber-origins') ||
      document.getElementById('chamber-rotunda') ||
      document.getElementById('exhibition');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentMode = MONOLITH_MODES[activeModeIdx];

  return (
    <div className="min-h-screen bg-[#070605] text-[#faf8f5] selection:bg-[#b76e79] selection:text-[#faf8f5] relative overflow-x-hidden">
      {/* 3D Staged Virtual Kingdom Background Environment */}
      <VirtualKingdomStage />

      {/* Hidden Master Audio Reference */}
      <audio
        ref={audioRef}
        src="/music/behold-the-twisted-beast.mp3"
        preload="metadata"
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => setIsPlaying(false)}
      />

      {/* ============================================================ */}
      {/* FOREGROUND DOM PAGE CONTENT (COLLAPSED IN PURE 3D MODE)       */}
      {/* ============================================================ */}
      <div id="page-content-wrapper" className="relative z-10">
        {/* ============================================================ */}
        {/* HAUTE COUTURE TOP NAVIGATION BAR                             */}
        {/* ============================================================ */}
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#070605]/80 border-b border-white/10 px-6 sm:px-12 lg:px-16 py-4.5 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-6">
          {/* Atelier Monogram & Brand Signature */}
          <div className="flex items-center gap-4">
            <Link
              href="/"
              onClick={() => soundEngine.playClick(900, 0.02, 0.02)}
              className="group flex items-center gap-3.5"
            >
              <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center group-hover:border-[#b76e79] group-hover:bg-white/10 transition-all duration-300">
                <span className="font-serif text-sm font-normal text-[#faf8f5]">K</span>
              </div>
              <div>
                <span className="font-serif text-base sm:text-lg tracking-[0.25em] uppercase font-normal block leading-none text-[#faf8f5]">
                  KINGSHADP
                </span>
                <span className="text-[9px] tracking-[0.28em] uppercase text-[#b76e79] font-medium block mt-1">
                  Atelier & Sanctum • 432 Hz
                </span>
              </div>
            </Link>
          </div>

          {/* Editorial Salons Links */}
          <nav className="hidden md:flex items-center gap-9" aria-label="Main Navigation">
            <Link
              href="/music"
              className="text-[11px] uppercase tracking-[0.22em] font-medium text-[#faf8f5]/65 hover:text-white transition-colors"
            >
              The Music
            </Link>
            <Link
              href="/visuals"
              className="text-[11px] uppercase tracking-[0.22em] font-medium text-[#faf8f5]/65 hover:text-white transition-colors"
            >
              The Darkroom
            </Link>
            <Link
              href="/archive"
              className="text-[11px] uppercase tracking-[0.22em] font-medium text-[#faf8f5]/65 hover:text-white transition-colors"
            >
              The Records
            </Link>
            <Link
              href="/shop"
              className="text-[11px] uppercase tracking-[0.22em] font-medium text-[#faf8f5]/65 hover:text-white transition-colors"
            >
              The Collection
            </Link>
            <Link
              href="/story"
              className="text-[11px] uppercase tracking-[0.22em] font-medium text-[#faf8f5]/65 hover:text-white transition-colors"
            >
              The Lore
            </Link>
          </nav>

          {/* Right Haute Utility Controls */}
          <div className="flex items-center gap-3">
            {/* Live Audiophile Pill */}
            <button
              type="button"
              onClick={togglePlayAudio}
              className={`px-3.5 py-1.5 rounded-full border text-[11px] tracking-[0.18em] uppercase flex items-center gap-2.5 transition-all duration-300 ${
                isPlaying
                  ? 'bg-[#b76e79] text-white border-[#b76e79] shadow-[0_0_20px_rgba(183,110,121,0.4)]'
                  : 'bg-white/5 hover:bg-white/10 text-[#faf8f5] border-white/15 hover:border-white/30'
              }`}
              title="Audition 432 Hz Master"
            >
              {isPlaying ? (
                <>
                  <div className="flex items-end gap-0.5 h-3">
                    <span className="w-0.5 h-full bg-white animate-pulse" />
                    <span className="w-0.5 h-2 bg-white animate-pulse delay-75" />
                    <span className="w-0.5 h-2.5 bg-white animate-pulse delay-150" />
                  </div>
                  <span className="text-[10px] font-medium">PLAYING 432 HZ</span>
                </>
              ) : (
                <>
                  <Play size={11} className="ml-0.5 text-[#b76e79]" />
                  <span className="hidden sm:inline text-[10px] font-medium">AUDITION 432 HZ</span>
                </>
              )}
            </button>

            {/* Pure 3D Spatial Kingdom View Trigger */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playHarmonicChime(432);
                document.body.classList.toggle('pure-3d-active');
              }}
              title="Toggle Pure 3D Kingdom View (V)"
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#d4af37]/35 hover:border-[#d4af37] bg-[#d4af37]/10 hover:bg-[#d4af37]/20 text-[10px] uppercase tracking-[0.2em] font-medium text-[#d4af37] transition-all cursor-pointer"
            >
              <Eye size={12} />
              <span>3D FLYTHROUGH (V)</span>
            </button>

            {/* Universal Search Modal Trigger */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick(900, 0.02, 0.02);
                setIsSearchOpen(true);
              }}
              title="Search Archive (⌘K)"
              className="p-2 text-[#faf8f5]/60 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            >
              <Search size={15} />
            </button>

            {/* Private Inquiry Trigger */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playHarmonicChime(540);
                setIsTransmissionOpen(true);
              }}
              title="Private Dispatch"
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] font-medium text-[#faf8f5]/65 hover:text-[#b76e79] transition-colors px-2 py-1"
            >
              <span>Inquire</span>
            </button>
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* CHAMBER I: GRAND ENTRANCE · EXPANSIVE ARCHITECTURAL HERO     */}
      {/* EXPANSIVE NEGATIVE SPACE · MONUMENTAL CINEMATIC SCALE        */}
      {/* ============================================================ */}
      <section
        id="chamber-threshold"
        className="relative z-10 min-h-[92vh] sm:min-h-screen flex flex-col justify-between px-6 sm:px-12 lg:px-16 pt-16 sm:pt-24 pb-12 max-w-7xl mx-auto w-full"
      >
        {/* Subtle Archival Atelier Whispers */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 text-[10px] tracking-[0.32em] font-mono uppercase text-[#faf8f5]/50">
          <div className="flex items-center gap-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37] animate-ping" />
            <span className="text-[#d4af37]">PORTA I · THE THRESHOLD</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-[#faf8f5]/40">
            <span>Z: 000M</span>
            <span>·</span>
            <span>432 HZ PYTHAGOREAN ALIGNMENT</span>
            <span>·</span>
            <span>OPUS MMXXVI</span>
          </div>
        </div>

        {/* EXPANSIVE CENTRAL SANCTUARY: VAST NEGATIVE SPACE & MONUMENTAL PRESENCE */}
        <div className="my-auto py-12 sm:py-20 flex flex-col items-center text-center">
          <span className="text-[11px] sm:text-xs font-mono tracking-[0.42em] uppercase text-[#d4af37] block mb-6 font-medium">
            ATELIER OF SOUND & MONOLITHIC FORM
          </span>

          {/* MONUMENTAL DISPLAY TITULAR PRESENCE */}
          <h1 className="font-serif font-extralight text-7xl sm:text-9xl md:text-[10rem] lg:text-[11.5rem] xl:text-[13rem] tracking-[-0.035em] leading-[0.86] text-[#faf8f5] mb-8 select-none drop-shadow-[0_20px_50px_rgba(0,0,0,0.9)]">
            KINGSHADP
          </h1>

          {/* MYSTERIOUS EDITORIAL APHORISM */}
          <p className="font-serif italic text-2xl sm:text-3xl md:text-4xl text-[#d4af37]/90 font-light tracking-wide max-w-2xl mb-5 drop-shadow-md">
            &ldquo;Not a rumor. Not a title. A name.&rdquo;
          </p>

          <p className="text-xs sm:text-sm font-light text-[#faf8f5]/60 tracking-[0.18em] uppercase max-w-lg mb-14 drop-shadow-sm leading-relaxed">
            Where 432 Hz orchestral sound, subtractive monolithic mass, and authenticated studio evidence converge into a living universe.
          </p>

          {/* RESTRAINED HAUTE INTERACTION ROW */}
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={scrollToExhibition}
              className="group relative inline-flex items-center justify-center gap-4 px-10 sm:px-12 py-4 bg-gradient-to-r from-[#b76e79] via-[#c5a07a] to-[#d4af37] text-white hover:brightness-110 text-xs font-semibold uppercase tracking-[0.28em] transition-all duration-500 rounded-sm shadow-[0_0_40px_rgba(212,175,55,0.35)] cursor-pointer"
            >
              <span>ENTER THE SANCTUM</span>
              <ChevronRight
                size={15}
                className="text-white group-hover:translate-x-1.5 transition-transform duration-300"
              />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playHarmonicChime(432);
                document.body.classList.add('pure-3d-active');
              }}
              className="inline-flex items-center gap-3 px-8 sm:px-10 py-4 border border-[#d4af37]/45 hover:border-[#d4af37] bg-black/60 hover:bg-[#d4af37]/15 text-xs font-semibold uppercase tracking-[0.24em] text-[#d4af37] hover:text-white transition-all duration-300 rounded-sm backdrop-blur-md shadow-[0_0_25px_rgba(212,175,55,0.2)] cursor-pointer"
            >
              <Sparkles size={14} className="text-[#d4af37]" />
              <span>SPATIAL EXPLORATION (V)</span>
            </button>

            <button
              type="button"
              onClick={togglePlayAudio}
              className="inline-flex items-center gap-3 px-7 sm:px-9 py-4 border border-white/20 hover:border-white/50 bg-black/40 hover:bg-black/70 text-xs font-medium uppercase tracking-[0.24em] text-[#faf8f5] transition-all duration-300 rounded-sm backdrop-blur-md cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause size={14} className="text-[#d4af37]" />
                  <span>PAUSE MASTER AUDIO</span>
                </>
              ) : (
                <>
                  <Play size={14} className="text-[#d4af37] ml-0.5" />
                  <span>AUDITION 432 HZ MASTER</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* QUIET ARCHITECTURAL PERIMETER TELEMETRY */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#faf8f5]/50 tracking-wider">
          <div className="flex items-center gap-3 text-left">
            <span className="text-[9px] uppercase tracking-[0.28em] text-[#d4af37]">CHAMBER I / V</span>
            <span className="text-white/20">·</span>
            <span className="text-[10px] text-[#faf8f5]/70 uppercase">OBSIDIAN & RHODIUM MONOLITH CORE</span>
          </div>

          <button
            type="button"
            onClick={scrollToExhibition}
            className="flex items-center gap-2 text-[10px] tracking-[0.26em] uppercase text-[#d4af37] hover:text-white transition-colors cursor-pointer group"
          >
            <span>DESCEND INTO THE KINGDOM</span>
            <ArrowDown size={13} className="animate-bounce group-hover:translate-y-1 transition-transform" />
          </button>

          <div className="text-right hidden sm:block">
            <span className="text-[10px] uppercase text-[#faf8f5]/60 tracking-widest">
              OPUS MMXXVI · LOS ANGELES STUDIO
            </span>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* CHAMBER II: MOVEMENT I - THE OPUS VITRINE                    */}
      {/* ============================================================ */}
      <section
        id="chamber-rotunda"
        className="relative z-10 py-24 sm:py-32 px-6 sm:px-12 lg:px-16 border-t border-white/10 bg-transparent"
      >
        <div id="exhibition" className="max-w-7xl mx-auto rounded-sm p-8 sm:p-12 lg:p-16 bg-[#0c0b0a]/75 backdrop-blur-2xl border border-white/10 shadow-2xl">
          {/* Movement Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8 mb-16">
            <div>
              <span className="text-[10px] tracking-[0.32em] uppercase text-[#b76e79] font-medium block mb-2">
                Movement I • Sovereign Opus
              </span>
              <h2 className="text-4xl sm:text-6xl font-serif font-light text-[#faf8f5] tracking-tight">
                Behold the <span className="italic text-[#b76e79]">Twisted Beast.</span>
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#faf8f5]/65 leading-relaxed font-light">
              The primary acoustic codex of the Sanctum. Orchestrated with analog horns, cathedral Latinate
              chants by the KSP Cathedral Regal Choir, and a 28 Hz subterranean fundamental drone.
            </p>
          </div>

          {/* Exhibition Plinth Duplex */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left: Floating Vinyl Vitrine with Interactive Spin */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[420px] aspect-square group">
                {/* 180g Vinyl Record peeking out / spinning */}
                <div
                  className={`absolute top-0 right-0 w-full h-full rounded-full bg-[#121110] border-4 border-[#222] shadow-2xl flex items-center justify-center transition-all duration-700 ${
                    isPlaying
                      ? 'translate-x-12 sm:translate-x-16 rotate-45 animate-spin-slow'
                      : 'translate-x-4 sm:translate-x-6'
                  }`}
                  style={{
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.75)',
                    background:
                      'radial-gradient(circle, #2a2826 0%, #121110 40%, #080808 70%, #1a1816 100%)',
                  }}
                >
                  {/* Subtle Vinyl Grooves */}
                  <div className="w-[85%] h-[85%] rounded-full border border-white/5 flex items-center justify-center">
                    <div className="w-[70%] h-[70%] rounded-full border border-white/5 flex items-center justify-center">
                      <div className="w-[50%] h-[50%] rounded-full border border-white/5 flex items-center justify-center">
                        {/* Center Vinyl Label */}
                        <div className="w-24 h-24 rounded-full bg-[#b76e79] border-2 border-[#faf8f5] flex flex-col items-center justify-center text-center p-2 text-[#faf8f5]">
                          <span className="font-serif text-[10px] tracking-widest font-normal uppercase">
                            KINGSHADP
                          </span>
                          <span className="text-[7px] tracking-wider uppercase opacity-80">
                            432 Hz Master
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Heavyweight Album Sleeve Cover */}
                <div className="relative w-full h-full rounded-sm overflow-hidden shadow-2xl border border-white/15 bg-[#181614] z-10">
                  <Image
                    src="/TWISTED BEART COVER ART.png"
                    alt="Behold the Twisted Beast Album Sleeve"
                    fill
                    className="object-cover"
                    priority
                  />
                  {/* Gold Archival Seal Badge */}
                  <div className="absolute top-4 left-4 px-3 py-1 bg-black/80 backdrop-blur-md border border-[#b76e79]/50 rounded-sm text-[8px] tracking-[0.24em] uppercase text-[#faf8f5] font-medium">
                    Sanctum Opus 01
                  </div>

                  <div className="absolute bottom-4 right-4 px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-sm text-[8px] tracking-[0.24em] uppercase text-[#faf8f5] font-medium">
                    24-Bit / 96kHz Lossless
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Bespoke Audiophile Plinth & Controls */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              {/* Movement Meta */}
              <div className="mb-6">
                <div className="flex items-center gap-3 text-xs tracking-[0.2em] uppercase text-[#b76e79] font-medium mb-2">
                  <span>Track 01</span>
                  <span className="w-1 h-1 rounded-full bg-[#b76e79]" />
                  <span>Key of D Minor</span>
                  <span className="w-1 h-1 rounded-full bg-[#b76e79]" />
                  <span>112 BPM</span>
                </div>
                <h3 className="text-3xl sm:text-4xl font-serif font-light text-[#faf8f5] mb-3">
                  Behold, the Twisted Beast
                </h3>
                <p className="text-sm text-[#faf8f5]/70 font-light leading-relaxed">
                  Engineered with subterranean 28 Hz resonance and paired with Latinate liturgical invocations.
                  Every acoustic reflection is preserved without dynamic compression.
                </p>
              </div>

              {/* Lyrical Inscription Vitrine */}
              <div className="p-5 sm:p-6 rounded-sm bg-black/50 border border-white/10 mb-8 shadow-sm">
                <span className="text-[9px] tracking-[0.26em] uppercase text-[#b76e79] font-medium block mb-2">
                  Lyrical Inscription (Liturgical Verse)
                </span>
                <p className="font-serif italic text-base sm:text-lg text-[#faf8f5] leading-relaxed">
                  &ldquo;A spirit carved in muscle, rising through the stone. I am the fire and the storm,
                  sovereign on the throne. Kyrie, Aeterna — whispers in the gold.&rdquo;
                </p>
              </div>

              {/* Brushed Rose-Gold Scrub Plinth */}
              <div className="space-y-3 mb-8">
                <div
                  role="slider"
                  aria-label="Audio scrubber"
                  aria-valuenow={Math.round(currentTime)}
                  aria-valuemin={0}
                  aria-valuemax={Math.round(duration)}
                  tabIndex={0}
                  onClick={handleSeek}
                  className="group relative h-2.5 bg-white/10 hover:bg-white/20 rounded-full cursor-pointer transition-all flex items-center"
                >
                  <div
                    className="h-full bg-gradient-to-r from-[#b76e79] via-[#c5a07a] to-[#d4af37] rounded-full relative"
                    style={{
                      width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%`,
                    }}
                  >
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-[#b76e79] rounded-full shadow-lg group-hover:scale-125 transition-transform" />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs tracking-wider font-light text-[#faf8f5]/50">
                  <span>{formatTime(currentTime)}</span>
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#b76e79] font-medium">
                    432 Hz Master Tape
                  </span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Audiophile Interaction Tools */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 mb-8">
                <button
                  type="button"
                  onClick={togglePlayAudio}
                  className="px-8 py-3.5 bg-gradient-to-r from-[#b76e79] to-[#c5a07a] text-white hover:brightness-110 text-xs font-semibold uppercase tracking-[0.22em] transition-all rounded-sm shadow-lg flex items-center gap-2.5"
                >
                  {isPlaying ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
                  <span>{isPlaying ? 'PAUSE TRACK' : 'PLAY MASTER'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const active = soundEngine.toggleSubHarmonic();
                    setIsSubDroneActive(active);
                  }}
                  className={`px-6 py-3.5 border text-xs font-medium uppercase tracking-[0.2em] transition-all rounded-sm flex items-center gap-2 ${
                    isSubDroneActive
                      ? 'border-[#b76e79] bg-[#b76e79]/20 text-[#b76e79]'
                      : 'border-white/15 bg-white/5 text-[#faf8f5] hover:border-white/30'
                  }`}
                >
                  <Waves size={14} />
                  <span>28 HZ SUB-BASS {isSubDroneActive ? 'ON' : 'OFF'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsHarmonicsOpen(true)}
                  className="px-6 py-3.5 border border-white/15 bg-white/5 hover:border-white/30 text-xs font-medium uppercase tracking-[0.2em] text-[#faf8f5] transition-all rounded-sm flex items-center gap-2"
                >
                  <Activity size={14} className="text-[#b76e79]" />
                  <span>ACOUSTIC MATRIX</span>
                </button>
              </div>

              {/* Direct Album Actions */}
              <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <Link
                  href="/music"
                  className="text-xs uppercase tracking-[0.22em] font-medium text-[#faf8f5] hover:text-[#b76e79] transition-colors flex items-center gap-2"
                >
                  <span>Examine Complete Discography</span>
                  <ArrowUpRight size={14} />
                </Link>

                <Link
                  href="/shop"
                  className="text-xs uppercase tracking-[0.22em] font-medium text-[#b76e79] hover:text-white transition-colors"
                >
                  Reserve 180g Heavyweight Vinyl ($45) →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* CHAMBER II: VAULT OF ORIGINS · Z: -280m to -590m             */}
      {/* PORTA II · VAULT OF ORIGINS                                  */}
      {/* ============================================================ */}
      <section
        id="chamber-origins"
        className="relative z-10 py-24 sm:py-32 px-6 sm:px-12 lg:px-16 border-t border-white/10 bg-transparent"
      >
        <div id="chamber-vault" className="sr-only" />
        <div className="max-w-7xl mx-auto space-y-24">
          {/* Movement II: The Creative Creed & Couture Portraiture */}
          <div className="rounded-sm p-8 sm:p-12 lg:p-16 bg-[#0c0b0a]/75 backdrop-blur-2xl border border-white/10 shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Left: High-Fashion Portraiture of KingShadP */}
              <div className="lg:col-span-5">
                <div className="relative w-full aspect-[4/5] rounded-sm overflow-hidden border border-white/15 shadow-2xl bg-black group">
                  <Image
                    src="/KINGSHADP PHOTO.png"
                    alt="KingShadP Portraiture"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  {/* Archival Museum Inscription Plaque */}
                  <div className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-black/95 via-black/70 to-transparent text-[#faf8f5]">
                    <span className="text-[9px] tracking-[0.3em] uppercase text-[#b76e79] font-medium block mb-1">
                      Authentic Archival Inscription
                    </span>
                    <h4 className="font-serif text-xl sm:text-2xl font-light text-white">
                      KingShadP • Sovereign Architect
                    </h4>
                    <p className="text-[10px] text-white/60 tracking-wider font-light mt-0.5">
                      Plate Ref. KSP-PORTRAIT-2026 • Los Angeles Studio
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: The Philosophy of Evidence */}
              <div className="lg:col-span-7 flex flex-col justify-center">
                <span className="text-[10px] tracking-[0.34em] uppercase text-[#b76e79] font-medium block mb-4">
                  Movement II • The Creative Creed
                </span>

                <h2 className="text-4xl sm:text-6xl font-serif font-light text-[#faf8f5] tracking-tight leading-[1.05] mb-8">
                  &ldquo;Everything I make leaves <span className="italic text-[#b76e79]">evidence.&rdquo;</span>
                </h2>

                <p className="text-base sm:text-lg text-[#faf8f5]/75 font-light leading-relaxed mb-8">
                  KingShadP is not an ephemeral brand or transient performer. It is a rigorous, multidisciplinary
                  atelier spanning orchestral composition, monolithic sculpture, high-fashion archival design,
                  and unfiltered truth. Every artifact released is cataloged with museum permanence.
                </p>

                {/* Three Atelier Tenets */}
                <div className="space-y-6 pt-6 border-t border-white/10 mb-10">
                  <div className="flex items-start gap-4">
                    <span className="font-serif text-lg text-[#b76e79] font-normal">I.</span>
                    <div>
                      <h5 className="font-serif text-lg text-[#faf8f5] font-normal mb-1">Infrasonic Weight</h5>
                      <p className="text-xs text-[#faf8f5]/65 leading-relaxed font-light">
                        All compositions are anchored by deep physical bass notes (18–28 Hz) and tuned strictly
                        to 432 Hz Pythagorean harmonic resonance for biological equilibrium.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <span className="font-serif text-lg text-[#b76e79] font-normal">II.</span>
                    <div>
                      <h5 className="font-serif text-lg text-[#faf8f5] font-normal mb-1">Subtractive Geometry</h5>
                      <p className="text-xs text-[#faf8f5]/65 leading-relaxed font-light">
                        The Giragon monolithic study explores sovereign form through raw obsidian, calcified marble,
                        and brushed rose gold alloys—stripping away ornament to reveal pure mass.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <span className="font-serif text-lg text-[#b76e79] font-normal">III.</span>
                    <div>
                      <h5 className="font-serif text-lg text-[#faf8f5] font-normal mb-1">Lossless Provenance</h5>
                      <p className="text-xs text-[#faf8f5]/65 leading-relaxed font-light">
                        Every studio manuscript, vocal stem, and maquette prototype is preserved in the Permanent
                        Vault with authenticated catalog numbers and date stamps.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <Link
                    href="/story"
                    className="inline-flex items-center gap-3 px-8 py-4 bg-white/10 hover:bg-[#b76e79] text-white text-xs uppercase tracking-[0.24em] font-medium transition-all rounded-sm border border-white/15"
                  >
                    <span>Examine Executive Profile & Lore</span>
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Movement III: The Giragon Monolith Gallery */}
          <div className="rounded-sm p-8 sm:p-12 lg:p-16 bg-[#0c0b0a]/75 backdrop-blur-2xl border border-white/10 shadow-2xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8 mb-16">
              <div>
                <span className="text-[10px] tracking-[0.32em] uppercase text-[#b76e79] font-medium block mb-2">
                  Movement III • Dimensional Studies
                </span>
                <h2 className="text-4xl sm:text-6xl font-serif font-light text-white tracking-tight">
                  The Giragon <span className="italic text-[#b76e79]">Monolithic Studies.</span>
                </h2>
              </div>
              <p className="max-w-md text-sm text-white/60 leading-relaxed font-light">
                High-altitude sculptural maquettes exploring mass, acoustic reflection, and elemental metallurgy.
                Select any study to audition its calibrated harmonic resonance.
              </p>
            </div>

            {/* Triptych Visual Studies Gallery */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-14">
              {MONOLITH_MODES.map((study, idx) => (
                <button
                  type="button"
                  key={study.id}
                  onClick={() => {
                    setActiveModeIdx(idx);
                    soundEngine.playHarmonicChime(study.freq);
                  }}
                  className={`group text-left border p-6 rounded-sm transition-all duration-500 cursor-pointer ${
                    activeModeIdx === idx
                      ? 'border-[#b76e79] bg-white/[0.08] shadow-2xl'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/30'
                  }`}
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-black/60 rounded-sm mb-6">
                    <Image
                      src={study.image}
                      alt={study.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute top-3 right-3 px-2.5 py-1 bg-black/80 backdrop-blur-sm rounded-sm text-[9px] tracking-widest uppercase text-[#b76e79] font-medium">
                      {study.freq} Hz
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-serif text-2xl text-white font-normal group-hover:text-[#b76e79] transition-colors">
                      {study.name}
                    </h4>
                    <span className="text-[10px] text-white/40 tracking-widest uppercase">
                      Phase 0{idx + 1}
                    </span>
                  </div>

                  <p className="text-xs text-white/50 font-light leading-relaxed mb-4">
                    {study.desc}
                  </p>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-white/40">
                    <span>{study.material}</span>
                    <span className="text-[#b76e79] font-medium tracking-wide">
                      {activeModeIdx === idx ? '● Calibrated' : 'Audition →'}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Dossier Accession Card */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-8 border border-white/10 rounded-sm bg-white/[0.02]">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#b76e79]/15 border border-[#b76e79]/40 flex items-center justify-center text-[#b76e79]">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <span className="font-serif text-lg text-white block font-normal">
                    Monolith Architectural Dossier
                  </span>
                  <span className="text-xs text-white/50 font-light">
                    Fabrication blueprints, geometry ratios, and acoustic damping specifications for {currentMode.name}.
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsDossierOpen(true)}
                className="px-8 py-3.5 bg-[#b76e79] text-white text-xs font-medium uppercase tracking-[0.22em] hover:bg-white hover:text-black transition-colors rounded-sm whitespace-nowrap shadow-lg"
              >
                Examine Architectural Dossier
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* CHAMBER IV: SANCTUARY OF FORM · Z: -920m to -1240m           */}
      {/* PORTA IV · SANCTUARY OF FORM                                 */}
      {/* ============================================================ */}
      <section
        id="chamber-sanctuary"
        className="relative z-10 py-24 sm:py-32 px-6 sm:px-12 lg:px-16 border-t border-white/10 bg-transparent"
      >
        <div id="chamber-crypt" className="sr-only" />
        <div className="max-w-7xl mx-auto space-y-24">
          {/* Movement IV: The Four Salons */}
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8 mb-16">
              <div>
                <span className="text-[10px] tracking-[0.32em] uppercase text-[#b76e79] font-medium block mb-2">
                  Movement IV • The Curated Salons
                </span>
                <h2 className="text-4xl sm:text-6xl font-serif font-light text-[#faf8f5] tracking-tight">
                  The Four Pillars of <span className="italic text-[#b76e79]">Evidence.</span>
                </h2>
              </div>
              <p className="max-w-md text-sm text-[#faf8f5]/65 leading-relaxed font-light">
                Direct access portals into the core disciplines of KingShadP: auditory compositions, sculptural
                renderings, permanent records, and tangible relics.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
              {/* Salon 01: Sonic Architecture */}
              <Link
                href="/music"
                className="group p-8 sm:p-11 bg-[#0c0b0a]/75 backdrop-blur-xl border border-white/10 hover:border-[#b76e79] transition-all duration-500 rounded-sm flex flex-col justify-between min-h-[380px] shadow-2xl hover:shadow-[0_10px_35px_rgba(183,110,121,0.15)]"
              >
                <div>
                  <div className="flex items-center justify-between mb-7">
                    <span className="text-[10px] tracking-[0.26em] uppercase text-[#b76e79] font-medium">
                      01 / Sonic Architecture
                    </span>
                    <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-[#b76e79] group-hover:border-[#b76e79] group-hover:text-white transition-colors duration-300">
                      <ArrowUpRight size={15} />
                    </div>
                  </div>

                  <h3 className="text-3xl sm:text-4xl font-serif font-light text-[#faf8f5] group-hover:text-[#b76e79] transition-colors mb-4">
                    Acoustic Recordings & 432 Hz Masters
                  </h3>

                  <p className="text-sm font-light text-[#faf8f5]/70 leading-relaxed mb-6">
                    Songs are the foundation. Every release becomes a sonic entry into the larger KingShadP
                    codex—orchestrated with analog horns, vacuum decays, and infrasonic resonance.
                  </p>
                </div>

                <div className="pt-6 border-t border-white/10 flex items-center justify-between text-xs text-[#faf8f5]/60">
                  <span className="font-serif italic">Behold the Twisted Beast</span>
                  <span className="text-[#b76e79] font-medium tracking-wide">View Tracks →</span>
                </div>
              </Link>

              {/* Salon 02: Visual Darkroom */}
              <Link
                href="/visuals"
                className="group p-8 sm:p-11 bg-[#0c0b0a]/75 backdrop-blur-xl border border-white/10 hover:border-[#b76e79] transition-all duration-500 rounded-sm flex flex-col justify-between min-h-[380px] shadow-2xl hover:shadow-[0_10px_35px_rgba(183,110,121,0.15)]"
              >
                <div>
                  <div className="flex items-center justify-between mb-7">
                    <span className="text-[10px] tracking-[0.26em] uppercase text-[#b76e79] font-medium">
                      02 / The Darkroom
                    </span>
                    <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-[#b76e79] group-hover:border-[#b76e79] group-hover:text-white transition-colors duration-300">
                      <ArrowUpRight size={15} />
                    </div>
                  </div>

                  <h3 className="text-3xl sm:text-4xl font-serif font-light text-[#faf8f5] group-hover:text-[#b76e79] transition-colors mb-4">
                    Monolithic Sculptures & Dimensional Studies
                  </h3>

                  <p className="text-sm font-light text-[#faf8f5]/70 leading-relaxed mb-6">
                    Spatial maquettes, subtractive architecture, and raytraced metallic monoliths. High-altitude
                    studies in Rose Gold (#B76E79), Platinum, and Obsidian geometry.
                  </p>
                </div>

                <div className="pt-6 border-t border-white/10 flex items-center justify-between text-xs text-[#faf8f5]/60">
                  <span className="font-serif italic">The Giragon Master Frame</span>
                  <span className="text-[#b76e79] font-medium tracking-wide">Enter Gallery →</span>
                </div>
              </Link>

              {/* Salon 03: The Records & Archival Codex */}
              <Link
                href="/archive"
                className="group p-8 sm:p-11 bg-[#0c0b0a]/75 backdrop-blur-xl border border-white/10 hover:border-[#b76e79] transition-all duration-500 rounded-sm flex flex-col justify-between min-h-[380px] shadow-2xl hover:shadow-[0_10px_35px_rgba(183,110,121,0.15)]"
              >
                <div>
                  <div className="flex items-center justify-between mb-7">
                    <span className="text-[10px] tracking-[0.26em] uppercase text-[#b76e79] font-medium">
                      03 / The Records
                    </span>
                    <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-[#b76e79] group-hover:border-[#b76e79] group-hover:text-white transition-colors duration-300">
                      <ArrowUpRight size={15} />
                    </div>
                  </div>

                  <h3 className="text-3xl sm:text-4xl font-serif font-light text-[#faf8f5] group-hover:text-[#b76e79] transition-colors mb-4">
                    Permanent Chronology & Studio Evidence
                  </h3>

                  <p className="text-sm font-light text-[#faf8f5]/70 leading-relaxed mb-6">
                    Every sketch, keyframe, session transcription, and authenticated artifact indexed with
                    lossless metadata and verified archival provenance.
                  </p>
                </div>

                <div className="pt-6 border-t border-white/10 flex items-center justify-between text-xs text-[#faf8f5]/60">
                  <span className="font-serif italic">12 Authenticated Entries</span>
                  <span className="text-[#b76e79] font-medium tracking-wide">Explore Vault →</span>
                </div>
              </Link>

              {/* Salon 04: The Physical Collection */}
              <Link
                href="/shop"
                className="group p-8 sm:p-11 bg-[#0c0b0a]/75 backdrop-blur-xl border border-white/10 hover:border-[#b76e79] transition-all duration-500 rounded-sm flex flex-col justify-between min-h-[380px] shadow-2xl hover:shadow-[0_10px_35px_rgba(183,110,121,0.15)]"
              >
                <div>
                  <div className="flex items-center justify-between mb-7">
                    <span className="text-[10px] tracking-[0.26em] uppercase text-[#b76e79] font-medium">
                      04 / Tangible Artifacts
                    </span>
                    <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-[#b76e79] group-hover:border-[#b76e79] group-hover:text-white transition-colors duration-300">
                      <ArrowUpRight size={15} />
                    </div>
                  </div>

                  <h3 className="text-3xl sm:text-4xl font-serif font-light text-[#faf8f5] group-hover:text-[#b76e79] transition-colors mb-4">
                    Physical Relics, Vinyl & Maquettes
                  </h3>

                  <p className="text-sm font-light text-[#faf8f5]/70 leading-relaxed mb-6">
                    From heavyweight 180g vinyl records pressed at 432 Hz to cast resin monolith maquettes and
                    couture archival wearables.
                  </p>
                </div>

                <div className="pt-6 border-t border-white/10 flex items-center justify-between text-xs text-[#faf8f5]/60">
                  <span className="font-serif italic">Editions 01 — 04</span>
                  <span className="text-[#b76e79] font-medium tracking-wide">View Relics →</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* CHAMBER V: THE TRANS-OCEANIC HORIZON COLONNADE · Z: -1240m   */}
      {/* PORTA V · OCEANIC HORIZON                                    */}
      {/* ============================================================ */}
      <section
        id="chamber-horizon"
        className="relative z-10 py-24 sm:py-32 px-6 sm:px-12 lg:px-16 border-t border-white/10 bg-transparent"
      >
        <div className="max-w-7xl mx-auto space-y-16">
          {/* Oceanic Horizon Architectural Vitrine Card */}
          <div className="rounded-sm p-8 sm:p-12 lg:p-16 bg-[#0c0b0a]/80 backdrop-blur-2xl border border-[#e5b85a]/25 shadow-2xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8 mb-12">
              <div>
                <span className="text-[10px] tracking-[0.34em] uppercase text-[#e5b85a] font-medium block mb-2">
                  Chamber V · Trans-Oceanic Colonnade · 963 Hz Solar Tone
                </span>
                <h2 className="text-4xl sm:text-6xl font-serif font-light text-[#faf8f5] tracking-tight">
                  Where Stone Meets the <span className="italic text-[#e5b85a]">Infinite Calm.</span>
                </h2>
              </div>
              <p className="max-w-md text-sm text-[#faf8f5]/70 leading-relaxed font-light">
                At the terminal depth of the 1520-meter corridor, indoor coffered architecture gives way to an infinite
                calm ocean at dawn. The Imperial Golden Throne commands the horizon, flanked by twin obsidian hypercars.
              </p>
            </div>

            {/* Three Imperial Monarchy Artifacts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="p-6 rounded-sm bg-black/40 border border-white/10">
                <span className="text-[9px] font-mono tracking-widest text-[#e5b85a] uppercase block mb-1">
                  01 / The Dawn Horizon
                </span>
                <h4 className="font-serif text-xl text-white mb-2">Calm Waters & Caustics</h4>
                <p className="text-xs text-white/60 font-light leading-relaxed">
                  Real-time procedural wave caustics reflecting the solar dawn disc across glass-still waters.
                </p>
              </div>

              <div className="p-6 rounded-sm bg-[#e5b85a]/10 border border-[#e5b85a]/40 shadow-[0_0_25px_rgba(229,184,90,0.15)]">
                <span className="text-[9px] font-mono tracking-widest text-[#e5b85a] uppercase block mb-1">
                  02 / The Imperial Dais
                </span>
                <h4 className="font-serif text-xl text-white mb-2">Golden Throne</h4>
                <p className="text-xs text-white/70 font-light leading-relaxed">
                  Carved from rhodium-veined black marble and leafed in brushed 24k sovereign gold alloy.
                </p>
              </div>

              <div className="p-6 rounded-sm bg-black/40 border border-white/10">
                <span className="text-[9px] font-mono tracking-widest text-[#e5b85a] uppercase block mb-1">
                  03 / Speedform Twin GT
                </span>
                <h4 className="font-serif text-xl text-white mb-2">Twin Obsidian Hypercars</h4>
                <p className="text-xs text-white/60 font-light leading-relaxed">
                  Stealth aerodynamic silhouettes flanking the colonnade with reflective golden forged rims.
                </p>
              </div>
            </div>
          </div>

          {/* Movement V: The Manifesto */}
          <div className="max-w-4xl mx-auto text-center flex flex-col items-center p-10 sm:p-16 rounded-sm bg-[#0c0b0a]/80 backdrop-blur-2xl border border-white/10 shadow-2xl">
            <span className="text-[10px] tracking-[0.34em] uppercase text-[#b76e79] font-medium block mb-4">
              Movement V • The Manifesto
            </span>

            <h2 className="text-4xl sm:text-6xl md:text-7xl font-serif font-light text-[#faf8f5] tracking-tight leading-[1.08] mb-8">
              Create it. <br />
              Document it. <br />
              <span className="italic font-normal text-[#b76e79]">Push it further.</span>
            </h2>

            <p className="max-w-2xl text-base sm:text-lg font-light text-[#faf8f5]/75 leading-relaxed mb-10">
              KingShadP is an evolving creative identity constructed through sound, image, sculptural
              experimentation and lived truth. This is not simply a portfolio of finished objects. It is evidence
              of creation in motion.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <Link
                href="/story"
                className="px-9 py-4 bg-gradient-to-r from-[#b76e79] to-[#c5a07a] text-white hover:brightness-110 text-xs uppercase tracking-[0.22em] font-medium transition-all duration-300 rounded-sm shadow-lg"
              >
                Executive Profile →
              </Link>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playHarmonicChime(540);
                  setIsTransmissionOpen(true);
                }}
                className="px-9 py-4 border border-white/20 hover:border-white hover:bg-white/10 text-[#faf8f5] text-xs uppercase tracking-[0.22em] font-medium transition-all duration-300 rounded-sm backdrop-blur-md"
              >
                Private Transmission
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* MASTER FOOTER: QUIET LUXURY ATELIER SIGNATURE                */}
      {/* ============================================================ */}
      <footer className="relative z-10 border-t border-white/10 bg-[#070605]/90 backdrop-blur-md px-6 sm:px-12 lg:px-16 py-14">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <div className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center font-serif text-sm font-normal text-[#faf8f5]">
              K
            </div>
            <div>
              <span className="font-serif text-base tracking-[0.14em] uppercase font-normal text-[#faf8f5] block">
                KingShadP Atelier
              </span>
              <span className="text-[10px] text-[#faf8f5]/50 tracking-wider font-light">
                Permanent Studio Codex • Los Angeles, California
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-7 text-xs tracking-[0.18em] uppercase text-[#faf8f5]/70 font-medium">
            <Link href="/music" className="hover:text-[#b76e79] transition-colors">
              Music
            </Link>
            <Link href="/visuals" className="hover:text-[#b76e79] transition-colors">
              Darkroom
            </Link>
            <Link href="/archive" className="hover:text-[#b76e79] transition-colors">
              Records
            </Link>
            <Link href="/shop" className="hover:text-[#b76e79] transition-colors">
              Collection
            </Link>
            <Link href="/story" className="hover:text-[#b76e79] transition-colors">
              Lore
            </Link>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-[#b76e79] font-medium block tracking-wider flex items-center gap-2 justify-center sm:justify-end">
              <span className="w-1.5 h-1.5 rounded-full bg-[#b76e79]" />
              432 Hz Natural Resonance
            </span>
            <span className="text-[10px] text-[#faf8f5]/40 font-light">Certified Archival Release</span>
          </div>
        </div>
      </footer>
      </div>

      {/* ============================================================ */}
      {/* INTEGRATED OVERLAYS & MODALS                                 */}
      {/* ============================================================ */}
      <HarmonicMatrixModal
        isOpen={isHarmonicsOpen}
        onClose={() => setIsHarmonicsOpen(false)}
      />

      <SpatialHUDModal
        isOpen={isHUDOpen}
        onClose={() => setIsHUDOpen(false)}
      />

      <TransmissionModal
        isOpen={isTransmissionOpen}
        onClose={() => setIsTransmissionOpen(false)}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      <MonolithDossierModal
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        activeModeName={currentMode.name}
      />
    </div>
  );
}
