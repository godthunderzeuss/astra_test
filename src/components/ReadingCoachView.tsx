import { useEffect, useState } from 'react';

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

// Buổi 2 và 3: [đoạn đọc, hỏi mẫu, đáp mẫu, hỏi điền, khung, đáp án, hỏi tự viết, đáp án]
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

const STEPS = ['1. Xem bài mẫu', '2. Điền khung', '3. Tự viết'];
const KEY = 'astra-reading-done-v2';
const DRAFTS = 'astra-reading-drafts';
const load = <T,>(key: string, fallback: T): T => {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
};
const save = (key: string, value: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* bỏ qua */ }
};
const lessonOf = (week: number, session: number): Lesson => {
  const base = LESSONS[week];
  if (session === 0) return base;
  const [passage, sq, sa, fq, frame, fa, wq, wa] = EXTRA[week][session - 1];
  return { ...base, passage, sample: { q: sq, a: sa }, fill: { q: fq, frame, answer: fa }, write: { q: wq, answer: wa, checks: ['Trả lời đúng ý hỏi', 'Dựa vào đoạn đọc', 'Viết thành câu'] } };
};

export default function ReadingCoachView() {
  const [week, setWeek] = useState(0);
  const [session, setSession] = useState(0);
  const [step, setStep] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, string>>(() => load(DRAFTS, {}));
  const [left, setLeft] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const [done, setDone] = useState<string[]>(() => load(KEY, []));
  const [ticks, setTicks] = useState<string[]>([]);
  const l = lessonOf(week, session);
  const id = `${week}-${session}`;
  const text = drafts[`${id}-${step}`] ?? '';
  const setText = (value: string) => {
    const next = { ...drafts, [`${id}-${step}`]: value };
    setDrafts(next);
    save(DRAFTS, next);
  };
  const go = (w: number, b: number, s: number) => {
    if (w !== week || b !== session) setLeft(null);
    setWeek(w); setSession(b); setStep(s); setShown(false); setTicks([]);
  };
  const finish = () => {
    const next = Array.from(new Set([...done, id]));
    setDone(next);
    save(KEY, next);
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

  return (
    <div className="max-w-2xl mx-auto space-y-4 p-4 text-[#141418]">
      <h2 className="text-xl font-bold">Luyện đọc hiểu từng bước</h2>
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
        {STEPS.map((s, i) => <button key={s} type="button" className={btn(i === step)} onClick={() => go(week, session, i)}>{s}</button>)}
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
          <textarea aria-label="Câu trả lời của em" className="w-full border rounded-lg p-3 min-h-28" value={text} onChange={(e) => setText(e.target.value)} placeholder="Tự viết trước rồi mới xem đáp án" />
          <button type="button" className={`${btn(true)} disabled:opacity-40`} disabled={text.trim().length < 10} onClick={() => setShown(true)}>Xem đáp án gợi ý</button>
          {shown && <p className="bg-[#E0E8FA] rounded-lg p-3">{item.answer}</p>}
          {shown && step === 1 && <button type="button" className={btn(false)} onClick={() => go(week, session, 2)}>Sang bước tự viết</button>}
          {shown && step === 2 && (
            <div className="space-y-1">
              <p className="text-sm font-semibold">Tự soát bài:</p>
              {l.write.checks.map((c) => <label key={c} className="flex gap-2 text-sm"><input type="checkbox" checked={ticks.includes(c)} onChange={() => setTicks(ticks.includes(c) ? ticks.filter((t) => t !== c) : [...ticks, c])} />{c}</label>)}
              <button type="button" className={`${btn(true)} disabled:opacity-40`} disabled={ticks.length < l.write.checks.length} onClick={finish}>{done.includes(id) ? 'Đã hoàn thành' : 'Hoàn thành buổi này'}</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
