import { useState } from 'react';
import { Printer, Plus, Trash2, BookMarked } from 'lucide-react';
import {
  type NotebookEntry,
  type Subject,
  type UserProfile,
  SUBJECT_META,
} from '../types';
import { SUBJECT_FILTERS } from '../data/seedContent';

interface NotebookViewProps {
  profile: UserProfile | null;
  presets: NotebookEntry[];
  userEntries: NotebookEntry[];
  onAddEntry: (entry: {
    subject: Subject;
    category: string;
    title: string;
    content: string;
    example?: string;
    sourceRef?: string;
  }) => Promise<void>;
  onDeleteEntry: (entryId: string) => Promise<void>;
  onOpenAuth: () => void;
}

export function NotebookView({
  profile,
  presets,
  userEntries,
  onAddEntry,
  onDeleteEntry,
  onOpenAuth,
}: NotebookViewProps) {
  const [filterSubject, setFilterSubject] = useState<'all' | Subject>('all');
  const [scope, setScope] = useState<'all' | 'mine'>('all');
  const [showAdd, setShowAdd] = useState(false);

  const [subject, setSubject] = useState<Subject>('toan');
  const [category, setCategory] = useState('Ghi chú trọng tâm');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [example, setExample] = useState('');
  const [busy, setBusy] = useState(false);

  const combined =
    scope === 'mine' ? userEntries : [...userEntries, ...presets];

  const visibleEntries = combined.filter((item) =>
    filterSubject === 'all' ? true : item.subject === filterSubject,
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) {
      onOpenAuth();
      return;
    }
    setBusy(true);
    try {
      await onAddEntry({
        subject,
        category: category.trim() || 'Ghi chú cá nhân',
        title: title.trim(),
        content: content.trim(),
        example: example.trim() || undefined,
      });
      setTitle('');
      setContent('');
      setExample('');
      setShowAdd(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Print-only clean header */}
      <div className="print-only mb-6 border-b border-[#141418] pb-3">
        <h1 className="text-2xl font-bold text-[#141418]">astra — Sổ tay ôn thi vào lớp 10</h1>
        <p className="text-xs text-[#52525E] mt-1">
          {profile ? `Học sinh: ${profile.displayName} · ` : ''}
          Bản in tổng hợp ({filterSubject === 'all' ? 'Toán, Ngữ văn & Tiếng Anh' : SUBJECT_META[filterSubject].label})
        </p>
      </div>

      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#141418]">Sổ tay số (có thể in)</h1>
          <p className="text-sm text-[#52525E] mt-1">
            Tổng hợp công thức Toán, khung Đọc hiểu/NLXH và từ vựng Tiếng Anh — xuất PDF hoặc in giấy A4 gọn gàng.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#E6E8EE] text-sm font-semibold text-[#141418] hover:border-[#141418] transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Thêm ghi chú
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EF3D8B] text-white text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Printer className="w-4 h-4" /> In sổ tay (A4 / PDF)
          </button>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="no-print bg-[#FFFEF3] border border-[#F2E8B6] rounded-2xl p-6 space-y-4 max-w-2xl"
        >
          <h2 className="text-base font-bold text-[#141418]">Thêm mục mới vào Sổ tay cá nhân</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as Subject)}
              className="px-3.5 py-2.5 rounded-xl border border-black/10 bg-white text-sm"
            >
              <option value="toan">Toán</option>
              <option value="van">Ngữ văn</option>
              <option value="anh">Tiếng Anh</option>
            </select>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Chuyên đề"
              className="px-3.5 py-2.5 rounded-xl border border-black/10 bg-white text-sm"
            />
          </div>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề ngắn gọn (VD: Công thức tính góc nâng)"
            className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-white text-sm"
          />
          <textarea
            required
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Nội dung ghi nhớ..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-white text-sm"
          />
          <input
            value={example}
            onChange={(e) => setExample(e.target.value)}
            placeholder="Ví dụ minh họa (không bắt buộc)"
            className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-white text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="px-5 py-2.5 rounded-xl bg-[#141418] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {busy ? 'Đang lưu...' : 'Lưu vào sổ tay'}
          </button>
        </form>
      )}

      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#F4F5F8]">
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

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F5F8]">
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              scope === 'all' ? 'bg-white text-[#141418] shadow-sm' : 'text-[#52525E]'
            }`}
          >
            Tất cả ({presets.length + userEntries.length})
          </button>
          <button
            type="button"
            onClick={() => setScope('mine')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              scope === 'mine' ? 'bg-white text-[#141418] shadow-sm' : 'text-[#52525E]'
            }`}
          >
            Mục đã lưu ({userEntries.length})
          </button>
        </div>
      </div>

      {visibleEntries.length === 0 ? (
        <div className="bg-[#FFFEF3] border border-dashed border-[#E6D99C] rounded-2xl p-10 text-center">
          <BookMarked className="w-6 h-6 text-[#52525E] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#141418]">Chưa có ghi chú cá nhân nào</p>
          <p className="text-xs text-[#52525E] mt-1">
            Hãy bấm biểu tượng lưu ở mục Học, Bài mẫu hoặc nhấn "Thêm ghi chú" phía trên.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleEntries.map((entry) => {
            const meta = SUBJECT_META[entry.subject];
            return (
              <article
                key={entry.id}
                style={{ backgroundColor: meta.bg, borderColor: meta.border }}
                className="print-card rounded-2xl border p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span className="text-xs text-[#52525E]">
                      {meta.label} · {entry.category}
                      {entry.isPreset ? ' · Mẫu gợi ý' : ' · Đã lưu'}
                    </span>
                    {!entry.isPreset && (
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label="Xóa ghi chú"
                        className="no-print p-1 text-[#52525E] hover:text-[#EF3D8B]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-[#141418] mb-2">{entry.title}</h3>
                  <p className="text-sm text-[#141418] leading-relaxed whitespace-pre-line">
                    {entry.content}
                  </p>
                </div>

                {entry.example && (
                  <div className="bg-white/90 rounded-xl border border-black/5 p-3 text-xs text-[#141418]/85">
                    <span className="font-semibold">Ví dụ / Lưu ý: </span>
                    {entry.example}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
