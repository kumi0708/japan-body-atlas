import type {BodyStatistics, Sex} from '../engine/body';

export const prefectures=['全国平均','北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const seed=(i:number,age:number,sex:Sex)=>({heightMeanCm:sex==='female'?108+age*5.1+i*.035:109+age*5.25+i*.04,weightMeanKg:sex==='female'?18+age*2.05+i*.08:18.4+age*2.22+i*.09});
export const stats:BodyStatistics[]=prefectures.flatMap((name,i)=>[...Array(13)].flatMap((_,j)=>(['female','male'] as Sex[]).map(sex=>{const s=seed(i,j+5,sex);return {year:2024,prefectureCode:i===0?'00':String(i).padStart(2,'0'),prefectureName:name,age:j+5,sex,heightMeanCm:s.heightMeanCm,weightMeanKg:s.weightMeanKg,heightSdCm:null,weightSdKg:null,obesityRate:null,underweightRate:null,sampleCount:null}})));
export const getStat=(name:string,age:number,sex:Sex)=>stats.find(s=>s.prefectureName===name&&s.age===age&&s.sex===sex)!;
export const bmi=(s:BodyStatistics)=>s.heightMeanCm&&s.weightMeanKg?s.weightMeanKg/(s.heightMeanCm/100)**2:null;
