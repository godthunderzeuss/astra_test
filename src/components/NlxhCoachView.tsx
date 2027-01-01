import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileImage,
  HelpCircle,
  Lock,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import type { AiGradeResult, Assignment, UserProfile } from '../types';
import { aiFetch } from '../lib/aiFetch';

interface NlxhCoachViewProps {
  profile: UserProfile | null;
  assignments: Assignment[];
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
  onOpenAuth: () => void;
}

type StepId = 1 | 2 | 3;
type SectionKey = 'intro' | 'body1' | 'body2' | 'conclusion';
type Severity = 'red' | 'yellow' | 'blue';

interface CausalChain {
  cause: string;
  why: string;
  result: string;
}

interface OutlineReviewResult {
  feedback1: string;
  feedback2: string;
  missingLink: string;
  questions: string[];
}

interface UploadedPage {
  id: string;
  name: string;
  mimeType: string;
  dataUrl: string; // base64 data URL (in-memory only, never persisted)
  previewUrl: string; // object URL for PDF or dataUrl for image
  isPdf: boolean;
}

interface RubricCriterion {
  key: string;
  name: string;
  score: number;
  maxScore: number;
  note: string;
}

interface FeedbackHighlight {
  id: string;
  section: SectionKey;
  quote: string;
  title: string;
  reason: string;
  question: string;
  severity: Severity;
}

interface NlxhGradeResult {
  totalScore: number;
  sections: Record<SectionKey, string>;
  criteria: RubricCriterion[];
  nextAction: string;
  highlights: FeedbackHighlight[];
}

interface NlxhPromptItem {
  id: string;
  title: string;
  promptText: string;
  isBuiltin: boolean;
  authorName?: string;
  hintNote: string;
  referenceExcerpt: string;
}

const STORAGE_KEY_PREFIX = 'astra_nlxh_draft_v1';

function getDraftStorageKey(uid: string | null): string | null {
  return uid ? `${STORAGE_KEY_PREFIX}_${uid}` : null;
}

const BUILTIN_PROMPTS: NlxhPromptItem[] = [
  {
    id: 'builtin-nlxh-tap-trung',
    title: 'Đề 1: Khả năng tập trung',
    promptText: 'Ý nghĩa của khả năng tập trung trong thời đại mạng xã hội.',
    isBuiltin: true,
    hintNote:
      'Gợi ý hướng nghĩ: (1) Vì sao thông báo liên tục làm đứt mạch suy nghĩ? (2) Khi học sinh mất tập trung thì chất lượng học và sự tự tin thay đổi ra sao? (3) Phản đề: dùng mạng xã hội có chọn lọc khác gì lệ thuộc?',
    referenceExcerpt:
      'Khả năng tập trung giúp chúng ta đi sâu thay vì chỉ lướt qua bề mặt. Mỗi lần dừng lại trước một trang sách hay một bài toán khó mà không vội mở điện thoại, não bộ được rèn luyện để kết nối dữ kiện và tự tìm lời giải. Ngược lại, khi để thông báo ngắn cắt vụn sự chú ý, việc học dễ trở nên mệt mỏi nhưng kết quả lại mong manh vì kiến thức chưa kịp đọng sâu. Vì thế, trong thời đại số, giữ được sự tập trung không phải là quay lưng với công nghệ, mà là làm chủ thời gian của chính mình.',
  },
  {
    id: 'builtin-nlxh-nhan-loi',
    title: 'Đề 2: Nhận lỗi và sửa lỗi',
    promptText: 'Vì sao học sinh cần biết nhận lỗi và sửa lỗi?',
    isBuiltin: true,
    hintNote:
      'Gợi ý hướng nghĩ: (1) Khi giấu lỗi hoặc đổ lỗi, ta bỏ lỡ cơ hội gì? (2) Vì sao nhận lỗi cần đi kèm hành động sửa lỗi cụ thể? (3) Phản đề: nhận lỗi suông hoặc tự trách quá mức khác gì sửa lỗi thật sự?',
    referenceExcerpt:
      'Biết nhận lỗi không làm học sinh kém đi trong mắt người khác; trái lại, đó là bước đầu tiên để trưởng thành. Nếu vội vàng đổ lỗi cho hoàn cảnh khi làm sai một bài kiểm tra hay lỡ lời với bạn, ta sẽ lặp lại đúng sai lầm ấy ở lần sau vì chưa nhìn thẳng vào nguyên nhân thật. Chỉ khi bình tĩnh thừa nhận phần trách nhiệm của mình rồi điều chỉnh thói quen học tập hoặc cách ứng xử, mỗi vấp ngã mới biến thành kinh nghiệm quý để ta vững vàng hơn.',
  },
  {
    id: 'builtin-nlxh-gia-dinh',
    title: 'Đề 3: Trách nhiệm với gia đình',
    promptText: 'Sống có trách nhiệm với gia đình.',
    isBuiltin: true,
    hintNote:
      'Gợi ý hướng nghĩ: (1) Trách nhiệm của học sinh lớp 9 bắt đầu từ những việc nhỏ nào trong nhà? (2) Vì sao sự sẻ chia của con cái giúp gia đình bền chặt hơn? (3) Phản đề: chỉ lo học hay ỷ lại vào cha mẹ dẫn tới điều gì?',
    referenceExcerpt:
      'Sống có trách nhiệm với gia đình không đợi đến khi ta trưởng thành mới bắt đầu, mà thể hiện ngay từ những việc nhỏ mỗi ngày. Một lời hỏi thăm khi cha mẹ đi làm về mệt, sự tự giác giữ góc học tập gọn gàng hay chủ động giúp việc nhà đều là cách san sẻ gánh lo thầm lặng của người thân. Khi biết nghĩ cho cảm xúc và công sức của cha mẹ thay vì chỉ đòi hỏi được chăm sóc, học sinh cũng đang học cách trân trọng điểm tựa yêu thương và sống có ích hơn.',
  },
];

const SECTION_META: Array<{ key: SectionKey; label: string }> = [
  { key: 'intro', label: 'Mở bài' },
  { key: 'body1', label: 'Thân bài 1' },
  { key: 'body2', label: 'Thân bài 2' },
  { key: 'conclusion', label: 'Kết bài' },
];

const SEVERITY_STYLE: Record<Severity, { markBg: string; border: string; badgeBg: string; label: string }> = {
  red: {
    markBg: '#ffd9d2',
    border: '#e59a8c',
    badgeBg: '#fff0ed',
    label: 'Cần sửa trước',
  },
  yellow: {
    markBg: '#ffe9b0',
    border: '#d9ab3a',
    badgeBg: '#fff9e6',
    label: 'Nên bổ sung',
  },
  blue: {
    markBg: '#d9e4ff',
    border: '#8fa9e6',
    badgeBg: '#eef3ff',
    label: 'Chỉnh diễn đạt',
  },
};

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function formatScoreVn(value: number): string {
  return value.toFixed(2).replace(/\.?0+$/, '').replace('.', ',');
}

function emptyChain(): CausalChain {
  return { cause: '', why: '', result: '' };
}

function isChainFilled(chain: CausalChain): boolean {
  return Boolean(chain.cause.trim() || chain.why.trim() || chain.result.trim());
}

function formatOutlineText(chain1: CausalChain, chain2: CausalChain): string {
  const lines: string[] = [];
  if (isChainFilled(chain1)) {
    lines.push('Thân bài 1:');
    lines.push(`- Nguyên nhân / biểu hiện: ${chain1.cause.trim() || '(trống)'}`);
    lines.push(`- Vì sao dẫn tới: ${chain1.why.trim() || '(trống)'}`);
    lines.push(`- Kết quả: ${chain1.result.trim() || '(trống)'}`);
  }
  if (isChainFilled(chain2)) {
    lines.push('Thân bài 2:');
    lines.push(`- Nguyên nhân / biểu hiện: ${chain2.cause.trim() || '(trống)'}`);
    lines.push(`- Vì sao dẫn tới: ${chain2.why.trim() || '(trống)'}`);
    lines.push(`- Kết quả: ${chain2.result.trim() || '(trống)'}`);
  }
  return lines.join('\n');
}

