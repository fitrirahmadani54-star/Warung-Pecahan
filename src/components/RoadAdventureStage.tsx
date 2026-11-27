import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, Pause, Play, Store } from 'lucide-react';
import { CharacterProfile, LevelConfig } from '../types/game';
import { soundEngine } from '../utils/sound';

interface Obstacle {
  id: number;
  type: 'dog' | 'friend' | 'puddle' | 'coin';
  distanceM: number; // 0 to 100
  collectedOrHit: boolean;
}

interface RoadAdventureStageProps {
  level: LevelConfig;
  character: CharacterProfile;
  missionIndex: number;
  totalMissions: number;
  orderSummary: string;
  onArriveWarung: (coinsCollected: number) => void;
}

const TOTAL_DISTANCE = 100;

export const RoadAdventureStage: React.FC<RoadAdventureStageProps> = ({
  level,
  character,
  missionIndex,
  totalMissions,
  orderSummary,
  onArriveWarung,
}) => {
  const [distance, setDistance] = useState(0);
  const [playerY, setPlayerY] = useState(0); // pixels above road
  const [coins, setCoins] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [stunMessage, setStunMessage] = useState<string | null>(null);
  const [chatWaitMs, setChatWaitMs] = useState(0);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [arrived, setArrived] = useState(false);

  const stateRef = useRef({
    distance: 0,
    playerY: 0,
    velocityY: 0,
    isJumping: false,
    sprintHold: false,
    slowHold: false,
    chatWaitMs: 0,
    stunTimerMs: 0,
    coins: 0,
    arrived: false,
    obstacles: [] as Obstacle[],
  });

  // Generate deterministic-feeling fun obstacles for this trip
  useEffect(() => {
    const count = Math.min(6, Math.round(3 * level.obstacleFrequency));
    const types: Array<'dog' | 'friend' | 'puddle'> = ['dog', 'friend', 'puddle'];
    const generated: Obstacle[] = [];

    for (let i = 0; i < count; i++) {
      const slot = 18 + i * (68 / count) + Math.random() * 6;
      const obsType = types[(i + missionIndex) % types.length];
      generated.push({
        id: i + 1,
        type: obsType,
        distanceM: Math.min(88, Math.round(slot)),
        collectedOrHit: false,
      });
      // Add a coin above every second obstacle
      if (i % 2 === 0) {
        generated.push({
          id: 100 + i,
          type: 'coin',
          distanceM: Math.min(90, Math.round(slot + 1)),
          collectedOrHit: false,
        });
      }
    }

    stateRef.current = {
      distance: 0,
      playerY: 0,
      velocityY: 0,
      isJumping: false,
      sprintHold: false,
      slowHold: false,
      chatWaitMs: 0,
      stunTimerMs: 0,
      coins: 0,
      arrived: false,
      obstacles: generated,
    };
    setDistance(0);
    setPlayerY(0);
    setCoins(0);
    setChatWaitMs(0);
    setStunMessage(null);
    setArrived(false);
    setObstacles(generated);
  }, [level.obstacleFrequency, missionIndex]);

  const triggerJump = useCallback(() => {
    const s = stateRef.current;
    if (s.arrived || isPaused || s.chatWaitMs > 0) return;
    if (!s.isJumping && s.playerY <= 2) {
      s.isJumping = true;
      s.velocityY = 12.2;
      soundEngine.playJump();
    }
  }, [isPaused]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        triggerJump();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        stateRef.current.sprintHold = true;
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        stateRef.current.slowHold = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        stateRef.current.sprintHold = false;
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        stateRef.current.slowHold = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [triggerJump]);

  // Game Loop
  useEffect(() => {
    if (isPaused) return;
    let frameId: number;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dtMs = Math.min(48, now - lastTime);
      const dtSec = dtMs / 1000;
      lastTime = now;

      const s = stateRef.current;
      if (s.arrived) return;

      // Update stun message timer
      if (s.stunTimerMs > 0) {
        s.stunTimerMs = Math.max(0, s.stunTimerMs - dtMs);
        if (s.stunTimerMs === 0) {
          setStunMessage(null);
        }
      }

      // Friend chat pause
      if (s.chatWaitMs > 0) {
        s.chatWaitMs = Math.max(0, s.chatWaitMs - dtMs);
        setChatWaitMs(s.chatWaitMs);
        if (s.chatWaitMs === 0) {
          setStunMessage(null);
        }
      } else {
        // Horizontal movement: kid walks comfortably towards warung (~10m/s base)
        let speed = 8.2 * level.roadSpeed;
        if (s.sprintHold) speed *= 1.45;
        if (s.slowHold) speed *= 0.45;
        s.distance = Math.min(TOTAL_DISTANCE, s.distance + speed * dtSec);
      }

      // Vertical jump physics
      if (s.isJumping || s.playerY > 0) {
        s.playerY += s.velocityY * (dtMs / 16.67);
        s.velocityY -= 0.65 * (dtMs / 16.67);
        if (s.playerY <= 0) {
          s.playerY = 0;
          s.velocityY = 0;
          s.isJumping = false;
        }
      }

      // Collision checks
      let obsChanged = false;
      for (const obs of s.obstacles) {
        if (obs.collectedOrHit) continue;
        const dx = Math.abs(s.distance - obs.distanceM);

        if (obs.type === 'coin') {
          if (dx < 3.2 && s.playerY > 28) {
            obs.collectedOrHit = true;
            obsChanged = true;
            s.coins += 1;
            setCoins(s.coins);
            soundEngine.playCoin();
          }
        } else {
          // Ground obstacle hit if player isn't jumping high enough
          if (dx < 2.6 && s.playerY < 34) {
            obs.collectedOrHit = true;
            obsChanged = true;

            if (obs.type === 'dog') {
              soundEngine.playDogBark();
              s.distance = Math.max(0, s.distance - 10);
              s.stunTimerMs = 1500;
              setStunMessage('Guk! Guk! Dikejar anjing, mundur 10m!');
            } else if (obs.type === 'friend') {
              soundEngine.playFriendChat();
              s.chatWaitMs = 2200;
              s.stunTimerMs = 2200;
              setChatWaitMs(2200);
              setStunMessage('Diajak ngobrol teman sebentar...');
            } else if (obs.type === 'puddle') {
              soundEngine.playSplash();
              s.distance = Math.max(0, s.distance - 6);
              s.stunTimerMs = 1200;
              setStunMessage('Byur! Kepleset genangan, mundur 6m!');
            }
          }
        }
      }

      if (obsChanged) {
        setObstacles([...s.obstacles]);
      }

      setDistance(s.distance);
      setPlayerY(s.playerY);

      if (s.distance >= TOTAL_DISTANCE && !s.arrived) {
        s.arrived = true;
        setArrived(true);
        soundEngine.playArriveWarung();
        setTimeout(() => {
          onArriveWarung(s.coins);
        }, 550);
        return;
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPaused, level.roadSpeed, onArriveWarung]);

  const progressPct = Math.min(100, Math.round((distance / TOTAL_DISTANCE) * 100));

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Top Road HUD */}
      <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50">
        <div className="flex items-center gap-4 text-sm">
          <span className="font-display font-bold text-slate-900">
            Suruhan {missionIndex + 1} dari {totalMissions}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-slate-600 truncate max-w-xs sm:max-w-md">
            Ingat: {orderSummary}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold text-amber-700 tabular-math">
            Koin Jalan: {coins}
          </span>
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {isPaused ? 'Lanjut' : 'Jeda'}
          </button>
        </div>
      </div>

      {/* Road Progress Bar */}
      <div className="px-5 py-2.5 bg-white border-b border-slate-100 flex items-center gap-3">
        <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Rumah</span>
        <div className="relative flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all duration-100 rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap tabular-math">
          <Store className="w-3.5 h-3.5" />
          <span>{progressPct}%</span>
        </div>
      </div>

      {/* Interactive 2D Side-Scrolling Canvas */}
      <div
        onClick={triggerJump}
        role="application"
        aria-label="Jalan menuju Warung Bu RT, tekan spasi atau klik untuk melompat"
        className="relative h-72 sm:h-80 w-full overflow-hidden select-none cursor-pointer bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100"
      >
        {/* Parallax Background Image */}
        <div
          className="absolute inset-0 flex"
          style={{
            transform: `translateX(${-(distance * 4) % 100}%)`,
          }}
        >
          <img
            src="/src/assets/images/kampung_road_bg_1795765520752.jpg"
            alt="Suasana jalan kampung menuju warung"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover shrink-0 opacity-90"
          />
          <img
            src="/src/assets/images/kampung_road_bg_1795765520752.jpg"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover shrink-0 opacity-90"
          />
        </div>

        {/* Asphalt Road Strip */}
        <div className="absolute bottom-0 inset-x-0 h-20 bg-slate-700 border-t-4 border-emerald-700">
          <div
            className="absolute top-1/2 inset-x-0 h-1.5 border-t-4 border-dashed border-amber-200/70"
            style={{
              transform: `translateX(${-(distance * 18) % 80}px)`,
            }}
          />
        </div>

        {/* Warung Goal Building at 100m */}
        {distance > 68 && (
          <div
            className="absolute bottom-14 z-10 flex flex-col items-center"
            style={{
              left: `${18 + (TOTAL_DISTANCE - distance) * 2.5}%`,
            }}
          >
            <div className="bg-emerald-700 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow-sm mb-1 whitespace-nowrap">
              Warung Bu RT
            </div>
            <div className="w-24 h-20 rounded-t-xl overflow-hidden border-2 border-amber-700 bg-amber-100 shadow-md">
              <img
                src="/src/assets/images/bu_rt_warung_1795765521869.jpg"
                alt="Warung Bu RT"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        {/* Obstacles & Coins relative to player at 18% */}
        {obstacles.map((obs) => {
          const relM = obs.distanceM - distance;
          if (relM < -12 || relM > 36) return null;
          const leftPct = 18 + relM * 2.5;

          if (obs.type === 'coin' && obs.collectedOrHit) return null;

          return (
            <div
              key={obs.id}
              className="absolute z-10 transition-opacity duration-150"
              style={{
                left: `${leftPct}%`,
                bottom: obs.type === 'coin' ? '125px' : '42px',
                opacity: obs.collectedOrHit ? 0.35 : 1,
              }}
            >
              {obs.type === 'coin' && (
                <div className="w-10 h-10 rounded-full bg-amber-400 border-2 border-amber-700 flex items-center justify-center shadow-md animate-bob">
                  <span className="text-xs font-bold text-amber-950 tabular-math">+25</span>
                </div>
              )}

              {obs.type === 'dog' && (
                <div className="flex flex-col items-center">
                  <span className="text-[11px] font-bold bg-red-600 text-white px-2 py-0.5 rounded mb-1 whitespace-nowrap">
                    Anjing Galak
                  </span>
                  <svg width="56" height="44" viewBox="0 0 56 44" aria-label="Anjing galak">
                    <ellipse cx="28" cy="28" rx="16" ry="10" fill="#B45309" />
                    <circle cx="15" cy="18" r="9" fill="#D97706" />
                    <ellipse cx="11" cy="15" rx="3" ry="6" fill="#78350F" />
                    <circle cx="13" cy="17" r="1.8" fill="#0F172A" />
                    <circle cx="8" cy="20" r="2" fill="#0F172A" />
                    <rect x="16" y="34" width="5" height="9" rx="2" fill="#92400E" />
                    <rect x="33" y="34" width="5" height="9" rx="2" fill="#92400E" />
                    <path d="M43 24 Q52 16 49 12" stroke="#92400E" strokeWidth="4" fill="none" strokeLinecap="round" />
                  </svg>
                </div>
              )}

              {obs.type === 'friend' && (
                <div className="flex flex-col items-center">
                  <span className="text-[11px] font-bold bg-sky-700 text-white px-2 py-0.5 rounded mb-1 whitespace-nowrap">
                    Teman Main
                  </span>
                  <svg width="46" height="58" viewBox="0 0 46 58" aria-label="Teman mengajak main">
                    <circle cx="23" cy="14" r="10" fill="#FDBA74" />
                    <path d="M13 13 Q23 2 33 13" fill="#1E293B" />
                    <circle cx="19" cy="14" r="1.6" fill="#0F172A" />
                    <circle cx="27" cy="14" r="1.6" fill="#0F172A" />
                    <path d="M19 19 Q23 22 27 19" stroke="#0F172A" strokeWidth="1.5" fill="none" />
                    <rect x="14" y="25" width="18" height="19" rx="5" fill="#0284C7" />
                    <rect x="16" y="44" width="5" height="12" rx="2" fill="#334155" />
                    <rect x="25" y="44" width="5" height="12" rx="2" fill="#334155" />
                    <circle cx="38" cy="36" r="5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
                  </svg>
                </div>
              )}

              {obs.type === 'puddle' && (
                <div className="flex flex-col items-center">
                  <span className="text-[11px] font-bold bg-slate-800 text-white px-2 py-0.5 rounded mb-1 whitespace-nowrap">
                    Genangan Air
                  </span>
                  <svg width="64" height="24" viewBox="0 0 64 24" aria-label="Genangan air">
                    <ellipse cx="32" cy="14" rx="28" ry="8" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
                    <ellipse cx="26" cy="12" rx="10" ry="2.5" fill="#BAE6FD" />
                  </svg>
                </div>
              )}
            </div>
          );
        })}

        {/* Player Character */}
        <div
          className="absolute z-20 left-[18%] -translate-x-1/2"
          style={{
            bottom: `${40 + playerY}px`,
          }}
        >
          {stunMessage && (
            <div className="absolute -top-11 left-1/2 -translate-x-1/2 bg-white border border-slate-300 text-slate-900 text-xs font-bold px-3 py-1.5 rounded-lg shadow-md whitespace-nowrap">
              {stunMessage}
              {chatWaitMs > 0 && (
                <span className="ml-1.5 text-sky-700 tabular-math">
                  ({(chatWaitMs / 1000).toFixed(1)}d)
                </span>
              )}
            </div>
          )}

          <svg
            width="58"
            height="72"
            viewBox="0 0 58 72"
            aria-label={`Karakter ${character.name}`}
            className="drop-shadow-md"
          >
            {/* Backpack */}
            <rect x="8" y="29" width="13" height="20" rx="4" fill={character.accentColor} />
            {/* Head */}
            <circle cx="30" cy="18" r="12" fill="#FDBA74" />
            {character.id === 'budi' ? (
              <path d="M18 16 Q28 3 42 15 Q38 9 18 16 Z" fill="#1E293B" />
            ) : (
              <path d="M16 21 Q16 5 30 5 Q44 5 44 21 Z" fill="#0F766E" />
            )}
            <circle cx="33" cy="17" r="1.8" fill="#0F172A" />
            <path d="M29 23 Q33 26 37 22" stroke="#0F172A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            {/* Torso */}
            <rect x="20" y="30" width="20" height="22" rx="6" fill={character.shirtColor} />
            {/* Legs */}
            <rect
              x="21"
              y="50"
              width="7"
              height="18"
              rx="3"
              fill="#1E3A8A"
              transform={
                Math.floor(distance * 2) % 2 === 0 && playerY === 0
                  ? 'rotate(-14 24 50)'
                  : 'rotate(12 24 50)'
              }
            />
            <rect
              x="31"
              y="50"
              width="7"
              height="18"
              rx="3"
              fill="#1E3A8A"
              transform={
                Math.floor(distance * 2) % 2 === 0 && playerY === 0
                  ? 'rotate(14 34 50)'
                  : 'rotate(-12 34 50)'
              }
            />
          </svg>
        </div>

        {/* Arriving Overlay */}
        {arrived && (
          <div className="absolute inset-0 bg-emerald-900/50 flex items-center justify-center z-30">
            <div className="bg-white px-6 py-4 rounded-xl shadow-lg text-center">
              <p className="font-display text-xl font-bold text-emerald-700">
                Sampai di Warung Bu RT!
              </p>
              <p className="text-sm text-slate-600 mt-1">
                Menyiapkan meja pesanan...
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Touch & Keyboard Controls Bar */}
      <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-600">
          Tekan <span className="font-bold text-slate-900">Spasi / Panah Atas</span> atau ketuk area jalan untuk melompati rintangan.
        </p>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onMouseDown={() => {
              stateRef.current.sprintHold = true;
            }}
            onMouseUp={() => {
              stateRef.current.sprintHold = false;
            }}
            onMouseLeave={() => {
              stateRef.current.sprintHold = false;
            }}
            onTouchStart={() => {
              stateRef.current.sprintHold = true;
            }}
            onTouchEnd={() => {
              stateRef.current.sprintHold = false;
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-100 active:scale-95 transition-transform whitespace-nowrap"
          >
            <span>Lari Cepat</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={triggerJump}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 active:scale-95 transition-transform shadow-sm whitespace-nowrap"
          >
            <ArrowUp className="w-4 h-4" />
            <span>Lompat!</span>
          </button>
        </div>
      </div>
    </div>
  );
};
