import { aiFetch } from '../lib/aiFetch';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Lock,
  Unlock,
  Clock,
  Send,
  Plus,
  CheckCircle2,
  Lightbulb,
  BookMarked,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  type AiGradeResult,
  type Assignment,
  type Attempt,
  type Difficulty,
  type EnglishPracticeItem,
  type Subject,
  type UserProfile,
  DIFFICULTY_LABEL,
  STATUS_LABEL,
  SUBJECT_META,
} from '../types';
import { SUBJECT_FILTERS } from '../data/seedContent';

interface PracticeViewProps {
  profile: UserProfile | null;
  initialSubject: 'all' | Subject;
  selectedAssignment: Assignment | null;
  onSelectAssignment: (assignment: Assignment | null) => void;
  assignments: Assignment[];
  attempts: Attempt[];
  onCreateAssignment: (
    data: Omit<Assignment, 'id' | 'authorId' | 'authorName' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onSubmitAttempt: (payload: {
    assignment: Assignment;
    approach: string;
    outline: string;
    answerText: string;
    durationSec: number;
    aiResult?: AiGradeResult | null;
  }) => Promise<string | null>;
  onUpdateAttemptAiGrade: (attemptId: string, aiResult: AiGradeResult) => Promise<void>;
  onTeacherGrade: (attemptId: string, score: number, comment: string) => Promise<void>;
  onSaveToNotebook: (entry: {
    subject: Subject;
    category: string;
    title: string;
    content: string;
    example?: string;
    sourceRef?: string;
  }) => Promise<void>;
  onLoadSecretAnswerKey: (assignmentId: string) => Promise<string | null>;
  onOpenAuth: () => void;
  onGoToEnglishPractice: () => void;
}

type PracticeSubMode = 'list' | 'create' | 'gradeQueue';

function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function PracticeView({
  profile,
  initialSubject,
  selectedAssignment,
  onSelectAssignment,
  assignments,
  attempts,
  onCreateAssignment,
  onSubmitAttempt,
  onUpdateAttemptAiGrade,
  onTeacherGrade,
  onSaveToNotebook,
  onLoadSecretAnswerKey,
  onOpenAuth,
  onGoToEnglishPractice,
}: PracticeViewProps) {
  const isTeacher = profile?.role === 'teacher';
  const [filterSubject, setFilterSubject] = useState<'all' | Subject>(initialSubject);
  const [subMode, setSubMode] = useState<PracticeSubMode>('list');

  // Student workspace state
  const [approach, setApproach] = useState('');
  const [outline, setOutline] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [revealedHints, setRevealedHints] = useState(0);
  const [aiHintText, setAiHintText] = useState<string | null>(null);
  const [aiHintLoading, setAiHintLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [grading, setGrading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeAttemptId, setActiveAttemptId] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiGradeResult | null>(null);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [teacherAnswerKey, setTeacherAnswerKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Teacher create assignment form state
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState<Subject>('toan');
  const [newCategory, setNewCategory] = useState('Phương trình & Vi-ét');
  const [newDifficulty, setNewDifficulty] = useState<Difficulty>('kha');
  const [newPrompt, setNewPrompt] = useState('');
  const [newRubric, setNewRubric] = useState('');
  const [newAnswerKey, setNewAnswerKey] = useState('');
  const [newHintDelay, setNewHintDelay] = useState(2);
  const [newDuration, setNewDuration] = useState(30);
  const [newHintsRaw, setNewHintsRaw] = useState('');
  const [newVocabRaw, setNewVocabRaw] = useState('');
  const [createBusy, setCreateBusy] = useState(false);
  const [createMsg, setCreateMsg] = useState<string | null>(null);

  // Teacher grading queue state
  const [gradingTarget, setGradingTarget] = useState<Attempt | null>(null);
  const [tScore, setTScore] = useState<string>('');
  const [tComment, setTComment] = useState<string>('');
  const [tSaving, setTSaving] = useState(false);

  // Reset workspace when switching assignment
  useEffect(() => {
    setApproach('');
    setOutline('');
    setAnswerText('');
    setElapsedSec(0);
    setRevealedHints(0);
    setAiHintText(null);
    setAiError(null);
    setAiResult(null);
    setActiveAttemptId(null);
    setShowAnswerKey(false);
    setTeacherAnswerKey(null);
    setNotice(null);
  }, [selectedAssignment?.id]);

  // Teachers fetch isolated answer key from /assignments/{id}/answerKeys/main
  useEffect(() => {
    if (!selectedAssignment || !isTeacher || selectedAssignment.isBuiltin) return;
    let active = true;
    void onLoadSecretAnswerKey(selectedAssignment.id).then((key) => {
      if (active) setTeacherAnswerKey(key);
    });
    return () => {
      active = false;
    };
  }, [selectedAssignment, isTeacher, onLoadSecretAnswerKey]);

  // Live thinking timer when working on an assignment
  useEffect(() => {
    if (!selectedAssignment) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [selectedAssignment]);

  const hintLockSeconds = (selectedAssignment?.hintDelayMinutes ?? 0) * 60;
  const remainingLockSec = Math.max(0, hintLockSeconds - elapsedSec);
  const hintsUnlocked = isTeacher || remainingLockSec === 0;

  const filteredAssignments = assignments.filter((a) =>
    filterSubject === 'all' ? true : a.subject === filterSubject,
  );

  const handleRequestAiHint = async () => {
    if (!selectedAssignment || !hintsUnlocked) return;
    if (!profile) {
      onOpenAuth();
      return;
    }
    setAiHintLoading(true);
    setAiError(null);
    try {
      const res = await aiFetch('/api/ai/hint', {
        subject: selectedAssignment.subject,
        category: selectedAssignment.category,
        promptText: selectedAssignment.promptText,
        studentDraft: `${approach}\n${outline}\n${answerText}`.trim(),
        hintStep: revealedHints + 1,
      });
      const data = (await res.json()) as { hint?: string; message?: string };
      if (!res.ok) {
        setAiError(data.message || 'Không lấy được gợi ý AI.');
        return;
      }
      setAiHintText(data.hint || 'Hãy thử xác định dữ kiện trọng tâm trước nhé.');
    } catch {
      setAiError('Không kết nối được tới máy chủ AI. Hãy kiểm tra lại.');
    } finally {
      setAiHintLoading(false);
    }
  };

  const handleSaveSubmissionOnly = async () => {
    if (!selectedAssignment) return;
    if (!answerText.trim()) {
      setAiError('Bạn hãy viết bài làm trước khi nộp nhé.');
      return;
    }
    if (!profile) {
      onOpenAuth();
      return;
    }
    setSubmitting(true);
    setAiError(null);
    setNotice(null);
    try {
      const id = await onSubmitAttempt({
        assignment: selectedAssignment,
        approach,
        outline,
        answerText,
        durationSec: elapsedSec,
        aiResult,
      });
      if (id) setActiveAttemptId(id);
      setNotice('Đã lưu bài nộp lên đám mây. Giáo viên có thể xem và chấm điểm.');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Không thể lưu bài nộp.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGradeWithAi = async () => {
    if (!selectedAssignment) return;
    if (!profile) {
      onOpenAuth();
      return;
    }
    if (!answerText.trim()) {
      setAiError('Hãy nhập bài làm ở Bước 3 trước khi nhấn chấm bằng AI.');
      return;
    }
    setGrading(true);
    setAiError(null);
    setNotice(null);
    try {
      const res = await aiFetch('/api/ai/grade', {
        subject: selectedAssignment.subject,
        category: selectedAssignment.category,
        promptText: selectedAssignment.promptText,
        rubricText: selectedAssignment.rubricText,
        answerKey: selectedAssignment.answerKey,
        outline,
        studentAnswer: answerText,
      });
      const data = (await res.json()) as AiGradeResult & { message?: string };
      if (!res.ok) {
        setAiError(data.message || 'Không chấm được bài bằng AI.');
        return;
      }
      setAiResult(data);

      // Auto-sync to Firestore if signed in (respects one-time submitted -> ai_graded rule)
      if (profile) {
        const existingAttempt = activeAttemptId
          ? attempts.find((a) => a.id === activeAttemptId)
          : undefined;
        if (activeAttemptId && existingAttempt?.status === 'submitted') {
          await onUpdateAttemptAiGrade(activeAttemptId, data);
        } else {
          const newId = await onSubmitAttempt({
            assignment: selectedAssignment,
            approach,
            outline,
            answerText,
            durationSec: elapsedSec,
            aiResult: data,
          });
          if (newId) setActiveAttemptId(newId);
        }
        setNotice('AI đã chấm tham khảo và đồng bộ kết quả lên lịch sử học của bạn.');
      } else {
        setNotice('AI đã chấm tham khảo. Đăng nhập Google để lưu điểm này vào lịch sử.');
      }
    } catch {
      setAiError('Không kết nối được tới máy chủ AI. Bài làm của bạn vẫn được giữ nguyên.');
    } finally {
      setGrading(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) {
      onOpenAuth();
      return;
    }
    setCreateBusy(true);
    setCreateMsg(null);
    try {
      const hintSteps = newHintsRaw
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 8);

      const englishPractice: EnglishPracticeItem[] =
        newSubject === 'anh'
          ? newVocabRaw
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
              .slice(0, 12)
              .map((line) => {
                const [term = '', meaning = '', example = '', structureNote = ''] = line
                  .split('|')
                  .map((p) => p.trim());
                return {
                  term: term || line,
                  meaning: meaning || 'Xem lại nghĩa trong đề chữa',
                  example: example || '',
                  structureNote: structureNote || 'Ghi chú cấu trúc từ giáo viên',
                };
              })
          : [];

      await onCreateAssignment({
        title: newTitle.trim(),
        subject: newSubject,
        category: newCategory.trim() || SUBJECT_META[newSubject].label,
        difficulty: newDifficulty,
        promptText: newPrompt.trim(),
        rubricText: newRubric.trim(),
        answerKey: newAnswerKey.trim(),
        hintDelayMinutes: Math.max(0, Math.min(60, Number(newHintDelay) || 0)),
        durationMinutes: Math.max(5, Math.min(180, Number(newDuration) || 30)),
        hintSteps,
        englishPractice,
      });

      setNewTitle('');
      setNewPrompt('');
      setNewRubric('');
      setNewAnswerKey('');
      setNewHintsRaw('');
      setNewVocabRaw('');
      setCreateMsg('Đã đăng đề mới thành công! Học sinh đã có thể luyện tập ngay.');
    } catch (err) {
      setCreateMsg(err instanceof Error ? err.message : 'Lỗi khi đăng đề.');
    } finally {
      setCreateBusy(false);
    }
  };

  const handleSaveTeacherGrade = async () => {
    if (!gradingTarget) return;
    const numericScore = Number(tScore);
    if (Number.isNaN(numericScore) || numericScore < 0 || numericScore > 10) {
      setNotice('Điểm giáo viên phải nằm trong khoảng từ 0 đến 10.');
      return;
    }
    setTSaving(true);
    try {
      await onTeacherGrade(gradingTarget.id, Math.round(numericScore * 4) / 4, tComment.trim());
      setGradingTarget(null);
      setTScore('');
      setTComment('');
      setNotice('Đã trả điểm và nhận xét chính thức cho học sinh.');
    } finally {
      setTSaving(false);
    }
  };

  // --- Student 2-column guided workspace ---
  if (selectedAssignment) {
    const meta = SUBJECT_META[selectedAssignment.subject];
    const teacherHints = selectedAssignment.hintSteps ?? [];

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectAssignment(null)}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#52525E] hover:text-[#141418] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Quay lại kho đề
          </button>

          <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-[#141418] bg-[#FFFEF3] border border-[#F2E8B6] px-3.5 py-2 rounded-xl">
            <Clock className="w-3.5 h-3.5" />
            <span>Thời gian làm: {formatTimer(elapsedSec)}</span>
            <span className="text-[#52525E]">/ {selectedAssignment.durationMinutes} phút</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Prompt + 3 Thinking Stages */}
          <div className="lg:col-span-8 space-y-5">
            <div
              style={{ backgroundColor: meta.bg, borderColor: meta.border }}
              className="rounded-2xl border p-6"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525E] mb-2">
                <span>{meta.label}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedAssignment.category}</span>
                <span aria-hidden="true">·</span>
                <span>{DIFFICULTY_LABEL[selectedAssignment.difficulty]}</span>
                <span aria-hidden="true">·</span>
                <span>GV: {selectedAssignment.authorName}</span>
              </div>
              <h1 className="text-2xl font-bold text-[#141418] mb-3">
                {selectedAssignment.title}
              </h1>
              <div className="bg-white/90 rounded-xl border border-black/5 p-4 text-[15px] leading-relaxed text-[#141418] whitespace-pre-line">
                {selectedAssignment.promptText}
              </div>
            </div>

            {/* Stage 1 */}
            <div className="bg-white border border-[#E6E8EE] rounded-2xl p-5">
              <label
                htmlFor="stage-approach"
                className="block text-sm font-bold text-[#141418] mb-1"
              >
                01. Tự tư duy & xác định hướng làm
              </label>
              <p className="text-xs text-[#52525E] mb-3">
                {selectedAssignment.subject === 'toan'
                  ? 'Ghi nhanh dạng toán, điều kiện xác định và công thức bạn nghĩ sẽ dùng.'
                  : selectedAssignment.subject === 'van'
                    ? 'Xác định yêu cầu trọng tâm, phương thức biểu đạt hoặc luận điểm chính.'
                    : 'Xác định thì, cấu trúc câu hoặc từ khóa cần tìm trong câu hỏi.'}
              </p>
              <textarea
                id="stage-approach"
                rows={2}
                value={approach}
                onChange={(e) => setApproach(e.target.value)}
                placeholder="Viết suy nghĩ đầu tiên của bạn trước khi xem gợi ý..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm text-[#141418] focus:outline-none focus:border-[#EF3D8B] resize-y"
              />
            </div>

            {/* Stage 2 */}
            <div className="bg-white border border-[#E6E8EE] rounded-2xl p-5">
              <label
                htmlFor="stage-outline"
                className="block text-sm font-bold text-[#141418] mb-1"
              >
                02. Lập dàn ý / Các bước trung gian
              </label>
              <p className="text-xs text-[#52525E] mb-3">
                Chia nhỏ bài thành từng bước biến đổi, các ý triển khai đoạn văn hoặc bản nháp câu trả lời.
              </p>
              <textarea
                id="stage-outline"
                rows={3}
                value={outline}
                onChange={(e) => setOutline(e.target.value)}
                placeholder="Bước 1: ...&#10;Bước 2: ..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm text-[#141418] focus:outline-none focus:border-[#EF3D8B] resize-y"
              />
            </div>

            {/* Stage 3 */}
            <div className="bg-white border border-[#E6E8EE] rounded-2xl p-5">
              <label
                htmlFor="stage-answer"
                className="block text-sm font-bold text-[#141418] mb-1"
              >
                03. Bài làm hoàn chỉnh & nộp chấm
              </label>
              <p className="text-xs text-[#52525E] mb-3">
                Trình bày đầy đủ để AI chấm tham khảo theo thang 10 và gửi giáo viên chấm chính thức.
              </p>
              <textarea
                id="stage-answer"
                rows={7}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Nhập bài làm hoàn chỉnh của bạn tại đây..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm leading-relaxed text-[#141418] focus:outline-none focus:border-[#EF3D8B] resize-y mb-4"
              />

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={grading}
                  onClick={handleGradeWithAi}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EF3D8B] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {grading ? 'AI đang chấm...' : 'Chấm tham khảo bằng AI'}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSaveSubmissionOnly}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141418] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Đang gửi...' : 'Nộp cho giáo viên chấm'}
                </button>
              </div>

              {aiError && (
                <div className="mt-4 flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FFF0F6] border border-[#EF3D8B]/30 text-xs text-[#141418]">
                  <AlertCircle className="w-4 h-4 text-[#EF3D8B] shrink-0 mt-0.5" />
                  <span>{aiError}</span>
                </div>
              )}

              {notice && (
                <div className="mt-4 p-3.5 rounded-xl bg-[#E8F7D0] border border-[#C9E6A4] text-xs font-medium text-[#141418]">
                  {notice}
                </div>
              )}
            </div>

            {/* AI Grade Result Card */}
            {aiResult && (
              <div className="bg-[#FFFEF3] border border-[#F2E8B6] rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#52525E]">Nhận xét tham khảo từ AI · Giáo viên có thể chấm lại</p>
                    <h2 className="text-xl font-bold text-[#141418]">Kết quả đánh giá bài làm</h2>
                  </div>
                  <div className="bg-[#FFE26F] text-[#141418] px-4 py-2 rounded-xl font-mono tabular-nums text-2xl font-bold">
                    {aiResult.score.toFixed(2)} / 10
                  </div>
                </div>

                <p className="text-sm text-[#141418] leading-relaxed">{aiResult.summary}</p>

                {aiResult.criteria.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {aiResult.criteria.map((c, idx) => (
                      <div key={idx} className="bg-white rounded-xl border border-[#E6E8EE] p-3.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#141418] mb-1">
                          <span>{c.name}</span>
                          <span className="font-mono tabular-nums">
                            {c.score}/{c.maxScore}
                          </span>
                        </div>
                        <p className="text-xs text-[#52525E]">{c.note}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="bg-[#E8F7D0]/60 rounded-xl p-4">
                    <div className="text-xs font-bold text-[#141418] mb-1">Điểm làm tốt</div>
                    <p className="text-xs text-[#141418]/90 leading-relaxed whitespace-pre-line">
                      {aiResult.strengths}
                    </p>
                  </div>
                  <div className="bg-[#FFF0F6] rounded-xl p-4">
                    <div className="text-xs font-bold text-[#141418] mb-1">Lỗi cần khắc phục</div>
                    <p className="text-xs text-[#141418]/90 leading-relaxed whitespace-pre-line">
                      {aiResult.mistakes}
                    </p>
                  </div>
                </div>

                {aiResult.improved && (
                  <div className="bg-white rounded-xl border border-[#E6E8EE] p-4">
                    <div className="text-xs font-bold text-[#141418] mb-1">
                      Gợi ý trình bày / viết lại tốt hơn
                    </div>
                    <p className="text-xs text-[#141418]/90 leading-relaxed whitespace-pre-line">
                      {aiResult.improved}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Post-exam English Vocab & Structure Practice Callout */}
            {selectedAssignment.subject === 'anh' &&
              (selectedAssignment.englishPractice?.length ?? 0) > 0 && (
                <div className="bg-[#E8F7D0] border border-[#C9E6A4] rounded-2xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-[#141418]">
                        Vocab & cấu trúc mới rút ra từ đề này
                      </h3>
                      <p className="text-xs text-[#52525E]">
                        Sau khi chữa đề xong, hãy luyện lại để nhớ chắc từ và cấu trúc.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onGoToEnglishPractice}
                      className="px-4 py-2 rounded-xl bg-[#141418] text-white text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                    >
                      Mở chế độ Practice
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedAssignment.englishPractice?.map((item, i) => (
                      <div key={i} className="bg-white rounded-xl border border-black/5 p-3.5">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className="text-sm font-bold text-[#141418]">{item.term}</span>
                          <button
                            type="button"
                            onClick={() =>
                              onSaveToNotebook({
                                subject: 'anh',
                                category: 'Từ vựng sau đề',
                                title: item.term,
                                content: `${item.meaning}\nLưu ý: ${item.structureNote}`,
                                example: item.example,
                                sourceRef: selectedAssignment.title,
                              })
                            }
                            aria-label={`Lưu ${item.term} vào sổ tay`}
                            className="p-1 text-[#52525E] hover:text-[#EF3D8B] transition-colors"
                          >
                            <BookMarked className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-[#52525E] mb-1">{item.meaning}</p>
                        <p className="text-xs text-[#141418]/80 italic">{item.example}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>

          {/* RIGHT COLUMN: Think-First Gate + Progressive Hints + Answer Key */}
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
            <div
              className={`rounded-2xl border p-5 ${
                hintsUnlocked
                  ? 'bg-[#E0E8FA] border-[#C7D6F5]'
                  : 'bg-[#FFFEF3] border-[#F2E8B6]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-sm font-bold text-[#141418] flex items-center gap-2">
                  {hintsUnlocked ? (
                    <>
                      <Unlock className="w-4 h-4 text-[#141418]" /> Gợi ý đã mở khóa
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-[#EF3D8B]" /> Tư duy trước khi xem gợi ý
                    </>
                  )}
                </span>
              </div>

              {!hintsUnlocked ? (
                <div className="space-y-3">
                  <p className="text-xs text-[#52525E] leading-relaxed">
                    Giáo viên đặt thời gian chờ{' '}
                    <span className="font-semibold text-[#141418]">
                      {selectedAssignment.hintDelayMinutes} phút
                    </span>{' '}
                    để bạn tự đọc đề và suy nghĩ bước đầu trước khi mở gợi ý.
                  </p>
                  <div className="bg-white rounded-xl border border-[#F2E8B6] p-4 text-center">
                    <div className="text-xs text-[#52525E] mb-1">Mở khóa gợi ý sau</div>
                    <div className="text-3xl font-bold font-mono tabular-nums text-[#141418]">
                      {formatTimer(remainingLockSec)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {isTeacher && remainingLockSec > 0 && (
                    <p className="text-xs text-[#52525E]">
                      Đang ở chế độ Giáo viên nên bạn xem được gợi ý ngay (Học sinh cần chờ{' '}
                      {selectedAssignment.hintDelayMinutes} phút).
                    </p>
                  )}

                  {teacherHints.slice(0, revealedHints).map((hint, idx) => (
                    <div key={idx} className="bg-white rounded-xl border border-black/5 p-3">
                      <div className="text-xs font-bold text-[#141418] mb-0.5">
                        Gợi ý {idx + 1}
                      </div>
                      <p className="text-xs text-[#141418]/90 leading-relaxed">{hint}</p>
                    </div>
                  ))}

                  <div className="flex flex-col gap-2">
                    {revealedHints < teacherHints.length && (
                      <button
                        type="button"
                        onClick={() => setRevealedHints((n) => n + 1)}
                        className="w-full py-2.5 px-3 rounded-xl bg-white border border-black/10 text-xs font-semibold text-[#141418] hover:border-[#141418] transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        Mở gợi ý từ giáo viên ({revealedHints}/{teacherHints.length})
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={aiHintLoading}
                      onClick={handleRequestAiHint}
                      className="w-full py-2.5 px-3 rounded-xl bg-[#61D0FF] text-[#141418] text-xs font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
                    >
                      {aiHintLoading ? 'AI đang soạn gợi ý...' : 'Xin gợi ý theo bài nháp (AI)'}
                    </button>
                  </div>

                  {aiHintText && (
                    <div className="bg-white rounded-xl border border-[#61D0FF] p-3.5">
                      <div className="text-xs font-bold text-[#141418] mb-1">Gợi ý AI</div>
                      <p className="text-xs text-[#141418]/90 leading-relaxed whitespace-pre-line">
                        {aiHintText}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {selectedAssignment.rubricText && (
              <div className="bg-white border border-[#E6E8EE] rounded-2xl p-5">
                <h3 className="text-sm font-bold text-[#141418] mb-2">Tiêu chí chấm điểm</h3>
                <p className="text-xs text-[#52525E] leading-relaxed whitespace-pre-line">
                  {selectedAssignment.rubricText}
                </p>
              </div>
            )}

            {(selectedAssignment.answerKey || teacherAnswerKey) &&
              (isTeacher || (selectedAssignment.isBuiltin && (aiResult || hintsUnlocked))) && (
                <div className="bg-white border border-[#E6E8EE] rounded-2xl p-5">
                  <button
                    type="button"
                    onClick={() => setShowAnswerKey((v) => !v)}
                    className="w-full flex items-center justify-between text-sm font-bold text-[#141418]"
                  >
                    <span>
                      {isTeacher && !selectedAssignment.isBuiltin
                        ? 'Đáp án gốc (chỉ Giáo viên)'
                        : 'Đáp án tham khảo'}
                    </span>
                    {showAnswerKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  {showAnswerKey && (
                    <p className="mt-3 pt-3 border-t border-[#F1F3F7] text-xs text-[#141418] leading-relaxed whitespace-pre-line">
                      {teacherAnswerKey ?? selectedAssignment.answerKey}
                    </p>
                  )}
                </div>
              )}
          </aside>
        </div>
      </div>
    );
  }

  // --- Assignment list / Teacher Upload / Teacher Grading Queue ---
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#141418]">Luyện đề theo dạng bài</h1>
          <p className="text-sm text-[#52525E] mt-1">
            Mỗi đề do giáo viên thiết lập thời gian tự tư duy trước khi học sinh mở gợi ý.
          </p>
        </div>

        {isTeacher && (
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F5F8]">
            <button
              type="button"
              onClick={() => setSubMode('list')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                subMode === 'list' ? 'bg-white text-[#141418] shadow-sm' : 'text-[#52525E]'
              }`}
            >
              Kho đề
            </button>
            <button
              type="button"
              onClick={() => setSubMode('create')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors inline-flex items-center gap-1 ${
                subMode === 'create' ? 'bg-[#EF3D8B] text-white' : 'text-[#52525E]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" /> Đăng đề mới
            </button>
            <button
              type="button"
              onClick={() => setSubMode('gradeQueue')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                subMode === 'gradeQueue' ? 'bg-white text-[#141418] shadow-sm' : 'text-[#52525E]'
              }`}
            >
              Chấm bài ({attempts.filter((a) => a.status !== 'teacher_graded').length})
            </button>
          </div>
        )}
      </div>

      {subMode === 'create' && isTeacher ? (
        <form
          onSubmit={handleCreateSubmit}
          className="bg-white border border-[#E6E8EE] rounded-2xl p-6 space-y-5 max-w-3xl"
        >
          <h2 className="text-lg font-bold text-[#141418]">Đăng đề luyện tập & cài đặt thời gian gợi ý</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#52525E] mb-1.5">
                Tiêu đề đề bài
              </label>
              <input
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ví dụ: Vi-ét chứa căn bậc hai mức khá"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm focus:outline-none focus:border-[#EF3D8B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#52525E] mb-1.5">Môn học</label>
              <select
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value as Subject)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm bg-white focus:outline-none focus:border-[#EF3D8B]"
              >
                <option value="toan">Toán</option>
                <option value="van">Ngữ văn</option>
                <option value="anh">Tiếng Anh</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#52525E] mb-1.5">Dạng bài</label>
              <input
                required
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Đọc hiểu / Vi-ét / Rewrite..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm focus:outline-none focus:border-[#EF3D8B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#52525E] mb-1.5">Mức độ</label>
              <select
                value={newDifficulty}
                onChange={(e) => setNewDifficulty(e.target.value as Difficulty)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm bg-white focus:outline-none focus:border-[#EF3D8B]"
              >
                <option value="co_ban">Cơ bản</option>
                <option value="kha">Khá</option>
                <option value="van_dung">Vận dụng</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#52525E] mb-1.5">
                  Khóa gợi ý (phút)
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={newHintDelay}
                  onChange={(e) => setNewHintDelay(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E6E8EE] text-sm font-mono tabular-nums focus:outline-none focus:border-[#EF3D8B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#52525E] mb-1.5">
                  Thời lượng (phút)
                </label>
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={newDuration}
                  onChange={(e) => setNewDuration(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E6E8EE] text-sm font-mono tabular-nums focus:outline-none focus:border-[#EF3D8B]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#52525E] mb-1.5">Nội dung đề bài</label>
            <textarea
              required
              rows={5}
              value={newPrompt}
              onChange={(e) => setNewPrompt(e.target.value)}
              placeholder="Nhập đầy đủ yêu cầu câu hỏi..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm focus:outline-none focus:border-[#EF3D8B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#52525E] mb-1.5">
                Barem chấm điểm (dùng cho AI & GV)
              </label>
              <textarea
                rows={3}
                value={newRubric}
                onChange={(e) => setNewRubric(e.target.value)}
                placeholder="Câu a: 1,0đ · Câu b: 1,5đ..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm focus:outline-none focus:border-[#EF3D8B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#52525E] mb-1.5">
                Đáp án tham khảo
              </label>
              <textarea
                rows={3}
                value={newAnswerKey}
                onChange={(e) => setNewAnswerKey(e.target.value)}
                placeholder="Ghi đáp án hoặc ý chính..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm focus:outline-none focus:border-[#EF3D8B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#52525E] mb-1.5">
              Các bước gợi ý mở dần (mỗi dòng 1 gợi ý)
            </label>
            <textarea
              rows={3}
              value={newHintsRaw}
              onChange={(e) => setNewHintsRaw(e.target.value)}
              placeholder="Bước 1: Kiểm tra điều kiện có nghiệm...&#10;Bước 2: Áp dụng Vi-ét..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm focus:outline-none focus:border-[#EF3D8B]"
            />
          </div>

          {newSubject === 'anh' && (
            <div className="bg-[#E8F7D0] border border-[#C9E6A4] rounded-xl p-4">
              <label className="block text-xs font-bold text-[#141418] mb-1">
                Vocab & cấu trúc mới để học sinh Practice sau đề (mỗi dòng 1 mục)
              </label>
              <p className="text-xs text-[#52525E] mb-2">
                Định dạng: <span className="font-mono">từ/cấu trúc | nghĩa | ví dụ | ghi chú</span>
              </p>
              <textarea
                rows={3}
                value={newVocabRaw}
                onChange={(e) => setNewVocabRaw(e.target.value)}
                placeholder="be keen on | yêu thích | She is keen on reading. | sau on dùng V-ing"
                className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-white text-sm focus:outline-none focus:border-[#141418]"
              />
            </div>
          )}

          {createMsg && (
            <div className="p-3 rounded-xl bg-[#FFFEF3] border border-[#F2E8B6] text-xs font-medium text-[#141418]">
              {createMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={createBusy}
            className="px-6 py-3 rounded-xl bg-[#EF3D8B] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
          >
            {createBusy ? 'Đang đăng đề...' : 'Xuất bản đề luyện tập'}
          </button>
        </form>
      ) : subMode === 'gradeQueue' && isTeacher ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-[#E6E8EE] rounded-2xl divide-y divide-[#F1F3F7]">
            {attempts.length === 0 ? (
              <p className="p-6 text-sm text-[#52525E] text-center">Chưa có bài nộp nào.</p>
            ) : (
              attempts.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    setGradingTarget(a);
                    setTScore(String(a.teacherScore ?? ''));
                    setTComment(a.teacherComment ?? '');
                  }}
                  className={`w-full text-left p-4 transition-colors ${
                    gradingTarget?.id === a.id ? 'bg-[#E0E8FA]' : 'hover:bg-[#FFFEF3]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-bold text-[#141418] truncate">
                      {a.studentName}
                    </span>
                    <span className="font-mono tabular-nums text-xs font-bold text-[#141418]">
                      {a.teacherScore ?? a.aiScore ?? '—'} /{' '}
                      {a.teacherScore == null && a.aiSummary?.startsWith('[NLXH · Thang 4,0]')
                        ? '4'
                        : '10'}
                      {a.teacherScore == null && a.aiScore != null && ' (AI)'}
                    </span>
                  </div>
                  <div className="text-xs text-[#52525E] truncate">{a.assignmentTitle}</div>
                  <div className="text-xs text-[#52525E] mt-0.5">
                    {SUBJECT_META[a.subject].label} · {STATUS_LABEL[a.status]}
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E6E8EE] rounded-2xl p-6">
            {!gradingTarget ? (
              <p className="text-sm text-[#52525E] py-10 text-center">
                Chọn một bài nộp bên trái để xem chi tiết và chấm điểm chính thức.
              </p>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-[#52525E]">
                    {gradingTarget.studentName} · {SUBJECT_META[gradingTarget.subject].label} · Thời gian làm{' '}
                    {formatTimer(gradingTarget.durationSec)}
                  </p>
                  <h3 className="text-lg font-bold text-[#141418]">
                    {gradingTarget.assignmentTitle}
                  </h3>
                </div>

                {gradingTarget.outline && (
                  <div className="bg-[#FFFEF3] rounded-xl p-3.5 text-xs text-[#141418] whitespace-pre-line border border-[#F2E8B6]">
                    <div className="font-bold mb-1">Dàn ý / Bước trung gian:</div>
                    {gradingTarget.outline}
                  </div>
                )}

                <div className="bg-[#F9FAFB] rounded-xl p-4 text-sm text-[#141418] whitespace-pre-line border border-[#E6E8EE]">
                  {gradingTarget.answerText}
                </div>

                {gradingTarget.aiSummary && (
                  <div className="bg-[#E0E8FA]/60 rounded-xl p-3.5 text-xs text-[#141418]">
                    <div className="font-bold mb-0.5">
                      AI tham khảo: {gradingTarget.aiScore ?? '—'} /{' '}
                      {gradingTarget.aiSummary.startsWith('[NLXH · Thang 4,0]') ? '4' : '10'}
                    </div>
                    <p className="whitespace-pre-line">{gradingTarget.aiSummary}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#52525E] mb-1">
                      Điểm chính thức
                    </label>
                    <input
                      type="number"
                      step={0.25}
                      min={0}
                      max={10}
                      value={tScore}
                      onChange={(e) => setTScore(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#E6E8EE] text-sm font-mono tabular-nums focus:outline-none focus:border-[#EF3D8B]"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-[#52525E] mb-1">
                      Nhận xét của giáo viên
                    </label>
                    <input
                      value={tComment}
                      onChange={(e) => setTComment(e.target.value)}
                      placeholder="Ghi lời khen hoặc điểm học sinh cần sửa..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm focus:outline-none focus:border-[#EF3D8B]"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={tSaving}
                  onClick={handleSaveTeacherGrade}
                  className="px-5 py-2.5 rounded-xl bg-[#EF3D8B] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
                >
                  {tSaving ? 'Đang lưu điểm...' : 'Lưu điểm & trả bài'}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Subject Filter */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#F4F5F8] w-fit">
            {SUBJECT_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterSubject(f.id)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  filterSubject === f.id
                    ? 'bg-white text-[#141418] shadow-sm'
                    : 'text-[#52525E] hover:text-[#141418]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAssignments.map((item) => {
              const meta = SUBJECT_META[item.subject];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectAssignment(item)}
                  style={{ backgroundColor: meta.bg, borderColor: meta.border }}
                  className="text-left rounded-2xl border p-5 flex flex-col justify-between gap-4 hover:border-[#141418] transition-colors"
                >
                  <div>
                    <div className="text-xs text-[#52525E] mb-1.5">
                      {meta.label} · {item.category} · {DIFFICULTY_LABEL[item.difficulty]}
                    </div>
                    <h3 className="text-base font-bold text-[#141418] mb-2">{item.title}</h3>
                    <p className="text-xs text-[#141418]/80 line-clamp-3 leading-relaxed">
                      {item.promptText}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs font-medium text-[#141418] pt-3 border-t border-black/10">
                    <span>
                      Khóa gợi ý <span className="font-mono tabular-nums">{item.hintDelayMinutes}p</span>
                    </span>
                    <span className="font-semibold">Làm bài →</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