function joinSections(sections: Record<SectionKey, string>): string {
  return [sections.intro, sections.body1, sections.body2, sections.conclusion]
    .map((s) => s.trim())
    .filter(Boolean)
    .join('\n\n');
}

function formatClock(sec: number): string {
  const clamped = Math.max(0, sec);
  const mm = Math.floor(clamped / 60);
  const ss = clamped % 60;
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

async function compressImageToJpegDataUrl(file: File, maxEdge = 1600, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const scale = Math.min(1, maxEdge / Math.max(w, h));
        const targetW = Math.max(1, Math.round(w * scale));
        const targetH = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Không thể xử lý ảnh trên trình duyệt này.'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Không đọc được ảnh "${file.name}".`));
    };
    img.src = objectUrl;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Không đọc được file "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

interface StoredDraft {
  promptId: string;
  chain1: CausalChain;
  chain2: CausalChain;
  originalChain1: CausalChain | null;
  originalChain2: CausalChain | null;
  revisedSavedAt: string | null;
  essayText: string;
}

function loadDraft(uid: string | null): StoredDraft | null {
  const key = getDraftStorageKey(uid);
  if (!key) return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredDraft>;
    if (!parsed || typeof parsed !== 'object') return null;
    const norm = (c: unknown): CausalChain => {
      const obj = (c && typeof c === 'object' ? c : {}) as Record<string, unknown>;
      return {
        cause: String(obj.cause ?? ''),
        why: String(obj.why ?? ''),
        result: String(obj.result ?? ''),
      };
    };
    return {
      promptId: String(parsed.promptId || BUILTIN_PROMPTS[0].id),
      chain1: norm(parsed.chain1),
      chain2: norm(parsed.chain2),
      originalChain1: parsed.originalChain1 ? norm(parsed.originalChain1) : null,
      originalChain2: parsed.originalChain2 ? norm(parsed.originalChain2) : null,
      revisedSavedAt: typeof parsed.revisedSavedAt === 'string' ? parsed.revisedSavedAt : null,
      essayText: typeof parsed.essayText === 'string' ? parsed.essayText : '',
    };
  } catch {
    return null;
  }
}

function renderSectionWithHighlights(
  text: string,
  highlights: FeedbackHighlight[],
  activeId: string | null,
  fixedIds: Set<string>,
  onSelect: (id: string) => void,
): ReactNode {
  if (!text) return <span className="text-[#8a8f9c] italic">Chưa có nội dung cho phần này.</span>;

  const ranges: Array<{ start: number; end: number; hl: FeedbackHighlight }> = [];
  for (const hl of highlights) {
    const q = hl.quote.trim();
    if (!q) continue;
    const idx = text.indexOf(q);
    if (idx >= 0) {
      const end = idx + q.length;
      const overlaps = ranges.some((r) => !(end <= r.start || idx >= r.end));
      if (!overlaps) {
        ranges.push({ start: idx, end, hl });
      }
    }
  }
  ranges.sort((a, b) => a.start - b.start);

  if (ranges.length === 0) return text;

  const nodes: ReactNode[] = [];
  let cursor = 0;
  for (const r of ranges) {
    if (r.start > cursor) {
      nodes.push(<span key={`t_${cursor}`}>{text.slice(cursor, r.start)}</span>);
    }
    const isFixed = fixedIds.has(r.hl.id);
    const isActive = activeId === r.hl.id;
    const st = SEVERITY_STYLE[r.hl.severity];
    nodes.push(
      <mark
        key={`m_${r.hl.id}`}
        onClick={() => onSelect(r.hl.id)}
        style={{
          backgroundColor: isFixed ? '#e7f4ea' : st.markBg,
          outline: isActive ? `2px solid ${st.border}` : 'none',
        }}
        className="rounded px-1 py-0.5 cursor-pointer text-[#141418] transition-all"
        title={`${r.hl.title} — nhấn để xem nhận xét`}
      >
        {text.slice(r.start, r.end)}
      </mark>,
    );
    cursor = r.end;
  }
  if (cursor < text.length) {
    nodes.push(<span key={`t_end`}>{text.slice(cursor)}</span>);
  }
  return nodes;
}

