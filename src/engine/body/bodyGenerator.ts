import type { BodyRenderParams, BodyRenderResult, Point } from './types';
import { shoulderDrop } from './curveFunctions';

type Profile = { headWidth: number; headHeight: number; neckWidth: number; shoulderWidth: number; torsoDepth: number; faceProjection: number };
const profiles: Record<number, Profile> = {
  5: { headWidth: 31, headHeight: 43, neckWidth: 18, shoulderWidth: 51, torsoDepth: 50, faceProjection: 12 },
  9: { headWidth: 33, headHeight: 45, neckWidth: 20, shoulderWidth: 58, torsoDepth: 55, faceProjection: 13 },
  13: { headWidth: 35, headHeight: 47, neckWidth: 23, shoulderWidth: 67, torsoDepth: 62, faceProjection: 14 },
  17: { headWidth: 36, headHeight: 48, neckWidth: 25, shoulderWidth: 73, torsoDepth: 67, faceProjection: 15 },
};
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const n = (v: number) => Number(v.toFixed(2));

function ageProfile(age: number): Profile {
  const stops = [5, 9, 13, 17];
  const safe = clamp(age, 5, 17);
  const upperIndex = stops.findIndex((stop) => stop >= safe);
  const upper = stops[Math.max(0, upperIndex)];
  const lower = stops[Math.max(0, upperIndex - 1)];
  const t = upper === lower ? 0 : (safe - lower) / (upper - lower);
  const a = profiles[lower]; const b = profiles[upper];
  return {
    headWidth: lerp(a.headWidth, b.headWidth, t), headHeight: lerp(a.headHeight, b.headHeight, t),
    neckWidth: lerp(a.neckWidth, b.neckWidth, t), shoulderWidth: lerp(a.shoulderWidth, b.shoulderWidth, t),
    torsoDepth: lerp(a.torsoDepth, b.torsoDepth, t), faceProjection: lerp(a.faceProjection, b.faceProjection, t),
  };
}

