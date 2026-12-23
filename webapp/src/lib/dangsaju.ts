// 당사주 (唐四柱) — 12星 four-card reading, layered on top of the 사주 chart.
//
// Method (가장 널리 쓰이는 방식):
//   년성: 음력 생년 띠(지지)로 정함 — 子천귀 丑천액 寅천권 卯천파 辰천간 巳천문
//         午천복 未천역 申천고 酉천인 戌천예 亥천수
//   월성: 년성에서 음력 생월만큼 순행 (1월 = 년성 자리)
//   일성: 월성에서 음력 생일만큼 순행 (1일 = 월성 자리)
//   시성: 일성에서 생시 지지 순서만큼 순행 (子시 = 일성 자리)
// 윤달은 해당 달(같은 숫자 달)로 본다. 날짜·시지는 사주 차트가 실제로 쓴
// 값(진태양시·한국식 자시 처리 반영)을 그대로 써서 사주와 어긋나지 않게 한다.

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { Solar } = require("lunar-javascript");
import type { SajuChart } from "./saju";

export type StarKey =
  | "gwi" | "aek" | "gwon" | "pa" | "gan" | "mun"
  | "bok" | "yeok" | "go" | "in" | "ye" | "su";

export interface Star {
  key: StarKey;
  hanja: string;
  ko: string;
  th: string;
  en: string;
  tone: "good" | "mixed" | "caution";
  /** 무료 카드 한 줄 — 안 좋은 별도 '커지는 시기·챙길 점'으로 긍정 표현 */
  line: { th: string; en: string; ko: string };
}

export const STARS: Star[] = [
  { key: "gwi", hanja: "天貴星", ko: "천귀성", th: "ดาวสูงศักดิ์", en: "Star of Nobility", tone: "good",
    line: { ko: "귀하게 대접받는 별 — 사람들이 먼저 알아보고 도와줘요",
            th: "ดาวแห่งความสูงศักดิ์ — คนรอบตัวมองเห็นคุณค่าและพร้อมช่วยเหลือ",
            en: "A star of honour — people notice your worth and want to help" } },
  { key: "aek", hanja: "天厄星", ko: "천액성", th: "ดาวบททดสอบ", en: "Star of Trials", tone: "caution",
    line: { ko: "시련을 실력으로 바꾸는 별 — 부딪힐수록 단단해지는 시기예요",
            th: "ดาวแห่งบททดสอบ — ยิ่งเจออุปสรรค ยิ่งแข็งแกร่งและเก่งขึ้น",
            en: "Trials that become strength — every bump makes you sharper" } },
  { key: "gwon", hanja: "天權星", ko: "천권성", th: "ดาวอำนาจ", en: "Star of Power", tone: "good",
    line: { ko: "리더의 별 — 사람을 이끌고 자기 자리를 잡아요",
            th: "ดาวแห่งอำนาจ — มีภาวะผู้นำ ได้ตำแหน่งและการยอมรับ",
            en: "A leader's star — you take charge and earn your place" } },
  { key: "pa", hanja: "天破星", ko: "천파성", th: "ดาวพลิกชะตา", en: "Star of Breakthrough", tone: "caution",
    line: { ko: "판을 새로 짜는 별 — 변화가 곧 기회가 되는 시기예요",
            th: "ดาวแห่งการพลิกชะตา — การเปลี่ยนแปลงคือโอกาสครั้งใหญ่",
            en: "A star of reinvention — change turns into opportunity" } },
  { key: "gan", hanja: "天奸星", ko: "천간성", th: "ดาวไหวพริบ", en: "Star of Wit", tone: "mixed",
    line: { ko: "재치와 눈치의 별 — 머리 회전이 빠르고 말재주가 좋아요",
            th: "ดาวแห่งไหวพริบ — หัวไว พูดเก่ง อ่านคนขาด",
            en: "A star of wit — quick mind, smooth talker, reads people well" } },
  { key: "mun", hanja: "天文星", ko: "천문성", th: "ดาวปัญญา", en: "Star of Wisdom", tone: "good",
    line: { ko: "지혜와 공부의 별 — 배우고 쓰는 일로 빛나요",
            th: "ดาวแห่งปัญญา — เรียนรู้ไว โดดเด่นด้วยความรู้และความคิด",
            en: "A star of wisdom — you shine through learning and ideas" } },
  { key: "bok", hanja: "天福星", ko: "천복성", th: "ดาวโชคลาภ", en: "Star of Fortune", tone: "good",
    line: { ko: "복이 들어오는 별 — 먹을 복·돈 복이 따라와요",
            th: "ดาวแห่งโชคลาภ — มีโชคเรื่องเงินและความอุดมสมบูรณ์",
            en: "A star of blessings — luck with money and abundance follows you" } },
  { key: "yeok", hanja: "天驛星", ko: "천역성", th: "ดาวเดินทาง", en: "Star of Journeys", tone: "mixed",
    line: { ko: "길 위의 별 — 멀리 움직일수록 운이 열려요",
            th: "ดาวแห่งการเดินทาง — ยิ่งไปไกล โชคยิ่งเปิด เหมาะกับงานต่างแดน",
            en: "A star of the road — the further you go, the more luck opens up" } },
  { key: "go", hanja: "天孤星", ko: "천고성", th: "ดาวสันโดษ", en: "Star of Solitude", tone: "caution",
    line: { ko: "홀로 깊어지는 별 — 혼자만의 시간이 힘이 돼요",
            th: "ดาวแห่งความสันโดษ — เวลาส่วนตัวทำให้คุณเติบโตและมีพลัง",
            en: "A star of depth — time alone becomes your strength" } },
  { key: "in", hanja: "天刃星", ko: "천인성", th: "ดาวดาบฟ้า", en: "Star of the Blade", tone: "mixed",
    line: { ko: "칼처럼 결단하는 별 — 승부욕과 추진력이 강해요",
            th: "ดาวดาบฟ้า — เด็ดขาด กล้าตัดสินใจ มีพลังผลักดัน",
            en: "A star of the blade — decisive, competitive, driven" } },
  { key: "ye", hanja: "天藝星", ko: "천예성", th: "ดาวศิลปิน", en: "Star of Artistry", tone: "good",
    line: { ko: "재능과 예술의 별 — 손재주와 감각으로 빛나요",
            th: "ดาวแห่งศิลปะ — มีพรสวรรค์ ฝีมือ และรสนิยมดี",
            en: "A star of artistry — talent, taste and skilled hands" } },
  { key: "su", hanja: "天壽星", ko: "천수성", th: "ดาวอายุยืน", en: "Star of Longevity", tone: "good",
    line: { ko: "오래 가는 복의 별 — 건강하게 오래, 끝까지 잘 풀려요",
            th: "ดาวแห่งอายุยืน — ชีวิตยืนยาว มั่นคง และจบสวย",
            en: "A star of longevity — a long, steady life that ends well" } },
];

