import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Pencil,
  School,
} from 'lucide-react';
import type { Attempt, StudentGoals, Subject, UserProfile } from '../types';
import { SUBJECT_META } from '../types';

interface StudentGoalBoardProps {
  profile: UserProfile | null;
  studentAttempts: Attempt[];
  onSaveGoals: (goals: StudentGoals) => Promise<void>;
  isTeacherPreview?: boolean;
  dailyCompletedCount?: number;
  onStartPrimary?: () => void;
  primaryButtonLabel?: string;
  onNavigateSubject?: (subject: Subject) => void;
  onGoalsChange?: (goals: StudentGoals) => void;
}

const DEFAULT_SCHOOLS = [
  'THPT Phan Châu Trinh',
  'THPT Trần Phú',
  'THPT Hoàng Hoa Thám',
  'THPT Hòa Vang',
  'THPT Thái Phiên',
  'THPT chuyên Lê Quý Đôn',
  'THPT Nguyễn Hiền',
];

const LOCAL_STORAGE_KEY = 'astra_guest_student_goals';
const DEFAULT_EXAM_DATE = '2027-06-02';

export function loadGuestGoals(): StudentGoals {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StudentGoals>;
      return {
        targetSchool: parsed.targetSchool || 'THPT Phan Châu Trinh',
        examDate: parsed.examDate || DEFAULT_EXAM_DATE,
        targetToan: Number(parsed.targetToan ?? 8.5),
        targetVan: Number(parsed.targetVan ?? 8.0),
        targetAnh: Number(parsed.targetAnh ?? 8.5),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    targetSchool: 'THPT Phan Châu Trinh',
    examDate: DEFAULT_EXAM_DATE,
    targetToan: 8.5,
    targetVan: 8.0,
    targetAnh: 8.5,
  };
}

function getCountdown(targetDateStr: string, nowMs: number) {
  const targetMs = new Date(`${targetDateStr}T07:30:00`).getTime();
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, past: false };
  }
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, past: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  return { days, hours, minutes, past: false };
}

function subjectAverage(attempts: Attempt[], subject: Subject): number | null {
  const scores = attempts
    .filter((a) => a.subject === subject)
    .map((a) => a.teacherScore ?? a.aiScore)
    .filter((s): s is number => typeof s === 'number' && !Number.isNaN(s));
  if (scores.length === 0) return null;
  return scores.reduce((sum, s) => sum + s, 0) / scores.length;
}

function getMotivationalQuote(days: number, past: boolean, gap: number | null): string {
  if (past) {
    return 'Hôm nay là lúc giữ tâm lý thật vững và tự tin vào phòng thi.';
  }
  if (gap !== null && gap <= 0) {
    return 'Điểm trung bình đã chạm mốc mục tiêu — giữ nhịp mỗi ngày để vào thi thật chắc.';
  }
  if (days <= 30) {
    return 'Chặng nước rút rồi, chỉ cần chắc từng câu dễ và giữ đều mỗi ngày.';
  }
  if (days <= 90) {
    return 'Mỗi tối hoàn thành 1 bài ngắn là bạn đang tiến gần hơn một bước tới trường mơ ước.';
  }
  return 'Đi chậm mà chắc: hôm nay làm xong 3 việc nhỏ là đủ để tự hào rồi.';
}

