import { useMemo, useState } from 'react';
import { BodySilhouette } from './components/BodySilhouette';
import { bmi, getStat, prefectures } from './data/statistics';
import type { Sex } from './engine/body';
import './styles/global.css';

const ages = Array.from({ length: 13 }, (_, index) => index + 5);
const fmt = (value: number | null, digits = 1) => value == null ? '—' : value.toFixed(digits);
const signed = (value: number, digits = 1) => `${value >= 0 ? '+' : ''}${value.toFixed(digits)}`;

export default function App() {
  const [age, setAge] = useState(5);
  const [sex, setSex] = useState<Sex>('female');
  const [prefecture, setPrefecture] = useState('新潟県');
  const [mode, setMode] = useState<'compare' | 'overlay' | 'single'>('compare');
  const national = getStat('全国平均', age, sex);
  const local = getStat(prefecture, age, sex);
  const nationalBmi = bmi(national) ?? 0;
  const localBmi = bmi(local) ?? 0;
  const heightDiff = (local.heightMeanCm ?? 0) - (national.heightMeanCm ?? 0);
  const weightDiff = (local.weightMeanKg ?? 0) - (national.weightMeanKg ?? 0);
  const bmiDiff = localBmi - nationalBmi;
  const chart = useMemo(() => ages.map((chartAge) => ({
    age: chartAge,
    national: getStat('全国平均', chartAge, sex),
    local: getStat(prefecture, chartAge, sex),
  })), [sex, prefecture]);

  return <main>
    <header>
      <div className="brand"><span className="mark">✦</span><div><h1>Japan Body Atlas</h1><p>日本人体格アトラス <i>Educational atlas of body statistics</i></p></div></div>
      <div className="header-meta"><span className="live-dot" />プロトタイプ <b>2024年度形式</b><button className="theme">◐</button></div>
    </header>

    <section className="controls">
      <label>都道府県<select value={prefecture} onChange={(event) => setPrefecture(event.target.value)}>{prefectures.slice(1).map((name) => <option key={name}>{name}</option>)}</select></label>
      <div className="seg"><button className={sex === 'female' ? 'active' : ''} onClick={() => setSex('female')}>♀ 女子</button><button className={sex === 'male' ? 'active' : ''} onClick={() => setSex('male')}>♂ 男子</button></div>
      <div className="modes">
        <button className={mode === 'compare' ? 'active' : ''} onClick={() => setMode('compare')}>並列比較</button>
        <button className={mode === 'overlay' ? 'active' : ''} onClick={() => setMode('overlay')}>重ね合わせ</button>
        <button className={mode === 'single' ? 'active' : ''} onClick={() => setMode('single')}>単体表示</button>
      </div>
    </section>

    <section className="hero">
      <div className="visual">
        <div className="visual-head"><span>人体輪郭 <small>PROCEDURAL SVG / AGE {age}</small></span><span className="pill">側面ビュー</span></div>
        <div className={`models ${mode}`}>
          {mode !== 'single' && <BodySilhouette stat={national} national={national} label="全国平均" muted={mode === 'overlay'} />}
          <BodySilhouette stat={local} national={national} label={prefecture} />
        </div>
        <div className="legend"><span><i className="dot national" />全国平均</span><span><i className="dot local" />{prefecture}</span><span>肩線を基準に輪郭差を比較</span></div>
      </div>

      <aside>
        <div className="panel-title">選択中の統計 <span>DEMO · {age}歳</span></div>
        <div className="big-stat"><span>平均身長</span><strong>{fmt(local.heightMeanCm)}<em>cm</em></strong><b className={heightDiff >= 0 ? 'up' : 'down'}>{heightDiff >= 0 ? '↑' : '↓'} {Math.abs(heightDiff).toFixed(1)} cm <small>全国平均との差</small></b></div>
        <div className="stat-grid"><div><span>平均体重</span><b>{fmt(local.weightMeanKg)}<em>kg</em></b><small>{signed(weightDiff)} kg</small></div><div><span>参考BMI</span><b>{fmt(localBmi, 2)}</b><small>{signed(bmiDiff, 2)}</small></div></div>
        <div className="index"><div><span>身長指数</span><b>{((local.heightMeanCm ?? 0) / (national.heightMeanCm ?? 1) * 100).toFixed(1)}</b></div><div><span>体重指数</span><b>{((local.weightMeanKg ?? 0) / (national.weightMeanKg ?? 1) * 100).toFixed(1)}</b></div></div>
        <div className="note">輪郭の縦方向は全国平均との身長比、横方向は参考BMI比を限定的に反映しています。実際の体型や健康状態を表すものではありません。</div>
      </aside>
    </section>

    <section className="age-panel">
      <div><span className="eyebrow">GROWTH TIMELINE</span><h2>年齢を選択</h2><strong>{age}<small>歳</small></strong></div>
      <div className="slider-wrap"><input aria-label="年齢" type="range" min="5" max="17" value={age} onChange={(event) => setAge(Number(event.target.value))} /><div className="range-label"><span>5歳</span><span>17歳</span></div><div className="age-buttons"><button onClick={() => setAge(Math.max(5, age - 1))}>← 前の年齢</button><button onClick={() => setAge(Math.min(17, age + 1))}>次の年齢 →</button></div></div>
    </section>

    <section className="charts">
      <div className="chart-card"><div className="card-head"><span>年齢別の身長</span><b>cm</b></div><svg viewBox="0 0 500 150" preserveAspectRatio="none"><polyline className="line national-line" points={chart.map((point, i) => `${i * 41 + 8},${140 - ((point.national.heightMeanCm ?? 130) - 130) * 2}`).join(' ')} /><polyline className="line" points={chart.map((point, i) => `${i * 41 + 8},${140 - ((point.local.heightMeanCm ?? 130) - 130) * 2}`).join(' ')} /><line className="cursor" x1={(age - 5) * 41 + 8} x2={(age - 5) * 41 + 8} y1="5" y2="140" /></svg><div className="axis">{ages.map((value) => <span key={value}>{value}</span>)}</div></div>
      <div className="chart-card insight"><div className="card-head"><span>比較インサイト</span><b>差分</b></div><p><strong>{prefecture}</strong>は全国平均に比べて、現在の年齢で身長が <mark>{signed(heightDiff)}cm</mark> です。</p><p className="muted-copy">各年齢層の平均値の比較で、同一人物の成長を追跡したものではありません。</p></div>
    </section>
    <footer>出典予定：文部科学省「学校保健統計調査」 · e-Stat　｜　現在の数値はUI検証用プロトタイプです。 <span>公式統計JSONへの置換が必要です</span></footer>
  </main>;
}
