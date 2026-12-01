import type { BodyStatistics, Sex } from '../engine/body';

export const prefectures = ['全国平均','北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];

// Plausible growth curves for visual development only. The UI labels these values
// as demo data; they must be replaced with validated e-Stat JSON before release.
const nationalCurves: Record<Sex, { height: number[]; weight: number[] }> = {
  female: {
    height: [109.3, 115.8, 121.7, 127.5, 133.5, 140.3, 146.8, 151.9, 154.9, 156.5, 157.2, 157.7, 158.0],
    weight: [18.6, 21.1, 24.0, 27.2, 31.2, 35.9, 40.5, 45.3, 48.3, 50.4, 51.8, 52.5, 52.9],
  },
  male: {
    height: [110.3, 116.7, 122.6, 128.4, 133.9, 139.7, 146.0, 153.9, 160.9, 165.5, 168.6, 169.9, 170.8],
    weight: [18.9, 21.6, 24.5, 27.7, 31.3, 35.4, 39.9, 45.8, 51.0, 55.0, 58.2, 60.4, 62.2],
  },
};

const demoOffset = (prefectureIndex: number) => {
  if (prefectureIndex === 0) return { height: 0, weight: 0 };
  return {
    height: Math.sin(prefectureIndex * 1.73) * 0.65,
    weight: Math.cos(prefectureIndex * 1.19) * 0.85,
  };
};

export const stats: BodyStatistics[] = prefectures.flatMap((prefectureName, prefectureIndex) =>
  Array.from({ length: 13 }, (_, ageIndex) => ageIndex + 5).flatMap((age) =>
    (['female', 'male'] as Sex[]).map((sex) => {
      const curve = nationalCurves[sex];
      const offset = demoOffset(prefectureIndex);
      return {
        year: 2024,
        prefectureCode: prefectureIndex === 0 ? '00' : String(prefectureIndex).padStart(2, '0'),
        prefectureName,
        age,
        sex,
        heightMeanCm: Number((curve.height[age - 5] + offset.height).toFixed(1)),
        weightMeanKg: Number((curve.weight[age - 5] + offset.weight).toFixed(1)),
        heightSdCm: null,
        weightSdKg: null,
        obesityRate: null,
        underweightRate: null,
        sampleCount: null,
      };
    }),
  ),
);

export const getStat = (name: string, age: number, sex: Sex) =>
  stats.find((stat) => stat.prefectureName === name && stat.age === age && stat.sex === sex)!;

export const bmi = (stat: BodyStatistics) =>
  stat.heightMeanCm && stat.weightMeanKg
    ? stat.weightMeanKg / (stat.heightMeanCm / 100) ** 2
    : null;
