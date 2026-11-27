import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { ConceptSandbox } from './components/ConceptSandbox';
import { GuideView, LeaderboardView } from './components/LeaderboardAndGuide';
import { RoadAdventureStage } from './components/RoadAdventureStage';
import { WarungChallenge } from './components/WarungChallenge';
import {
  CHARACTERS,
  generateQuestionsForLevel,
  LEVELS,
} from './data/questions';
import {
  AppTab,
  CharacterProfile,
  GamePhase,
  LeaderboardEntry,
  LevelId,
  MathQuestion,
  MissionHistoryItem,
} from './types/game';
import { soundEngine } from './utils/sound';

const STORAGE_KEY = 'misi_warung_emak_leaderboard_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('MAIN');
  const [phase, setPhase] = useState<GamePhase>('MENU');
  const [selectedLevelId, setSelectedLevelId] = useState<LevelId>(1);
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterProfile>(
    CHARACTERS[0]
  );
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Active game session state
  const [questions, setQuestions] = useState<MathQuestion[]>([]);
  const [missionIdx, setMissionIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [streak, setStreak] = useState(0);
  const [history, setHistory] = useState<MissionHistoryItem[]>([]);

  // Leaderboard state
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as LeaderboardEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [playerNameInput, setPlayerNameInput] = useState('');
  const [scoreSaved, setScoreSaved] = useState(false);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
  }, [soundEnabled]);

  const currentLevel =
    LEVELS.find((l) => l.id === selectedLevelId) ?? LEVELS[0];
  const currentQuestion = questions[missionIdx];

  const startMissionRun = (levelId: LevelId = selectedLevelId) => {
    const generated = generateQuestionsForLevel(levelId);
    setSelectedLevelId(levelId);
    setQuestions(generated);
    setMissionIdx(0);
    setScore(0);
    setHearts(3);
    setStreak(0);
    setHistory([]);
    setScoreSaved(false);
    setActiveTab('MAIN');
    setPhase('MEMO_EMAK');
  };

  const handleArriveWarung = (coinsCollected: number) => {
    if (coinsCollected > 0) {
      setScore((prev) => prev + coinsCollected * 25);
    }
    setPhase('WARUNG_BU_RT');
  };

  const handleMissionComplete = (
    wasFirstTry: boolean,
    attempts: number,
    earnedPoints: number
  ) => {
    if (!currentQuestion) return;

    const nextHearts = wasFirstTry ? hearts : Math.max(1, hearts - (attempts - 1));
    setHearts(nextHearts);
    setScore((prev) => prev + earnedPoints);
    setStreak((prev) => (wasFirstTry ? prev + 1 : 0));

    setHistory((prev) => [
      ...prev,
      {
        missionIndex: missionIdx + 1,
        prompt: currentQuestion.warungPrompt,
        isCorrectFirstTry: wasFirstTry,
        attempts,
        explanation: currentQuestion.explanation,
      },
    ]);

    if (missionIdx + 1 < questions.length) {
      setMissionIdx((prev) => prev + 1);
      setPhase('MEMO_EMAK');
    } else {
      const heartBonus = nextHearts * 50;
      setScore((prev) => prev + heartBonus);
      soundEngine.playVictory();
      setPhase('SELESAI');
    }
  };

  const handleOutOfHearts = () => {
    if (currentQuestion) {
      setHistory((prev) => [
        ...prev,
        {
          missionIndex: missionIdx + 1,
          prompt: currentQuestion.warungPrompt,
          isCorrectFirstTry: false,
          attempts: 3,
          explanation: currentQuestion.explanation,
        },
      ]);
    }
    setHearts(0);
    setPhase('SELESAI');
  };

  const computeStars = (): number => {
    if (hearts === 0) return 1;
    const firstTries = history.filter((h) => h.isCorrectFirstTry).length;
    if (firstTries >= Math.ceil(questions.length * 0.8)) return 3;
    if (firstTries >= Math.ceil(questions.length * 0.5)) return 2;
    return 1;
  };

  const handleSaveScore = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = playerNameInput.trim() || selectedCharacter.name;
    const firstTries = history.filter((h) => h.isCorrectFirstTry).length;
    const entry: LeaderboardEntry = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      playerName: cleanName,
      levelId: currentLevel.id,
      levelName: currentLevel.name,
      score,
      stars: computeStars(),
      correctCount: firstTries,
      totalMissions: questions.length,
      dateLabel: new Date().toLocaleDateString('id-ID'),
    };
    const updated = [entry, ...leaderboard].slice(0, 30);
    setLeaderboard(updated);
    setScoreSaved(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleClearScores = () => {
    setLeaderboard([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const isPlaying = activeTab === 'MAIN' && phase !== 'MENU';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('MAIN');
              setPhase('MENU');
            }}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-emerald-700 transition-colors"
          >
            Misi Warung Emak
          </button>

          {/* Zone 2: Clean Text Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => {
                setActiveTab('MAIN');
                if (phase !== 'MENU') setPhase('MENU');
              }}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                activeTab === 'MAIN'
                  ? 'text-emerald-700 border-emerald-600'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('BELAJAR')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                activeTab === 'BELAJAR'
                  ? 'text-emerald-700 border-emerald-600'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Belajar Konsep
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('SKOR')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                activeTab === 'SKOR'
                  ? 'text-emerald-700 border-emerald-600'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Papan Skor
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('PANDUAN')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                activeTab === 'PANDUAN'
                  ? 'text-emerald-700 border-emerald-600'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Cara Main
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            {isPlaying ? (
              <button
                type="button"
                onClick={() => setPhase('MENU')}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Keluar Misi
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startMissionRun(selectedLevelId)}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0"
              >
                Mulai Misi
              </button>
            )}
          </div>
        </div>

        {/* Mobile Quick Nav Row */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-around text-xs font-semibold text-slate-600 bg-white">
          {(
            [
              ['MAIN', 'Beranda'],
              ['BELAJAR', 'Belajar'],
              ['SKOR', 'Skor'],
              ['PANDUAN', 'Cara Main'],
            ] as Array<[AppTab, string]>
          ).map(([tabId, label]) => (
            <button
              key={tabId}
              type="button"
              onClick={() => setActiveTab(tabId)}
              className={`px-2 py-1 whitespace-nowrap ${
                activeTab === tabId ? 'text-emerald-700 font-bold' : ''
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'BELAJAR' && (
          <ConceptSandbox onStartGame={() => startMissionRun(selectedLevelId)} />
        )}

        {activeTab === 'SKOR' && (
          <LeaderboardView
            entries={leaderboard}
            onClearScores={handleClearScores}
            onPlayNow={() => startMissionRun(selectedLevelId)}
          />
        )}

        {activeTab === 'PANDUAN' && (
          <GuideView onStartGame={() => startMissionRun(selectedLevelId)} />
        )}

        {activeTab === 'MAIN' && phase === 'MENU' && (
          <div className="flex flex-col gap-8">
            {/* Hero Section: Two-Column Balanced Split */}
            <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <span className="text-xs font-semibold text-emerald-700">
                      Petualangan Matematika · Bilangan Bulat dari Pecahan
                    </span>
                    <button
                      type="button"
                      onClick={() => setSoundEnabled((s) => !s)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
                    >
                      {soundEnabled ? (
                        <Volume2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <VolumeX className="w-4 h-4 text-slate-400" />
                      )}
                      <span>{soundEnabled ? 'Suara Aktif' : 'Suara Mati'}</span>
                    </button>
                  </div>

                  <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight text-balance">
                    Disuruh Emak ke Warung: Pecahan Jadi Bulat!
                  </h1>
                  <p className="text-slate-600 text-sm sm:text-base mt-3 leading-relaxed max-w-xl">
                    Bantu Emak belanja ke Warung Bu RT! Lompati rintangan seru di jalan kampung, lalu gabungkan potongan kue, martabak, dan semangka agar pas menjadi bilangan bulat utuh.
                  </p>
                </div>

                {/* Character Selector */}
                <div className="flex flex-col gap-2.5">
                  <span className="text-xs font-semibold text-slate-500">
                    Pilih Karakter Anak:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {CHARACTERS.map((char) => {
                      const active = selectedCharacter.id === char.id;
                      return (
                        <button
                          key={char.id}
                          type="button"
                          onClick={() => setSelectedCharacter(char)}
                          className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-colors ${
                            active
                              ? 'bg-emerald-50 border-emerald-600 text-slate-900'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-display font-bold text-lg shrink-0"
                            style={{ backgroundColor: char.shirtColor }}
                          >
                            {char.name[0]}
                          </div>
                          <div className="min-w-0">
                            <p className="font-display font-bold text-sm text-slate-900">
                              {char.name}
                            </p>
                            <p className="text-xs text-slate-600 truncate">
                              {char.tagline}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Hero CTA Row */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => startMissionRun(selectedLevelId)}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-base transition-colors shadow-sm"
                  >
                    <span>Berangkat ke Warung (Level {selectedLevelId})</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('BELAJAR')}
                    className="px-5 py-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm transition-colors"
                  >
                    Coba Lab Pecahan Dulu
                  </button>
                </div>
              </div>

              {/* Right Illustration Showcase */}
              <div className="lg:col-span-5 bg-amber-50 border-t lg:border-t-0 lg:border-l border-slate-200 relative min-h-[260px] flex flex-col justify-between p-6">
                <div className="grid grid-cols-2 gap-3 h-full items-center">
                  <div className="rounded-xl overflow-hidden border border-amber-200 bg-white aspect-square shadow-sm">
                    <img
                      src="/src/assets/images/emak_character_1795765521418.jpg"
                      alt="Emak memberi daftar belanjaan"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="rounded-xl overflow-hidden border border-sky-200 bg-white aspect-square shadow-sm">
                    <img
                      src="/src/assets/images/hero_kid_runner_1795765522171.jpg"
                      alt="Anak semangat berangkat ke warung"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <p className="text-xs font-medium text-amber-900 mt-4 text-center">
                  “Nak, jangan lupa ya, pecahan yang dibeli harus pas jadi bilangan bulat!” — Emak
                </p>
              </div>
            </section>

            {/* 5-Level Selector Section (Inspired by Emak ke Warung Levels 1-5) */}
            <section className="flex flex-col gap-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  Pilih Tingkat Tantangan
                </h2>
                <span className="text-xs sm:text-sm text-slate-500">
                  5 level dari Gampang hingga Emak Mode
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {LEVELS.map((lvl) => {
                  const isSelected = selectedLevelId === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setSelectedLevelId(lvl.id)}
                      className={`p-5 rounded-2xl border text-left flex flex-col justify-between gap-3 transition-all ${
                        isSelected
                          ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-500/20'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-slate-500 tabular-math">
                          Level {lvl.id} · {lvl.missionsCount} Suruhan
                        </div>
                        <h3 className="font-display text-lg font-bold text-slate-900 mt-1">
                          {lvl.name}
                        </h3>
                        <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                          {lvl.subtitle}
                        </p>
                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                          {lvl.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs font-bold tabular-math">
                        <span className="text-slate-700">+{lvl.pointsPerCorrect} poin</span>
                        <span
                          className={
                            isSelected ? 'text-emerald-700' : 'text-slate-400'
                          }
                        >
                          {isSelected ? 'Dipilih' : 'Pilih'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* Active Game HUD Strip (Visible during active game phases except MENU) */}
        {activeTab === 'MAIN' && phase !== 'MENU' && phase !== 'SELESAI' && (
          <div className="mb-5 bg-white border border-slate-200 rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="font-display font-bold text-slate-900">
                Level {currentLevel.id}: {currentLevel.name}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-slate-600">
                Pemain: <strong className="text-slate-900">{selectedCharacter.name}</strong>
              </span>
            </div>

            <div className="flex items-center gap-5">
              <div className="flex items-center gap-1" aria-label={`Nyawa tersisa ${hearts}`}>
                {Array.from({ length: 3 }).map((_, idx) => (
                  <Heart
                    key={idx}
                    className={`w-4 h-4 ${
                      idx < hearts
                        ? 'text-red-500 fill-red-500'
                        : 'text-slate-300 fill-slate-200'
                    }`}
                  />
                ))}
              </div>
              <div className="text-sm font-bold text-emerald-700 tabular-math">
                Skor: {score}
              </div>
              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                aria-label={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
                className="text-slate-500 hover:text-slate-900"
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* PHASE 1: MEMO EMAK */}
        {activeTab === 'MAIN' && phase === 'MEMO_EMAK' && currentQuestion && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm max-w-3xl mx-auto">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <div className="w-32 h-32 rounded-2xl overflow-hidden border border-amber-200 bg-amber-50 shrink-0 shadow-sm">
                <img
                  src="/src/assets/images/emak_character_1795765521418.jpg"
                  alt="Emak berpesan"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 text-center sm:text-left">
                <p className="text-xs font-semibold text-emerald-700 tabular-math">
                  Suruhan {missionIdx + 1} dari {questions.length} · Teras Rumah
                </p>
                <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
                  Pesan Emak untuk {selectedCharacter.name}
                </h2>
                <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-base sm:text-lg font-medium leading-relaxed">
                  “{currentQuestion.emakOrderText}”
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-3">
                  Ingat pesan Emak baik-baik, lalu berangkat ke Warung Bu RT sambil melompati rintangan jalan!
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                  <button
                    type="button"
                    onClick={() => setPhase('JALAN_KE_WARUNG')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-base transition-colors shadow-sm"
                  >
                    <span>Berangkat ke Warung!</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PHASE 2: JALAN KE WARUNG */}
        {activeTab === 'MAIN' && phase === 'JALAN_KE_WARUNG' && currentQuestion && (
          <RoadAdventureStage
            level={currentLevel}
            character={selectedCharacter}
            missionIndex={missionIdx}
            totalMissions={questions.length}
            orderSummary={currentQuestion.emakOrderText}
            onArriveWarung={handleArriveWarung}
          />
        )}

        {/* PHASE 3: WARUNG BU RT */}
        {activeTab === 'MAIN' && phase === 'WARUNG_BU_RT' && currentQuestion && (
          <WarungChallenge
            key={currentQuestion.id}
            question={currentQuestion}
            missionIndex={missionIdx}
            totalMissions={questions.length}
            hearts={hearts}
            streak={streak}
            pointsPerCorrect={currentLevel.pointsPerCorrect}
            onMissionComplete={handleMissionComplete}
            onOutOfHearts={handleOutOfHearts}
          />
        )}

        {/* PHASE 4: SELESAI / PULANG KE RUMAH */}
        {activeTab === 'MAIN' && phase === 'SELESAI' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pb-6 border-b border-slate-200">
              <div className="md:col-span-4 flex justify-center">
                <div className="w-40 h-40 rounded-2xl overflow-hidden border border-amber-200 bg-amber-50">
                  <img
                    src="/src/assets/images/emak_character_1795765521418.jpg"
                    alt="Emak menyambut pulang"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="md:col-span-8 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-1.5 mb-2">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-7 h-7 ${
                        idx < computeStars()
                          ? 'text-amber-500 fill-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {hearts > 0
                    ? `Hebat, ${selectedCharacter.name}! Semua Belanjaan Beres!`
                    : 'Misi Selesai! Terus Berlatih Ya!'}
                </h2>
                <p className="text-slate-600 text-sm sm:text-base mt-1.5">
                  {hearts > 0
                    ? `Emak bangga sekali! Kamu menyelesaikan Level ${currentLevel.id} (${currentLevel.name}) dengan sisa ${hearts} hati.`
                    : 'Nyawa sempat habis di tengah jalan, tapi kamu sudah belajar banyak tentang bilangan bulat dari pecahan!'}
                </p>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 mt-5">
                  <div>
                    <span className="block text-xs text-slate-500">Skor Akhir</span>
                    <span className="font-display text-3xl font-extrabold text-emerald-700 tabular-math">
                      {score}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-slate-500">Tepat Sekali Coba</span>
                    <span className="font-display text-3xl font-extrabold text-slate-900 tabular-math">
                      {history.filter((h) => h.isCorrectFirstTry).length}/{questions.length}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-slate-500">Bonus Hati</span>
                    <span className="font-display text-3xl font-extrabold text-amber-600 tabular-math">
                      +{hearts * 50}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Save Score to Local Leaderboard */}
            <div className="py-5 border-b border-slate-200">
              {!scoreSaved ? (
                <form
                  onSubmit={handleSaveScore}
                  className="flex flex-wrap items-center gap-3"
                >
                  <label
                    htmlFor="player-name"
                    className="text-sm font-semibold text-slate-800"
                  >
                    Catat ke Papan Juara:
                  </label>
                  <input
                    id="player-name"
                    type="text"
                    maxLength={24}
                    placeholder={`Nama kamu (misal: ${selectedCharacter.name})`}
                    value={playerNameInput}
                    onChange={(e) => setPlayerNameInput(e.target.value)}
                    className="flex-1 min-w-[200px] px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    Simpan Skor
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between gap-4 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl">
                  <span className="font-semibold">
                    Skor berhasil disimpan ke Papan Juara!
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('SKOR')}
                    className="font-bold underline hover:text-emerald-950"
                  >
                    Lihat Papan Skor
                  </button>
                </div>
              )}
            </div>

            {/* Mission Breakdown */}
            <div className="py-5">
              <h3 className="font-display text-base font-bold text-slate-900 mb-3">
                Ringkasan Belanjaan
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {history.map((item) => (
                  <div
                    key={item.missionIndex}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-sm"
                  >
                    {item.isCorrectFirstTry ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-semibold text-slate-900">
                        Suruhan {item.missionIndex}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {item.explanation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* End Actions */}
            <div className="pt-4 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPhase('MENU')}
                className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm transition-colors"
              >
                Pilih Level Lain
              </button>
              <button
                type="button"
                onClick={() => startMissionRun(selectedLevelId)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Main Lagi</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Misi Warung Emak · Media Belajar Bilangan Bulat dari Pecahan</span>
          <span>Cocok untuk siswa SD kelas 3–6</span>
        </div>
      </footer>
    </div>
  );
}
