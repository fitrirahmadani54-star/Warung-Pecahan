import {
  AnswerChoice,
  CharacterProfile,
  FoodTheme,
  FractionValue,
  LevelConfig,
  LevelId,
  MathQuestion,
} from '../types/game';

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'Gampang',
    subtitle: 'Pecahan Utuh Dasar',
    description:
      'Mengubah pecahan sederhana menjadi bilangan bulat (1 sampai 3) dan melengkapi potongan kue agar genap 1 utuh.',
    missionsCount: 5,
    roadSpeed: 1,
    obstacleFrequency: 0.7,
    pointsPerCorrect: 100,
  },
  {
    id: 2,
    name: 'Santai',
    subtitle: 'Penyebut 2, 3, 4 & 5',
    description:
      'Mengenal kelipatan pecahan sampai 4 utuh serta mencari potongan pelengkap agar menjadi 2 bilangan bulat.',
    missionsCount: 5,
    roadSpeed: 1.15,
    obstacleFrequency: 0.9,
    pointsPerCorrect: 130,
  },
  {
    id: 3,
    name: 'Lumayan',
    subtitle: 'Gabung Dua Pecahan',
    description:
      'Menjumlahkan dua pecahan sejenis dan melengkapi pecahan tidak murni menjadi bilangan bulat utuh.',
    missionsCount: 5,
    roadSpeed: 1.3,
    obstacleFrequency: 1.05,
    pointsPerCorrect: 160,
  },
  {
    id: 4,
    name: 'Susah',
    subtitle: 'Campuran & Pengurangan',
    description:
      'Menghitung bilangan bulat dari pecahan campuran serta pengurangan pecahan agar hasilnya bulat pas.',
    missionsCount: 5,
    roadSpeed: 1.45,
    obstacleFrequency: 1.2,
    pointsPerCorrect: 200,
  },
  {
    id: 5,
    name: 'Emak Mode',
    subtitle: 'Jagoan Warung!',
    description:
      'Tantangan cepat semua jenis soal bilangan bulat dari pecahan dengan jalan kampung yang lebih ramai!',
    missionsCount: 6,
    roadSpeed: 1.65,
    obstacleFrequency: 1.4,
    pointsPerCorrect: 250,
  },
];

export const CHARACTERS: CharacterProfile[] = [
  {
    id: 'budi',
    name: 'Budi',
    shirtColor: '#DC2626',
    accentColor: '#F59E0B',
    tagline: 'Lincah melompati rintangan jalan',
  },
  {
    id: 'siti',
    name: 'Siti',
    shirtColor: '#059669',
    accentColor: '#0284C7',
    tagline: 'Teliti menghitung potongan kue',
  },
];

const FOOD_INFO: Record<FoodTheme, { name: string; unit: string }> = {
  martabak: { name: 'Martabak Manis', unit: 'loyang' },
  semangka: { name: 'Semangka Segar', unit: 'buah' },
  pizza: { name: 'Pizza Keju', unit: 'loyang' },
  kue: { name: 'Kue Bolu Pandan', unit: 'kotak' },
};

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeIntChoices(correctInt: number): {
  choices: AnswerChoice[];
  correctId: string;
} {
  const candidates = new Set<number>([correctInt]);
  const offsets = [-2, -1, 1, 2, 3];
  for (const off of shuffleArray(offsets)) {
    if (candidates.size >= 4) break;
    const val = correctInt + off;
    if (val >= 1 && val <= 12) {
      candidates.add(val);
    }
  }
  let fallback = 1;
  while (candidates.size < 4) {
    candidates.add(fallback++);
  }

  const sorted = Array.from(candidates).sort((a, b) => a - b);
  const choices: AnswerChoice[] = sorted.map((val, idx) => ({
    id: `int_${idx}_${val}`,
    label: `${val}`,
    isFraction: false,
    intValue: val,
  }));

  const correct = choices.find((c) => c.intValue === correctInt)!;
  return { choices, correctId: correct.id };
}

