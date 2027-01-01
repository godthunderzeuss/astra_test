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
} from 'lucide-react';
import {
  type Assignment,
  type Attempt,
  type NavTab,
  type StudentGoals,
  type Subject,
  type UserProfile,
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

  const mathBasicPick =
    assignments.find((a) => a.id === 'builtin-toan-can') ??
    assignments.find((a) => a.subject === 'toan' && a.difficulty === 'co_ban') ??
    assignments.find((a) => a.subject === 'toan') ??
    null;

  const dailyPicks: Array<Assignment | null> = [
    mathBasicPick,
    assignments.find((a) => a.subject === 'van') ?? null,
    assignments.find((a) => a.subject === 'anh') ?? null,
  ];

  const handlePrimaryStart = useCallback(() => {
    if (isTeacher) {
      onNavigate('practice');
      return;
    }
    const firstPick = mathBasicPick ?? dailyPicks.find(Boolean);
    if (firstPick) {
      onStartAssignment(firstPick);
    } else {
      onNavigate('practice');
    }
  }, [isTeacher, mathBasicPick, dailyPicks, onNavigate, onStartAssignment]);

  const handleNavigateSubject = useCallback(
    (subj: Subject) => {
      const pick =
        subj === 'toan'
          ? mathBasicPick
          : assignments.find((a) => a.subject === subj);
      if (pick) {
        onStartAssignment(pick);
      } else {
        onNavigate('learn', subj);
      }
    },
    [assignments, mathBasicPick, onStartAssignment, onNavigate],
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
      title: 'Toán · Giải 1 bài cơ bản',
      detail: mathBasicPick?.title || 'Rút gọn biểu thức chứa căn bậc hai',
      bg: '#E0E8FA',
      border: '#C7D6F5',
      ctaLabel: 'Mở đề',
      onOpen: () => (mathBasicPick ? onStartAssignment(mathBasicPick) : onNavigate('learn', 'toan')),
    },
    {
      key: 'van',
      subject: 'van',
      timeLabel: '15 phút',
      title: 'Ngữ văn · Luyện đọc hiểu',
      detail: 'Xem bài mẫu, viết vào vở rồi tự đánh dấu ý đã có',
      bg: '#FFFEF3',
      border: '#F2E8B6',
      ctaLabel: 'Mở luyện',
      onOpen: () => onNavigate('reading'),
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
      {/* 1. TOP OF PAGE: "Hôm nay chỉ cần 3 việc nhỏ" */}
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

      {/* 2. Hero + Live Target School, Countdown (dự kiến) & 3-Subject Goal Bars */}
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

      {/* 3. TEACHER MANAGEMENT STRIP (shown only in teacher mode) */}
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

      {/* 4. 3 SUBJECT CARDS (Using generated illustrations) */}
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

      {/* 5. SCORE PROGRESSION CHART (plus student submissions queue for teachers only) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`${isTeacher ? 'lg:col-span-7' : 'lg:col-span-12'} soft-sheet rounded-[24px] p-6`}>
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

        {isTeacher && (
          <div className="lg:col-span-5 soft-sheet rounded-[24px] p-6">
            <h2 className="text-lg font-bold text-[#141418] mb-1">
              Bài học sinh mới nộp
            </h2>
            <p className="text-xs text-[#52525E] mb-4">
              Nhấn sang Luyện đề để mở chấm điểm chi tiết
            </p>

            <div className="divide-y divide-[#F1F3F7]">
              {attempts.slice(0, 5).map((attempt) => (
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
              ))}
              {attempts.length === 0 && (
                <p className="text-xs text-[#52525E] py-6 text-center">
                  Chưa có bài nộp nào từ học sinh.
                </p>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
