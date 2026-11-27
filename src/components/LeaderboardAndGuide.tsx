import React, { useState } from 'react';
import { Award, Star, Trash2, Trophy } from 'lucide-react';
import { LEVELS } from '../data/questions';
import { LeaderboardEntry, LevelId } from '../types/game';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  onClearScores: () => void;
  onPlayNow: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  entries,
  onClearScores,
  onPlayNow,
}) => {
  const [filterLevel, setFilterLevel] = useState<'ALL' | LevelId>('ALL');

  const filtered = entries
    .filter((e) => (filterLevel === 'ALL' ? true : e.levelId === filterLevel))
    .sort((a, b) => b.score - a.score);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold text-emerald-700 mb-1">
            Catatan Prestasi Kampung
          </p>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Papan Juara Warung Emak
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {entries.length > 0 && (
            <button
              type="button"
              onClick={onClearScores}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600 hover:text-red-700 hover:border-red-300 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Riwayat</span>
            </button>
          )}
          <button
            type="button"
            onClick={onPlayNow}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors whitespace-nowrap"
          >
            Main Sekarang
          </button>
        </div>
      </div>

      {/* Filter Segmented Control */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit my-5">
        <button
          type="button"
          onClick={() => setFilterLevel('ALL')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            filterLevel === 'ALL'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Semua Level
        </button>
        {LEVELS.map((lvl) => (
          <button
            key={lvl.id}
            type="button"
            onClick={() => setFilterLevel(lvl.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              filterLevel === lvl.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Level {lvl.id}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center bg-slate-50 rounded-xl border border-slate-200">
          <Trophy className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <p className="font-display font-bold text-slate-900 text-lg">
            Belum ada skor tercatat di level ini
          </p>
          <p className="text-sm text-slate-600 mt-1 mb-4">
            Ayo selesaikan misi belanja dari Emak untuk mencatat namamu di sini!
          </p>
          <button
            type="button"
            onClick={onPlayNow}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
          >
            Mulai Misi Pertama
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-3 px-3">Peringkat</th>
                <th className="py-3 px-3">Nama Anak</th>
                <th className="py-3 px-3">Level</th>
                <th className="py-3 px-3">Benar</th>
                <th className="py-3 px-3">Bintang</th>
                <th className="py-3 px-3 text-right">Skor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((entry, idx) => (
                <tr key={entry.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-bold tabular-math text-slate-700">
                    #{idx + 1}
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-900">
                    {entry.playerName}
                  </td>
                  <td className="py-3 px-3 text-slate-600">
                    Level {entry.levelId} · {entry.levelName}
                  </td>
                  <td className="py-3 px-3 tabular-math text-slate-700">
                    {entry.correctCount}/{entry.totalMissions}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 3 }).map((_, sIdx) => (
                        <Star
                          key={sIdx}
                          className={`w-4 h-4 ${
                            sIdx < entry.stars
                              ? 'text-amber-500 fill-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-bold tabular-math text-emerald-700">
                    {entry.score}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export const GuideView: React.FC<{ onStartGame: () => void }> = ({
  onStartGame,
}) => {
  const steps = [
    {
      num: '01',
      title: 'Baca Pesan Emak di Rumah',
      desc: 'Emak akan memberi tugas belanja martabak, semangka, pizza, atau kue bolu yang harus dihitung menjadi bilangan bulat utuh.',
    },
    {
      num: '02',
      title: 'Susuri Jalan Kampung & Lompati Rintangan',
      desc: 'Tekan Spasi, Panah Atas, atau tombol Lompat untuk menghindari anjing galak, teman yang mengajak main, dan genangan air. Kumpulkan koin bintang di udara!',
    },
    {
      num: '03',
      title: 'Selesaikan Hitungan Pecahan di Warung Bu RT',
      desc: 'Gabungkan atau lengkapi potongan pecahan agar membentuk bilangan bulat yang pas. Jawab tepat di percobaan pertama untuk bonus beruntun!',
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold text-emerald-700 mb-1">
            Panduan Bermain & Belajar
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Cara Bermain Misi Warung Emak
          </h2>
        </div>
        <button
          type="button"
          onClick={onStartGame}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm transition-colors whitespace-nowrap"
        >
          Siap Bermain!
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6">
        {steps.map((step) => (
          <div
            key={step.num}
            className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-2"
          >
            <span className="text-xs font-bold text-emerald-700 tabular-math">
              Langkah {step.num}
            </span>
            <h3 className="font-display text-lg font-bold text-slate-900">
              {step.title}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
          </div>
        ))}
      </div>

      <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3 max-w-2xl">
          <Award className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
          <div className="text-sm text-emerald-950">
            <p className="font-bold">Kunci Ingat: Bilangan Bulat dari Pecahan</p>
            <p className="text-emerald-900 mt-1">
              Suatu pecahan menjadi bilangan bulat jika angka atas (pembilang) habis dibagi angka bawah (penyebut), misalnya{' '}
              <span className="font-bold tabular-math">4/2 = 2</span>,{' '}
              <span className="font-bold tabular-math">6/3 = 2</span>, atau{' '}
              <span className="font-bold tabular-math">3/4 + 1/4 = 4/4 = 1</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