function makeFractionChoices(
  correctNum: number,
  den: number
): { choices: AnswerChoice[]; correctId: string } {
  const candidates = new Set<number>([correctNum]);
  const possible = shuffleArray([1, 2, 3, 4, 5, 6].filter((n) => n !== correctNum && n < den + 3));
  for (const p of possible) {
    if (candidates.size >= 4) break;
    candidates.add(p);
  }
  let extra = 1;
  while (candidates.size < 4) {
    if (!candidates.has(extra)) candidates.add(extra);
    extra++;
  }

  const list = Array.from(candidates).sort((a, b) => a - b);
  const choices: AnswerChoice[] = list.map((num, idx) => ({
    id: `frac_${idx}_${num}_${den}`,
    label: `${num}/${den}`,
    isFraction: true,
    fractionValue: { numerator: num, denominator: den },
  }));

  const correct = choices.find(
    (c) => c.fractionValue?.numerator === correctNum
  )!;
  return { choices, correctId: correct.id };
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function formatFractionText(f: FractionValue): string {
  if (f.wholePrefix && f.wholePrefix > 0) {
    return `${f.wholePrefix} ${f.numerator}/${f.denominator}`;
  }
  return `${f.numerator}/${f.denominator}`;
}

export function generateQuestionsForLevel(levelId: LevelId): MathQuestion[] {
  const levelConfig = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
  const foods: FoodTheme[] = ['martabak', 'semangka', 'pizza', 'kue'];
  const questions: MathQuestion[] = [];
  const usedSignatures = new Set<string>();

  let safety = 0;
  while (questions.length < levelConfig.missionsCount && safety < 80) {
    safety++;
    const idx = questions.length;
    const food = foods[idx % foods.length];
    const foodMeta = FOOD_INFO[food];

    let q: MathQuestion | null = null;

    if (levelId === 1) {
      if (idx % 2 === 0) {
        // CONVERT_TO_INT: 2/2=1, 4/2=2, 6/2=3, 3/3=1, 6/3=2, 4/4=1, 8/4=2
        const pairs = [
          { den: 2, whole: 1 },
          { den: 2, whole: 2 },
          { den: 2, whole: 3 },
          { den: 3, whole: 1 },
          { den: 3, whole: 2 },
          { den: 4, whole: 1 },
          { den: 4, whole: 2 },
        ];
        const chosen = pickRandom(pairs);
        const num = chosen.den * chosen.whole;
        const sig = `L1_CONV_${num}_${chosen.den}`;
        if (usedSignatures.has(sig)) continue;
        usedSignatures.add(sig);

        const { choices, correctId } = makeIntChoices(chosen.whole);
        q = {
          id: `q_${idx}_${sig}`,
          kind: 'CONVERT_TO_INT',
          food,
          foodName: foodMeta.name,
          emakOrderText: `Beli ${num}/${chosen.den} ${foodMeta.name}, lalu ubah jadi berapa ${foodMeta.unit} utuh ya!`,
          warungPrompt: `Bu RT menaruh ${num} potong ${foodMeta.name} berukuran 1/${chosen.den}. Jadi berapa bilangan bulat utuh?`,
          leftFraction: { numerator: num, denominator: chosen.den },
          targetWhole: chosen.whole,
          correctChoiceId: correctId,
          choices,
          explanation: `${num}/${chosen.den} artinya ${num} ÷ ${chosen.den} = ${chosen.whole} ${foodMeta.unit} utuh.`,
          hintText: `Setiap ${chosen.den} potong ukuran 1/${chosen.den} akan membentuk 1 ${foodMeta.unit} utuh.`,
        };
      } else {
        // COMPLETE_TO_INT to 1 whole
        const pairs = [
          { have: 1, den: 2 },
          { have: 1, den: 3 },
          { have: 2, den: 3 },
          { have: 1, den: 4 },
          { have: 3, den: 4 },
        ];
        const chosen = pickRandom(pairs);
        const need = chosen.den - chosen.have;
        const sig = `L1_COMP_${chosen.have}_${chosen.den}`;
        if (usedSignatures.has(sig)) continue;
        usedSignatures.add(sig);

        const { choices, correctId } = makeFractionChoices(need, chosen.den);
        q = {
          id: `q_${idx}_${sig}`,
          kind: 'COMPLETE_TO_INT',
          food,
          foodName: foodMeta.name,
          emakOrderText: `Emak butuh tepat 1 ${foodMeta.unit} utuh ${foodMeta.name}. Di warung baru ada ${chosen.have}/${chosen.den}!`,
          warungPrompt: `Sudah ada ${chosen.have}/${chosen.den} ${foodMeta.name}. Tambah pecahan berapa supaya pas jadi bilangan bulat 1?`,
          leftFraction: { numerator: chosen.have, denominator: chosen.den },
          targetWhole: 1,
          correctChoiceId: correctId,
          choices,
          explanation: `${chosen.have}/${chosen.den} + ${need}/${chosen.den} = ${chosen.den}/${chosen.den} = 1 utuh.`,
          hintText: `Agar penuh jadi ${chosen.den}/${chosen.den} (= 1), hitung ${chosen.den} dikurangi ${chosen.have}.`,
        };
      }
    } else if (levelId === 2) {
      if (idx % 2 === 0) {
        const pairs = [
          { den: 3, whole: 3 },
          { den: 4, whole: 3 },
          { den: 5, whole: 2 },
          { den: 5, whole: 3 },
          { den: 2, whole: 4 },
          { den: 5, whole: 1 },
        ];
        const chosen = pickRandom(pairs);
        const num = chosen.den * chosen.whole;
        const sig = `L2_CONV_${num}_${chosen.den}`;
        if (usedSignatures.has(sig)) continue;
        usedSignatures.add(sig);

        const { choices, correctId } = makeIntChoices(chosen.whole);
        q = {
          id: `q_${idx}_${sig}`,
          kind: 'CONVERT_TO_INT',
          food,
          foodName: foodMeta.name,
          emakOrderText: `Cek pesanan ${num}/${chosen.den} ${foodMeta.name}. Berapa bilangan bulat utuhnya?`,
          warungPrompt: `Ada ${num} potong ${foodMeta.name} (masing-masing 1/${chosen.den}). Jika digabung jadi berapa utuh?`,
          leftFraction: { numerator: num, denominator: chosen.den },
          targetWhole: chosen.whole,
          correctChoiceId: correctId,
          choices,
          explanation: `${num}/${chosen.den} = ${num} ÷ ${chosen.den} = ${chosen.whole} bilangan bulat utuh.`,
          hintText: `Kelompokkan setiap ${chosen.den} potong menjadi 1 utuh. Ada berapa kelompok?`,
        };
      } else {
        const pairs = [
          { have: 3, den: 2, target: 2 },
          { have: 5, den: 4, target: 2 },
          { have: 7, den: 4, target: 2 },
          { have: 4, den: 3, target: 2 },
          { have: 7, den: 5, target: 2 },
          { have: 3, den: 5, target: 1 },
        ];
        const chosen = pickRandom(pairs);
        const need = chosen.target * chosen.den - chosen.have;
        const sig = `L2_COMP_${chosen.have}_${chosen.den}_${chosen.target}`;
        if (usedSignatures.has(sig)) continue;
        usedSignatures.add(sig);

        const { choices, correctId } = makeFractionChoices(need, chosen.den);
        q = {
          id: `q_${idx}_${sig}`,
          kind: 'COMPLETE_TO_INT',
          food,
          foodName: foodMeta.name,
          emakOrderText: `Emak pesan tepat ${chosen.target} ${foodMeta.unit} utuh ${foodMeta.name}. Di meja baru ada ${chosen.have}/${chosen.den}!`,
          warungPrompt: `Di keranjang sudah ada ${chosen.have}/${chosen.den} ${foodMeta.name}. Kurang berapa agar tepat menjadi bilangan bulat ${chosen.target}?`,
          leftFraction: { numerator: chosen.have, denominator: chosen.den },
          targetWhole: chosen.target,
          correctChoiceId: correctId,
          choices,
          explanation: `${chosen.target} utuh = ${chosen.target * chosen.den}/${chosen.den}. Jadi kurangnya ${chosen.target * chosen.den} - ${chosen.have} = ${need}/${chosen.den}.`,
          hintText: `Ubah target ${chosen.target} menjadi pecahan per-${chosen.den}: ${chosen.target * chosen.den}/${chosen.den}.`,
        };
      }
    } else if (levelId === 3) {
      if (idx % 3 === 0) {
        const pairs = [
          { den: 4, whole: 4 },
          { den: 5, whole: 4 },
          { den: 6, whole: 2 },
          { den: 6, whole: 3 },
          { den: 3, whole: 4 },
        ];
        const chosen = pickRandom(pairs);
        const num = chosen.den * chosen.whole;
        const sig = `L3_CONV_${num}_${chosen.den}`;
        if (usedSignatures.has(sig)) continue;
        usedSignatures.add(sig);

        const { choices, correctId } = makeIntChoices(chosen.whole);
        q = {
          id: `q_${idx}_${sig}`,
          kind: 'CONVERT_TO_INT',
          food,
          foodName: foodMeta.name,
          emakOrderText: `Hitung ada berapa ${foodMeta.unit} utuh dari ${num}/${chosen.den} ${foodMeta.name}!`,
          warungPrompt: `Bu RT menyiapkan ${num}/${chosen.den} ${foodMeta.name}. Berapa bilangan bulat utuhnya?`,
          leftFraction: { numerator: num, denominator: chosen.den },
          targetWhole: chosen.whole,
          correctChoiceId: correctId,
          choices,
          explanation: `${num}/${chosen.den} berarti ${num} dibagi ${chosen.den}, hasilnya bilangan bulat ${chosen.whole}.`,
          hintText: `Ingat: garis pecahan artinya bagi! ${num} ÷ ${chosen.den} = ?`,
        };
      } else if (idx % 3 === 1) {
        const pairs = [
          { n1: 1, n2: 3, den: 2 }, // 4/2 = 2
          { n1: 2, n2: 4, den: 3 }, // 6/3 = 2
          { n1: 3, n2: 5, den: 4 }, // 8/4 = 2
          { n1: 5, n2: 4, den: 3 }, // 9/3 = 3
          { n1: 7, n2: 3, den: 5 }, // 10/5 = 2
        ];
        const chosen = pickRandom(pairs);
        const totalNum = chosen.n1 + chosen.n2;
        const whole = totalNum / chosen.den;
        const sig = `L3_COMB_${chosen.n1}_${chosen.n2}_${chosen.den}`;
        if (usedSignatures.has(sig)) continue;
        usedSignatures.add(sig);

        const { choices, correctId } = makeIntChoices(whole);
        q = {
          id: `q_${idx}_${sig}`,
          kind: 'COMBINE_TO_INT',
          food,
          foodName: foodMeta.name,
          emakOrderText: `Gabungkan ${chosen.n1}/${chosen.den} dan ${chosen.n2}/${chosen.den} ${foodMeta.name} jadi bilangan bulat!`,
          warungPrompt: `Piring A berisi ${chosen.n1}/${chosen.den} dan piring B berisi ${chosen.n2}/${chosen.den}. Jika digabung jadi berapa utuh?`,
          leftFraction: { numerator: chosen.n1, denominator: chosen.den },
          rightFraction: { numerator: chosen.n2, denominator: chosen.den },
          operator: '+',
          targetWhole: whole,
          correctChoiceId: correctId,
          choices,
          explanation: `${chosen.n1}/${chosen.den} + ${chosen.n2}/${chosen.den} = ${totalNum}/${chosen.den} = ${whole} utuh.`,
          hintText: `Jumlahkan angka atasnya dulu: ${chosen.n1} + ${chosen.n2} = ${totalNum}, lalu bagi ${chosen.den}.`,
        };
      } else {
        const pairs = [
          { have: 5, den: 3, target: 2 },
          { have: 7, den: 3, target: 3 },
          { have: 9, den: 4, target: 3 },
          { have: 8, den: 5, target: 2 },
        ];
        const chosen = pickRandom(pairs);
        const need = chosen.target * chosen.den - chosen.have;
        const sig = `L3_COMP_${chosen.have}_${chosen.den}_${chosen.target}`;
        if (usedSignatures.has(sig)) continue;
        usedSignatures.add(sig);

        const { choices, correctId } = makeFractionChoices(need, chosen.den);
        q = {
          id: `q_${idx}_${sig}`,
          kind: 'COMPLETE_TO_INT',
          food,
          foodName: foodMeta.name,
          emakOrderText: `Emak pesan pas ${chosen.target} ${foodMeta.unit} utuh ${foodMeta.name}, saat ini sudah ada ${chosen.have}/${chosen.den}.`,
          warungPrompt: `Sudah ada ${chosen.have}/${chosen.den}. Tambah berapa lagi supaya tepat jadi bilangan bulat ${chosen.target}?`,
          leftFraction: { numerator: chosen.have, denominator: chosen.den },
          targetWhole: chosen.target,
          correctChoiceId: correctId,
          choices,
          explanation: `${chosen.target} utuh = ${chosen.target * chosen.den}/${chosen.den}. Kekurangannya = ${need}/${chosen.den}.`,
          hintText: `Kalikan ${chosen.target} × ${chosen.den} untuk tahu total potongan, lalu kurangi ${chosen.have}.`,
        };
      }
    } else if (levelId === 4) {
      if (idx % 3 === 0) {
        // Subtraction resulting in whole integer
        const pairs = [
          { n1: 7, n2: 1, den: 3 }, // 6/3 = 2
          { n1: 11, n2: 3, den: 4 }, // 8/4 = 2
          { n1: 13, n2: 1, den: 4 }, // 12/4 = 3
          { n1: 17, n2: 2, den: 5 }, // 15/5 = 3
          { n1: 9, n2: 1, den: 2 }, // 8/2 = 4
        ];
        const chosen = pickRandom(pairs);
        const diff = chosen.n1 - chosen.n2;
        const whole = diff / chosen.den;
        const sig = `L4_SUB_${chosen.n1}_${chosen.n2}_${chosen.den}`;
        if (usedSignatures.has(sig)) continue;
        usedSignatures.add(sig);

        const { choices, correctId } = makeIntChoices(whole);
        q = {
          id: `q_${idx}_${sig}`,
          kind: 'COMBINE_TO_INT',
          food,
          foodName: foodMeta.name,
          emakOrderText: `Ada ${chosen.n1}/${chosen.den} ${foodMeta.name}, tapi ${chosen.n2}/${chosen.den} dimakan adik di jalan!`,
          warungPrompt: `Dari ${chosen.n1}/${chosen.den} dikurangi ${chosen.n2}/${chosen.den}. Sisa ${foodMeta.name} jadi berapa bilangan bulat utuh?`,
          leftFraction: { numerator: chosen.n1, denominator: chosen.den },
          rightFraction: { numerator: chosen.n2, denominator: chosen.den },
          operator: '-',
          targetWhole: whole,
          correctChoiceId: correctId,
          choices,
          explanation: `${chosen.n1}/${chosen.den} - ${chosen.n2}/${chosen.den} = ${diff}/${chosen.den} = ${whole} utuh.`,
          hintText: `Kurangkan pembilangnya: ${chosen.n1} - ${chosen.n2} = ${diff}, lalu bagi ${chosen.den}.`,
        };
      } else if (idx % 3 === 1) {
        // Mixed fraction completion to next integer: e.g. 1 1/2 + ? = 2
        const pairs = [
          { wholePrefix: 1, num: 1, den: 2, target: 2 },
          { wholePrefix: 2, num: 1, den: 3, target: 3 },
          { wholePrefix: 1, num: 3, den: 4, target: 2 },
          { wholePrefix: 2, num: 2, den: 5, target: 3 },
          { wholePrefix: 2, num: 1, den: 4, target: 3 },
        ];
        const chosen = pickRandom(pairs);
        const totalHaveNum = chosen.wholePrefix * chosen.den + chosen.num;
        const need = chosen.target * chosen.den - totalHaveNum;
        const sig = `L4_MIXCOMP_${chosen.wholePrefix}_${chosen.num}_${chosen.den}`;
        if (usedSignatures.has(sig)) continue;
        usedSignatures.add(sig);

        const { choices, correctId } = makeFractionChoices(need, chosen.den);
        q = {
          id: `q_${idx}_${sig}`,
          kind: 'COMPLETE_TO_INT',
          food,
          foodName: foodMeta.name,
          emakOrderText: `Emak butuh ${chosen.target} ${foodMeta.unit} utuh! Baru ada ${chosen.wholePrefix} ${chosen.num}/${chosen.den}.`,
          warungPrompt: `Sudah tersedia ${chosen.wholePrefix} ${chosen.num}/${chosen.den} ${foodMeta.name}. Tambah pecahan berapa supaya pas jadi ${chosen.target} utuh?`,
          leftFraction: {
            wholePrefix: chosen.wholePrefix,
            numerator: chosen.num,
            denominator: chosen.den,
          },
          targetWhole: chosen.target,
          correctChoiceId: correctId,
          choices,
          explanation: `${chosen.wholePrefix} ${chosen.num}/${chosen.den} hanya kurang ${need}/${chosen.den} lagi untuk genap menjadi ${chosen.target}.`,
          hintText: `Lihat sisa pecahan ${chosen.num}/${chosen.den}: kurang berapa potong lagi agar menjadi ${chosen.den}/${chosen.den} (1 utuh tambahan)?`,
        };
      } else {
        const pairs = [
          { n1: 5, n2: 3, den: 2 }, // 4
          { n1: 7, n2: 5, den: 4 }, // 3
          { n1: 8, n2: 4, den: 3 }, // 4
          { n1: 11, n2: 9, den: 5 }, // 4
        ];
        const chosen = pickRandom(pairs);
        const total = chosen.n1 + chosen.n2;
        const whole = total / chosen.den;
        const sig = `L4_ADD_${chosen.n1}_${chosen.n2}_${chosen.den}`;
        if (usedSignatures.has(sig)) continue;
        usedSignatures.add(sig);

        const { choices, correctId } = makeIntChoices(whole);
        q = {
          id: `q_${idx}_${sig}`,
          kind: 'COMBINE_TO_INT',
          food,
          foodName: foodMeta.name,
          emakOrderText: `Beli ${chosen.n1}/${chosen.den} ditambah ${chosen.n2}/${chosen.den} ${foodMeta.name}!`,
          warungPrompt: `Gabungkan ${chosen.n1}/${chosen.den} + ${chosen.n2}/${chosen.den}. Berapa bilangan bulat utuh seluruhnya?`,
          leftFraction: { numerator: chosen.n1, denominator: chosen.den },
          rightFraction: { numerator: chosen.n2, denominator: chosen.den },
          operator: '+',
          targetWhole: whole,
          correctChoiceId: correctId,
          choices,
          explanation: `${chosen.n1}/${chosen.den} + ${chosen.n2}/${chosen.den} = ${total}/${chosen.den} = ${whole} bilangan bulat.`,
          hintText: `Tambahkan ${chosen.n1} + ${chosen.n2} = ${total}, lalu bagi dengan ${chosen.den}.`,
        };
      }
    } else {
      // Level 5: Emak Mode!
      const mode = idx % 3;
      if (mode === 0) {
        const pairs = [
          { den: 6, whole: 4 },
          { den: 5, whole: 5 },
          { den: 4, whole: 6 },
          { den: 3, whole: 6 },
          { den: 6, whole: 3 },
          { den: 7, whole: 3 },
        ];
        const chosen = pickRandom(pairs);
        const num = chosen.den * chosen.whole;
        const sig = `L5_CONV_${num}_${chosen.den}`;
        if (usedSignatures.has(sig)) continue;
        usedSignatures.add(sig);

        const { choices, correctId } = makeIntChoices(chosen.whole);
        q = {
          id: `q_${idx}_${sig}`,
          kind: 'CONVERT_TO_INT',
          food,
          foodName: foodMeta.name,
          emakOrderText: `Pesanan cepat Emak: ${num}/${chosen.den} ${foodMeta.name} sama dengan berapa utuh?`,
          warungPrompt: `Ubah pecahan ${num}/${chosen.den} menjadi bilangan bulat yang tepat!`,
          leftFraction: { numerator: num, denominator: chosen.den },
          targetWhole: chosen.whole,
          correctChoiceId: correctId,
          choices,
          explanation: `${num}/${chosen.den} = ${num} ÷ ${chosen.den} = ${chosen.whole}.`,
          hintText: `Berapa dikali ${chosen.den} yang hasilnya ${num}?`,
        };
      } else if (mode === 1) {
        const pairs = [
          { wholePrefix: 2, num: 3, den: 5, target: 4 }, // needs 1 2/5 = 7/5? Let's keep single fraction choice <= 6/den
          { wholePrefix: 3, num: 1, den: 4, target: 4 },
          { wholePrefix: 2, num: 2, den: 6, target: 3 },
          { wholePrefix: 3, num: 2, den: 5, target: 4 },
          { wholePrefix: 1, num: 1, den: 6, target: 2 },
        ];
        const chosen = pickRandom(pairs);
        const totalHaveNum = chosen.wholePrefix * chosen.den + chosen.num;
        const need = chosen.target * chosen.den - totalHaveNum;
        const sig = `L5_COMP_${chosen.wholePrefix}_${chosen.num}_${chosen.den}_${chosen.target}`;
        if (usedSignatures.has(sig)) continue;
        usedSignatures.add(sig);

        const { choices, correctId } = makeFractionChoices(need, chosen.den);
        q = {
          id: `q_${idx}_${sig}`,
          kind: 'COMPLETE_TO_INT',
          food,
          foodName: foodMeta.name,
          emakOrderText: `Emak minta tepat ${chosen.target} ${foodMeta.unit} utuh. Baru ada ${chosen.wholePrefix} ${chosen.num}/${chosen.den}!`,
          warungPrompt: `Lengkapi ${chosen.wholePrefix} ${chosen.num}/${chosen.den} agar menjadi bilangan bulat ${chosen.target}!`,
          leftFraction: {
            wholePrefix: chosen.wholePrefix,
            numerator: chosen.num,
            denominator: chosen.den,
          },
          targetWhole: chosen.target,
          correctChoiceId: correctId,
          choices,
          explanation: `${chosen.target} - ${chosen.wholePrefix} ${chosen.num}/${chosen.den} = ${need}/${chosen.den}.`,
          hintText: `Ubah ${chosen.wholePrefix} ${chosen.num}/${chosen.den} menjadi ${totalHaveNum}/${chosen.den}, lalu selisihkan dengan ${chosen.target * chosen.den}/${chosen.den}.`,
        };
      } else {
        const pairs = [
          { n1: 14, n2: 4, den: 6, op: '+' as const }, // 18/6 = 3
          { n1: 19, n2: 4, den: 5, op: '-' as const }, // 15/5 = 3
          { n1: 17, n2: 1, den: 4, op: '-' as const }, // 16/4 = 4
          { n1: 13, n2: 8, den: 7, op: '+' as const }, // 21/7 = 3
          { n1: 23, n2: 3, den: 5, op: '-' as const }, // 20/5 = 4
        ];
        const chosen = pickRandom(pairs);
        const res = chosen.op === '+' ? chosen.n1 + chosen.n2 : chosen.n1 - chosen.n2;
        const whole = res / chosen.den;
        const sig = `L5_OP_${chosen.n1}_${chosen.op}_${chosen.n2}_${chosen.den}`;
        if (usedSignatures.has(sig)) continue;
        usedSignatures.add(sig);

        const { choices, correctId } = makeIntChoices(whole);
        q = {
          id: `q_${idx}_${sig}`,
          kind: 'COMBINE_TO_INT',
          food,
          foodName: foodMeta.name,
          emakOrderText: `Hitung cepat: ${chosen.n1}/${chosen.den} ${chosen.op} ${chosen.n2}/${chosen.den} ${foodMeta.name}!`,
          warungPrompt: `Berapa bilangan bulat hasil dari ${chosen.n1}/${chosen.den} ${chosen.op} ${chosen.n2}/${chosen.den}?`,
          leftFraction: { numerator: chosen.n1, denominator: chosen.den },
          rightFraction: { numerator: chosen.n2, denominator: chosen.den },
          operator: chosen.op,
          targetWhole: whole,
          correctChoiceId: correctId,
          choices,
          explanation: `${chosen.n1}/${chosen.den} ${chosen.op} ${chosen.n2}/${chosen.den} = ${res}/${chosen.den} = ${whole}.`,
          hintText: `Hitung bagian atas terlebih dahulu (${chosen.n1} ${chosen.op} ${chosen.n2} = ${res}), lalu bagi ${chosen.den}.`,
        };
      }
    }

    if (q) {
      questions.push(q);
    }
  }

  return questions;
}
