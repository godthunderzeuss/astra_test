import { useState } from 'react';
import { ArrowLeft, Plus, Scissors, Sparkles, BookMarked, AlertCircle } from 'lucide-react';
import {
  type SampleSegment,
  type SampleWork,
  type Subject,
  type UserProfile,
  SUBJECT_META,
} from '../types';
import { SUBJECT_FILTERS } from '../data/seedContent';
import { splitSampleTextLocally } from '../lib/textSplitter';

interface SamplesViewProps {
  profile: UserProfile | null;
  samples: SampleWork[];
  onCreateSample: (
    data: Omit<SampleWork, 'id' | 'authorId' | 'authorName' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onSaveToNotebook: (entry: {
    subject: Subject;
    category: string;
    title: string;
    content: string;
    sourceRef?: string;
  }) => Promise<void>;
  onOpenAuth: () => void;
}

function calcAccuracy(target: string, typed: string): number {
  const tWords = target.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const uWords = typed.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tWords.length === 0 || uWords.length === 0) return 0;
  let matches = 0;
  const maxLen = Math.min(tWords.length, uWords.length);
  for (let i = 0; i < maxLen; i += 1) {
    if (uWords[i] === tWords[i]) matches += 1;
  }
  return Math.round((matches / tWords.length) * 100);
}

