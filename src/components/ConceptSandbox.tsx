import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { FoodTheme } from '../types/game';
import { FractionPieGroup, MathFractionText } from './FractionDisplay';

const FOOD_OPTIONS: Array<{ id: FoodTheme; label: string }> = [
  { id: 'martabak', label: 'Martabak' },
  { id: 'semangka', label: 'Semangka' },
  { id: 'pizza', label: 'Pizza' },
  { id: 'kue', label: 'Kue Bolu' },
];

export const ConceptSandbox: React.FC<{ onStartGame: () => void }> = ({
  onStartGame,
}) => {
  const [food, setFood] = useState<FoodTheme>('martabak');
  const [numerator, setNumerator] = useState(4);
  const [denominator, setDenominator] = useState(2);

  const wholePart = Math.floor(numerator / denominator);
  const remainder = numerator % denominator;
  const isExactWhole = remainder === 0;
  const neededToNextWhole = isExactWhole ? 0 : denominator - remainder;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-emerald-700 mb-1">
            Laboratorium Pecahan Interaktif
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Bagaimana Pecahan Menjadi Bilangan Bulat?
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
            Geser jumlah potongan (pembilang) dan ukuran potongan (penyebut) untuk melihat kapan potongan-potongan pecahan menyatu pas menjadi bilangan bulat utuh.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartGame}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm transition-colors whitespace-nowrap shrink-0"
        >
          Coba Main Misi Warung
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Food Selector */}
          <div>
            <span className="block text-sm font-semibold text-slate-800 mb-2">
              Pilih Bentuk Jajanan
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
              {FOOD_OPTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFood(item.id)}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                    food === item.id
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Numerator Slider */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="num-slider"
                className="text-sm font-semibold text-slate-800"
              >
                Jumlah Potongan (Pembilang)
              </label>
              <span className="text-lg font-bold text-emerald-700 tabular-math">
                {numerator} potong
              </span>
            </div>
            <input
              id="num-slider"
              type="range"
              min={1}
              max={16}
              value={numerator}
              onChange={(e) => setNumerator(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1 tabular-math">
              <span>1</span>
              <span>8</span>
              <span>16</span>
            </div>
          </div>

          {/* Denominator Picker */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-sm font-semibold text-slate-800">
                Potongan per 1 Utuh (Penyebut)
              </span>
              <span className="text-lg font-bold text-slate-900 tabular-math">
                1/{denominator}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[2, 3, 4, 5, 6].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDenominator(d)}
                  className={`py-2 rounded-lg font-bold text-sm tabular-math border transition-colors ${
                    denominator === d
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Preset Examples */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">
              Contoh cepat:
            </span>
            {[
              { n: 4, d: 2 },
              { n: 6, d: 3 },
              { n: 8, d: 4 },
              { n: 5, d: 4 },
            ].map((ex) => (
              <button
                key={`${ex.n}_${ex.d}`}
                type="button"
                onClick={() => {
                  setNumerator(ex.n);
                  setDenominator(ex.d);
                }}
                className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold tabular-math transition-colors"
              >
                {ex.n}/{ex.d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setNumerator(4);
                setDenominator(2);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Live Interactive Visualization */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center gap-5 min-h-[290px] justify-center">
            <div className="flex flex-wrap items-center justify-center gap-4 bg-white px-6 py-3 rounded-xl border border-slate-200">
              <MathFractionText
                value={{ numerator, denominator }}
                size="lg"
                className="text-slate-900"
              />
              <span className="text-2xl font-bold text-slate-400">=</span>
              {isExactWhole ? (
                <div className="flex items-center gap-2 text-emerald-700">
                  <span className="text-3xl font-bold tabular-math">
                    {wholePart}
                  </span>
                  <span className="text-sm font-bold">Bilangan Bulat Utuh</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-amber-700">
                  {wholePart > 0 && (
                    <span className="text-2xl font-bold tabular-math">
                      {wholePart}
                    </span>
                  )}
                  <MathFractionText
                    value={{ numerator: remainder, denominator }}
                    size="md"
                  />
                  <span className="text-xs font-semibold text-slate-600 ml-1">
                    (Belum bulat)
                  </span>
                </div>
              )}
            </div>

            <FractionPieGroup
              food={food}
              denominator={denominator}
              filledSlices={numerator}
            />
          </div>

          {/* Pedagogical Callout */}
          {isExactWhole ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div className="text-sm text-emerald-950">
                <p className="font-bold">
                  Pas! {numerator}/{denominator} membentuk bilangan bulat {wholePart}.
                </p>
                <p className="text-emerald-900 mt-0.5">
                  Karena pembilang ({numerator}) habis dibagi penyebut ({denominator}):{' '}
                  <span className="tabular-math font-bold">
                    {numerator} ÷ {denominator} = {wholePart}
                  </span>
                  .
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-950">
                <p className="font-bold">
                  Belum bulat utuh! Masih ada sisa {remainder}/{denominator}.
                </p>
                <p className="text-amber-900 mt-0.5">
                  Tambahkan{' '}
                  <button
                    type="button"
                    onClick={() => setNumerator(numerator + neededToNextWhole)}
                    className="font-bold underline text-amber-800 hover:text-amber-950 tabular-math"
                  >
                    +{neededToNextWhole}/{denominator} lagi
                  </button>{' '}
                  supaya genap menjadi bilangan bulat{' '}
                  <span className="font-bold tabular-math">{wholePart + 1}</span>!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
