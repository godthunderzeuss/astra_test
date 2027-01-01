import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock,
  HelpCircle,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  GENRES,
  getExamByGenre,
  getTopicsByGenre,
  READING_TOPICS,
  type GenreExam,
  type GenreId,
  type PracticePassage,
  type ReadingTopic,
} from '../data/readingCurriculum';

/* ============================================================================
 * PHẦN 1: DỮ LIỆU & GIAO DIỆN ĐỌC HIỂU CŨ (GIỮ NGUYÊN KHÔNG XÓA)
 * ============================================================================ */

type Lesson = {
  title: string; passage: string; formula: string;
  sample: { q: string; a: string };
  fill: { q: string; frame: string; answer: string };
  write: { q: string; answer: string; checks: string[] };
};

const LESSONS: Lesson[] = [
  {
    title: 'Tuần 1: Nhận biết',
    passage: 'Sáng nào tôi cũng theo bà ra vườn. Bà tưới luống cải, nhổ cỏ, rồi ngắt cho tôi một quả ổi chín. Tôi ngồi trên bậc gạch, vừa ăn vừa nghe bà kể chuyện ngày xưa.',
    formula: 'Đọc câu hỏi → gạch từ khóa → tìm trong bài → trả lời ngắn, đúng ý hỏi.',
    sample: { q: 'Đoạn văn được kể theo ngôi thứ mấy?', a: 'Ngôi thứ nhất, vì người kể xưng “tôi”.' },
    fill: { q: 'Bà làm những việc gì trong vườn?', frame: 'Những việc bà làm là: …, …, …', answer: 'Những việc bà làm là: tưới luống cải, nhổ cỏ, ngắt ổi cho cháu.' },
    write: { q: 'Người cháu làm gì khi ngồi trên bậc gạch?', answer: 'Người cháu vừa ăn ổi vừa nghe bà kể chuyện ngày xưa.', checks: ['Trả lời đúng ý hỏi', 'Đủ hai việc', 'Viết thành câu'] },
  },
  {
    title: 'Tuần 2: Biện pháp tu từ',
    passage: 'Mẹ là ngọn đèn trong căn bếp nhỏ. Chiều mưa, ông bếp lửa reo vui đón cả nhà về. Khói thơm chạy quanh mái hiên như gọi từng người.',
    formula: 'Gọi tên biện pháp → chỉ ra từ ngữ → tác dụng gợi hình → ý được nhấn mạnh → tình cảm.',
    sample: { q: 'Nêu biện pháp tu từ và tác dụng trong câu “Mẹ là ngọn đèn trong căn bếp nhỏ”.', a: 'So sánh “Mẹ là ngọn đèn”. Hình ảnh mẹ trở nên gần gũi, ấm áp; nhấn mạnh mẹ luôn chăm lo cho gia đình; thể hiện lòng yêu thương, biết ơn.' },
    fill: { q: 'Câu “ông bếp lửa reo vui đón cả nhà về” dùng biện pháp gì?', frame: 'Biện pháp … qua từ ngữ “…”, làm bếp lửa …, nhấn mạnh …, thể hiện …', answer: 'Biện pháp nhân hóa qua từ ngữ “ông”, “reo vui”, “đón”, làm bếp lửa sinh động như một người thân, nhấn mạnh sự ấm cúng, thể hiện tình yêu gia đình.' },
    write: { q: 'Phân tích biện pháp tu từ trong câu cuối.', answer: 'Câu văn dùng nhân hóa và so sánh: “chạy quanh”, “như gọi”. Khói bếp trở nên sinh động, gợi sự sum họp và tình cảm gắn bó với mái nhà.', checks: ['Gọi đúng tên biện pháp', 'Trích từ ngữ', 'Nêu tác dụng', 'Nêu tình cảm'] },
  },
  {
    title: 'Tuần 3: Hiểu ý và bài học',
    passage: 'Cây tre non bị gió quật nghiêng. Nó không gãy mà cúi xuống, chờ gió qua rồi lại vươn thẳng. Ông bảo: người biết đứng dậy sau vấp ngã mới là người mạnh.',
    formula: 'Nghĩa đen → nghĩa bóng → bài học → vì sao → em sẽ làm gì.',
    sample: { q: 'Hình ảnh cây tre “lại vươn thẳng” có ý nghĩa gì?', a: 'Nghĩa đen là cây đứng thẳng lại sau gió. Nghĩa bóng là con người biết vượt qua khó khăn.' },
    fill: { q: 'Em hiểu lời ông nói thế nào?', frame: 'Lời ông có nghĩa là …, vì …', answer: 'Lời ông có nghĩa là sức mạnh nằm ở việc biết đứng dậy, vì ai cũng có lúc vấp ngã.' },
    write: { q: 'Em rút ra bài học gì? Vì sao?', answer: 'Em cần kiên trì trước khó khăn, vì bỏ cuộc thì không thể tiến bộ. Khi bị điểm kém, em sẽ xem lại lỗi và làm lại.', checks: ['Nêu một bài học', 'Giải thích vì sao', 'Có liên hệ bản thân'] },
  },
  {
    title: 'Tuần 4: Tổng hợp có tính giờ (10 phút)',
    passage: 'Cuối giờ, trời đổ mưa. Lan chỉ có một chiếc áo mưa mỏng. Thấy bạn đứng nép bên cửa lớp, em kéo bạn lại: “Mình đi chung nhé!”. Hai đứa ướt một bên vai mà cười suốt đường về.',
    formula: 'Xác định kiểu câu hỏi trước, rồi dùng đúng công thức đã học.',
    sample: { q: 'Đoạn văn kể theo ngôi thứ mấy?', a: 'Ngôi thứ ba, người kể gọi tên nhân vật và không xuất hiện trong truyện.' },
    fill: { q: 'Vì sao hai bạn ướt vai mà vẫn cười?', frame: 'Vì …, điều đó cho thấy …', answer: 'Vì hai bạn được chia sẻ với nhau, điều đó cho thấy tình bạn đem lại niềm vui.' },
    write: { q: 'Thông điệp của đoạn văn là gì? Em sẽ làm gì?', answer: 'Hãy sẵn lòng chia sẻ khi bạn gặp khó. Em sẽ giúp bạn từ những việc nhỏ.', checks: ['Nêu thông điệp', 'Dựa vào chi tiết trong bài', 'Nêu việc em làm'] },
  },
];

