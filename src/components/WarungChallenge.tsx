import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Heart,
  HelpCircle,
  Lightbulb,
  XCircle,
} from 'lucide-react';
import {
  AnswerChoice,
  FractionValue,
  MathQuestion,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { FractionPieGroup, MathFractionText } from './FractionDisplay';

interface WarungChallengeProps {
  question: MathQuestion;
  missionIndex: number;
  totalMissions: number;
  hearts: number;
  streak: number;
  pointsPerCorrect: number;
  onMissionComplete: (wasFirstTry: boolean, attempts: number, earnedPoints: number) => void;
  onOutOfHearts: () => void;
}

function getEffectiveSlices(f: FractionValue): number {
  return (f.wholePrefix ?? 0) * f.denominator + f.numerator;
}

export const WarungChallenge: React.FC<WarungChallengeProps> = ({
  question,
  missionIndex,
  totalMissions,
  hearts,
  streak,
  pointsPerCorrect,
  onMissionComplete,
  onOutOfHearts,
}) => {
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [hoveredChoice, setHoveredChoice] = useState<AnswerChoice | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [showEmakNote, setShowEmakNote] = useState(false);
  const [isResolved, setIsResolved] = useState(false);
  const [localHearts, setLocalHearts] = useState(hearts);

  const handleSelectChoice = (choice: AnswerChoice) => {
    if (isResolved || wrongIds.includes(choice.id)) return;

    setSelectedChoiceId(choice.id);
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (choice.id === question.correctChoiceId) {
      soundEngine.playCorrect();
      setIsResolved(true);
    } else {
      soundEngine.playWrong();
      setWrongIds((prev) => [...prev, choice.id]);
      const remaining = Math.max(0, localHearts - 1);
      setLocalHearts(remaining);
      if (remaining === 0) {
        setTimeout(() => {
          onOutOfHearts();
        }, 900);
      }
    }
  };

  const leftSlices = getEffectiveSlices(question.leftFraction);
  const rightSlices = question.rightFraction
    ? getEffectiveSlices(question.rightFraction)
    : 0;

  let previewExtra = 0;
  if (question.kind === 'COMPLETE_TO_INT') {
    const activePreview = isResolved
      ? question.choices.find((c) => c.id === question.correctChoiceId)
      : hoveredChoice;
    if (activePreview?.fractionValue) {
      previewExtra = getEffectiveSlices(activePreview.fractionValue);
    }
  }

  const totalCirclesForComplete =
    question.kind === 'COMPLETE_TO_INT' ? question.targetWhole : undefined;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Warung Header Strip */}
      <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-sm">
          <span className="font-display font-bold text-slate-900">
            Warung Bu RT · Soal {missionIndex + 1} / {totalMissions}
          </span>
          {streak > 0 && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-semibold text-amber-700 tabular-math">
                Beruntun: {streak}x
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1" aria-label={`Sisa nyawa: ${localHearts} hati`}>
            {Array.from({ length: 3 }).map((_, idx) => (
              <Heart
                key={idx}
                className={`w-5 h-5 ${
                  idx < localHearts
                    ? 'text-red-500 fill-red-500'
                    : 'text-slate-300 fill-slate-200'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowEmakNote((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{showEmakNote ? 'Tutup Catatan' : 'Intip Pesan Emak'}</span>
          </button>
        </div>
      </div>

      {showEmakNote && (
        <div className="px-5 py-3 bg-amber-50 border-b border-amber-200 text-sm text-amber-950 flex items-center justify-between gap-4">
          <span>
            <strong className="font-semibold">Catatan Emak:</strong> {question.emakOrderText}
          </span>
        </div>
      )}

      {/* Main Split Stage: Visual Counter + Interactive Choices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 items-start">
        {/* Left Visual Stage */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="flex items-center gap-4">
            <div className="w-20 h-16 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-amber-50">
              <img
                src="/src/assets/images/bu_rt_warung_1795765521869.jpg"
                alt="Bu RT di warung"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-700">
                Bu RT bertanya:
              </p>
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                {question.warungPrompt}
              </h2>
            </div>
          </div>

          {/* Mathematical Equation & Food Slice Visualizer */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col items-center gap-5">
            {/* Clean Mathematical Expression */}
            <div className="flex flex-wrap items-center justify-center gap-3 text-slate-900 bg-white px-5 py-3 rounded-xl border border-slate-200">
              <MathFractionText value={question.leftFraction} size="lg" />

              {question.kind === 'COMBINE_TO_INT' && question.rightFraction && (
                <>
                  <span className="text-2xl font-bold text-slate-500 tabular-math">
                    {question.operator}
                  </span>
                  <MathFractionText value={question.rightFraction} size="lg" />
                  <span className="text-2xl font-bold text-slate-500">=</span>
                  <span className="text-3xl font-bold text-emerald-700 tabular-math px-2">
                    {isResolved ? question.targetWhole : '?'}
                  </span>
                </>
              )}

              {question.kind === 'CONVERT_TO_INT' && (
                <>
                  <span className="text-2xl font-bold text-slate-500">=</span>
                  <span className="text-3xl font-bold text-emerald-700 tabular-math px-2">
                    {isResolved ? question.targetWhole : '?'}
                  </span>
                </>
              )}

              {question.kind === 'COMPLETE_TO_INT' && (
                <>
                  <span className="text-2xl font-bold text-slate-500">+</span>
                  <span className="text-2xl font-bold text-emerald-700 tabular-math px-2">
                    {isResolved
                      ? question.choices.find((c) => c.id === question.correctChoiceId)
                          ?.label
                      : hoveredChoice
                      ? hoveredChoice.label
                      : '?'}
                  </span>
                  <span className="text-2xl font-bold text-slate-500">=</span>
                  <span className="text-3xl font-bold text-slate-900 tabular-math">
                    {question.targetWhole}
                  </span>
                </>
              )}
            </div>

            {/* Food Pies Visual */}
            {question.kind === 'COMBINE_TO_INT' && question.rightFraction ? (
              <div className="w-full flex flex-col gap-4 items-center">
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-500">
                      Bagian Awal
                    </span>
                    <FractionPieGroup
                      food={question.food}
                      denominator={question.leftFraction.denominator}
                      filledSlices={leftSlices}
                      compact
                    />
                  </div>
                  <span className="text-2xl font-bold text-slate-400">
                    {question.operator}
                  </span>
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-500">
                      {question.operator === '+' ? 'Ditambah' : 'Dikurangi'}
                    </span>
                    <FractionPieGroup
                      food={question.food}
                      denominator={question.rightFraction.denominator}
                      filledSlices={rightSlices}
                      compact
                    />
                  </div>
                </div>
                {isResolved && question.targetWhole !== undefined && (
                  <div className="pt-3 border-t border-slate-200 w-full flex flex-col items-center gap-1.5">
                    <span className="text-xs font-semibold text-emerald-700">
                      Hasil Gabungan: {question.targetWhole} Utuh!
                    </span>
                    <FractionPieGroup
                      food={question.food}
                      denominator={question.leftFraction.denominator}
                      filledSlices={
                        question.targetWhole * question.leftFraction.denominator
                      }
                      compact
                    />
                  </div>
                )}
              </div>
            ) : (
              <FractionPieGroup
                food={question.food}
                denominator={question.leftFraction.denominator}
                filledSlices={leftSlices}
                previewExtraSlices={previewExtra}
                totalCirclesOverride={totalCirclesForComplete}
              />
            )}

            {question.kind === 'COMPLETE_TO_INT' && !isResolved && (
              <p className="text-xs text-slate-500 text-center">
                Arahkan kursor atau pilih kartu pecahan di kanan untuk melihat potongan mengisi lingkaran.
              </p>
            )}
          </div>
        </div>

        {/* Right Interaction & Choice Deck */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-900">
              Pilih Jawaban yang Tepat
            </h3>
            {!isResolved && (
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline whitespace-nowrap"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showHint ? 'Tutup Petunjuk' : 'Butuh Petunjuk?'}</span>
              </button>
            )}
          </div>

          {showHint && !isResolved && (
            <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-950 flex items-start gap-2.5">
              <Lightbulb className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
              <span>{question.hintText}</span>
            </div>
          )}

          {/* 4 Answer Cards */}
          <div className="grid grid-cols-2 gap-3">
            {question.choices.map((choice) => {
              const isWrong = wrongIds.includes(choice.id);
              const isCorrect = isResolved && choice.id === question.correctChoiceId;
              const isSelected = selectedChoiceId === choice.id;

              let btnStyle =
                'bg-white border-slate-300 text-slate-900 hover:border-emerald-600 hover:bg-emerald-50/40';
              if (isCorrect) {
                btnStyle =
                  'bg-emerald-50 border-emerald-600 text-emerald-900 ring-2 ring-emerald-500/30';
              } else if (isWrong) {
                btnStyle =
                  'bg-red-50 border-red-300 text-red-700 opacity-75 cursor-not-allowed';
              } else if (isSelected) {
                btnStyle = 'bg-slate-100 border-slate-400 text-slate-900';
              }

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={isResolved || isWrong || localHearts === 0}
                  onMouseEnter={() => setHoveredChoice(choice)}
                  onMouseLeave={() => setHoveredChoice(null)}
                  onClick={() => handleSelectChoice(choice)}
                  className={`min-h-[76px] p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition-all duration-150 active:scale-95 ${btnStyle}`}
                >
                  {choice.isFraction && choice.fractionValue ? (
                    <MathFractionText value={choice.fractionValue} size="md" />
                  ) : (
                    <span className="text-2xl font-bold tabular-math">
                      {choice.label}
                    </span>
                  )}
                  <span className="text-[11px] font-medium text-slate-500">
                    {choice.isFraction ? 'Potongan' : 'Utuh'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Wrong attempt prompt */}
          {wrongIds.length > 0 && !isResolved && localHearts > 0 && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900 flex items-start gap-2.5">
              <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Belum tepat, coba cek lagi ya!</p>
                <p className="text-xs text-red-800 mt-0.5">
                  {question.hintText}
                </p>
              </div>
            </div>
          )}

          {/* Out of hearts message */}
          {localHearts === 0 && !isResolved && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900 flex items-start gap-2.5">
              <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Yah, nyawa habis!</p>
                <p className="text-xs text-red-800 mt-0.5">
                  Jangan sedih, kita pulang dulu dan lihat hasil latihanmu.
                </p>
              </div>
            </div>
          )}

          {/* Success Explanation + Next Mission CTA */}
          {isResolved && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col gap-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-display font-bold text-emerald-950 text-base">
                    Hebat! Jawaban Benar!
                  </p>
                  <p className="text-sm text-emerald-900 mt-1">
                    {question.explanation}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const firstTry = attempts === 1;
                  const earned = firstTry
                    ? pointsPerCorrect + streak * 25
                    : Math.round(pointsPerCorrect * 0.6);
                  onMissionComplete(firstTry, attempts, earned);
                }}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm transition-colors shadow-sm"
              >
                {missionIndex + 1 < totalMissions
                  ? 'Lanjut Suruhan Berikutnya'
                  : 'Pulang ke Rumah Emak!'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