export function generateBody(p: BodyRenderParams): BodyRenderResult {
  const profile = ageProfile(p.age);
  const heightRatio = clamp(p.heightCm / p.nationalHeightCm, 0.94, 1.06);
  const nationalBmi = p.nationalWeightKg / (p.nationalHeightCm / 100) ** 2;
  const bmiRatio = clamp(p.referenceBmi / nationalBmi, 0.94, 1.06);
  const width = 1 + (bmiRatio - 1) * 0.7;
  const shoulderY = 151, cx = 110;
  const headW = profile.headWidth * heightRatio, headH = profile.headHeight * heightRatio;
  const topY = shoulderY - 2.74 * headH;
  const faceX = cx + headW + profile.faceProjection, backX = cx - headW;
  const neckFrontX = cx + profile.neckWidth / 2, neckBackX = cx - profile.neckWidth / 2;
  const shoulderFrontX = cx + profile.shoulderWidth * width, shoulderBackX = cx - profile.shoulderWidth * width;
  const bottomY = 244;
  const shoulderTotalDrop = 13 + (p.age - 5) / 12 * 3;
  const backShoulderSpan = neckBackX - shoulderBackX;
  const frontShoulderSpan = shoulderFrontX - neckFrontX;
  const backShoulderControl1 = {
    x: neckBackX - backShoulderSpan * 0.32,
    y: shoulderY - 8 + shoulderDrop(0.32, shoulderTotalDrop),
  };
  const backShoulderControl2 = {
    x: neckBackX - backShoulderSpan * 0.72,
    y: shoulderY - 8 + shoulderDrop(0.72, shoulderTotalDrop),
  };
  const frontShoulderControl1 = {
    x: neckFrontX + frontShoulderSpan * 0.3,
    y: shoulderY - 8 + shoulderDrop(0.3, shoulderTotalDrop),
  };
  const frontShoulderControl2 = {
    x: neckFrontX + frontShoulderSpan * 0.72,
    y: shoulderY - 8 + shoulderDrop(0.72, shoulderTotalDrop),
  };
  const landmarks: Record<string, Point> = {
    headTop: { x: cx, y: topY }, forehead: { x: faceX - 4, y: topY + headH * .58 },
    noseTip: { x: faceX + 3, y: topY + headH * 1.08 }, mouth: { x: faceX - 5, y: topY + headH * 1.36 },
    chin: { x: cx + headW * .45, y: topY + headH * 1.78 }, ear: { x: cx - headW * .4, y: topY + headH * 1.05 },
    neckFront: { x: neckFrontX, y: shoulderY - 23 }, neckBack: { x: neckBackX, y: shoulderY - 28 },
    shoulderFront: { x: shoulderFrontX, y: shoulderY + 7 }, shoulderBack: { x: shoulderBackX, y: shoulderY + 10 },
    upperBack: { x: shoulderBackX - 7, y: shoulderY + 39 }, clothingBottom: { x: cx, y: bottomY },
  };
  const outlinePath = [
    `M ${n(cx)} ${n(topY)}`,
    `C ${n(cx+headW*.48)} ${n(topY-3)},${n(faceX-5)} ${n(topY+headH*.24)},${n(landmarks.forehead.x)} ${n(landmarks.forehead.y)}`,
    `C ${n(faceX-1)} ${n(topY+headH*.78)},${n(faceX-2)} ${n(topY+headH*.92)},${n(landmarks.noseTip.x)} ${n(landmarks.noseTip.y)}`,
    `C ${n(faceX-1)} ${n(topY+headH*1.15)},${n(faceX-1)} ${n(topY+headH*1.28)},${n(landmarks.mouth.x)} ${n(landmarks.mouth.y)}`,
    `C ${n(faceX-7)} ${n(topY+headH*1.52)},${n(cx+headW*.78)} ${n(topY+headH*1.7)},${n(landmarks.chin.x)} ${n(landmarks.chin.y)}`,
    `C ${n(cx+headW*.34)} ${n(topY+headH*1.94)},${n(neckFrontX+4)} ${n(shoulderY-32)},${n(neckFrontX)} ${n(shoulderY-23)}`,
    `C ${n(neckFrontX+9)} ${n(shoulderY-4)},${n(shoulderFrontX-18)} ${n(shoulderY-1)},${n(shoulderFrontX)} ${n(shoulderY+7)}`,
    `C ${n(shoulderFrontX+8)} ${n(shoulderY+30)},${n(cx+profile.torsoDepth*width)} ${n(bottomY-24)},${n(cx+(profile.torsoDepth-3)*width)} ${n(bottomY)}`,
    `L ${n(cx-(profile.torsoDepth-8)*width)} ${n(bottomY)}`,
    `C ${n(cx-profile.torsoDepth*width)} ${n(bottomY-29)},${n(shoulderBackX-8)} ${n(shoulderY+32)},${n(shoulderBackX)} ${n(shoulderY+10)}`,
    `C ${n(shoulderBackX+16)} ${n(shoulderY)},${n(neckBackX-8)} ${n(shoulderY-8)},${n(neckBackX)} ${n(shoulderY-28)}`,
    `C ${n(backX-4)} ${n(topY+headH*1.75)},${n(backX-8)} ${n(topY+headH*.42)},${n(cx)} ${n(topY)} Z`,
  ].join(' ');
  const femaleHair = [
    `M ${n(backX-7)} ${n(topY+headH*1.03)}`,
    `C ${n(backX-10)} ${n(topY+headH*.3)},${n(cx-headW*.38)} ${n(topY-9)},${n(cx+headW*.46)} ${n(topY-2)}`,
    `C ${n(cx+headW*.74)} ${n(topY+2)},${n(faceX-5)} ${n(topY+headH*.25)},${n(faceX-10)} ${n(topY+headH*.56)}`,
    `C ${n(cx+headW*.45)} ${n(topY+headH*.24)},${n(cx-headW*.18)} ${n(topY+headH*.19)},${n(backX+3)} ${n(topY+headH*.72)}`,
    `L ${n(backX+4)} ${n(topY+headH*1.58)}`,
    `C ${n(backX+12)} ${n(topY+headH*1.69)},${n(cx-headW*.22)} ${n(topY+headH*1.7)},${n(cx-headW*.12)} ${n(topY+headH*1.57)}`,
    `C ${n(backX-3)} ${n(topY+headH*1.7)},${n(backX-10)} ${n(topY+headH*1.34)},${n(backX-7)} ${n(topY+headH*1.03)} Z`,
  ].join(' ');
  const maleHair = [`M ${n(backX-5)} ${n(topY+headH*1.05)}`,`C ${n(backX-8)} ${n(topY+headH*.34)},${n(cx-headW*.48)} ${n(topY-8)},${n(cx+headW*.45)} ${n(topY-2)}`,`L ${n(cx+headW*.72)} ${n(topY+7)} L ${n(cx+headW*.92)} ${n(topY+4)} L ${n(cx+headW*.84)} ${n(topY+16)}`,`C ${n(cx+headW*.58)} ${n(topY+headH*.27)},${n(cx-headW*.25)} ${n(topY+headH*.17)},${n(backX+3)} ${n(topY+headH*.72)} Z`].join(' ');
  const clothingPath = [
    `M ${n(shoulderBackX)} ${n(shoulderY+12)}`,
    `C ${n(backShoulderControl2.x)} ${n(backShoulderControl2.y)},${n(backShoulderControl1.x)} ${n(backShoulderControl1.y)},${n(neckBackX-2)} ${n(shoulderY-8)}`,
    `C ${n(cx-7)} ${n(shoulderY+9)},${n(cx+8)} ${n(shoulderY+10)},${n(neckFrontX+3)} ${n(shoulderY-8)}`,
    `C ${n(frontShoulderControl1.x)} ${n(frontShoulderControl1.y)},${n(frontShoulderControl2.x)} ${n(frontShoulderControl2.y)},${n(shoulderFrontX)} ${n(shoulderY+9)}`,
    `C ${n(shoulderFrontX+7)} ${n(shoulderY+37)},${n(cx+(profile.torsoDepth-3)*width)} ${n(bottomY-18)},${n(cx+(profile.torsoDepth-3)*width)} ${n(bottomY)}`,
    `L ${n(cx-(profile.torsoDepth-8)*width)} ${n(bottomY)}`,
    `C ${n(cx-profile.torsoDepth*width)} ${n(bottomY-28)},${n(shoulderBackX-7)} ${n(shoulderY+36)},${n(shoulderBackX)} ${n(shoulderY+12)} Z`,
  ].join(' ');
  const facialFeaturePaths = [
    `M ${n(cx+headW*.46)} ${n(topY+headH*.82)} C ${n(cx+headW*.58)} ${n(topY+headH*.76)},${n(cx+headW*.7)} ${n(topY+headH*.78)},${n(cx+headW*.77)} ${n(topY+headH*.85)}`,
    `M ${n(landmarks.mouth.x-2)} ${n(landmarks.mouth.y)} C ${n(landmarks.mouth.x+3)} ${n(landmarks.mouth.y+2)},${n(landmarks.mouth.x+7)} ${n(landmarks.mouth.y+2)},${n(landmarks.mouth.x+11)} ${n(landmarks.mouth.y-1)}`,
    `M ${n(landmarks.ear.x-5)} ${n(landmarks.ear.y-7)} C ${n(landmarks.ear.x+5)} ${n(landmarks.ear.y-10)},${n(landmarks.ear.x+7)} ${n(landmarks.ear.y+8)},${n(landmarks.ear.x-2)} ${n(landmarks.ear.y+9)}`,
  ];
  return { outlinePath, hairPath: p.sex === 'female' ? femaleHair : maleHair, clothingPath, facialFeaturePaths, landmarks };
}
