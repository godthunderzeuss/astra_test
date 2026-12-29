import { useCallback, useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  RotateCw,
} from 'lucide-react';
import {
  type Assignment,
  type Attempt,
  type NavTab,
  type StudentGoals,
  type Subject,
  type UserProfile,
  DIFFICULTY_LABEL,
  STATUS_LABEL,
  SUBJECT_META,
} from '../types';
import { HERO_IMAGE } from '../data/seedContent';
import { StudentGoalBoard } from './StudentGoalBoard';

interface OverviewViewProps {
  profile: UserProfile | null;
  assignments: Assignment[];
  attempts: Attempt[];
  samplesCount: number;
  onStartAssignment: (assignment: Assignment) => void;
  onNavigate: (tab: NavTab, subject?: Subject) => void;
  onOpenAuth: () => void;
  onSaveGoals: (goals: StudentGoals) => Promise<void>;
}

type PreviewTab = 'thinking' | 'practice' | 'sample';

type DailyTaskKey = 'toan' | 'van' | 'anh';

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `astra_daily_tasks_${y}-${m}-${d}`;
}

function loadTodayTasks(): Record<DailyTaskKey, boolean> {
  try {
    const raw = window.localStorage.getItem(getTodayKey());
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Record<DailyTaskKey, boolean>>;
      return {
        toan: Boolean(parsed.toan),
        van: Boolean(parsed.van),
        anh: Boolean(parsed.anh),
      };
    }
  } catch {
    // ignore storage errors
  }
  return { toan: false, van: false, anh: false };
}

