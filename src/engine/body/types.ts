export type Sex='female'|'male'; export type ViewMode='compare'|'overlay'|'single';
export interface BodyStatistics {year:number;prefectureCode:string;prefectureName:string;age:number;sex:Sex;heightMeanCm:number|null;weightMeanKg:number|null;heightSdCm:number|null;weightSdKg:number|null;obesityRate:number|null;underweightRate:number|null;sampleCount:number|null}
export interface BodyRenderParams {age:number;sex:Sex;heightCm:number;weightKg:number;referenceBmi:number;nationalHeightCm:number;nationalWeightKg:number;view:'side'|'front'}
export interface Point{x:number;y:number}; export interface BodyRenderResult {outlinePath:string;hairPath:string;clothingPath:string;facialFeaturePaths:string[];landmarks:Record<string,Point>}
