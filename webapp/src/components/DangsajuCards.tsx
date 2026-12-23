import type { SajuChart } from "@/lib/saju";
import type { Lang } from "@/lib/i18n";
import { computeDangsaju, STAGE_LABEL, type StarKey } from "@/lib/dangsaju";

// 당사주 "인생 4계절 카드" — 무료 맛보기. 깊은 풀이는 유료 리포트의
// '인생 4계절(당사주)' 파트에서 사주와 엮어 쓴다.
const ICON: Record<StarKey, string> = {
  gwi: "👑", aek: "⛰️", gwon: "🦁", pa: "🌪️", gan: "🦊", mun: "📜",
  bok: "💰", yeok: "🧭", go: "🌙", in: "⚔️", ye: "🎨", su: "🐢",
};

const T = {
  th: { title: "🔮 ดวงสี่ฤดูของชีวิต (ดังซาจู)", sub: "ดาว 12 ดวงจากวันเดือนปีเกิดตามปฏิทินจันทรคติ", noTime: "ใส่เวลาเกิดเพื่อเปิดดาวบั้นปลายชีวิต", more: "คำทำนายเชิงลึกที่ผูกกับซาจูของคุณ อยู่ในรายงานฉบับเต็ม" },
  en: { title: "🔮 Four Seasons of Life (Dang-saju)", sub: "Your 12-star reading from your lunar birth date", noTime: "Add your birth time to reveal your later-years star", more: "The deep reading, woven with your saju, is in the full report" },
  ko: { title: "🔮 인생 4계절 카드 (당사주)", sub: "음력 생년월일시로 보는 12별", noTime: "태어난 시간을 넣으면 말년운 별이 열려요", more: "사주와 엮은 깊은 풀이는 전체 리포트에서 볼 수 있어요" },
};

export default function DangsajuCards({ chart, lang }: { chart: SajuChart; lang: Lang }) {
  const r = computeDangsaju(chart);
  const t = T[lang];
  const stage = STAGE_LABEL[lang];
  return (
    <section className="mb-6 rounded-3xl border-2 border-ink/80 bg-white p-5 shadow-[4px_4px_0_rgba(58,42,51,0.8)]">
      <h2 className="text-center text-lg font-bold text-rosewood">{t.title}</h2>
      <p className="mb-3 text-center text-xs text-ink/60">{t.sub}</p>
      <div className="grid grid-cols-2 gap-3">
        {r.cards.map((c) => (
          <div key={c.stage} className="rounded-xl bg-gradient-to-b from-rosewood/10 to-white p-3 text-center">
            <div className="text-xs font-semibold text-ink/60">{stage[c.stage]}</div>
            <div className="my-1 text-3xl" aria-hidden>{ICON[c.star.key]}</div>
            <div className="font-bold text-rosewood">
              {lang === "ko" ? c.star.ko : c.star[lang]}
            </div>
            <div className="text-[10px] text-ink/40">{c.star.hanja}</div>
            <p className="mt-1 text-xs leading-snug text-ink/80">{c.star.line[lang]}</p>
          </div>
        ))}
        {!chart.hour && (
          <div className="flex items-center justify-center rounded-xl border border-dashed border-rosewood/30 p-3 text-center text-xs text-ink/60">
            🔒 {t.noTime}
          </div>
        )}
      </div>
      <p className="mt-3 text-center text-xs text-rosewood">{t.more}</p>
    </section>
  );
}