export function OverviewView({
  profile,
  assignments,
  attempts,
  samplesCount,
  onStartAssignment,
  onNavigate,
  onOpenAuth,
  onSaveGoals,
}: OverviewViewProps) {
  const [chartSubject, setChartSubject] = useState<'all' | Subject>('all');
  const [previewTab, setPreviewTab] = useState<PreviewTab>('thinking');
  const [previewHintOpen, setPreviewHintOpen] = useState(false);
  const [previewCardFlipped, setPreviewCardFlipped] = useState(false);
  const [dailyDone, setDailyDone] = useState<Record<DailyTaskKey, boolean>>(() =>
    loadTodayTasks(),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(getTodayKey(), JSON.stringify(dailyDone));
    } catch {
      // ignore storage errors
    }
  }, [dailyDone]);

  const toggleDailyTask = (key: DailyTaskKey) => {
    setDailyDone((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const completedCount = Number(dailyDone.toan) + Number(dailyDone.van) + Number(dailyDone.anh);

  const isTeacher = profile?.role === 'teacher';

  const pendingTeacherCount = attempts.filter((a) => a.status !== 'teacher_graded').length;
  const studentAttempts = profile
    ? attempts.filter((a) => a.studentId === profile.uid)
    : [];

  const filteredScored = studentAttempts
    .filter((a) => {
      const score = a.teacherScore ?? a.aiScore;
      if (score === undefined || score === null) return false;
      return chartSubject === 'all' ? true : a.subject === chartSubject;
    })
    .slice(0, 12)
    .reverse()
    .map((a, idx) => ({
      name: `#${idx + 1}`,
      score: Number((a.teacherScore ?? a.aiScore ?? 0).toFixed(2)),
      label: a.assignmentTitle,
      subject: SUBJECT_META[a.subject].short,
    }));

  const dailyPicks = (['toan', 'van', 'anh'] as Subject[]).map(
    (subj) => assignments.find((a) => a.subject === subj) ?? null,
  );

  const handlePrimaryStart = useCallback(() => {
    if (isTeacher) {
      onNavigate('practice');
      return;
    }
    const firstPick = dailyPicks.find(Boolean);
    if (firstPick) {
      onStartAssignment(firstPick);
    } else {
      onNavigate('practice');
    }
  }, [isTeacher, dailyPicks, onNavigate, onStartAssignment]);

  const handleNavigateSubject = useCallback(
    (subj: Subject) => {
      const pick = assignments.find((a) => a.subject === subj);
      if (pick) {
        onStartAssignment(pick);
      } else {
        onNavigate('learn', subj);
      }
    },
    [assignments, onStartAssignment, onNavigate],
  );

  const dailyMissionCards: Array<{
    key: DailyTaskKey;
    subject: Subject;
    timeLabel: string;
    title: string;
    detail: string;
    bg: string;
    border: string;
    ctaLabel: string;
    onOpen: () => void;
  }> = [
    {
      key: 'toan',
      subject: 'toan',
      timeLabel: '15–20 phút',
      title: 'Toán · Giải 1 bài gợi ý',
      detail: dailyPicks[0]?.title || 'Ôn nhanh dạng Vi-ét hoặc bài toán giải bằng lập PT',
      bg: '#E0E8FA',
      border: '#C7D6F5',
      ctaLabel: 'Mở đề',
      onOpen: () => (dailyPicks[0] ? onStartAssignment(dailyPicks[0]) : onNavigate('learn', 'toan')),
    },
    {
      key: 'van',
      subject: 'van',
      timeLabel: '15 phút',
      title: 'Ngữ văn · Tư duy đọc hiểu',
      detail: dailyPicks[1]?.title || 'Lập dàn ý đoạn NLVH / bài NLXH trước khi viết',
      bg: '#FFFEF3',
      border: '#F2E8B6',
      ctaLabel: 'Mở bài',
      onOpen: () => (dailyPicks[1] ? onStartAssignment(dailyPicks[1]) : onNavigate('learn', 'van')),
    },
    {
      key: 'anh',
      subject: 'anh',
      timeLabel: '10 phút',
      title: 'Tiếng Anh · Lật thẻ vocab',
      detail: 'Ôn nhanh 5 từ vựng & cấu trúc rút ra sau đề chữa',
      bg: '#E8F7D0',
      border: '#C8E99A',
      ctaLabel: 'Lật thẻ',
      onOpen: () => onNavigate('learn', 'anh'),
    },
  ];

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* 1. ABOVE-THE-FOLD: Hero + Live Target School, Countdown & 3-Subject Goal Bars */}
      <div id="astra-dashboard-section" className="scroll-mt-24">
        <StudentGoalBoard
          profile={isTeacher ? null : profile}
          studentAttempts={isTeacher ? [] : studentAttempts}
          onSaveGoals={onSaveGoals}
          isTeacherPreview={isTeacher}
          dailyCompletedCount={completedCount}
          onStartPrimary={handlePrimaryStart}
          primaryButtonLabel={isTeacher ? 'Mở kho đề & chấm bài' : 'Vào luyện 1 bài ngay'}
          onNavigateSubject={handleNavigateSubject}
        />
      </div>

      {/* 2. COMPACT DAILY MOMENTUM STRIP ("3 việc nhỏ hôm nay" — right above the fold to spark study energy!) */}
      <section className="soft-sheet rounded-[24px] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] sm:text-base font-bold text-[#141418]">
              Hôm nay chỉ cần 3 việc nhỏ để giữ đà
            </h2>
            <p className="text-xs text-[#52525E]">
              {completedCount === 0 && 'Chọn 1 việc nhẹ nhất để khởi động — làm xong đánh dấu ngay nhé.'}
              {completedCount === 1 && 'Mở hàng rồi! Thêm 1 việc nữa là quá êm.'}
              {completedCount === 2 && 'Sắp trọn vẹn ngày hôm nay rồi, cố thêm 1 bước ngắn thôi.'}
              {completedCount === 3 && 'Đủ nhịp hôm nay rồi! Giữ vững tinh thần này tới ngày thi nhé.'}
            </p>
          </div>
          <div className="flex items-center gap-2.5 min-w-[140px]">
            <div className="flex-1 h-2 rounded-full bg-[#EEF1F7] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${(completedCount / 3) * 100}%`,
                  backgroundColor: completedCount === 3 ? '#55A630' : '#EF3D8B',
                }}
              />
            </div>
            <span className="font-mono tabular-nums text-xs font-bold text-[#141418] whitespace-nowrap">
              {completedCount}/3
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {dailyMissionCards.map((task) => {
            const checked = dailyDone[task.key];
            return (
              <div
                key={task.key}
                style={{
                  backgroundColor: checked ? '#F6FBF0' : task.bg,
                  borderColor: checked ? '#B5ED79' : task.border,
                }}
                className="rounded-2xl border p-3.5 flex items-start justify-between gap-3 transition-colors"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <button
                    type="button"
                    aria-label={checked ? `Bỏ đánh dấu ${task.title}` : `Đánh dấu hoàn thành ${task.title}`}
                    onClick={() => toggleDailyTask(task.key)}
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? 'bg-[#55A630] border-[#55A630] text-white'
                        : 'bg-white border-black/20 hover:border-[#141418]'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                  </button>
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-[#52525E]">
                      {task.timeLabel}
                    </div>
                    <div
                      className={`text-sm font-bold text-[#141418] leading-snug ${
                        checked ? 'line-through opacity-65' : ''
                      }`}
                    >
                      {task.title}
                    </div>
                    <p className="text-xs text-[#4C5262] line-clamp-1 mt-0.5">
                      {task.detail}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={task.onOpen}
                  className="btn-astra-white px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 mt-0.5"
                >
                  {task.ctaLabel} →
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. SIGNATURE DREAMY HORIZON SHOWCASE WITH 3 UNDERLINE TABS & FLOATING WHITE SHEET */}
      <section className="showcase-horizon rounded-[32px] pt-7 sm:pt-9 px-4 sm:px-10 pb-8 sm:pb-10 relative overflow-hidden">
        {/* Top centered underline tabs */}
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12 mb-7">
          {(
            [
              { id: 'thinking', label: 'Tư duy dạng bài' },
              { id: 'practice', label: 'Luyện đề từng bước' },
              { id: 'sample', label: 'Chép mẫu & Vocab' },
            ] as Array<{ id: PreviewTab; label: string }>
          ).map((tab) => {
            const active = previewTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPreviewTab(tab.id)}
                className={`relative pb-3 px-2 text-[15px] font-semibold transition-colors whitespace-nowrap ${
                  active ? 'text-[#141418]' : 'text-[#6A7285] hover:text-[#141418]'
                }`}
              >
                {tab.label}
                <span
                  className={`absolute left-0 right-0 bottom-0 h-[3px] rounded-full transition-colors ${
                    active ? 'bg-[#3E76E8]' : 'bg-[#CDD6EA]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Floating inner white showcase sheet */}
        <div className="max-w-[900px] mx-auto soft-sheet rounded-[24px] p-5 sm:p-8">
          {previewTab === 'thinking' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="text-[#52525E] font-medium">Ví dụ tư duy cấu trúc</span>
                <span className="text-[#C9266D] font-semibold">· Toán · Vi-ét</span>
              </div>

              <p className="text-[20px] sm:text-[25px] leading-[1.45] font-medium text-[#141418]">
                Muốn áp dụng{' '}
                <span className="text-[#2D7D32] font-semibold">hệ thức Vi-ét (x₁ + x₂, x₁x₂)</span>{' '}
                hãy kiểm tra trước{' '}
                <span className="text-[#C2410C] font-semibold">điều kiện Δ ≥ 0 (hoặc Δ &gt; 0)</span>.
              </p>

              <div className="pt-4 border-t border-[#EEF1F7] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setPreviewHintOpen((v) => !v)}
                  className="btn-astra-white px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5 text-[#EF3D8B]" />
                  {previewHintOpen ? 'Ẩn gợi ý bước 1' : 'Xem cách đặt câu hỏi tự gợi mở'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('learn', 'toan')}
                  className="text-xs font-semibold text-[#3E76E8] hover:underline whitespace-nowrap"
                >
                  Mở toàn bộ dạng bài Toán →
                </button>
              </div>

              {previewHintOpen && (
                <div className="bg-[#E0E8FA]/55 rounded-2xl p-4 text-sm text-[#141418] leading-relaxed">
                  <strong>Tự hỏi trước khi giải:</strong> Đề yêu cầu &ldquo;có hai nghiệm phân biệt&rdquo; hay &ldquo;có nghiệm&rdquo;? Sau đó mới đổi x₁² + x₂² thành (x₁ + x₂)² - 2x₁x₂ rồi giải m và đối chiếu điều kiện.
                </div>
              )}
            </div>
          )}

          {previewTab === 'practice' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-[#52525E] font-medium">Không gian 3 bước</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#141418] font-semibold">Ngữ văn · Đọc hiểu &amp; Viết</span>
                </div>
                <span className="font-mono tabular-nums text-[#EF3D8B] font-semibold">
                  Khóa gợi ý 02:00
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[#E0E8FA]/55 p-4">
                  <div className="text-xs font-bold text-[#141418] mb-1">01. Chọn hướng làm</div>
                  <p className="text-xs text-[#52525E] leading-relaxed">
                    Xác định phương thức biểu đạt, từ khóa câu hỏi hoặc luận điểm chính trước khi viết.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FFFEF3] border border-[#F2E8B6] p-4">
                  <div className="text-xs font-bold text-[#141418] mb-1">02. Dựng dàn ý</div>
                  <p className="text-xs text-[#52525E] leading-relaxed">
                    Phân tách Mở – Thân – Kết hoặc từng bước biến đổi để không bị sót ý.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#E8F7D0]/80 p-4">
                  <div className="text-xs font-bold text-[#141418] mb-1">03. Chấm AI &amp; GV</div>
                  <p className="text-xs text-[#52525E] leading-relaxed">
                    Nộp bài nhận nhận xét tham khảo theo thang 10 và gửi giáo viên chấm chính thức.
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onNavigate('practice')}
                  className="text-xs font-semibold text-[#3E76E8] hover:underline"
                >
                  Vào luyện đề ngay →
                </button>
              </div>
            </div>
          )}

          {previewTab === 'sample' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-[#52525E] font-medium">Luyện lại sau đề chữa</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#141418] font-semibold">Tiếng Anh · Practice</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewCardFlipped((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#52525E] hover:text-[#141418]"
                >
                  <RotateCw className="w-3.5 h-3.5" /> Nhấn để lật thẻ
                </button>
              </div>

              <button
                type="button"
                onClick={() => setPreviewCardFlipped((v) => !v)}
                className="w-full text-left rounded-2xl bg-[#FFFEF3] border border-[#F2E8B6] p-6 transition-colors hover:bg-[#FFFBE0]"
              >
                {!previewCardFlipped ? (
                  <div>
                    <div className="text-2xl font-bold text-[#141418] mb-1">
                      far more effective than
                    </div>
                    <p className="text-sm text-[#52525E]">
                      Cấu trúc so sánh nhấn mạnh rút ra từ bài đọc hiểu · Nhấn để xem nghĩa &amp; ví dụ
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="text-lg font-bold text-[#141418]">
                      hiệu quả hơn nhiều so với
                    </div>
                    <p className="text-sm text-[#4C5262] italic">
                      &ldquo;Active recall is far more effective than passive rereading.&rdquo;
                    </p>
                  </div>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('samples')}
                  className="text-xs font-semibold text-[#52525E] hover:text-[#141418]"
                >
                  Xem thư viện bài mẫu chia đoạn →
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('learn', 'anh')}
                  className="text-xs font-semibold text-[#3E76E8] hover:underline"
                >
                  Mở bộ Practice Tiếng Anh →
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. TEACHER MANAGEMENT STRIP (shown only in teacher mode) */}
      {isTeacher && (
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="soft-sheet rounded-2xl p-5 bg-[#E0E8FA]/50">
            <div className="flex items-center justify-between text-xs font-medium text-[#141418] mb-2">
              <span>Đề luyện tập hiện có</span>
              <BookOpen className="w-4 h-4 text-[#3E76E8]" />
            </div>
            <div className="text-3xl font-bold font-mono tabular-nums text-[#141418]">
              {assignments.length}
            </div>
            <div className="text-xs text-[#52525E] mt-1">
              Đáp án gốc được tách riêng ở nhánh Giáo viên
            </div>
          </div>

          <div className="soft-sheet rounded-2xl p-5 bg-[#FFFEF3]">
            <div className="flex items-center justify-between text-xs font-medium text-[#141418] mb-2">
              <span>Bài mẫu đã chia đoạn</span>
              <CheckCircle2 className="w-4 h-4 text-[#D99B00]" />
            </div>
            <div className="text-3xl font-bold font-mono tabular-nums text-[#141418]">
              {samplesCount}
            </div>
            <div className="text-xs text-[#52525E] mt-1">
              Hỗ trợ tách nhanh tự động hoặc bằng AI
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className="soft-sheet text-left rounded-2xl p-5 bg-[#FFF0F6] hover:border-[#EF3D8B] transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#141418] mb-2">
              <span>Bài nộp chờ chấm</span>
              <ClipboardCheck className="w-4 h-4 text-[#EF3D8B]" />
            </div>
            <div className="text-3xl font-bold font-mono tabular-nums text-[#141418]">
              {pendingTeacherCount}
            </div>
            <div className="text-xs text-[#52525E] mt-1">
              Nhấn để xem bài học sinh và cho điểm chính thức
            </div>
          </button>
        </section>
      )}

      {/* 5. 3 SUBJECT CARDS (Using generated illustrations) */}
      <section>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-xl font-bold text-[#141418]">Ba môn trọng tâm</h2>
          <span className="text-xs text-[#52525E]">Chọn môn để vào ngay phần luyện đề gợi ý</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(['toan', 'van', 'anh'] as Subject[]).map((subj, i) => {
            const meta = SUBJECT_META[subj];
            const pick = dailyPicks[i];
            return (
              <div
                key={subj}
                style={{ backgroundColor: meta.bg, borderColor: meta.border }}
                className="rounded-[24px] border overflow-hidden flex flex-col shadow-[0_14px_32px_-24px_rgba(28,42,74,0.22)]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-black/5">
                  <img
                    src={meta.image}
                    alt={`Minh họa môn ${meta.label}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#52525E] mb-1">{meta.durationLabel}</p>
                    <h3 className="text-lg font-bold text-[#141418] mb-1.5">{meta.label}</h3>
                    {pick && (
                      <p className="text-sm text-[#141418]/80 line-clamp-2">
                        Gợi ý hôm nay: {pick.title}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => (pick ? onStartAssignment(pick) : onNavigate('practice', subj))}
                      className="btn-astra-white flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold whitespace-nowrap"
                    >
                      Làm bài gợi ý
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('learn', subj)}
                      className="py-2.5 px-3.5 rounded-xl bg-[#141418] text-white text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                    >
                      Học dạng bài
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. SCORE PROGRESSION CHART + DAILY PICKS */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 soft-sheet rounded-[24px] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-bold text-[#141418]">Biểu đồ điểm số</h2>
              <p className="text-xs text-[#52525E]">Thang điểm 10,0 qua các lần nộp gần đây</p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F6FB]">
              {(['all', 'toan', 'van', 'anh'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setChartSubject(key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    chartSubject === key
                      ? 'bg-white text-[#141418] shadow-sm font-semibold'
                      : 'text-[#52525E] hover:text-[#141418]'
                  }`}
                >
                  {key === 'all' ? 'Tất cả' : SUBJECT_META[key].short}
                </button>
              ))}
            </div>
          </div>

          {filteredScored.length === 0 ? (
            <div className="h-[220px] rounded-2xl bg-[#FFFEF3] border border-dashed border-[#E6D99C] flex flex-col items-center justify-center p-6 text-center">
              <img
                src={HERO_IMAGE}
                alt="Góc học tập astra"
                referrerPolicy="no-referrer"
                className="w-24 h-16 object-cover rounded-xl mb-3 opacity-90 border border-black/5"
              />
              <p className="text-sm font-semibold text-[#141418] mb-1">
                Chưa có dữ liệu điểm số
              </p>
              <p className="text-xs text-[#52525E] max-w-xs mb-4">
                {profile
                  ? 'Hãy hoàn thành và chấm một bài trong mục Luyện đề để biểu đồ bắt đầu cập nhật.'
                  : 'Đăng nhập Google và nộp bài làm để lưu lại tiến độ điểm của bạn.'}
              </p>
              {!profile ? (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="btn-astra-gloss px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  Đăng nhập ngay
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('practice')}
                  className="btn-astra-gloss px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  Tới mục Luyện đề
                </button>
              )}
            </div>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredScored} margin={{ top: 8, right: 16, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E9F2" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#52525E' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 12, fill: '#52525E' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value: unknown) => [`${value} / 10`, 'Điểm']}
                    contentStyle={{
                      borderRadius: '14px',
                      border: '1px solid #E6E9F2',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#3E76E8"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#FFE26F', stroke: '#141418', strokeWidth: 1.5 }}
                    activeDot={{ r: 7, fill: '#EF3D8B' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 soft-sheet rounded-[24px] p-6">
          <h2 className="text-lg font-bold text-[#141418] mb-1">
            {isTeacher ? 'Bài học sinh mới nộp' : 'Đề gợi ý hôm nay'}
          </h2>
          <p className="text-xs text-[#52525E] mb-4">
            {isTeacher
              ? 'Nhấn sang Luyện đề để mở chấm điểm chi tiết'
              : 'Mỗi đề đều có thời gian tự tư duy trước khi mở gợi ý'}
          </p>

          <div className="divide-y divide-[#F1F3F7]">
            {isTeacher
              ? attempts.slice(0, 5).map((attempt) => (
                  <button
                    key={attempt.id}
                    type="button"
                    onClick={() => onNavigate('practice')}
                    className="w-full py-3 text-left hover:bg-[#FFFEF3] -mx-2 px-2 rounded-xl transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#141418] truncate">
                        {attempt.studentName} · {attempt.assignmentTitle}
                      </div>
                      <div className="text-xs text-[#52525E]">
                        {SUBJECT_META[attempt.subject].label} · {STATUS_LABEL[attempt.status]}
                      </div>
                    </div>
                    <span className="font-mono tabular-nums text-sm font-bold text-[#141418] shrink-0">
                      {attempt.teacherScore ?? attempt.aiScore ?? '—'}
                    </span>
                  </button>
                ))
              : assignments.slice(0, 5).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onStartAssignment(item)}
                    className="w-full py-3 text-left hover:bg-[#FFFEF3] -mx-2 px-2 rounded-xl transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#141418] truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-[#52525E]">
                        {SUBJECT_META[item.subject].label} · {DIFFICULTY_LABEL[item.difficulty]} · Khóa gợi ý {item.hintDelayMinutes}p
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#52525E] shrink-0" />
                  </button>
                ))}
            {isTeacher && attempts.length === 0 && (
              <p className="text-xs text-[#52525E] py-6 text-center">
                Chưa có bài nộp nào từ học sinh.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