export const STAGE_LABEL: Record<"th" | "en" | "ko", Record<"early" | "youth" | "middle" | "late", string>> = {
  ko: { early: "초년운", youth: "청년운", middle: "중년운", late: "말년운" },
  th: { early: "วัยเด็ก", youth: "วัยหนุ่มสาว", middle: "วัยกลางคน", late: "บั้นปลายชีวิต" },
  en: { early: "Early years", youth: "Youth", middle: "Midlife", late: "Later years" },
};

const ZHI = "子丑寅卯辰巳午未申酉戌亥";

export type LifeStage = "early" | "youth" | "middle" | "late";

export interface DangsajuCard {
  stage: LifeStage; // 초년(년) · 청년(월) · 중년(일) · 말년(시)
  star: Star;
}

export interface Dangsaju {
  lunar: { year: number; month: number; day: number; leap: boolean };
  yearZhi: string;
  cards: DangsajuCard[]; // 3 cards when birth time is unknown
}

const at = (i: number) => STARS[((i % 12) + 12) % 12];

export function computeDangsaju(chart: SajuChart): Dangsaju {
  const { y, m, d } = chart.solarUsed;
  const lunar = Solar.fromYmd(y, m, d).getLunar();
  const lMonthRaw: number = lunar.getMonth(); // negative = 윤달
  const lMonth = Math.abs(lMonthRaw);
  const lDay: number = lunar.getDay();
  const yearZhi: string = lunar.getYearZhi(); // 설날(음력 1/1) 기준 띠

  const yi = ZHI.indexOf(yearZhi);
  const mi = yi + (lMonth - 1);
  const di = mi + (lDay - 1);

  const cards: DangsajuCard[] = [
    { stage: "early", star: at(yi) },
    { stage: "youth", star: at(mi) },
    { stage: "middle", star: at(di) },
  ];
  if (chart.hour) {
    const hi = di + ZHI.indexOf(chart.hour.zhi);
    cards.push({ stage: "late", star: at(hi) });
  }

  return {
    lunar: { year: lunar.getYear(), month: lMonth, day: lDay, leap: lMonthRaw < 0 },
    yearZhi,
    cards,
  };
}

/** 프롬프트용 사실 한 줄 — AI가 당사주 별을 지어내지 않게 계산값만 준다. */
export function dangsajuFact(chart: SajuChart): string {
  const r = computeDangsaju(chart);
  const st = STAGE_LABEL.ko;
  const parts = r.cards.map((c) => `${st[c.stage]}=${c.star.ko}(${c.star.hanja})`);
  if (!chart.hour) parts.push("말년운=시간 미상(언급 금지)");
  return `당사주(음력 ${r.lunar.year}.${r.lunar.month}${r.lunar.leap ? "(윤)" : ""}.${r.lunar.day}): ${parts.join(", ")}`;
}
