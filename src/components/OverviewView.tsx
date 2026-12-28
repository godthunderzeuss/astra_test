import { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ArrowRight, Flame, BookOpen, CheckCircle2, ClipboardCheck } from 'lucide-react';
import {
  type Assignment,
  type Attempt,
  type NavTab,
  type Subject,
  type UserProfile,
  DIFFICULTY_LABEL,
  STATUS_LABEL,
  SUBJECT_META,
} from '../types';
import { HERO_IMAGE } from '../data/seedContent';

interface OverviewViewProps {
  profile: UserProfile | null;
  assignments: Assignment[];
  attempts: Attempt[];
  samplesCount: number;
  onStartAssignment: (assignment: Assignment) => void;
  onNavigate: (tab: NavTab, subject?: Subject) => void;
  onOpenAuth: () => void;
}

export function OverviewView({
  profile,
  assignments,
  attempts,
  samplesCount,
  onStartAssignment,
  onNavigate,
  onOpenAuth,
}: OverviewViewProps) {
  const [chartSubject, setChartSubject] = useState<'all' | Subject>('all');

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

  const avgScore =
    filteredScored.length > 0
      ? (
          filteredScored.reduce((sum, item) => sum + item.score, 0) / filteredScored.length
        ).toFixed(2)
      : '—';

  const dailyPicks = (['toan', 'van', 'anh'] as Subject[]).map(
    (subj) => assignments.find((a) => a.subject === subj) ?? null,
  );

  return (
    <div className="space-y-10">
      {/* Hero section — bright, balanced 2-column split matching friendly dashboard aesthetic */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-[#FFFEF3] border border-[#F2E8B6] rounded-3xl p-7 sm:p-9 flex flex-col justify-between">
          <div>
            <p className="text-sm font-medium text-[#52525E] mb-3">
              Ôn thi vào lớp 10 Đà Nẵng · Toán · Ngữ văn · Tiếng Anh
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#141418] leading-[1.15] mb-4 max-w-xl">
              Tự tư duy trước khi mở gợi ý, nắm chắc từng dạng bài.
            </h1>
            <p className="text-[15px] text-[#52525E] leading-relaxed max-w-lg mb-7">
              {isTeacher
                ? 'Không gian giáo viên giúp bạn đăng đề kèm thời gian chờ gợi ý, tự động chia đoạn bài mẫu và chấm điểm song song cùng AI.'
                : 'Luyện tập theo đúng cấu trúc đề tuyển sinh Đà Nẵng, học cách nghĩ từng bước, luyện lại từ vựng sau đề Tiếng Anh và in sổ tay gọn gàng.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#EF3D8B] text-white text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              {isTeacher ? 'Mở kho đề & chấm bài' : 'Bắt đầu luyện đề hôm nay'}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="px-5 py-3 rounded-xl bg-white border border-[#E6E8EE] text-[#141418] text-sm font-semibold hover:bg-[#E0E8FA]/50 transition-colors whitespace-nowrap"
            >
              Xem lộ trình dạng bài
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#E6E8EE] bg-[#E8F7D0] relative min-h-[240px]">
          <img
            src={HERO_IMAGE}
            alt="Góc học tập sáng sủa với vở, bút và thẻ từ vựng của astra"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Teacher quick summary strip OR Student KPI row */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {isTeacher ? (
          <>
            <div className="bg-[#E0E8FA] border border-[#C7D6F5] rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#141418] mb-2">
                <span>Đề luyện tập hiện có</span>
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="text-3xl font-bold font-mono tabular-nums text-[#141418]">
                {assignments.length}
              </div>
              <div className="text-xs text-[#52525E] mt-1">
                Có thể chỉnh thời gian khóa gợi ý từng đề
              </div>
            </div>

            <div className="bg-[#FFFEF3] border border-[#F2E8B6] rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#141418] mb-2">
                <span>Bài mẫu đã chia đoạn</span>
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="text-3xl font-bold font-mono tabular-nums text-[#141418]">
                {samplesCount}
              </div>
              <div className="text-xs text-[#52525E] mt-1">
                Tự động tách bước và phân tích ý ăn điểm
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="text-left bg-[#FFF0F6] border border-[#F7C7DC] rounded-2xl p-5 hover:border-[#EF3D8B] transition-colors"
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
          </>
        ) : (
          <>
            <div className="bg-[#FFFEF3] border border-[#F2E8B6] rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#141418] mb-2">
                <span>Chuỗi ngày luyện tập</span>
                <Flame className="w-4 h-4 text-[#EF3D8B]" />
              </div>
              <div className="text-3xl font-bold font-mono tabular-nums text-[#141418]">
                {profile?.streakCount ?? 0} <span className="text-base font-sans font-medium">ngày</span>
              </div>
              <div className="text-xs text-[#52525E] mt-1">
                {profile ? 'Đã đồng bộ trên đám mây' : 'Đăng nhập để giữ chuỗi học'}
              </div>
            </div>

            <div className="bg-[#E8F7D0] border border-[#C9E6A4] rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#141418] mb-2">
                <span>Bài đã nộp & lưu</span>
                <CheckCircle2 className="w-4 h-4 text-[#141418]" />
              </div>
              <div className="text-3xl font-bold font-mono tabular-nums text-[#141418]">
                {studentAttempts.length}
              </div>
              <div className="text-xs text-[#52525E] mt-1">
                {profile?.targetSchool || 'Mục tiêu vào lớp 10 Đà Nẵng'}
              </div>
            </div>

            <div className="bg-[#E0E8FA] border border-[#C7D6F5] rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#141418] mb-2">
                <span>Điểm trung bình (thang 10)</span>
                <BookOpen className="w-4 h-4 text-[#141418]" />
              </div>
              <div className="text-3xl font-bold font-mono tabular-nums text-[#141418]">
                {avgScore}
              </div>
              <div className="text-xs text-[#52525E] mt-1">
                Tính từ điểm giáo viên / điểm AI tham khảo
              </div>
            </div>
          </>
        )}
      </section>

      {/* 3 Subject Cards */}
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
                className="rounded-2xl border overflow-hidden flex flex-col"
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
                      className="flex-1 py-2.5 px-3 rounded-xl bg-white border border-black/10 text-xs font-semibold text-[#141418] hover:border-[#141418] transition-colors whitespace-nowrap"
                    >
                      Làm bài gợi ý
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('learn', subj)}
                      className="py-2.5 px-3 rounded-xl bg-[#141418] text-white text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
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

      {/* Score Progression Chart + Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E6E8EE] rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-bold text-[#141418]">Biểu đồ điểm số</h2>
              <p className="text-xs text-[#52525E]">Thang điểm 10,0 qua các lần nộp gần đây</p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F4F5F8]">
              {(['all', 'toan', 'van', 'anh'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setChartSubject(key)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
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
            <div className="h-[220px] rounded-xl bg-[#FFFEF3] border border-dashed border-[#E6D99C] flex flex-col items-center justify-center p-6 text-center">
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
                  className="px-4 py-2 rounded-xl bg-[#FFE26F] text-[#141418] text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  Đăng nhập ngay
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('practice')}
                  className="px-4 py-2 rounded-xl bg-[#61D0FF] text-[#141418] text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  Tới mục Luyện đề
                </button>
              )}
            </div>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredScored} margin={{ top: 8, right: 16, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E8EE" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#52525E' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 12, fill: '#52525E' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value: unknown) => [`${value} / 10`, 'Điểm']}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E6E8EE',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#EF3D8B"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#FFE26F', stroke: '#141418', strokeWidth: 1.5 }}
                    activeDot={{ r: 7, fill: '#EF3D8B' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E6E8EE] rounded-2xl p-6">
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
                    className="w-full py-3 text-left hover:bg-[#FFFEF3] -mx-2 px-2 rounded-lg transition-colors flex items-center justify-between gap-3"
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
                    className="w-full py-3 text-left hover:bg-[#FFFEF3] -mx-2 px-2 rounded-lg transition-colors flex items-center justify-between gap-3"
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