export function SamplesView({
  profile,
  samples,
  onCreateSample,
  onSaveToNotebook,
  onOpenAuth,
}: SamplesViewProps) {
  const isTeacher = profile?.role === 'teacher';
  const [filterSubject, setFilterSubject] = useState<'all' | Subject>('all');
  const [activeSample, setActiveSample] = useState<SampleWork | null>(null);
  const [studyMode, setStudyMode] = useState<'analyze' | 'shadow'>('analyze');
  const [typedMap, setTypedMap] = useState<Record<number, string>>({});

  // Teacher Upload + Auto Splitter state
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<Subject>('van');
  const [category, setCategory] = useState('Nghị luận văn học');
  const [scoreTag, setScoreTag] = useState('8,5 / 10');
  const [promptSummary, setPromptSummary] = useState('');
  const [rawText, setRawText] = useState('');
  const [segments, setSegments] = useState<SampleSegment[]>([]);
  const [splitLoading, setSplitLoading] = useState(false);
  const [splitError, setSplitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const filtered = samples.filter((s) =>
    filterSubject === 'all' ? true : s.subject === filterSubject,
  );

  const handleLocalSplit = () => {
    setSplitError(null);
    const result = splitSampleTextLocally(rawText, subject);
    if (result.length === 0) {
      setSplitError('Hãy dán nội dung bài mẫu trước khi tách đoạn.');
      return;
    }
    setSegments(result);
  };

  const handleAiSplit = async () => {
    if (!rawText.trim()) {
      setSplitError('Hãy dán nội dung bài mẫu trước khi tách bằng AI.');
      return;
    }
    setSplitLoading(true);
    setSplitError(null);
    try {
      const res = await fetch('/api/ai/split-sample', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, rawText }),
      });
      const data = (await res.json()) as { segments?: SampleSegment[]; message?: string };
      if (!res.ok) {
        setSplitError(data.message || 'Không tách đoạn được bằng AI. Hãy dùng nút Tách nhanh tự động.');
        return;
      }
      setSegments(data.segments ?? []);
    } catch {
      setSplitError('Không kết nối được AI. Bạn có thể bấm "Tách nhanh tự động".');
    } finally {
      setSplitLoading(false);
    }
  };

  const handlePublishSample = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) {
      onOpenAuth();
      return;
    }
    if (segments.length === 0) {
      setSplitError('Hãy bấm tách bài mẫu thành các đoạn/bước trước khi xuất bản.');
      return;
    }
    setSaving(true);
    try {
      await onCreateSample({
        title: title.trim(),
        subject,
        category: category.trim() || SUBJECT_META[subject].label,
        scoreTag: scoreTag.trim(),
        promptSummary: promptSummary.trim(),
        segments,
      });
      setTitle('');
      setPromptSummary('');
      setRawText('');
      setSegments([]);
      setShowCreate(false);
    } finally {
      setSaving(false);
    }
  };

  if (activeSample) {
    const meta = SUBJECT_META[activeSample.subject];
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveSample(null);
              setTypedMap({});
            }}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#52525E] hover:text-[#141418]"
          >
            <ArrowLeft className="w-4 h-4" /> Quay lại thư viện bài mẫu
          </button>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F5F8]">
            <button
              type="button"
              onClick={() => setStudyMode('analyze')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                studyMode === 'analyze' ? 'bg-white text-[#141418] shadow-sm' : 'text-[#52525E]'
              }`}
            >
              Phân tích từng bước
            </button>
            <button
              type="button"
              onClick={() => setStudyMode('shadow')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                studyMode === 'shadow' ? 'bg-[#FFE26F] text-[#141418]' : 'text-[#52525E]'
              }`}
            >
              Chép mẫu chủ động
            </button>
          </div>
        </div>

        <div
          style={{ backgroundColor: meta.bg, borderColor: meta.border }}
          className="rounded-2xl border p-6"
        >
          <p className="text-xs text-[#52525E] mb-1">
            {meta.label} · {activeSample.category}
            {activeSample.scoreTag ? ` · Điểm mẫu: ${activeSample.scoreTag}` : ''} ·{' '}
            {activeSample.authorName}
          </p>
          <h1 className="text-2xl font-bold text-[#141418] mb-2">{activeSample.title}</h1>
          {activeSample.promptSummary && (
            <p className="text-sm text-[#141418]/85">{activeSample.promptSummary}</p>
          )}
        </div>

        <div className="space-y-4">
          {activeSample.segments.map((seg, idx) => {
            const typed = typedMap[idx] ?? '';
            const acc = calcAccuracy(seg.content, typed);
            return (
              <div
                key={idx}
                className="bg-white border border-[#E6E8EE] rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-5"
              >
                <div className="lg:col-span-8 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#141418]">
                      0{idx + 1}. {seg.label}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveToNotebook({
                          subject: activeSample.subject,
                          category: `Bài mẫu · ${activeSample.category}`,
                          title: seg.label,
                          content: `${seg.content}\n\nGhi chú: ${seg.analysis}`,
                          sourceRef: activeSample.title,
                        })
                      }
                      className="text-xs text-[#52525E] hover:text-[#EF3D8B] inline-flex items-center gap-1"
                    >
                      <BookMarked className="w-3.5 h-3.5" /> Lưu đoạn
                    </button>
                  </div>

                  {studyMode === 'analyze' ? (
                    <p className="text-[15px] leading-relaxed text-[#141418] whitespace-pre-line">
                      {seg.content}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      <p className="text-sm leading-relaxed text-[#141418]/40 bg-[#F9FAFB] rounded-xl p-3 border border-dashed border-[#D4D4D8] whitespace-pre-line select-none">
                        {seg.content}
                      </p>
                      <textarea
                        rows={3}
                        value={typed}
                        onChange={(e) => setTypedMap((prev) => ({ ...prev, [idx]: e.target.value }))}
                        placeholder="Gõ lại đoạn mẫu theo nhịp của bạn để ghi nhớ cấu trúc..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm focus:outline-none focus:border-[#EF3D8B]"
                      />
                      <div className="text-xs font-mono tabular-nums text-[#52525E]">
                        Độ khớp từ vựng: <span className="font-bold text-[#141418]">{acc}%</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-4 bg-[#FFFEF3] border border-[#F2E8B6] rounded-xl p-4 h-fit">
                  <div className="text-xs font-bold text-[#141418] mb-1">
                    Vì sao đoạn này ăn điểm?
                  </div>
                  <p className="text-xs text-[#52525E] leading-relaxed">{seg.analysis}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#141418]">Thư viện bài mẫu chia đoạn</h1>
          <p className="text-sm text-[#52525E] mt-1">
            Giáo viên đăng nguyên bài mẫu, hệ thống hỗ trợ tự động tách từng bước/đoạn để học sinh dễ học và chép lại.
          </p>
        </div>

        {isTeacher && (
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EF3D8B] text-white text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> {showCreate ? 'Đóng khung đăng' : 'Đăng bài mẫu mới'}
          </button>
        )}
      </div>

      {showCreate && isTeacher && (
        <form
          onSubmit={handlePublishSample}
          className="bg-white border border-[#E6E8EE] rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-[#141418]">
            Đăng bài mẫu & tự động chia đoạn/bước
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tên bài mẫu"
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm focus:outline-none focus:border-[#EF3D8B]"
            />
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as Subject)}
              className="px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm bg-white"
            >
              <option value="toan">Toán</option>
              <option value="van">Ngữ văn</option>
              <option value="anh">Tiếng Anh</option>
            </select>
            <input
              value={scoreTag}
              onChange={(e) => setScoreTag(e.target.value)}
              placeholder="VD: 8,5 / 10"
              className="px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Dạng bài (VD: Nghị luận xã hội, Hệ thức lượng...)"
              className="px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm"
            />
            <input
              value={promptSummary}
              onChange={(e) => setPromptSummary(e.target.value)}
              placeholder="Tóm tắt đề bài (không bắt buộc)"
              className="px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#52525E] mb-1.5">
              Dán toàn bộ bài mẫu của giáo viên vào đây
            </label>
            <textarea
              rows={6}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Cách nhau bằng dòng trống hoặc tiêu đề Bước 1:, Mở bài:, Thân bài:, Kết bài:..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm focus:outline-none focus:border-[#EF3D8B]"
            />
            <div className="flex flex-wrap items-center gap-2.5 mt-3">
              <button
                type="button"
                onClick={handleLocalSplit}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFE26F] text-[#141418] text-xs font-semibold hover:opacity-90"
              >
                <Scissors className="w-3.5 h-3.5" /> Tách nhanh tự động
              </button>
              <button
                type="button"
                disabled={splitLoading}
                onClick={handleAiSplit}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#61D0FF] text-[#141418] text-xs font-semibold hover:opacity-90 disabled:opacity-60"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {splitLoading ? 'AI đang chia...' : 'Tách & ghi chú bằng AI'}
              </button>
            </div>
          </div>

          {splitError && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-[#FFF0F6] text-xs text-[#141418]">
              <AlertCircle className="w-4 h-4 text-[#EF3D8B] shrink-0 mt-0.5" />
              <span>{splitError}</span>
            </div>
          )}

          {segments.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-[#F1F3F7]">
              <div className="text-xs font-bold text-[#141418]">
                Xem trước & chỉnh sửa {segments.length} phần đã chia:
              </div>
              {segments.map((seg, i) => (
                <div key={i} className="bg-[#FFFEF3] border border-[#F2E8B6] rounded-xl p-4 space-y-2">
                  <input
                    value={seg.label}
                    onChange={(e) => {
                      const next = [...segments];
                      next[i] = { ...seg, label: e.target.value };
                      setSegments(next);
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-white border border-black/10 text-xs font-bold"
                  />
                  <textarea
                    rows={2}
                    value={seg.content}
                    onChange={(e) => {
                      const next = [...segments];
                      next[i] = { ...seg, content: e.target.value };
                      setSegments(next);
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-white border border-black/10 text-xs"
                  />
                  <input
                    value={seg.analysis}
                    onChange={(e) => {
                      const next = [...segments];
                      next[i] = { ...seg, analysis: e.target.value };
                      setSegments(next);
                    }}
                    placeholder="Ghi chú điểm hay của đoạn này..."
                    className="w-full px-3 py-1.5 rounded-lg bg-white border border-black/10 text-xs text-[#52525E]"
                  />
                </div>
              ))}

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-[#141418] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
              >
                {saving ? 'Đang lưu bài mẫu...' : 'Xuất bản bài mẫu'}
              </button>
            </div>
          )}
        </form>
      )}

      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#F4F5F8] w-fit">
        {SUBJECT_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilterSubject(f.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              filterSubject === f.id ? 'bg-white text-[#141418] shadow-sm' : 'text-[#52525E]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((sample) => {
          const meta = SUBJECT_META[sample.subject];
          return (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                setActiveSample(sample);
                setStudyMode('analyze');
              }}
              style={{ backgroundColor: meta.bg, borderColor: meta.border }}
              className="text-left rounded-2xl border p-5 flex flex-col justify-between gap-4 hover:border-[#141418] transition-colors"
            >
              <div>
                <p className="text-xs text-[#52525E] mb-1">
                  {meta.label} · {sample.category}
                  {sample.scoreTag ? ` · ${sample.scoreTag}` : ''}
                </p>
                <h3 className="text-base font-bold text-[#141418] mb-2">{sample.title}</h3>
                {sample.promptSummary && (
                  <p className="text-xs text-[#141418]/80 line-clamp-2">{sample.promptSummary}</p>
                )}
              </div>
              <div className="flex items-center justify-between text-xs font-medium text-[#141418] pt-3 border-t border-black/10">
                <span>{sample.segments.length} phần chia sẵn</span>
                <span className="font-semibold">Mở học →</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
