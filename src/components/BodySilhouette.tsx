import { generateBody } from '../engine/body';
import type { BodyStatistics } from '../engine/body';

const referenceBmi = (stat: BodyStatistics) =>
  stat.heightMeanCm && stat.weightMeanKg
    ? stat.weightMeanKg / (stat.heightMeanCm / 100) ** 2
    : 0;

export function BodySilhouette({ stat, national, label, muted = false }: {
  stat: BodyStatistics;
  national: BodyStatistics;
  label: string;
  muted?: boolean;
}) {
  const result = generateBody({
    age: stat.age,
    sex: stat.sex,
    heightCm: stat.heightMeanCm ?? national.heightMeanCm ?? 120,
    weightKg: stat.weightMeanKg ?? national.weightMeanKg ?? 25,
    referenceBmi: referenceBmi(stat),
    nationalHeightCm: national.heightMeanCm ?? 120,
    nationalWeightKg: national.weightMeanKg ?? 25,
    view: 'side',
  });
  const heightDiff = (stat.heightMeanCm ?? 0) - (national.heightMeanCm ?? 0);

  return (
    <div className={`silhouette ${muted ? 'muted' : ''}`}>
      <div className="model-label">
        <span className="model-name">{label}</span>
        <span>{stat.sex === 'female' ? '女子' : '男子'}</span>
      </div>
      <svg viewBox="0 0 220 260" role="img" aria-label={`${label}の人体輪郭`}>
        <defs>
          <linearGradient id={`cloth-${stat.prefectureCode}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity=".12" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".26" />
          </linearGradient>
        </defs>
        <line className="shoulder-guide" x1="29" x2="194" y1="151" y2="151" />
        <path className="skin" d={result.outlinePath} />
        <path className="clothing" d={result.clothingPath} fill={`url(#cloth-${stat.prefectureCode})`} />
        <path className="collar" d="M 91 151 C 98 164, 122 164, 132 151" />
        <path className="hair" d={result.hairPath} />
        {result.facialFeaturePaths.map((d, index) => <path className="face" key={index} d={d} />)}
      </svg>
      <div className="model-measure">
        <b>{stat.heightMeanCm?.toFixed(1)} cm</b>
        {stat.prefectureName !== '全国平均' && <span>{heightDiff >= 0 ? '+' : ''}{heightDiff.toFixed(1)}</span>}
      </div>
    </div>
  );
}