const EXTRA: string[][][] = [
  [
    ['Chiều nay em cùng bố ra bờ sông thả diều. Gió thổi mạnh, cánh diều đỏ bay cao trên bãi cỏ.', 'Ai là người kể chuyện?', 'Người kể xưng “em”, kể theo ngôi thứ nhất.', 'Hai bố con làm gì, ở đâu?', 'Hai bố con … ở …', 'Hai bố con thả diều ở bờ sông.', 'Cánh diều được miêu tả thế nào?', 'Cánh diều màu đỏ, bay cao trên bãi cỏ.'],
    ['Nam dậy từ năm giờ. Cậu quét sân, cho gà ăn rồi mới ngồi vào bàn học bài.', 'Đoạn văn kể theo ngôi thứ mấy?', 'Ngôi thứ ba, người kể gọi nhân vật là “Nam”, “cậu”.', 'Nam dậy lúc nào?', 'Nam dậy từ …', 'Nam dậy từ năm giờ.', 'Trước khi học, Nam làm những việc gì?', 'Nam quét sân và cho gà ăn.'],
  ],
  [
    ['Ông trăng tròn như chiếc đĩa bạc. Hàng tre thì thầm trò chuyện trong đêm.', 'Câu đầu dùng biện pháp gì?', 'So sánh trăng với chiếc đĩa bạc, gợi trăng tròn và sáng. Chữ “Ông” còn là nhân hóa.', 'Câu thứ hai dùng biện pháp gì?', 'Biện pháp … qua từ “…”, làm hàng tre …', 'Biện pháp nhân hóa qua từ “thì thầm trò chuyện”, làm hàng tre sống động như con người.', 'Hai câu văn gợi cảm xúc gì về đêm quê?', 'Đêm quê sáng, yên bình và gần gũi; người viết yêu cảnh quê.'],
    ['Quê hương là dòng sông mát. Quê hương là cánh đồng thơm. Quê hương là tiếng mẹ gọi.', 'Từ ngữ nào được lặp lại?', '“Quê hương là” lặp ba lần, đó là điệp ngữ.', 'Nêu tác dụng của điệp ngữ.', 'Điệp ngữ “…” nhấn mạnh …, thể hiện …', 'Điệp ngữ “Quê hương là” nhấn mạnh quê hương gồm những điều thân thuộc, thể hiện tình yêu quê.', 'Câu “Quê hương là dòng sông mát” còn dùng biện pháp gì?', 'So sánh, làm quê hương cụ thể, gần gũi, gợi cảm giác dịu mát, thân yêu.'],
  ],
  [
    ['Hạt mầm nằm im trong đất tối. Nó chậm rãi đẩy lớp đất cứng để đón nắng.', '“Đất tối”, “đất cứng” gợi điều gì?', 'Gợi những khó khăn, thử thách.', 'Việc hạt mầm “đẩy lớp đất” có ý nghĩa gì?', 'Nghĩa đen là …, nghĩa bóng là …', 'Nghĩa đen là mầm cây mọc lên, nghĩa bóng là con người nỗ lực vượt khó.', 'Em rút ra bài học gì? Vì sao?', 'Cần kiên trì, vì thành quả thường đến sau thời gian cố gắng lặng lẽ.'],
    ['Cụ già đánh rơi túi cam. Minh dừng xe, nhặt từng quả giúp cụ dù sắp trễ học.', 'Việc làm của Minh cho thấy điều gì?', 'Minh biết quan tâm, giúp đỡ người khác.', 'Vì sao việc làm ấy đáng quý?', 'Việc làm ấy đáng quý vì …', 'Việc làm ấy đáng quý vì Minh giúp người khác dù mình đang vội.', 'Thông điệp của đoạn văn là gì?', 'Hãy sẵn lòng giúp người khác bằng những việc nhỏ.'],
  ],
  [
    ['Sân trường vắng. Cây phượng đứng lặng như đang nhớ tiếng cười của học trò.', 'Câu cuối dùng biện pháp gì?', 'Nhân hóa và so sánh: “đứng lặng như đang nhớ”.', 'Tác dụng của biện pháp ấy?', 'Làm cây phượng …, thể hiện …', 'Làm cây phượng có tâm trạng như con người, thể hiện nỗi nhớ trường lớp.', 'Đoạn văn gợi cho em suy nghĩ gì?', 'Thời đi học đáng quý, em cần trân trọng thầy cô, bạn bè.'],
    ['Lần đầu tập xe, em ngã ba lần. Mẹ không đỡ ngay mà bảo: “Con thử lại đi”. Đến chiều, em đã tự đạp được.', 'Đoạn văn kể theo ngôi thứ mấy?', 'Ngôi thứ nhất, người kể xưng “em”.', 'Vì sao mẹ không đỡ ngay?', 'Vì mẹ muốn …', 'Vì mẹ muốn con tự đứng dậy và tin con làm được.', 'Em rút ra bài học gì?', 'Đừng sợ thất bại; tự thử lại thì sẽ tiến bộ.'],
  ],
];

const LEGACY_STEPS = ['1. Xem bài mẫu', '2. Điền khung', '3. Tự viết'];
const FILL_CHECKS = ['Đã điền đúng khung câu', 'Đủ ý theo đoạn đọc'];
const LEGACY_KEY = 'astra-reading-done-v2';

const getScopedKey = (base: string, uid: string | null) => (uid ? `${base}_${uid}` : null);

const loadJson = <T,>(key: string | null, fallback: T): T => {
  if (!key) return fallback;
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
};
const saveJson = (key: string | null, value: unknown) => {
  if (!key) return;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* bỏ qua */ }
};
const lessonOf = (week: number, session: number): Lesson => {
  const base = LESSONS[week];
  if (session === 0) return base;
  const [passage, sq, sa, fq, frame, fa, wq, wa] = EXTRA[week][session - 1];
  return { ...base, passage, sample: { q: sq, a: sa }, fill: { q: fq, frame, answer: fa }, write: { q: wq, answer: wa, checks: ['Trả lời đúng ý hỏi', 'Dựa vào đoạn đọc', 'Viết thành câu'] } };
};