export function StudentGoalBoard({
  profile,
  studentAttempts,
  onSaveGoals,
  isTeacherPreview = false,
  dailyCompletedCount = 0,
  onStartPrimary,
  primaryButtonLabel = 'Bắt đầu 1 bài ngay',
  onNavigateSubject,
  onGoalsChange,
}: StudentGoalBoardProps) {
  const initialGoals: StudentGoals = profile
    ? {
        targetSchool: profile.targetSchool || 'THPT Phan Châu Trinh',
        examDate: profile.examDate || DEFAULT_EXAM_DATE,
        targetToan: profile.targetToan ?? 8.5,
        targetVan: profile.targetVan ?? 8.0,
        targetAnh: profile.targetAnh ?? 8.5,
      }
    : loadGuestGoals();

  const [goals, setGoals] = useState<StudentGoals>(initialGoals);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<StudentGoals>(initialGoals);
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!profile) return;
    const synced: StudentGoals = {
      targetSchool: profile.targetSchool || 'THPT Phan Châu Trinh',
      examDate: profile.examDate || DEFAULT_EXAM_DATE,
      targetToan: profile.targetToan ?? 8.5,
      targetVan: profile.targetVan ?? 8.0,
      targetAnh: profile.targetAnh ?? 8.5,
    };
    setGoals(synced);
    setDraft(synced);
    onGoalsChange?.(synced);
  }, [
    profile,
    profile?.targetSchool,
    profile?.examDate,
    profile?.targetToan,
    profile?.targetVan,
    profile?.targetAnh,
    onGoalsChange,
  ]);

  // Update countdown every 30 seconds
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const countdown = getCountdown(goals.examDate, nowMs);

  const avgToan = subjectAverage(studentAttempts, 'toan');
  const avgVan = subjectAverage(studentAttempts, 'van');
  const avgAnh = subjectAverage(studentAttempts, 'anh');

  const rows: Array<{
    key: Subject;
    label: string;
    target: number;
    current: number | null;
    barColor: string;
  }> = [
    {
      key: 'toan',
      label: 'Toán',
      target: goals.targetToan,
      current: avgToan,
      barColor: '#3E76E8',
    },
    {
      key: 'van',
      label: 'Ngữ văn',
      target: goals.targetVan,
      current: avgVan,
      barColor: '#D99B00',
    },
    {
      key: 'anh',
      label: 'Tiếng Anh',
      target: goals.targetAnh,
      current: avgAnh,
      barColor: '#55A630',
    },
  ];

  const totalTarget = Number((goals.targetToan + goals.targetVan + goals.targetAnh).toFixed(2));
  const totalCurrent =
    avgToan !== null && avgVan !== null && avgAnh !== null
      ? Number((avgToan + avgVan + avgAnh).toFixed(2))
      : null;
  const totalGap = totalCurrent !== null ? totalTarget - totalCurrent : null;

  const formattedExamDate = (() => {
    const parts = goals.examDate.split('-');
    if (parts.length !== 3) return goals.examDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  })();

  const motivation = getMotivationalQuote(countdown.days, countdown.past, totalGap);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: StudentGoals = {
      targetSchool: draft.targetSchool.trim() || 'THPT Phan Châu Trinh',
      examDate: draft.examDate || DEFAULT_EXAM_DATE,
      targetToan: Math.max(0, Math.min(10, Math.round(Number(draft.targetToan) * 4) / 4 || 0)),
      targetVan: Math.max(0, Math.min(10, Math.round(Number(draft.targetVan) * 4) / 4 || 0)),
      targetAnh: Math.max(0, Math.min(10, Math.round(Number(draft.targetAnh) * 4) / 4 || 0)),
    };
    setSaving(true);
    try {
      if (profile) {
        await onSaveGoals(cleaned);
      } else {
        window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cleaned));
      }
      setGoals(cleaned);
      onGoalsChange?.(cleaned);
      setEditing(false);
      setSavedFlag(true);
      window.setTimeout(() => setSavedFlag(false), 2600);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-4">
      {isTeacherPreview && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52525E] px-1">
          <span>
            Chế độ Giáo viên · Đang hiển thị xem trước giao diện mục tiêu mà học sinh nhìn thấy ngay khi mở web.
          </span>
        </div>
      )}

      {/* Above-the-fold Hero + Live Goal Launchpad */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: Personalised motivational headline & instant study action */}
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5 py-1">
          <div className="space-y-3">
            <div className="text-sm font-semibold text-[#52525E] tracking-tight">
              astra<span className="text-[#EF3D8B]">.</span> · Ôn thi vào lớp 10 Đà Nẵng
            </div>

            <h1 className="text-[34px] sm:text-[44px] font-bold tracking-[-0.03em] leading-[1.12] text-[#141418]">
              {countdown.past ? (
                <>
                  Sẵn sàng tỏa sáng tại{' '}
                  <span className="text-[#3E76E8]">{goals.targetSchool}</span>
                </>
              ) : (
                <>
                  Còn{' '}
                  <span className="font-mono tabular-nums text-[#EF3D8B]">
                    {countdown.days}
                  </span>{' '}
                  ngày để chạm tay vào{' '}
                  <span className="text-[#3E76E8]">{goals.targetSchool}</span>
                </>
              )}
            </h1>

            <p className="text-[16px] sm:text-[17px] text-[#4C5262] leading-[1.5] max-w-lg">
              {motivation}
            </p>
          </div>

          {/* Quiet unboxed metadata line */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#52525E]">
            <span>
              Mục tiêu{' '}
              <strong className="font-mono tabular-nums text-[#141418]">
                {totalTarget.toFixed(2)}/30
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Chuỗi{' '}
              <strong className="font-mono tabular-nums text-[#141418]">
                {profile?.streakCount ?? 0} ngày
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Hôm nay{' '}
              <strong className="font-mono tabular-nums text-[#141418]">
                {dailyCompletedCount}/3 việc nhỏ
              </strong>
            </span>
            {savedFlag && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#3F7D20] font-semibold">
                  <Check className="w-3.5 h-3.5" /> Đã lưu mục tiêu
                </span>
              </>
            )}
          </div>

          {/* 2 tactile action buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {onStartPrimary && (
              <button
                type="button"
                onClick={onStartPrimary}
                className="btn-astra-gloss inline-flex items-center gap-2 px-6 py-3 rounded-[16px] text-[15px] font-semibold whitespace-nowrap"
              >
                {primaryButtonLabel}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setDraft(goals);
                setEditing((v) => !v);
              }}
              className="btn-astra-white inline-flex items-center gap-1.5 px-5 py-3 rounded-[16px] text-[15px] font-semibold whitespace-nowrap"
            >
              <Pencil className="w-4 h-4 text-[#EF3D8B]" />
              {editing ? 'Đóng chỉnh sửa' : 'Chỉnh mục tiêu'}
            </button>
          </div>
        </div>

        {/* Right: Signature live Countdown + 3-Subject Goal Card */}
        <div className="lg:col-span-6 soft-sheet rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-4 bg-gradient-to-br from-[#FFFFFF] via-[#F7FAFF] to-[#FFFEF3]">
          {/* Top strip: Target school & live countdown */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EEF1F7]">
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#52525E] flex items-center gap-1.5 mb-0.5">
                <School className="w-3.5 h-3.5 text-[#3E76E8]" />
                <span>Trường mục tiêu</span>
              </div>
              <div className="text-lg font-bold text-[#141418] truncate">
                {goals.targetSchool}
              </div>
              <div className="text-[11px] text-[#52525E] font-mono tabular-nums mt-0.5">
                Ngày thi dự kiến: {formattedExamDate}
              </div>
            </div>

            {!countdown.past ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="bg-[#FFFEF3] border border-[#F2E8B6] rounded-xl px-2.5 py-1.5 text-center min-w-[52px]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[#141418] leading-tight">
                    {countdown.days}
                  </div>
                  <div className="text-[10px] text-[#52525E]">Ngày</div>
                </div>
                <div className="bg-[#FFFEF3] border border-[#F2E8B6] rounded-xl px-2.5 py-1.5 text-center min-w-[46px]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[#141418] leading-tight">
                    {String(countdown.hours).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] text-[#52525E]">Giờ</div>
                </div>
                <div className="bg-[#FFFEF3] border border-[#F2E8B6] rounded-xl px-2.5 py-1.5 text-center min-w-[46px]">
                  <div className="font-mono tabular-nums text-lg font-bold text-[#141418] leading-tight">
                    {String(countdown.minutes).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] text-[#52525E]">Phút</div>
                </div>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EF3D8B]">
                <CalendarClock className="w-4 h-4" /> Đã đến ngày thi
              </div>
            )}
          </div>

          {/* 3-Subject Interactive Progress Bars */}
          <div className="space-y-2.5">
            {rows.map((row) => {
              const pct =
                row.current !== null
                  ? Math.min(100, (row.current / Math.max(0.5, row.target)) * 100)
                  : 0;
              const gap = row.current !== null ? row.target - row.current : null;
              return (
                <button
                  key={row.key}
                  type="button"
                  onClick={() => onNavigateSubject?.(row.key)}
                  className="w-full text-left group rounded-xl px-3 py-2 -mx-1 hover:bg-[#F4F6FB]/90 transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-semibold text-[#141418] inline-flex items-center gap-1.5">
                      {row.label}
                      <span className="text-[11px] font-medium text-[#3E76E8] opacity-0 group-hover:opacity-100 transition-opacity">
                        Luyện ngay →
                      </span>
                    </span>
                    <span className="font-mono tabular-nums text-[#52525E] whitespace-nowrap">
                      <strong className="text-[#141418]">
                        {row.current !== null ? row.current.toFixed(2) : '—'}
                      </strong>{' '}
                      / {row.target.toFixed(2)}
                      {gap !== null && (
                        <span
                          className={`ml-2 font-sans font-semibold ${
                            gap <= 0 ? 'text-[#3F7D20]' : 'text-[#EF3D8B]'
                          }`}
                        >
                          {gap <= 0 ? 'Đạt' : `-${gap.toFixed(2)}`}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#E6E9F2]/75 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: row.barColor,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Total Summary */}
          <div className="pt-3 border-t border-[#EEF1F7] flex flex-wrap items-baseline justify-between gap-2 text-xs">
            <span className="text-[#52525E]">
              {totalCurrent !== null ? (
                <>
                  Hiện tại:{' '}
                  <strong className="font-mono tabular-nums text-[#141418]">
                    {totalCurrent.toFixed(2)} / 30
                  </strong>{' '}
                  {totalCurrent >= totalTarget ? (
                    <span className="text-[#3F7D20] font-semibold">· Đã vượt mục tiêu</span>
                  ) : (
                    <span className="text-[#EF3D8B] font-semibold">
                      · Cần tăng {(totalTarget - totalCurrent).toFixed(2)}đ
                    </span>
                  )}
                </>
              ) : (
                'Nhấn vào từng môn để bắt đầu làm bài và cập nhật điểm.'
              )}
            </span>
            <span className="font-mono tabular-nums text-[15px] font-bold text-[#141418]">
              {totalTarget.toFixed(2)}
              <span className="text-xs font-normal text-[#52525E]"> / 30</span>
            </span>
          </div>
        </div>
      </div>

      {/* Inline Editor Drawer (Only visible when editing) */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="soft-sheet bg-[#FFFEF3] border border-[#F2E8B6] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-[#52525E] mb-1.5">
              Trường mục tiêu (chọn hoặc tự nhập)
            </label>
            <input
              list="danang-schools-list"
              value={draft.targetSchool}
              onChange={(e) => setDraft({ ...draft, targetSchool: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E6E9F2] bg-white text-sm text-[#141418] focus:outline-none focus:border-[#3E76E8]"
            />
            <datalist id="danang-schools-list">
              {DEFAULT_SCHOOLS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#52525E] mb-1.5">
              Ngày thi dự kiến
            </label>
            <input
              type="date"
              value={draft.examDate}
              onChange={(e) => setDraft({ ...draft, examDate: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E6E9F2] bg-white text-sm font-mono tabular-nums text-[#141418] focus:outline-none focus:border-[#3E76E8]"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-[#52525E] mb-1">
                {SUBJECT_META.toan.short}
              </label>
              <input
                type="number"
                step={0.25}
                min={0}
                max={10}
                value={draft.targetToan}
                onChange={(e) => setDraft({ ...draft, targetToan: Number(e.target.value) })}
                className="w-full px-2 py-2 rounded-xl border border-[#E6E9F2] bg-white text-xs font-mono tabular-nums text-center"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#52525E] mb-1">
                {SUBJECT_META.van.short}
              </label>
              <input
                type="number"
                step={0.25}
                min={0}
                max={10}
                value={draft.targetVan}
                onChange={(e) => setDraft({ ...draft, targetVan: Number(e.target.value) })}
                className="w-full px-2 py-2 rounded-xl border border-[#E6E9F2] bg-white text-xs font-mono tabular-nums text-center"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#52525E] mb-1">
                {SUBJECT_META.anh.short}
              </label>
              <input
                type="number"
                step={0.25}
                min={0}
                max={10}
                value={draft.targetAnh}
                onChange={(e) => setDraft({ ...draft, targetAnh: Number(e.target.value) })}
                className="w-full px-2 py-2 rounded-xl border border-[#E6E9F2] bg-white text-xs font-mono tabular-nums text-center"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-astra-gloss py-2.5 px-4 rounded-xl text-sm font-semibold whitespace-nowrap disabled:opacity-60"
          >
            {saving ? 'Đang lưu...' : 'Lưu mục tiêu'}
          </button>
        </form>
      )}
    </section>
  );
}