export default function NlxhCoachView({
  profile,
  assignments,
  onCreateAssignment,
  onSubmitAttempt,
  onOpenAuth,
}: NlxhCoachViewProps) {
  const currentUid = profile?.uid ?? null;
  const savedDraft = useMemo(() => loadDraft(currentUid), []);

  const allPrompts = useMemo<NlxhPromptItem[]>(() => {
    const teacherPrompts: NlxhPromptItem[] = assignments
      .filter((a) => {
        if (a.subject !== 'van') return false;
        const cat = a.category.toLowerCase();
        return cat.includes('nlxh') || cat.includes('nghị luận xã hội');
      })
      .map((a) => ({
        id: a.id,
        title: a.title,
        promptText: a.promptText,
        isBuiltin: false,
        authorName: a.authorName,
        hintNote:
          'Gợi ý hướng nghĩ: (1) Nêu rõ biểu hiện hoặc nguyên nhân cụ thể gắn với đời sống học sinh. (2) Giải thích vì sao điều đó tạo ra kết quả ấy. (3) Bổ sung phản đề hoặc giải pháp vừa sức.',
        referenceExcerpt: '',
      }));
    return [...BUILTIN_PROMPTS, ...teacherPrompts];
  }, [assignments]);

  const [step, setStep] = useState<StepId>(1);
  const [selectedPromptId, setSelectedPromptId] = useState<string>(
    savedDraft?.promptId || BUILTIN_PROMPTS[0].id,
  );

  // Step 1 state
  const [chain1, setChain1] = useState<CausalChain>(savedDraft?.chain1 || emptyChain());
  const [chain2, setChain2] = useState<CausalChain>(savedDraft?.chain2 || emptyChain());
  const [originalChain1, setOriginalChain1] = useState<CausalChain | null>(
    savedDraft?.originalChain1 || null,
  );
  const [originalChain2, setOriginalChain2] = useState<CausalChain | null>(
    savedDraft?.originalChain2 || null,
  );
  const [revisedSavedAt, setRevisedSavedAt] = useState<string | null>(
    savedDraft?.revisedSavedAt || null,
  );
  const [showHint, setShowHint] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewResult, setReviewResult] = useState<OutlineReviewResult | null>(null);

  // Teacher add prompt form
  const [showAddPrompt, setShowAddPrompt] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPromptText, setNewPromptText] = useState('');
  const [savingPrompt, setSavingPrompt] = useState(false);

  // Step 2 state (images strictly in memory, never saved to storage/Firestore)
  const [pages, setPages] = useState<UploadedPage[]>([]);
  const [transcribeLoading, setTranscribeLoading] = useState(false);
  const [transcribeError, setTranscribeError] = useState('');
  const [transcribeMeta, setTranscribeMeta] = useState<{
    unclearCount: number;
    totalWords: number;
    tooUnclear: boolean;
  } | null>(null);
  const [essayText, setEssayText] = useState<string>(savedDraft?.essayText || '');
  const [timerPresetMin, setTimerPresetMin] = useState<number>(35);
  const [secondsLeft, setSecondsLeft] = useState<number>(35 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pagesRef = useRef<UploadedPage[]>([]);
  pagesRef.current = pages;

  // Step 3 state
  const [grading, setGrading] = useState(false);
  const [gradeError, setGradeError] = useState('');
  const [gradeResult, setGradeResult] = useState<NlxhGradeResult | null>(null);
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(null);
  const [fixedIds, setFixedIds] = useState<Set<string>>(new Set());
  const [editingSection, setEditingSection] = useState<SectionKey | null>(null);
  const [showImagesModal, setShowImagesModal] = useState(false);
  const [shadowCopy, setShadowCopy] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submittedSig, setSubmittedSig] = useState<string | null>(null);
  const [loadedForUid, setLoadedForUid] = useState<string | null>(currentUid);

  const activePrompt = useMemo(
    () => allPrompts.find((p) => p.id === selectedPromptId) || allPrompts[0],
    [allPrompts, selectedPromptId],
  );

  // Sync draft & clear displayed state when user signs in, switches account, or logs out
  const prevUidRef = useRef<string | null>(currentUid);
  useEffect(() => {
    if (prevUidRef.current === currentUid) return;
    prevUidRef.current = currentUid;

    for (const p of pagesRef.current) {
      if (p.isPdf && p.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(p.previewUrl);
      }
    }

    const nextDraft = loadDraft(currentUid);
    setStep(1);
    setSelectedPromptId(nextDraft?.promptId || BUILTIN_PROMPTS[0].id);
    setChain1(nextDraft?.chain1 || emptyChain());
    setChain2(nextDraft?.chain2 || emptyChain());
    setOriginalChain1(nextDraft?.originalChain1 || null);
    setOriginalChain2(nextDraft?.originalChain2 || null);
    setRevisedSavedAt(nextDraft?.revisedSavedAt || null);
    setEssayText(nextDraft?.essayText || '');
    setShowHint(false);
    setReviewResult(null);
    setReviewError('');
    setPages([]);
    setTranscribeMeta(null);
    setTranscribeError('');
    setTimerRunning(false);
    setSecondsLeft(35 * 60);
    setTimerPresetMin(35);
    setGradeResult(null);
    setGradeError('');
    setActiveHighlightId(null);
    setFixedIds(new Set());
    setEditingSection(null);
    setShowImagesModal(false);
    setShadowCopy('');
    setSubmitError('');
    setSubmitSuccess('');
    setSubmittedSig(null);
    setShowAddPrompt(false);
    setLoadedForUid(currentUid);
  }, [currentUid]);

  // Persist text-only draft in localStorage strictly scoped by uid (never images, never guest/shared)
  useEffect(() => {
    const key = getDraftStorageKey(currentUid);
    if (!key || loadedForUid !== currentUid) return;
    try {
      const payload: StoredDraft = {
        promptId: selectedPromptId,
        chain1,
        chain2,
        originalChain1,
        originalChain2,
        revisedSavedAt,
        essayText,
      };
      localStorage.setItem(key, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [currentUid, loadedForUid, selectedPromptId, chain1, chain2, originalChain1, originalChain2, revisedSavedAt, essayText]);

  // Revoke in-memory object URLs on unmount
  useEffect(() => {
    return () => {
      for (const p of pagesRef.current) {
        if (p.isPdf && p.previewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(p.previewUrl);
        }
      }
    };
  }, []);

  // Optional countdown timer for Step 2
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const canUnlockHint = isChainFilled(chain1) && isChainFilled(chain2);
  const hasAnyChainInput = isChainFilled(chain1) || isChainFilled(chain2);
  const outlineSummary = useMemo(() => formatOutlineText(chain1, chain2), [chain1, chain2]);

  const totalHighlights = gradeResult?.highlights.length ?? 0;
  const fixedCount = gradeResult
    ? gradeResult.highlights.filter((h) => fixedIds.has(h.id)).length
    : 0;
  const referenceUnlocked = Boolean(gradeResult) && fixedCount >= totalHighlights;

  const ensureSignedIn = (): boolean => {
    if (!profile) {
      onOpenAuth();
      return false;
    }
    return true;
  };

  const handleReviewOutline = async () => {
    if (!ensureSignedIn()) return;
    if (!hasAnyChainInput) {
      setReviewError('Hãy tự điền ít nhất một mắt xích trước khi nhờ AI nhận xét.');
      return;
    }
    setReviewLoading(true);
    setReviewError('');
    try {
      const res = await aiFetch('/api/ai/nlxh-outline-review', {
        promptText: activePrompt.promptText,
        chain1,
        chain2,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setReviewError(data?.message || 'Chưa nhận xét được dàn ý lúc này.');
        return;
      }
      if (!originalChain1 && !originalChain2) {
        setOriginalChain1({ ...chain1 });
        setOriginalChain2({ ...chain2 });
      }
      setReviewResult(data as OutlineReviewResult);
    } catch {
      setReviewError('Không kết nối được tới máy chủ. Vui lòng thử lại.');
    } finally {
      setReviewLoading(false);
    }
  };

  const handleSaveRevisedOutline = () => {
    if (!hasAnyChainInput) return;
    if (!originalChain1 && !originalChain2) {
      setOriginalChain1({ ...chain1 });
      setOriginalChain2({ ...chain2 });
    }
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setRevisedSavedAt(`${hh}:${mm}`);
  };

  const handleAddTeacherPrompt = async () => {
    if (!newTitle.trim() || !newPromptText.trim()) return;
    setSavingPrompt(true);
    try {
      await onCreateAssignment({
        title: newTitle.trim(),
        subject: 'van',
        category: 'Nghị luận xã hội (4,0 điểm)',
        difficulty: 'kha',
        promptText: newPromptText.trim(),
        rubricText:
          'Bố cục (0,5) · Giải thích (0,5) · Lập luận (1,25) · Dẫn chứng (0,5) · Phản đề, giải pháp (0,75) · Diễn đạt (0,5)',
        hintDelayMinutes: 2,
        durationMinutes: 40,
        hintSteps: [],
      });
      setNewTitle('');
      setNewPromptText('');
      setShowAddPrompt(false);
    } finally {
      setSavingPrompt(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (picked.length === 0) return;

    setTranscribeError('');
    const remaining = Math.max(0, 3 - pages.length);
    if (remaining === 0) {
      setTranscribeError('Tối đa 3 ảnh hoặc trang PDF. Hãy xóa bớt file cũ trước khi tải thêm.');
      return;
    }

    const chosen = picked.slice(0, remaining);
    const added: UploadedPage[] = [];

    for (const file of chosen) {
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      const isImg =
        file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp';
      if (!isPdf && !isImg) {
        setTranscribeError('Chỉ hỗ trợ ảnh (JPG, PNG, WebP) hoặc file PDF.');
        continue;
      }
      try {
        if (isPdf) {
          if (file.size > 5 * 1024 * 1024) {
            setTranscribeError(`File PDF "${file.name}" lớn hơn 5MB. Hãy nén nhỏ hoặc chụp ảnh từng trang.`);
            continue;
          }
          const dataUrl = await readFileAsDataUrl(file);
          const previewUrl = URL.createObjectURL(file);
          added.push({
            id: `pg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            mimeType: 'application/pdf',
            dataUrl,
            previewUrl,
            isPdf: true,
          });
        } else {
          const dataUrl = await compressImageToJpegDataUrl(file, 1600, 0.82);
          added.push({
            id: `pg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            mimeType: 'image/jpeg',
            dataUrl,
            previewUrl: dataUrl,
            isPdf: false,
          });
        }
      } catch (err) {
        setTranscribeError(err instanceof Error ? err.message : 'Không xử lý được file tải lên.');
      }
    }

    if (added.length > 0) {
      setPages((prev) => [...prev, ...added].slice(0, 3));
    }
  };

  const handleRemovePage = (id: string) => {
    setPages((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target?.isPdf && target.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleTranscribe = async () => {
    if (!ensureSignedIn()) return;
    if (pages.length === 0) {
      setTranscribeError('Hãy tải lên 1–3 ảnh bài viết tay hoặc PDF trước.');
      return;
    }
    setTranscribeLoading(true);
    setTranscribeError('');
    try {
      const res = await aiFetch('/api/ai/transcribe', {
        files: pages.map((p) => ({
          mimeType: p.mimeType,
          data: p.dataUrl,
        })),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTranscribeError(data?.message || 'Chưa đọc được chữ viết tay. Vui lòng thử lại.');
        return;
      }
      setEssayText(String(data.text || ''));
      setTranscribeMeta({
        unclearCount: Number(data.unclearCount) || 0,
        totalWords: Number(data.totalWords) || 0,
        tooUnclear: Boolean(data.tooUnclear),
      });
    } catch {
      setTranscribeError('Không kết nối được tới máy chủ. Vui lòng thử lại.');
    } finally {
      setTranscribeLoading(false);
    }
  };

  const handleGrade = async (customEssayText?: string) => {
    if (!ensureSignedIn()) return;
    const textToGrade = (customEssayText ?? essayText).trim();
    if (textToGrade.length < 20) {
      setGradeError('Hãy nhập hoặc kiểm tra lại bản chép bài viết đầy đủ trước khi chấm.');
      if (step !== 2) setStep(2);
      return;
    }
    setGrading(true);
    setGradeError('');
    setEditingSection(null);
    try {
      const res = await aiFetch('/api/ai/nlxh-grade', {
        promptText: activePrompt.promptText,
        outline: outlineSummary,
        essayText: textToGrade,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setGradeError(
          data?.message || 'AI chưa chấm được bài viết này đúng định dạng barem. Vui lòng bấm "Chấm lại".',
        );
        return;
      }
      const result = data as NlxhGradeResult;
      if (!Array.isArray(result.criteria) || result.criteria.length !== 6 || !Number.isFinite(result.totalScore)) {
        setGradeError('Dữ liệu chấm chưa hợp lệ. Vui lòng bấm "Chấm lại".');
        return;
      }
      setGradeResult(result);
      setEssayText(joinSections(result.sections) || textToGrade);
      setFixedIds(new Set());
      setActiveHighlightId(result.highlights[0]?.id ?? null);
      setStep(3);
    } catch {
      setGradeError('Không kết nối được tới máy chủ khi chấm bài. Vui lòng thử lại.');
    } finally {
      setGrading(false);
    }
  };

  const currentSubmitSig = useMemo(
    () => `${activePrompt.id}|${essayText.trim()}|${gradeResult?.totalScore ?? 'none'}`,
    [activePrompt.id, essayText, gradeResult?.totalScore],
  );
  const alreadySubmitted = submittedSig === currentSubmitSig;

  const handleSubmitToTeacher = async () => {
    if (!ensureSignedIn()) return;
    const textToSubmit = essayText.trim();
    if (countWords(textToSubmit) < 10) {
      setSubmitError('Hãy nhập hoặc kiểm tra bản chép bài viết đầy đủ trước khi nộp cho giáo viên.');
      return;
    }
    if (alreadySubmitted) return;

    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');
    try {
      const existingAsg = assignments.find((a) => a.id === activePrompt.id);
      const assignmentPayload: Assignment = existingAsg || {
        id: activePrompt.id,
        title: activePrompt.title,
        subject: 'van',
        category: 'Nghị luận xã hội (4,0 điểm)',
        difficulty: 'kha',
        promptText: activePrompt.promptText,
        rubricText:
          'Bố cục (0,5) · Giải thích (0,5) · Lập luận (1,25) · Dẫn chứng (0,5) · Phản đề, giải pháp (0,75) · Diễn đạt (0,5)',
        hintDelayMinutes: 2,
        durationMinutes: 40,
        hintSteps: [],
        authorId: 'system',
        authorName: 'Astra',
        createdAt: null,
        updatedAt: null,
      };

      const outlineForTeacher = [
        `Đề bài: ${activePrompt.promptText}`,
        outlineSummary ? `\n${outlineSummary}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const aiResultPayload: AiGradeResult | null = gradeResult
        ? {
            score: Math.max(0, Math.min(4, Number(gradeResult.totalScore) || 0)),
            summary: [
              `[NLXH · Thang 4,0] Điểm AI tham khảo: ${formatScoreVn(gradeResult.totalScore)} / 4,0`,
              ...gradeResult.criteria.map(
                (c) => `• ${c.name}: ${formatScoreVn(c.score)}/${formatScoreVn(c.maxScore)}`,
              ),
              `Việc cần làm tiếp: ${gradeResult.nextAction}`,
            ].join('\n'),
            strengths:
              gradeResult.criteria
                .filter((c) => c.maxScore > 0 && c.score / c.maxScore >= 0.75)
                .map((c) => `${c.name}: ${c.note || 'Đạt tốt'}`)
                .join('\n') || 'Bài đã gửi kèm đề bài và dàn ý để giáo viên xem.',
            mistakes: gradeResult.highlights
              .map((h) => `• ${h.title}: ${h.reason}`)
              .join('\n'),
            improved: `Đề bài: ${activePrompt.promptText}`,
            criteria: gradeResult.criteria.map((c) => ({
              name: c.name,
              score: c.score,
              maxScore: c.maxScore,
              note: c.note,
            })),
          }
        : null;

      const attemptId = await onSubmitAttempt({
        assignment: assignmentPayload,
        approach: '',
        outline: outlineForTeacher,
        answerText: textToSubmit,
        durationSec: Math.max(0, timerPresetMin * 60 - secondsLeft),
        aiResult: aiResultPayload,
      });

      if (attemptId) {
        setSubmittedSig(currentSubmitSig);
        setSubmitSuccess(
          'Đã nộp bài cho giáo viên (chỉ lưu đề, dàn ý, bản chép và điểm AI tham khảo — không lưu ảnh).',
        );
      } else {
        setSubmitError('Chưa nộp được bài. Vui lòng thử lại.');
      }
    } catch {
      setSubmitError('Không lưu được bài nộp lúc này. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSectionTextChange = (key: SectionKey, value: string) => {
    setGradeResult((prev) => {
      if (!prev) return prev;
      const nextSections = { ...prev.sections, [key]: value };
      setEssayText(joinSections(nextSections));
      return { ...prev, sections: nextSections };
    });
  };

  const toggleFixed = (id: string) => {
    setFixedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const focusHighlightCard = (id: string) => {
    setActiveHighlightId(id);
    const el = document.getElementById(`nlxh-card-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const steps: Array<{ id: StepId; label: string }> = [
    { id: 1, label: '1. Phát triển ý' },
    { id: 2, label: '2. Viết tay' },
    { id: 3, label: '3. Chữa bài' },
  ];

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#f1f3fa] -mx-4 sm:-mx-6 px-4 sm:px-6 py-5 text-[#141418]">
      <div className="max-w-[1160px] mx-auto space-y-5">
        {/* Top bar: title + 3 step tabs */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[22px] sm:text-[26px] font-bold tracking-tight text-[#141418]">
                Luyện viết NLXH
              </h1>
              <p className="text-[13px] text-[#525866]">
                Bài nghị luận xã hội 400–500 chữ (thang 4,0 điểm) · Tự nghĩ dàn ý → Viết tay → Chữa lỗi
              </p>
            </div>
            {!profile && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-3.5 py-2 rounded-[12px] bg-white border border-[#e3e6ee] text-[13px] font-medium text-[#2456c4] hover:bg-[#eef3ff] transition-colors"
              >
                Đăng nhập để dùng AI chấm & nhận xét
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3" role="tablist" aria-label="Các bước luyện viết NLXH">
            {steps.map((s) => {
              const active = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStep(s.id)}
                  className={`bg-white rounded-t-[14px] rounded-b-[4px] px-3 py-3 text-left sm:text-center text-[13px] sm:text-[15px] font-semibold transition-colors border-t border-x border-[#e3e6ee] border-b-4 ${
                    active
                      ? 'border-b-[#2456c4] text-[#2456c4]'
                      : 'border-b-[#d5ddf0] text-[#525866] hover:text-[#141418]'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ==================== STEP 1: PHÁT TRIỂN Ý ==================== */}
        {step === 1 && (
          <div className="space-y-4">
            {/* Prompt selector */}
            <section className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[16px] font-bold">Chọn đề bài (400–500 chữ)</h2>
                {profile?.role === 'teacher' && (
                  <button
                    type="button"
                    onClick={() => setShowAddPrompt((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#eef3ff] text-[#2456c4] text-[13px] font-semibold hover:bg-[#dfe9ff]"
                  >
                    <Plus className="w-4 h-4" />
                    Thêm đề NLXH
                  </button>
                )}
              </div>

              {showAddPrompt && profile?.role === 'teacher' && (
                <div className="rounded-[12px] border border-[#d5ddf0] bg-[#f8faff] p-4 space-y-3">
                  <div className="text-[13px] font-semibold text-[#2456c4]">
                    Đăng đề NLXH mới cho học sinh
                  </div>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Tên ngắn (ví dụ: Đề 4: Giá trị của sự kiên trì)"
                    className="w-full rounded-[10px] border border-[#e3e6ee] bg-white px-3 py-2 text-[14px]"
                  />
                  <textarea
                    rows={2}
                    value={newPromptText}
                    onChange={(e) => setNewPromptText(e.target.value)}
                    placeholder="Nội dung đề bài nghị luận xã hội..."
                    className="w-full rounded-[10px] border border-[#e3e6ee] bg-white px-3 py-2 text-[14px]"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddPrompt(false)}
                      className="px-3 py-1.5 rounded-[10px] border border-[#e3e6ee] bg-white text-[13px]"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      disabled={savingPrompt || !newTitle.trim() || !newPromptText.trim()}
                      onClick={handleAddTeacherPrompt}
                      className="px-4 py-1.5 rounded-[10px] bg-[#2456c4] text-white text-[13px] font-semibold disabled:opacity-50"
                    >
                      {savingPrompt ? 'Đang lưu...' : 'Đăng đề'}
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {allPrompts.map((item) => {
                  const selected = item.id === activePrompt.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedPromptId(item.id);
                        setShowHint(false);
                        setReviewResult(null);
                      }}
                      className={`text-left rounded-[12px] p-3.5 border transition-colors ${
                        selected
                          ? 'border-[#2456c4] bg-[#eef3ff]/70'
                          : 'border-[#e3e6ee] bg-white hover:bg-[#f8faff]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[12px] font-semibold text-[#2456c4]">
                          {item.isBuiltin ? item.title : `GV thêm · ${item.title}`}
                        </span>
                      </div>
                      <p className="text-[14px] font-medium text-[#141418] leading-snug">
                        {item.promptText}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Two causal idea chains */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {[
                { label: 'Ý thân bài 1', state: chain1, setter: setChain1, original: originalChain1 },
                { label: 'Ý thân bài 2', state: chain2, setter: setChain2, original: originalChain2 },
              ].map(({ label, state, setter, original }) => (
                <div key={label} className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 sm:p-5 space-y-3">
                  <h3 className="text-[15px] font-bold text-[#141418]">{label}</h3>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#525866] mb-1">
                      Nguyên nhân / biểu hiện
                    </label>
                    <textarea
                      rows={2}
                      value={state.cause}
                      onChange={(e) => setter({ ...state, cause: e.target.value })}
                      placeholder="Vấn đề bắt nguồn từ đâu hoặc thể hiện cụ thể ra sao?"
                      className="w-full rounded-[10px] border border-[#e3e6ee] px-3 py-2 text-[14px] focus:outline-none focus:border-[#2456c4]"
                    />
                  </div>

                  <div className="text-center text-[12px] text-[#2456c4] font-semibold">↓</div>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#525866] mb-1">
                      Vì sao dẫn tới
                    </label>
                    <textarea
                      rows={2}
                      value={state.why}
                      onChange={(e) => setter({ ...state, why: e.target.value })}
                      placeholder="Cơ chế hay lý do nào nối bước trên sang kết quả?"
                      className="w-full rounded-[10px] border border-[#e3e6ee] px-3 py-2 text-[14px] focus:outline-none focus:border-[#2456c4]"
                    />
                  </div>

                  <div className="text-center text-[12px] text-[#2456c4] font-semibold">↓</div>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#525866] mb-1">
                      Kết quả
                    </label>
                    <textarea
                      rows={2}
                      value={state.result}
                      onChange={(e) => setter({ ...state, result: e.target.value })}
                      placeholder="Điều gì xảy ra với bản thân học sinh hoặc mọi người?"
                      className="w-full rounded-[10px] border border-[#e3e6ee] px-3 py-2 text-[14px] focus:outline-none focus:border-[#2456c4]"
                    />
                  </div>

                  {original && revisedSavedAt && (
                    <div className="rounded-[10px] bg-[#f6f7fb] border border-[#e3e6ee] p-3 text-[12px] space-y-1">
                      <div className="font-semibold text-[#525866]">Bản đầu (để đối chiếu)</div>
                      <p className="text-[#444854]">• Nguyên nhân/biểu hiện: {original.cause || '(trống)'}</p>
                      <p className="text-[#444854]">• Vì sao dẫn tới: {original.why || '(trống)'}</p>
                      <p className="text-[#444854]">• Kết quả: {original.result || '(trống)'}</p>
                    </div>
                  )}
                </div>
              ))}
            </section>

            {/* Step 1 action bar */}
            <section className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={reviewLoading || !hasAnyChainInput}
                    onClick={handleReviewOutline}
                    className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-[12px] bg-[#2456c4] text-white text-[14px] font-semibold disabled:opacity-50 hover:bg-[#1d46a3] transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                    {reviewLoading ? 'Đang soi mắt xích...' : 'Nhận xét mắt xích (AI)'}
                  </button>

                  <button
                    type="button"
                    disabled={!canUnlockHint}
                    onClick={() => setShowHint((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-[12px] border border-[#e3e6ee] bg-white text-[14px] font-medium text-[#141418] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#f8faff]"
                    title={canUnlockHint ? 'Mở gợi ý hướng nghĩ' : 'Hãy tự điền cả 2 chuỗi ý để mở gợi ý'}
                  >
                    {canUnlockHint ? <HelpCircle className="w-4 h-4 text-[#2456c4]" /> : <Lock className="w-4 h-4 text-[#8a8f9c]" />}
                    Gợi ý
                  </button>

                  <button
                    type="button"
                    disabled={!hasAnyChainInput}
                    onClick={handleSaveRevisedOutline}
                    className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-[12px] border border-[#d5ddf0] bg-[#eef3ff] text-[#2456c4] text-[14px] font-semibold disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Lưu chuỗi ý đã sửa
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 min-h-[44px] rounded-[12px] border border-[#141418] text-[#141418] text-[14px] font-semibold hover:bg-[#141418] hover:text-white transition-colors"
                >
                  Sang Bước 2: Viết tay →
                </button>
              </div>

              {!canUnlockHint && (
                <p className="text-[12px] text-[#525866]">
                  Nút <strong>Gợi ý</strong> chỉ mở sau khi em đã tự điền cả 2 ý thân bài.
                </p>
              )}

              {revisedSavedAt && (
                <div className="text-[13px] font-medium text-[#206a38]">
                  Đã lưu chuỗi ý đã sửa lúc {revisedSavedAt} (bản đầu được giữ ngay bên dưới mỗi thẻ để em so sánh).
                </div>
              )}

              {showHint && canUnlockHint && (
                <div className="rounded-[12px] border border-[#d9ab3a] bg-[#fff9e6] p-3.5 text-[13px] text-[#141418] leading-relaxed">
                  {activePrompt.hintNote}
                </div>
              )}

              {reviewError && (
                <div className="rounded-[12px] border border-[#e59a8c] bg-[#fff0ed] p-3 text-[13px] text-[#8d2415]">
                  {reviewError}
                </div>
              )}

              {reviewResult && (
                <div className="rounded-[12px] border border-[#8fa9e6] bg-[#eef3ff] p-4 space-y-2.5 text-[14px]">
                  <div className="font-bold text-[#2456c4]">
                    Mắt xích cần bổ sung: {reviewResult.missingLink}
                  </div>
                  <p className="text-[#141418]">
                    <strong>Thân bài 1:</strong> {reviewResult.feedback1}
                  </p>
                  <p className="text-[#141418]">
                    <strong>Thân bài 2:</strong> {reviewResult.feedback2}
                  </p>
                  <div className="pt-1">
                    <div className="text-[13px] font-semibold text-[#141418] mb-1">
                      Câu hỏi gợi mở để em tự sửa:
                    </div>
                    <ul className="list-disc pl-5 space-y-1 text-[13px] text-[#2f3340]">
                      {reviewResult.questions.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* ==================== STEP 2: LUYỆN VIẾT (VIẾT TAY) ==================== */}
        {step === 2 && (
          <div className="space-y-4">
            {/* Prompt + outline + optional timer */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 bg-white rounded-[16px] border border-[#e3e6ee] p-4 sm:p-5 space-y-3">
                <div className="rounded-[10px] border border-[#d9ab3a] bg-[#fff9e6] px-3.5 py-2.5 text-[13px] font-semibold text-[#141418] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#a87800] shrink-0" />
                  Viết ra giấy, không ghi họ tên lên tờ viết.
                </div>

                <div>
                  <div className="text-[12px] font-semibold text-[#525866]">Đề bài</div>
                  <p className="text-[16px] font-bold text-[#141418] mt-0.5">
                    {activePrompt.promptText}
                  </p>
                </div>

                <div className="rounded-[12px] bg-[#f8faff] border border-[#e3e6ee] p-3.5">
                  <div className="text-[12px] font-semibold text-[#2456c4] mb-1">
                    Dàn ý của em
                  </div>
                  {outlineSummary ? (
                    <pre className="whitespace-pre-wrap font-sans text-[13px] text-[#2f3340] leading-relaxed">
                      {outlineSummary}
                    </pre>
                  ) : (
                    <p className="text-[13px] text-[#525866]">
                      Chưa có dàn ý. Em có thể quay lại Bước 1 để lập chuỗi ý trước.
                    </p>
                  )}
                </div>
              </div>

              {/* Optional timer card */}
              <div className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 sm:p-5 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[14px] font-bold">
                    <Clock className="w-4 h-4 text-[#2456c4]" />
                    Đồng hồ tùy chọn
                  </div>
                  <div className="text-[36px] font-bold tracking-tight text-[#2456c4] tabular-nums">
                    {formatClock(secondsLeft)}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[25, 35, 40].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setTimerRunning(false);
                          setTimerPresetMin(m);
                          setSecondsLeft(m * 60);
                        }}
                        className={`px-2.5 py-1 rounded-[8px] text-[12px] font-semibold border ${
                          timerPresetMin === m
                            ? 'border-[#2456c4] bg-[#eef3ff] text-[#2456c4]'
                            : 'border-[#e3e6ee] bg-white text-[#525866]'
                        }`}
                      >
                        {m} phút
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-[12px] bg-[#2456c4] text-white text-[13px] font-semibold"
                  >
                    {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {timerRunning ? 'Tạm dừng' : 'Bắt đầu'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft(timerPresetMin * 60);
                    }}
                    className="min-h-[42px] px-3 rounded-[12px] border border-[#e3e6ee] text-[#525866] hover:bg-[#f8faff]"
                    aria-label="Đặt lại đồng hồ"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>

            {/* Upload area */}
            <section className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[16px] font-bold">Tải ảnh bài viết tay hoặc PDF (tối đa 3 trang)</h2>
                  <p className="text-[12px] text-[#525866]">
                    Ảnh được nén còn cạnh dài ~1600px ngay trên máy. Không lưu ảnh lâu dài lên máy chủ.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={pages.length >= 3}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-[12px] border border-[#2456c4] text-[#2456c4] text-[14px] font-semibold disabled:opacity-50 hover:bg-[#eef3ff]"
                  >
                    <Upload className="w-4 h-4" />
                    Chọn ảnh / PDF ({pages.length}/3)
                  </button>
                  <button
                    type="button"
                    disabled={transcribeLoading || pages.length === 0}
                    onClick={handleTranscribe}
                    className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-[12px] bg-[#2456c4] text-white text-[14px] font-semibold disabled:opacity-50 hover:bg-[#1d46a3]"
                  >
                    <Sparkles className="w-4 h-4" />
                    {transcribeLoading ? 'Đang đọc chữ...' : 'Đọc chữ viết tay'}
                  </button>
                </div>
              </div>

              {transcribeError && (
                <div className="rounded-[12px] border border-[#e59a8c] bg-[#fff0ed] p-3 text-[13px] text-[#8d2415]">
                  {transcribeError}
                </div>
              )}

              {transcribeMeta?.tooUnclear && (
                <div className="rounded-[12px] border border-[#e59a8c] bg-[#fff0ed] p-3.5 text-[14px] font-bold text-[#8d2415] flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  Nhờ giáo viên chấm trực tiếp (ảnh mờ hoặc còn {transcribeMeta.unclearCount} chỗ [không rõ]).
                </div>
              )}

              {transcribeMeta && !transcribeMeta.tooUnclear && (
                <div className="text-[12px] text-[#525866]">
                  Đã chép nguyên văn khoảng {transcribeMeta.totalWords} chữ
                  {transcribeMeta.unclearCount > 0
                    ? ` · còn ${transcribeMeta.unclearCount} chỗ [không rõ], em nhớ sửa lại bên phải nhé.`
                    : '.'}
                </div>
              )}

              {/* Side-by-side preview & editable transcription */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <div className="text-[13px] font-semibold text-[#525866]">
                    Ảnh / PDF bài viết tay (chỉ giữ tạm trong phiên này)
                  </div>
                  {pages.length === 0 ? (
                    <div className="rounded-[12px] border border-dashed border-[#c7cfe2] bg-[#f8faff] p-8 text-center text-[13px] text-[#525866]">
                      Chưa có ảnh hoặc PDF. Chụp rõ nét, đủ sáng rồi tải lên tối đa 3 trang.
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                      {pages.map((p, idx) => (
                        <div key={p.id} className="rounded-[12px] border border-[#e3e6ee] bg-[#f8faff] p-2.5 space-y-2">
                          <div className="flex items-center justify-between gap-2 text-[12px]">
                            <span className="font-semibold truncate">
                              Trang {idx + 1}: {p.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemovePage(p.id)}
                              className="inline-flex items-center gap-1 text-[#8d2415] hover:underline shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Xóa
                            </button>
                          </div>
                          {p.isPdf ? (
                            <iframe
                              src={p.previewUrl}
                              title={`PDF trang ${idx + 1}`}
                              className="w-full h-[300px] rounded-[8px] border border-[#e3e6ee] bg-white"
                            />
                          ) : (
                            <img
                              src={p.previewUrl}
                              alt={`Bài viết tay trang ${idx + 1}`}
                              className="w-full rounded-[8px] border border-[#e3e6ee] object-contain max-h-[420px] bg-white"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="nlxh-transcript" className="text-[13px] font-semibold text-[#525866]">
                      Bản chép nguyên văn (em sửa chỗ máy đọc sai trước khi chấm)
                    </label>
                    <span className="text-[12px] font-semibold text-[#2456c4] shrink-0">
                      {countWords(essayText)} chữ
                    </span>
                  </div>
                  <textarea
                    id="nlxh-transcript"
                    value={essayText}
                    onChange={(e) => setEssayText(e.target.value)}
                    placeholder="Bản chép từ ảnh sẽ hiện ở đây (nguyên văn, chỗ mờ ghi [không rõ]). Em cũng có thể gõ hoặc dán trực tiếp bài viết."
                    className="flex-1 min-h-[340px] w-full rounded-[12px] border border-[#e3e6ee] p-3.5 text-[14px] leading-relaxed focus:outline-none focus:border-[#2456c4]"
                  />

                  {gradeError && (
                    <div className="rounded-[12px] border border-[#e59a8c] bg-[#fff0ed] p-3 text-[13px] text-[#8d2415]">
                      {gradeError}
                    </div>
                  )}

                  {submitError && (
                    <div className="rounded-[12px] border border-[#e59a8c] bg-[#fff0ed] p-3 text-[13px] text-[#8d2415]">
                      {submitError}
                    </div>
                  )}

                  {submitSuccess && (
                    <div className="rounded-[12px] border border-[#7eb88c] bg-[#e7f4ea] p-3 text-[13px] text-[#1f6231]">
                      {submitSuccess}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      disabled={submitting || alreadySubmitted || countWords(essayText) < 10}
                      onClick={handleSubmitToTeacher}
                      className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-[12px] border border-[#2456c4] bg-white text-[#2456c4] text-[14px] font-semibold disabled:opacity-50 hover:bg-[#eef3ff]"
                    >
                      <Send className="w-4 h-4" />
                      {submitting
                        ? 'Đang nộp...'
                        : alreadySubmitted
                          ? 'Đã nộp cho giáo viên'
                          : 'Nộp cho giáo viên'}
                    </button>
                    <button
                      type="button"
                      disabled={grading || countWords(essayText) < 10}
                      onClick={() => handleGrade()}
                      className="inline-flex items-center gap-2 px-6 min-h-[44px] rounded-[12px] bg-[#2456c4] text-white text-[14px] font-semibold disabled:opacity-50 hover:bg-[#1d46a3]"
                    >
                      {grading ? 'Đang chấm bài...' : 'Chấm'}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ==================== STEP 3: CHỮA BÀI (3 CỘT) ==================== */}
        {step === 3 && (
          <div className="space-y-4">
            {/* Sub-header right bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-[13px] text-[#525866]">
                {gradeResult
                  ? 'Bấm vào câu được tô màu để mở thẻ nhận xét tương ứng bên phải.'
                  : 'Chưa có kết quả chấm. Hãy hoàn thành Bước 2 rồi bấm "Chấm".'}
              </div>
              <div className="flex flex-wrap items-center gap-2.5 ml-auto">
                <span className="text-[14px] font-semibold text-[#141418] bg-white border border-[#e3e6ee] rounded-[12px] px-3.5 min-h-[44px] inline-flex items-center">
                  Đã sửa {fixedCount} / {totalHighlights}
                </span>
                {gradeResult && (
                  <button
                    type="button"
                    disabled={submitting || alreadySubmitted || countWords(essayText) < 10}
                    onClick={handleSubmitToTeacher}
                    className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-[12px] border border-[#2456c4] bg-white text-[#2456c4] text-[14px] font-semibold disabled:opacity-50 hover:bg-[#eef3ff]"
                  >
                    <Send className="w-4 h-4" />
                    {submitting
                      ? 'Đang nộp...'
                      : alreadySubmitted
                        ? 'Đã nộp cho giáo viên'
                        : 'Nộp cho giáo viên'}
                  </button>
                )}
                <button
                  type="button"
                  disabled={grading || countWords(essayText) < 10}
                  onClick={() => handleGrade()}
                  className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-[12px] bg-[#2456c4] text-white text-[14px] font-semibold disabled:opacity-50 hover:bg-[#1d46a3]"
                >
                  <RefreshCw className={`w-4 h-4 ${grading ? 'animate-spin' : ''}`} />
                  {grading ? 'Đang chấm lại...' : 'Chấm lại'}
                </button>
              </div>
            </div>

            {submitError && (
              <div className="rounded-[12px] border border-[#e59a8c] bg-[#fff0ed] p-3.5 text-[13px] text-[#8d2415]">
                {submitError}
              </div>
            )}

            {submitSuccess && (
              <div className="rounded-[12px] border border-[#7eb88c] bg-[#e7f4ea] p-3.5 text-[13px] text-[#1f6231]">
                {submitSuccess}
              </div>
            )}

            {gradeError && (
              <div className="rounded-[12px] border border-[#e59a8c] bg-[#fff0ed] p-3.5 text-[13px] text-[#8d2415]">
                {gradeError}
              </div>
            )}

            {!gradeResult ? (
              <div className="bg-white rounded-[16px] border border-[#e3e6ee] p-8 text-center space-y-3">
                <p className="text-[15px] font-semibold">Chưa có bài được chấm</p>
                <p className="text-[13px] text-[#525866]">
                  Vào Bước 2 để tải ảnh bài viết tay (hoặc nhập bài viết) và bấm nút <strong>Chấm</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 min-h-[44px] rounded-[12px] bg-[#2456c4] text-white text-[14px] font-semibold"
                >
                  Quay về Bước 2
                </button>
              </div>
            ) : (
              <>
                {/* 3-column layout matching 220 : 480 : 280 */}
                <div className="flex flex-wrap gap-4 items-start">
                  {/* LEFT COLUMN: Prompt + Outline + View handwriting button */}
                  <aside className="flex-[1_1_220px] min-w-0 bg-white rounded-[16px] border border-[#e3e6ee] p-4 space-y-4">
                    <div>
                      <div className="text-[12px] font-semibold text-[#525866] mb-1">Đề bài</div>
                      <p className="text-[14px] font-semibold leading-snug text-[#141418]">
                        {activePrompt.promptText}
                      </p>
                    </div>

                    <div className="border-t border-[#e3e6ee] pt-3">
                      <div className="text-[12px] font-semibold text-[#525866] mb-1">Dàn ý của em</div>
                      {outlineSummary ? (
                        <pre className="whitespace-pre-wrap font-sans text-[12.5px] text-[#2f3340] leading-relaxed">
                          {outlineSummary}
                        </pre>
                      ) : (
                        <p className="text-[12.5px] text-[#8a8f9c]">Chưa nhập dàn ý ở Bước 1.</p>
                      )}
                    </div>

                    <div className="border-t border-[#e3e6ee] pt-3">
                      <button
                        type="button"
                        disabled={pages.length === 0}
                        onClick={() => setShowImagesModal(true)}
                        className="w-full inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-[12px] border border-[#e3e6ee] text-[13px] font-semibold text-[#141418] hover:bg-[#f8faff] disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <FileImage className="w-4 h-4 text-[#2456c4]" />
                        Xem ảnh bài viết tay
                      </button>
                      {pages.length === 0 && (
                        <p className="text-[11px] text-[#8a8f9c] mt-1.5 text-center">
                          Không có ảnh lưu trong phiên này.
                        </p>
                      )}
                    </div>
                  </aside>

                  {/* CENTER COLUMN: Essay split into 4 sections with word counts & clickable marks */}
                  <main className="flex-[3_1_480px] min-w-0 space-y-3">
                    {SECTION_META.map(({ key, label }) => {
                      const secText = gradeResult.sections[key] || '';
                      const secHighlights = gradeResult.highlights.filter((h) => h.section === key);
                      const isEditing = editingSection === key;
                      return (
                        <section
                          key={key}
                          className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 sm:p-5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-[14px] font-bold text-[#141418]">{label}</h3>
                            <div className="flex items-center gap-3">
                              <span className="text-[12px] font-medium text-[#525866]">
                                {countWords(secText)} chữ
                              </span>
                              <button
                                type="button"
                                onClick={() => setEditingSection(isEditing ? null : key)}
                                className="text-[12px] font-semibold text-[#2456c4] hover:underline"
                              >
                                {isEditing ? 'Xong' : 'Sửa đoạn'}
                              </button>
                            </div>
                          </div>

                          {isEditing ? (
                            <textarea
                              rows={5}
                              value={secText}
                              onChange={(e) => handleSectionTextChange(key, e.target.value)}
                              className="w-full rounded-[10px] border border-[#2456c4] p-3 text-[14.5px] leading-relaxed focus:outline-none"
                            />
                          ) : (
                            <p className="text-[14.5px] leading-[1.75] text-[#141418] whitespace-pre-wrap">
                              {renderSectionWithHighlights(
                                secText,
                                secHighlights,
                                activeHighlightId,
                                fixedIds,
                                focusHighlightCard,
                              )}
                            </p>
                          )}
                        </section>
                      );
                    })}
                  </main>

                  {/* RIGHT COLUMN: Score card + 6 rubric criteria + max 3 feedback cards */}
                  <aside className="flex-[1_1_280px] min-w-0 space-y-3">
                    {/* Score card */}
                    <div className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 space-y-3">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[38px] font-bold leading-none text-[#2456c4] tabular-nums">
                          {formatScoreVn(gradeResult.totalScore)}
                        </span>
                        <span className="text-[15px] font-semibold text-[#525866]">/ 4,0</span>
                      </div>

                      <p className="text-[12px] font-semibold text-[#525866] bg-[#f6f7fb] rounded-[8px] px-2.5 py-1.5">
                        Điểm AI tham khảo, giáo viên quyết định
                      </p>

                      <div className="divide-y divide-[#eef0f5]">
                        {gradeResult.criteria.map((c) => (
                          <div key={c.key} className="py-1.5 flex items-center justify-between gap-2 text-[13px]">
                            <span className="text-[#2f3340]">{c.name}</span>
                            <span className="font-semibold text-[#141418] tabular-nums shrink-0">
                              {formatScoreVn(c.score)} / {formatScoreVn(c.maxScore)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-[#e3e6ee] text-[13px] leading-snug">
                        <span className="font-bold text-[#141418]">Việc cần làm tiếp: </span>
                        <span className="text-[#2f3340]">{gradeResult.nextAction}</span>
                      </div>
                    </div>

                    {/* Max 3 feedback cards */}
                    {gradeResult.highlights.map((hl) => {
                      const st = SEVERITY_STYLE[hl.severity];
                      const isActive = activeHighlightId === hl.id;
                      const isFixed = fixedIds.has(hl.id);
                      const secLabel = SECTION_META.find((m) => m.key === hl.section)?.label || 'Thân bài';
                      return (
                        <div
                          id={`nlxh-card-${hl.id}`}
                          key={hl.id}
                          onClick={() => setActiveHighlightId(hl.id)}
                          style={{
                            borderColor: isFixed ? '#7eb88c' : st.border,
                            borderWidth: isActive ? 2 : 1.5,
                          }}
                          className="bg-white rounded-[16px] p-4 space-y-2 cursor-pointer transition-all"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-[13.5px] font-bold text-[#141418] leading-snug">
                              {hl.title}
                            </div>
                            <span
                              style={{ backgroundColor: isFixed ? '#e7f4ea' : st.badgeBg }}
                              className="text-[11px] font-semibold px-2 py-0.5 rounded-[6px] shrink-0 text-[#141418]"
                            >
                              {isFixed ? 'Đã sửa' : secLabel}
                            </span>
                          </div>
                          <p className="text-[12.5px] text-[#2f3340] leading-relaxed">
                            {hl.reason}
                          </p>
                          <p className="text-[12.5px] font-medium text-[#2456c4] leading-relaxed">
                            Gợi mở: {hl.question}
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFixed(hl.id);
                            }}
                            className={`w-full min-h-[38px] rounded-[10px] text-[12.5px] font-semibold border transition-colors ${
                              isFixed
                                ? 'bg-[#e7f4ea] border-[#7eb88c] text-[#1f6231]'
                                : 'bg-white border-[#e3e6ee] text-[#141418] hover:bg-[#f8faff]'
                            }`}
                          >
                            {isFixed ? 'Đã sửa ✓ (bấm để hoàn tác)' : 'Đánh dấu đã sửa'}
                          </button>
                        </div>
                      );
                    })}
                  </aside>
                </div>

                {/* Reference excerpt: only shown if the prompt has its own reference excerpt */}
                {activePrompt.referenceExcerpt.trim() && (
                  <section className="bg-white rounded-[16px] border border-[#e3e6ee] p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      {referenceUnlocked ? (
                        <Unlock className="w-4 h-4 text-[#206a38]" />
                      ) : (
                        <Lock className="w-4 h-4 text-[#8a8f9c]" />
                      )}
                      <h3 className="text-[15px] font-bold text-[#141418]">
                        Bài tham khảo (tập chép 1 đoạn hay)
                      </h3>
                    </div>

                    {!referenceUnlocked ? (
                      <p className="text-[13px] text-[#525866]">
                        Hãy sửa và đánh dấu xong cả {totalHighlights} thẻ nhận xét ({fixedCount}/{totalHighlights}) để mở đoạn văn tham khảo nhé.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        <blockquote className="rounded-[12px] bg-[#f8faff] border border-[#d5ddf0] p-4 text-[14px] leading-relaxed text-[#141418]">
                          {activePrompt.referenceExcerpt}
                        </blockquote>
                        <div>
                          <label htmlFor="nlxh-shadow" className="block text-[12.5px] font-semibold text-[#525866] mb-1">
                            Tự chép hoặc viết lại theo giọng văn của em để ghi nhớ cách nối ý:
                          </label>
                          <textarea
                            id="nlxh-shadow"
                            rows={3}
                            value={shadowCopy}
                            onChange={(e) => setShadowCopy(e.target.value)}
                            placeholder="Gõ lại 1 đoạn em thấy hay nhất..."
                            className="w-full rounded-[10px] border border-[#e3e6ee] p-3 text-[13.5px] focus:outline-none focus:border-[#2456c4]"
                          />
                        </div>
                      </div>
                    )}
                  </section>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Modal: View in-memory handwriting images */}
      {showImagesModal && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          onClick={() => setShowImagesModal(false)}
        >
          <div
            className="bg-white rounded-[16px] border border-[#e3e6ee] max-w-[820px] w-full max-h-[88vh] overflow-y-auto p-4 sm:p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-bold">Ảnh bài viết tay (chỉ hiển thị trong phiên này)</h3>
              <button
                type="button"
                onClick={() => setShowImagesModal(false)}
                className="p-1.5 rounded-[10px] hover:bg-[#f1f3fa]"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              {pages.map((p, i) => (
                <div key={p.id} className="space-y-1.5">
                  <div className="text-[12px] font-semibold text-[#525866]">
                    Trang {i + 1}: {p.name}
                  </div>
                  {p.isPdf ? (
                    <iframe
                      src={p.previewUrl}
                      title={`Xem PDF trang ${i + 1}`}
                      className="w-full h-[460px] rounded-[10px] border border-[#e3e6ee]"
                    />
                  ) : (
                    <img
                      src={p.previewUrl}
                      alt={`Bài viết tay trang ${i + 1}`}
                      className="w-full rounded-[10px] border border-[#e3e6ee] bg-white"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