function LegacyReadingLessons({ userUid }: { userUid: string | null }) {
  const storageKey = getScopedKey(LEGACY_KEY, userUid);
  const [week, setWeek] = useState(0);
  const [session, setSession] = useState(0);
  const [step, setStep] = useState(0);
  const [left, setLeft] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const [done, setDone] = useState<string[]>(() => loadJson(storageKey, []));
  const [ticks, setTicks] = useState<string[]>([]);
  useEffect(() => {
    setDone(loadJson(storageKey, []));
    setWeek(0);
    setSession(0);
    setStep(0);
    setLeft(null);
    setShown(false);
    setTicks([]);
  }, [storageKey]);
  const l = lessonOf(week, session);
  const id = `${week}-${session}`;
  const go = (w: number, b: number, s: number) => {
    if (w !== week || b !== session) setLeft(null);
    setWeek(w); setSession(b); setStep(s); setShown(false); setTicks([]);
  };
  const finish = () => {
    const next = Array.from(new Set([...done, id]));
    setDone(next);
    saveJson(storageKey, next);
  };
  const running = left !== null && left > 0;
  useEffect(() => {
    if (!running) return;
    const end = Date.now() + (left ?? 0) * 1000;
    const timer = setInterval(() => setLeft(Math.max(0, Math.round((end - Date.now()) / 1000))), 500);
    return () => clearInterval(timer);
  }, [running]);
  const btn = (on: boolean) => `px-3 py-2 rounded-lg border text-sm font-semibold ${on ? 'bg-[#141418] text-white' : 'bg-white text-[#141418]'}`;
  const item = step === 1 ? l.fill : l.write;
  const activeChecks = step === 1 ? FILL_CHECKS : l.write.checks;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {LESSONS.map((x, i) => <button key={x.title} type="button" className={btn(i === week)} onClick={() => go(i, 0, 0)}>{[0, 1, 2].every((b) => done.includes(`${i}-${b}`)) ? '✓ ' : ''}Tuần {i + 1}</button>)}
      </div>
      <div className="flex flex-wrap gap-2">
        {[0, 1, 2].map((b) => <button key={b} type="button" className={btn(b === session)} onClick={() => go(week, b, 0)}>{done.includes(`${week}-${b}`) ? '✓ ' : ''}Buổi {b + 1}</button>)}
      </div>
      {week === 3 && (
        <div className="flex items-center gap-3">
          <button type="button" className={btn(false)} onClick={() => setLeft(600)}>{left === null ? 'Bắt đầu 10 phút' : 'Tính lại'}</button>
          {left !== null && <span className="font-mono font-bold">{left === 0 ? 'Hết giờ!' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</span>}
        </div>
      )}
      <h3 className="font-bold">{l.title}</h3>
      <p className="bg-white border rounded-xl p-4 leading-relaxed">{l.passage}</p>
      <p className="text-sm"><b>Cách làm:</b> {l.formula}</p>
      <div className="flex flex-wrap gap-2">
        {LEGACY_STEPS.map((s, i) => <button key={s} type="button" className={btn(i === step)} onClick={() => go(week, session, i)}>{s}</button>)}
      </div>
      {step === 0 ? (
        <div className="bg-white border rounded-xl p-4 space-y-2">
          <p className="font-semibold">{l.sample.q}</p>
          <p>{l.sample.a}</p>
          <button type="button" className={btn(true)} onClick={() => go(week, session, 1)}>Đến lượt em</button>
        </div>
      ) : (
        <div className="bg-white border rounded-xl p-4 space-y-3">
          <p className="font-semibold">{item.q}</p>
          {step === 1 && <p className="text-sm italic">Khung: {l.fill.frame}</p>}
          <p className="bg-[#FFFEF3] border border-[#F2E8B6] rounded-lg p-3 text-sm font-medium">
            Viết câu trả lời vào vở.
          </p>
          <button type="button" className={btn(true)} onClick={() => setShown(true)}>
            Em viết xong, xem đáp án
          </button>
          {shown && (
            <div className="space-y-3">
              <p className="bg-[#E0E8FA] rounded-lg p-3">{item.answer}</p>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold">Tự đánh dấu ý đã có:</p>
                {activeChecks.map((c) => (
                  <label key={c} className="flex gap-2 text-sm items-center">
                    <input
                      type="checkbox"
                      checked={ticks.includes(c)}
                      onChange={() =>
                        setTicks(ticks.includes(c) ? ticks.filter((t) => t !== c) : [...ticks, c])
                      }
                    />
                    {c}
                  </label>
                ))}
              </div>
              {step === 1 ? (
                <button
                  type="button"
                  className={`${btn(true)} disabled:opacity-40`}
                  disabled={ticks.length < activeChecks.length}
                  onClick={() => go(week, session, 2)}
                >
                  Sang bước tự viết
                </button>
              ) : (
                <button
                  type="button"
                  className={`${btn(true)} disabled:opacity-40`}
                  disabled={ticks.length < activeChecks.length}
                  onClick={finish}
                >
                  {done.includes(id) ? 'Đã hoàn thành' : 'Hoàn thành buổi này'}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * PHẦN 2: LỘ TRÌNH MỚI — ĐỦ 4 THỂ LOẠI & ĐỀ TRỌN 5 CÂU CÓ TÍNH GIỜ
 * ============================================================================ */

const PROGRESS_KEY = 'astra-reading-progress-v2';
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

interface TopicProgress {
  quizPassed: boolean;
  fillDone: boolean;
  soloDone: boolean;
  soloCompletedAt: number | null;
  reviewDone: boolean;
}

interface AllProgress {
  topics: Record<string, TopicProgress>;
  examsDone: string[];
}

const DEFAULT_TOPIC_PROGRESS: TopicProgress = {
  quizPassed: false,
  fillDone: false,
  soloDone: false,
  soloCompletedAt: null,
  reviewDone: false,
};

type ViewScreen =
  | 'genres'
  | 'genre-detail'
  | 'm1-keywords'
  | 'm2-steps'
  | 'm3-sample'
  | 'm4-quiz'
  | 'p1-fill'
  | 'p2-solo'
  | 'p3-review'
  | 'exam';

function formatDateVn(ms: number): string {
  const d = new Date(ms);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function formatClock(sec: number): string {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function formatPoints(p: number): string {
  return String(p).replace('.', ',');
}

function PracticeSessionCard({
  item,
  topic,
  onOpenMethodModal,
  onFinish,
  finishLabel,
  completed,
}: {
  item: PracticePassage;
  topic: ReadingTopic;
  onOpenMethodModal: () => void;
  onFinish: () => void;
  finishLabel: string;
  completed: boolean;
}) {
  const [revealedCount, setRevealedCount] = useState(0);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [submittedCheck, setSubmittedCheck] = useState(false);

  useEffect(() => {
    setRevealedCount(0);
    setCheckedSteps([]);
    setSubmittedCheck(false);
  }, [item.id]);

  const allRevealed = revealedCount >= item.answerParts.length;
  const missingSteps = item.answerParts
    .map((p) => p.stepNum)
    .filter((num) => !checkedSteps.includes(num));

  const toggleCheck = (num: number) => {
    setCheckedSteps((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num],
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[12px] font-semibold text-[#2456c4]">{item.label}</span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#f1f3fa] text-[#525866]">
            {item.source}
          </span>
        </div>

        <p className="text-[15px] leading-[1.7] text-[#141418] bg-[#fafbff] border border-[#e3e6ee] rounded-[12px] p-3.5 whitespace-pre-line">
          {item.passage}
        </p>

        <p className="text-[15px] font-bold text-[#141418]">{item.question}</p>

        {item.frame ? (
          <div className="rounded-[12px] border border-[#d5ddf0] bg-[#eef3ff] p-3.5 space-y-1">
            <div className="text-[12px] font-bold text-[#2456c4]">Khung gợi ý (điền vào vở):</div>
            <p className="text-[13.5px] leading-relaxed text-[#141418]">{item.frame}</p>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[#f2e8b6] bg-[#fffef3] px-3.5 py-2.5">
            <span className="text-[13px] font-semibold text-[#141418]">
              Tự viết câu trả lời vào vở (không có khung).
            </span>
            <button
              type="button"
              onClick={onOpenMethodModal}
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#2456c4] hover:underline"
            >
              <HelpCircle className="w-4 h-4" />
              Xem lại phương pháp
            </button>
          </div>
        )}

        {revealedCount === 0 && (
          <button
            type="button"
            onClick={() => setRevealedCount(1)}
            className="w-full min-h-[46px] rounded-[12px] bg-[#2456c4] text-white text-[14px] font-semibold hover:bg-[#1d46a3]"
          >
            Em viết xong, mở đáp án từng ý
          </button>
        )}
      </div>

      {revealedCount > 0 && (
        <div className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 sm:p-5 space-y-3">
          <div className="text-[14px] font-bold text-[#141418]">
            So bài của em theo từng ý ({revealedCount}/{item.answerParts.length})
          </div>

          {item.answerParts.slice(0, revealedCount).map((part) => {
            const meta = topic.steps[part.stepNum - 1];
            const ticked = checkedSteps.includes(part.stepNum);
            return (
              <div
                key={part.stepNum}
                style={{ borderColor: meta.border }}
                className="rounded-[12px] border p-3.5 space-y-2 bg-white"
              >
                <div className="text-[12px] font-bold text-[#141418]">{part.label}</div>
                <p className="text-[14px] leading-relaxed text-[#2f3340]">{part.text}</p>
                <label className="flex items-start gap-2.5 pt-1 text-[13px] font-medium text-[#141418] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ticked}
                    onChange={() => toggleCheck(part.stepNum)}
                    className="mt-0.5 w-4 h-4 accent-[#2456c4]"
                  />
                  <span>{part.checkText}</span>
                </label>
              </div>
            );
          })}

          {!allRevealed ? (
            <button
              type="button"
              onClick={() => setRevealedCount((c) => Math.min(item.answerParts.length, c + 1))}
              className="w-full min-h-[44px] rounded-[12px] bg-[#141418] text-white text-[14px] font-semibold"
            >
              Mở ý tiếp theo (Bước {revealedCount + 1})
            </button>
          ) : (
            <div className="space-y-3 pt-1">
              {submittedCheck && missingSteps.length > 0 && (
                <div className="rounded-[12px] border border-[#d9ab3a] bg-[#fff9e6] p-3.5 space-y-2">
                  <div className="text-[13px] font-bold text-[#141418]">
                    Em đang thiếu {missingSteps.map((n) => `Bước ${n}`).join(', ')}.
                  </div>
                  <p className="text-[12.5px] text-[#444854]">
                    {missingSteps.map((n) => `• Bước ${n}: ${topic.steps[n - 1].title}`).join(' ')}
                  </p>
                  <button
                    type="button"
                    onClick={onOpenMethodModal}
                    className="text-[12.5px] font-semibold text-[#2456c4] hover:underline"
                  >
                    Mở lại công thức 3 bước →
                  </button>
                </div>
              )}

              {missingSteps.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSubmittedCheck(true)}
                  className="w-full min-h-[46px] rounded-[12px] border border-[#2456c4] text-[#2456c4] text-[14px] font-semibold hover:bg-[#eef3ff]"
                >
                  Kiểm tra xem em còn thiếu bước nào
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onFinish}
                  className="w-full min-h-[46px] rounded-[12px] bg-[#2456c4] text-white text-[14px] font-semibold hover:bg-[#1d46a3]"
                >
                  {completed ? `✓ ${finishLabel}` : finishLabel}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function GenreExamView({
  exam,
  done,
  onMarkDone,
  onBack,
}: {
  exam: GenreExam;
  done: boolean;
  onMarkDone: () => void;
  onBack: () => void;
}) {
  const [presetMin, setPresetMin] = useState<20 | 25>(exam.defaultMinutes);
  const [secondsLeft, setSecondsLeft] = useState(exam.defaultMinutes * 60);
  const [running, setRunning] = useState(false);
  const [openAnswers, setOpenAnswers] = useState<number[]>([]);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setPresetMin(exam.defaultMinutes);
    setSecondsLeft(exam.defaultMinutes * 60);
    setRunning(false);
    setOpenAnswers([]);
    setCheckedMap({});
  }, [exam.id, exam.defaultMinutes]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const totalChecks = exam.questions.reduce((acc, q) => acc + q.checks.length, 0);
  const doneChecks = Object.values(checkedMap).filter(Boolean).length;

  const toggleAnswer = (num: number) => {
    setOpenAnswers((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num],
    );
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#525866] hover:text-[#141418]"
      >
        <ArrowLeft className="w-4 h-4" />
        Quay lại danh sách kiểu câu
      </button>

      {/* Exam header + timer */}
      <div className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-[17px] font-bold text-[#141418]">{exam.title}</h3>
            <p className="text-[12px] text-[#525866] mt-0.5">{exam.source}</p>
          </div>
          <div className="flex items-center gap-2 bg-[#f1f3fa] rounded-[12px] px-3 py-1.5">
            <Clock className="w-4 h-4 text-[#2456c4]" />
            <span className={`font-mono font-bold text-[15px] tabular-nums ${secondsLeft === 0 ? 'text-[#b42318]' : 'text-[#141418]'}`}>
              {secondsLeft === 0 ? 'Hết giờ' : formatClock(secondsLeft)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {([20, 25] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setRunning(false);
                setPresetMin(m);
                setSecondsLeft(m * 60);
              }}
              className={`px-2.5 py-1 rounded-[8px] text-[12px] font-semibold border ${
                presetMin === m
                  ? 'border-[#2456c4] bg-[#eef3ff] text-[#2456c4]'
                  : 'border-[#e3e6ee] bg-white text-[#525866]'
              }`}
            >
              {m} phút
            </button>
          ))}
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-[8px] bg-[#2456c4] text-white text-[12px] font-semibold"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? 'Tạm dừng' : 'Bắt đầu tính giờ'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(presetMin * 60);
            }}
            className="p-1.5 rounded-[8px] border border-[#e3e6ee] text-[#525866]"
            aria-label="Đặt lại đồng hồ"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="rounded-[10px] border border-[#f2e8b6] bg-[#fffef3] px-3 py-2 text-[12.5px] font-semibold text-[#141418]">
          Làm lần lượt cả 5 câu ra vở trước, sau đó mở từng câu để đối chiếu đáp án và tự đánh dấu.
        </p>

        <div className="rounded-[12px] bg-[#fafbff] border border-[#e3e6ee] p-3.5 sm:p-4 text-[14.5px] leading-[1.7] whitespace-pre-line text-[#141418]">
          {exam.passage}
        </div>
      </div>

      {/* 5 Questions */}
      <div className="space-y-3">
        {exam.questions.map((q) => {
          const isOpen = openAnswers.includes(q.num);
          return (
            <div key={q.num} className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] font-bold text-[#2456c4]">
                  Câu {q.num} · {q.level}
                </span>
                <span className="text-[12px] font-semibold text-[#525866] bg-[#f1f3fa] px-2 py-0.5 rounded-md">
                  {formatPoints(q.points)} điểm
                </span>
              </div>
              <p className="text-[14.5px] font-semibold text-[#141418] leading-snug">{q.q}</p>

              <button
                type="button"
                onClick={() => toggleAnswer(q.num)}
                className="text-[12.5px] font-semibold text-[#2456c4] hover:underline"
              >
                {isOpen ? 'Ẩn đáp án gợi ý' : 'Em viết xong, mở đáp án gợi ý'}
              </button>

              {isOpen && (
                <div className="rounded-[12px] bg-[#f8faff] border border-[#d5ddf0] p-3.5 space-y-2.5">
                  <div className="space-y-1 text-[13.5px] text-[#141418]">
                    {q.answerParts.map((line, idx) => (
                      <p key={idx}>• {line}</p>
                    ))}
                  </div>
                  <div className="border-t border-[#e3e6ee] pt-2 space-y-1.5">
                    <div className="text-[12px] font-semibold text-[#525866]">Tự đánh dấu ý đã có:</div>
                    {q.checks.map((ck, ci) => {
                      const key = `${q.num}-${ci}`;
                      return (
                        <label key={key} className="flex items-start gap-2 text-[13px] text-[#141418] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(checkedMap[key])}
                            onChange={() =>
                              setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            className="mt-0.5 w-4 h-4 accent-[#2456c4]"
                          />
                          <span>{ck}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onMarkDone}
        className="w-full min-h-[48px] rounded-[12px] bg-[#2456c4] text-white text-[14.5px] font-semibold hover:bg-[#1d46a3]"
      >
        {done
          ? `✓ Đã hoàn thành đề này (tự chấm ${doneChecks}/${totalChecks} ý)`
          : `Hoàn thành đề trọn 5 câu (đã đánh dấu ${doneChecks}/${totalChecks} ý)`}
      </button>
    </div>
  );
}

function loadProgressForKey(key: string | null): AllProgress {
  const raw = loadJson<AllProgress | null>(key, null);
  if (raw && typeof raw === 'object' && raw.topics) {
    return {
      topics: raw.topics,
      examsDone: Array.isArray(raw.examsDone) ? raw.examsDone : [],
    };
  }
  return { topics: {}, examsDone: [] };
}

export default function ReadingCoachView({ userUid = null }: { userUid?: string | null }) {
  const progressKey = getScopedKey(PROGRESS_KEY, userUid);
  const [mode, setMode] = useState<'new' | 'legacy'>('new');
  const [screen, setScreen] = useState<ViewScreen>('genres');
  const [genreId, setGenreId] = useState<GenreId>('truyen');
  const [topicId, setTopicId] = useState<string>(READING_TOPICS[0].id);

  const [allProgress, setAllProgress] = useState<AllProgress>(() => loadProgressForKey(progressKey));

  const [revealedSampleSteps, setRevealedSampleSteps] = useState(0);
  const [quizChoice, setQuizChoice] = useState<Record<string, number>>({});
  const [showMethodModal, setShowMethodModal] = useState(false);

  // Reset displayed state & reload scoped progress when user signs in, switches account, or logs out
  useEffect(() => {
    setAllProgress(loadProgressForKey(progressKey));
    setScreen('genres');
    setRevealedSampleSteps(0);
    setQuizChoice({});
    setShowMethodModal(false);
  }, [progressKey]);

  const activeGenre = GENRES.find((g) => g.id === genreId) || GENRES[0];
  const genreTopics = getTopicsByGenre(genreId);
  const activeTopic = READING_TOPICS.find((t) => t.id === topicId) || genreTopics[0];
  const activeExam = getExamByGenre(genreId);
  const tp: TopicProgress = allProgress.topics[activeTopic.id] || DEFAULT_TOPIC_PROGRESS;

  const updateTopicProgress = (id: string, patch: Partial<TopicProgress>) => {
    setAllProgress((prev) => {
      const next: AllProgress = {
        ...prev,
        topics: {
          ...prev.topics,
          [id]: { ...(prev.topics[id] || DEFAULT_TOPIC_PROGRESS), ...patch },
        },
      };
      saveJson(progressKey, next);
      return next;
    });
  };

  const markExamDone = (examId: string) => {
    setAllProgress((prev) => {
      const next: AllProgress = {
        ...prev,
        examsDone: Array.from(new Set([...prev.examsDone, examId])),
      };
      saveJson(progressKey, next);
      return next;
    });
  };

  const openTopic = (t: ReadingTopic) => {
    setTopicId(t.id);
    setRevealedSampleSteps(0);
    setQuizChoice({});
    setScreen('m1-keywords');
  };

  const quizAllCorrect = activeTopic.quiz.every((q) => {
    const picked = quizChoice[q.id];
    return picked !== undefined && q.options[picked]?.ok;
  });

  useEffect(() => {
    if (screen === 'm4-quiz' && quizAllCorrect && !tp.quizPassed) {
      updateTopicProgress(activeTopic.id, { quizPassed: true });
    }
  }, [screen, quizAllCorrect, tp.quizPassed, activeTopic.id]);

  const reviewDueAt = tp.soloCompletedAt ? tp.soloCompletedAt + THREE_DAYS_MS : null;
  const daysLeft =
    reviewDueAt !== null ? Math.max(0, Math.ceil((reviewDueAt - Date.now()) / (24 * 60 * 60 * 1000))) : null;
  const reviewReady = reviewDueAt !== null && Date.now() >= reviewDueAt;

  const isInMethod =
    screen === 'm1-keywords' || screen === 'm2-steps' || screen === 'm3-sample' || screen === 'm4-quiz';
  const isInPractice = screen === 'p1-fill' || screen === 'p2-solo' || screen === 'p3-review';

  return (
    <div className="max-w-2xl mx-auto p-3 sm:p-5 space-y-4 text-[#141418]">
      {/* Header + switch to legacy Week 1–4 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[20px] sm:text-[22px] font-bold tracking-tight">Luyện đọc hiểu</h2>
        <div className="inline-flex rounded-[12px] border border-[#e3e6ee] bg-white p-1 text-[12px] font-semibold">
          <button
            type="button"
            onClick={() => setMode('new')}
            className={`px-3 py-1.5 rounded-[8px] transition-colors ${
              mode === 'new' ? 'bg-[#2456c4] text-white' : 'text-[#525866] hover:text-[#141418]'
            }`}
          >
            Lộ trình 4 thể loại
          </button>
          <button
            type="button"
            onClick={() => setMode('legacy')}
            className={`px-3 py-1.5 rounded-[8px] transition-colors ${
              mode === 'legacy' ? 'bg-[#141418] text-white' : 'text-[#525866] hover:text-[#141418]'
            }`}
          >
            Bài cũ (Tuần 1–4)
          </button>
        </div>
      </div>

      {mode === 'legacy' ? (
        <LegacyReadingLessons key={userUid ?? 'guest'} userUid={userUid} />
      ) : (
        <div className="space-y-4">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-[#525866]">
            <button type="button" onClick={() => setScreen('genres')} className="hover:text-[#2456c4]">
              Thể loại
            </button>
            {screen !== 'genres' && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <button
                  type="button"
                  onClick={() => setScreen('genre-detail')}
                  className="hover:text-[#2456c4]"
                >
                  {activeGenre.name}
                </button>
              </>
            )}
            {(isInMethod || isInPractice) && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-[#141418] font-semibold">{activeTopic.title}</span>
              </>
            )}
            {screen === 'exam' && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-[#141418] font-semibold">Đề trọn 5 câu</span>
              </>
            )}
          </div>

          {/* Part 1 / Part 2 switch */}
          {(isInMethod || isInPractice) && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setScreen('m1-keywords')}
                className={`rounded-[12px] px-3 py-2.5 text-[13px] font-semibold border transition-colors ${
                  isInMethod
                    ? 'bg-[#2456c4] text-white border-[#2456c4]'
                    : 'bg-white text-[#141418] border-[#e3e6ee]'
                }`}
              >
                {tp.quizPassed ? '✓ ' : ''}Phần 1: Nắm phương pháp
              </button>
              <button
                type="button"
                disabled={!tp.quizPassed}
                onClick={() => setScreen('p1-fill')}
                className={`rounded-[12px] px-3 py-2.5 text-[13px] font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  isInPractice
                    ? 'bg-[#2456c4] text-white border-[#2456c4]'
                    : 'bg-white text-[#141418] border-[#e3e6ee]'
                }`}
              >
                {!tp.quizPassed && <Lock className="w-3.5 h-3.5" />}
                Phần 2: Luyện tập
              </button>
            </div>
          )}

          {/* -------------------- SCREEN: 4 THỂ LOẠI -------------------- */}
          {screen === 'genres' && (
            <div className="space-y-3">
              <p className="text-[13.5px] text-[#525866]">
                Học theo thứ tự: <strong>Truyện → Thơ → Nghị luận → Văn bản thông tin</strong>. Nắm phương pháp trước, luyện tập sau, cuối mỗi thể loại làm đề trọn 5 câu có tính giờ.
              </p>

              {GENRES.map((g) => {
                const topics = getTopicsByGenre(g.id);
                const doneCount = topics.filter((t) => allProgress.topics[t.id]?.soloDone).length;
                const exam = getExamByGenre(g.id);
                const examDone = exam ? allProgress.examsDone.includes(exam.id) : false;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setGenreId(g.id);
                      setScreen('genre-detail');
                    }}
                    className="w-full text-left bg-white rounded-[16px] border border-[#e3e6ee] hover:border-[#2456c4] p-4 sm:p-5 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[#2456c4] shrink-0" />
                        <span className="text-[16px] font-bold">
                          {g.order}. {g.name}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#eef3ff] text-[#2456c4]">
                          {doneCount}/{topics.length} kiểu câu
                        </span>
                        {examDone && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#dcf3e3] text-[#1f6231]">
                            ✓ Đã làm đề 5 câu
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-[#525866] leading-snug">{g.subtitle}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#2456c4] shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          {/* -------------------- SCREEN: KIỂU CÂU HỎI + ĐỀ 5 CÂU -------------------- */}
          {screen === 'genre-detail' && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setScreen('genres')}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#525866] hover:text-[#141418]"
              >
                <ArrowLeft className="w-4 h-4" />
                Chọn thể loại khác
              </button>

              <div className="space-y-2.5">
                {genreTopics.map((t, i) => {
                  const p = allProgress.topics[t.id] || DEFAULT_TOPIC_PROGRESS;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => openTopic(t)}
                      className="w-full text-left bg-white rounded-[16px] border border-[#e3e6ee] hover:border-[#2456c4] p-4 space-y-1.5 transition-colors"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[15.5px] font-bold">
                          {i + 1}. {t.title}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                            p.soloDone
                              ? 'bg-[#dcf3e3] text-[#1f6231]'
                              : p.quizPassed
                                ? 'bg-[#ffe9b0] text-[#7a5800]'
                                : 'bg-[#eef3ff] text-[#2456c4]'
                          }`}
                        >
                          {p.soloDone ? '✓ Đã xong' : p.quizPassed ? 'Đang luyện' : 'Học phương pháp'}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#525866]">{t.shortDesc}</p>
                    </button>
                  );
                })}
              </div>

              {activeExam && (
                <button
                  type="button"
                  onClick={() => setScreen('exam')}
                  className="w-full text-left rounded-[16px] border-2 border-[#2456c4] bg-[#f8faff] p-4 sm:p-5 flex items-center justify-between gap-3 hover:bg-[#eef3ff] transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Clock className="w-4 h-4 text-[#2456c4]" />
                      <span className="text-[15.5px] font-bold text-[#141418]">
                        {activeExam.title}
                      </span>
                      {allProgress.examsDone.includes(activeExam.id) && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#dcf3e3] text-[#1f6231]">
                          ✓ Đã làm
                        </span>
                      )}
                    </div>
                    <p className="text-[12.5px] text-[#525866]">
                      Đồng hồ mặc định 25 phút (chọn nhanh 20 phút). Làm ra vở rồi tự chấm từng ý.
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#2456c4] shrink-0" />
                </button>
              )}
            </div>
          )}

          {/* -------------------- PHẦN 1.1: TỪ KHÓA -------------------- */}
          {screen === 'm1-keywords' && (
            <div className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between text-[12px] font-semibold text-[#2456c4]">
                <span>Phần 1 · Bước 1/4 (5–7 phút)</span>
                <span>Nhận ra câu hỏi</span>
              </div>

              <h3 className="text-[18px] font-bold">Gặp những chữ này là biết ngay kiểu câu</h3>

              <div className="flex flex-wrap gap-2">
                {activeTopic.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="px-3 py-1.5 rounded-[10px] bg-[#eef3ff] border border-[#d5ddf0] text-[14px] font-semibold text-[#2456c4]"
                  >
                    {kw}
                  </span>
                ))}
              </div>

              <div className="rounded-[12px] bg-[#f8faff] border border-[#e3e6ee] p-3.5 text-[13.5px] space-y-1">
                <div className="text-[12px] font-semibold text-[#525866]">Ví dụ câu hỏi hay gặp:</div>
                <p className="font-semibold text-[#141418]">{activeTopic.examplePrompt}</p>
              </div>

              <div className="rounded-[12px] bg-[#fffef3] border border-[#f2e8b6] p-3.5 text-[13px] space-y-1">
                {activeTopic.glossary.map((gl) => (
                  <p key={gl.term}>
                    <strong>{gl.term}:</strong> {gl.meaning}
                  </p>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setScreen('m2-steps')}
                className="w-full min-h-[46px] rounded-[12px] bg-[#2456c4] text-white text-[14px] font-semibold hover:bg-[#1d46a3]"
              >
                Tiếp: Cách làm 3 bước →
              </button>
            </div>
          )}

          {/* -------------------- PHẦN 1.2: CÁCH LÀM 3 BƯỚC -------------------- */}
          {screen === 'm2-steps' && (
            <div className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between text-[12px] font-semibold text-[#2456c4]">
                <span>Phần 1 · Bước 2/4</span>
                <span>Cách làm</span>
              </div>

              <h3 className="text-[18px] font-bold">Chỉ cần đúng 3 bước</h3>

              <div className="space-y-2.5">
                {activeTopic.steps.map((st) => (
                  <div
                    key={st.num}
                    style={{ backgroundColor: st.color, borderColor: st.border }}
                    className="rounded-[12px] border p-3.5 space-y-1"
                  >
                    <div className="text-[14.5px] font-bold text-[#141418]">
                      Bước {st.num}: {st.title}
                    </div>
                    <p className="text-[13px] text-[#2f3340]">{st.detail}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-[12px] bg-[#fff0ed] border border-[#e59a8c] p-3 text-[13px] text-[#8d2415]">
                {activeTopic.warningNote}
              </div>

              {activeTopic.extraPdfNote && (
                <div className="rounded-[12px] bg-[#f8faff] border border-[#e3e6ee] p-3 text-[12.5px] text-[#525866]">
                  <strong>Ghi chú từ tài liệu:</strong> {activeTopic.extraPdfNote}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setScreen('m1-keywords')}
                  className="px-4 min-h-[46px] rounded-[12px] border border-[#e3e6ee] text-[14px] font-semibold"
                >
                  ← Lại
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRevealedSampleSteps(0);
                    setScreen('m3-sample');
                  }}
                  className="flex-1 min-h-[46px] rounded-[12px] bg-[#2456c4] text-white text-[14px] font-semibold hover:bg-[#1d46a3]"
                >
                  Tiếp: Xem làm mẫu từng bước →
                </button>
              </div>
            </div>
          )}

          {/* -------------------- PHẦN 1.3: LÀM MẪU TỪNG BƯỚC -------------------- */}
          {screen === 'm3-sample' && (
            <div className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between text-[12px] font-semibold text-[#2456c4]">
                <span>Phần 1 · Bước 3/4</span>
                <span>Làm mẫu</span>
              </div>

              <div className="space-y-2 rounded-[12px] bg-[#fafbff] border border-[#e3e6ee] p-3.5 text-[14px] leading-[1.65]">
                <div className="text-[12px] font-bold text-[#141418]">{activeTopic.sampleTitle}</div>
                <p className="text-[#141418] whitespace-pre-line">{activeTopic.samplePassage}</p>
                <div className="text-[11.5px] text-[#525866] pt-1">Nguồn: {activeTopic.sampleSource}.</div>
              </div>

              <p className="text-[14.5px] font-bold">{activeTopic.sampleQuestion}</p>

              <p className="text-[13px] text-[#525866]">
                Bấm từng bước để xem câu trả lời được ghép ra thế nào:
              </p>

              <div className="space-y-2.5">
                {activeTopic.sampleSteps.map((part) => {
                  const meta = activeTopic.steps[part.num - 1];
                  return revealedSampleSteps >= part.num ? (
                    <div
                      key={part.num}
                      style={{ backgroundColor: meta.color, borderColor: meta.border }}
                      className="rounded-[12px] border p-3.5 text-[14px] leading-relaxed"
                    >
                      <div className="text-[12px] font-bold mb-1">{part.label}</div>
                      <p>{part.text}</p>
                    </div>
                  ) : null;
                })}
              </div>

              {revealedSampleSteps < activeTopic.sampleSteps.length ? (
                <button
                  type="button"
                  onClick={() => setRevealedSampleSteps((n) => n + 1)}
                  className="w-full min-h-[46px] rounded-[12px] bg-[#141418] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Ghép Bước {revealedSampleSteps + 1}
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setScreen('m2-steps')}
                    className="px-4 min-h-[46px] rounded-[12px] border border-[#e3e6ee] text-[14px] font-semibold"
                  >
                    ← Lại
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('m4-quiz')}
                    className="flex-1 min-h-[46px] rounded-[12px] bg-[#2456c4] text-white text-[14px] font-semibold hover:bg-[#1d46a3]"
                  >
                    Tiếp: Kiểm tra nhanh ({activeTopic.quiz.length} câu) →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* -------------------- PHẦN 1.4: KIỂM TRA NHANH -------------------- */}
          {screen === 'm4-quiz' && (
            <div className="space-y-4">
              <div className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 space-y-1">
                <div className="flex items-center justify-between text-[12px] font-semibold text-[#2456c4]">
                  <span>Phần 1 · Bước 4/4</span>
                  <span>Kiểm tra nhanh</span>
                </div>
                <p className="text-[13.5px] text-[#525866]">
                  Đúng hết {activeTopic.quiz.length} câu để mở <strong>Phần 2: Luyện tập</strong>. Sai câu nào sẽ giải thích ngay.
                </p>
              </div>

              {activeTopic.quiz.map((q, qi) => {
                const chosenIdx = quizChoice[q.id];
                const chosenOpt = chosenIdx !== undefined ? q.options[chosenIdx] : null;
                return (
                  <div
                    key={q.id}
                    className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 space-y-2.5"
                  >
                    <p className="text-[14.5px] font-bold">
                      Câu {qi + 1}: {q.q}
                    </p>
                    <div className="space-y-2">
                      {q.options.map((opt, oi) => {
                        const selected = chosenIdx === oi;
                        let cls = 'border-[#e3e6ee] bg-white text-[#141418] hover:bg-[#f8faff]';
                        if (selected && opt.ok) cls = 'border-[#72b886] bg-[#dcf3e3] text-[#141418]';
                        if (selected && !opt.ok) cls = 'border-[#e59a8c] bg-[#fff0ed] text-[#8d2415]';
                        return (
                          <button
                            key={oi}
                            type="button"
                            onClick={() => setQuizChoice((prev) => ({ ...prev, [q.id]: oi }))}
                            className={`w-full text-left rounded-[12px] border p-3 text-[13.5px] leading-snug transition-colors ${cls}`}
                          >
                            {opt.text}
                          </button>
                        );
                      })}
                    </div>
                    {chosenOpt && (
                      <p
                        className={`text-[12.5px] font-medium px-3 py-2 rounded-[8px] ${
                          chosenOpt.ok
                            ? 'bg-[#eef8f1] text-[#1f6231]'
                            : 'bg-[#fff0ed] text-[#8d2415]'
                        }`}
                      >
                        {chosenOpt.explain}
                      </p>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                disabled={!tp.quizPassed}
                onClick={() => setScreen('p1-fill')}
                className="w-full min-h-[48px] rounded-[12px] bg-[#2456c4] text-white text-[14.5px] font-semibold disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
              >
                {tp.quizPassed ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Đã nắm vững! Mở Phần 2: Luyện tập →
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Trả lời đúng hết {activeTopic.quiz.length} câu để mở Phần 2
                  </>
                )}
              </button>
            </div>
          )}

          {/* -------------------- PHẦN 2 SUB-TABS -------------------- */}
          {isInPractice && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setScreen('p1-fill')}
                className={`px-3 py-2 rounded-[10px] border text-[12.5px] font-semibold ${
                  screen === 'p1-fill' ? 'bg-[#141418] text-white border-[#141418]' : 'bg-white border-[#e3e6ee]'
                }`}
              >
                {tp.fillDone ? '✓ ' : ''}1. Điền khung
              </button>
              <button
                type="button"
                onClick={() => setScreen('p2-solo')}
                className={`px-3 py-2 rounded-[10px] border text-[12.5px] font-semibold ${
                  screen === 'p2-solo' ? 'bg-[#141418] text-white border-[#141418]' : 'bg-white border-[#e3e6ee]'
                }`}
              >
                {tp.soloDone ? '✓ ' : ''}2. Tự làm ra vở
              </button>
              <button
                type="button"
                onClick={() => setScreen('p3-review')}
                className={`px-3 py-2 rounded-[10px] border text-[12.5px] font-semibold ${
                  screen === 'p3-review' ? 'bg-[#141418] text-white border-[#141418]' : 'bg-white border-[#e3e6ee]'
                }`}
              >
                {tp.reviewDone ? '✓ ' : ''}3. Ôn sau 3 ngày
              </button>
            </div>
          )}

          {screen === 'p1-fill' && (
            <PracticeSessionCard
              item={activeTopic.practiceFill}
              topic={activeTopic}
              onOpenMethodModal={() => setShowMethodModal(true)}
              completed={tp.fillDone}
              finishLabel="Sang bài tự làm ra vở →"
              onFinish={() => {
                updateTopicProgress(activeTopic.id, { fillDone: true });
                setScreen('p2-solo');
              }}
            />
          )}

          {screen === 'p2-solo' && (
            <PracticeSessionCard
              item={activeTopic.practiceSolo}
              topic={activeTopic}
              onOpenMethodModal={() => setShowMethodModal(true)}
              completed={tp.soloDone}
              finishLabel="Hoàn thành & đặt nhắc ôn sau 3 ngày"
              onFinish={() => {
                updateTopicProgress(activeTopic.id, {
                  soloDone: true,
                  soloCompletedAt: tp.soloCompletedAt ?? Date.now(),
                });
                setScreen('p3-review');
              }}
            />
          )}

          {screen === 'p3-review' && (
            <div className="space-y-4">
              <div className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 flex items-start gap-2.5">
                <CalendarClock className="w-5 h-5 text-[#2456c4] shrink-0 mt-0.5" />
                <div className="text-[13px]">
                  {reviewDueAt === null ? (
                    <p className="font-semibold text-[#141418]">
                      Hoàn thành bài “Tự làm ra vở” để hệ thống hẹn ngày ôn sau 3 ngày.
                    </p>
                  ) : reviewReady ? (
                    <p className="font-bold text-[#206a38]">
                      Đã đến hạn ôn tập ({formatDateVn(reviewDueAt)}). Em làm ngay đoạn mới bên dưới nhé!
                    </p>
                  ) : (
                    <p className="font-semibold text-[#141418]">
                      Lịch nhắc ôn sau 3 ngày: <strong>{formatDateVn(reviewDueAt)}</strong> (còn {daysLeft} ngày).
                    </p>
                  )}
                  <p className="text-[12px] text-[#525866] mt-0.5">
                    Nhắc trong ứng dụng khi mở lại mục này (lưu trên trình duyệt, chưa gửi thông báo đẩy).
                  </p>
                </div>
              </div>

              <PracticeSessionCard
                item={activeTopic.practiceReview3d}
                topic={activeTopic}
                onOpenMethodModal={() => setShowMethodModal(true)}
                completed={tp.reviewDone}
                finishLabel="Hoàn thành lượt ôn sau 3 ngày"
                onFinish={() => updateTopicProgress(activeTopic.id, { reviewDone: true })}
              />
            </div>
          )}

          {/* -------------------- ĐỀ TRỌN 5 CÂU -------------------- */}
          {screen === 'exam' && activeExam && (
            <GenreExamView
              exam={activeExam}
              done={allProgress.examsDone.includes(activeExam.id)}
              onMarkDone={() => markExamDone(activeExam.id)}
              onBack={() => setScreen('genre-detail')}
            />
          )}
        </div>
      )}

      {/* Modal: Xem lại phương pháp 3 bước + từ khó */}
      {showMethodModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowMethodModal(false)}
        >
          <div
            className="bg-white rounded-[16px] border border-[#e3e6ee] max-w-md w-full p-4 sm:p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-bold">Cách làm 3 bước · {activeTopic.title}</h3>
              <button
                type="button"
                onClick={() => setShowMethodModal(false)}
                className="p-1.5 rounded-[8px] hover:bg-[#f1f3fa]"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              {activeTopic.steps.map((st) => (
                <div
                  key={st.num}
                  style={{ backgroundColor: st.color, borderColor: st.border }}
                  className="rounded-[10px] border p-3 text-[13px]"
                >
                  <strong>Bước {st.num}:</strong> {st.title}
                </div>
              ))}
            </div>
            <div className="text-[12px] text-[#525866] bg-[#f8faff] rounded-[10px] p-3 space-y-1">
              {activeTopic.glossary.map((gl) => (
                <p key={gl.term}>
                  <strong>{gl.term}:</strong> {gl.meaning}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
