import { useState } from 'react';
import { Eye, EyeOff, ArrowRightLeft, BookMarked, RotateCw, CheckCircle2, AlertCircle } from 'lucide-react';
import type { Assignment, Subject, VocabProgressRecord } from '../types';
import {
  MATH_PATTERNS,
  LITERATURE_READING_TYPES,
  LITERATURE_OUTLINES,
} from '../data/seedContent';

interface LearnViewProps {
  initialSubject: Subject;
  assignments: Assignment[];
  vocabProgress: VocabProgressRecord[];
  onToggleVocabMastered: (assignmentId: string, term: string, nextMastered: boolean) => Promise<void>;
  onSaveToNotebook: (entry: {
    subject: Subject;
    category: string;
    title: string;
    content: string;
    example?: string;
    sourceRef?: string;
  }) => Promise<void>;
}

interface TranslateResponse {
  translation: string;
  keyVocab: Array<{ term: string; meaning: string; note: string }>;
  grammarTip: string;
}

export function LearnView({
  initialSubject,
  assignments,
  vocabProgress,
  onToggleVocabMastered,
  onSaveToNotebook,
}: LearnViewProps) {
  const [subject, setSubject] = useState<Subject>(initialSubject);
  const [revealedMathIds, setRevealedMathIds] = useState<Record<string, boolean>>({});
  const [litMode, setLitMode] = useState<'reading' | 'nlvh' | 'nlxh'>('reading');

  // English post-exam vocab & structure practice
  const [flippedCard, setFlippedCard] = useState<Record<string, boolean>>({});
  const [quizInputs, setQuizInputs] = useState<Record<string, string>>({});
  const [quizChecked, setQuizChecked] = useState<Record<string, boolean>>({});
  const [engMode, setEngMode] = useState<'cards' | 'quiz' | 'translate'>('cards');

  // AI Translate state
  const [transDir, setTransDir] = useState<'en-vi' | 'vi-en'>('en-vi');
  const [transText, setTransText] = useState('');
  const [transLoading, setTransLoading] = useState(false);
  const [transError, setTransError] = useState<string | null>(null);
  const [transResult, setTransResult] = useState<TranslateResponse | null>(null);

  const allEnglishItems = assignments
    .filter((a) => a.subject === 'anh' && (a.englishPractice?.length ?? 0) > 0)
    .flatMap((a) =>
      (a.englishPractice ?? []).map((item) => ({
        ...item,
        assignmentId: a.id,
        assignmentTitle: a.title,
      })),
    );

  const isMastered = (assignmentId: string, term: string) =>
    vocabProgress.some((p) => p.assignmentId === assignmentId && p.term === term && p.mastered);

  const masteredCount = allEnglishItems.filter((item) =>
    isMastered(item.assignmentId, item.term),
  ).length;

  const handleTranslate = async () => {
    if (!transText.trim()) return;
    setTransLoading(true);
    setTransError(null);
    try {
      const res = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: transText, direction: transDir }),
      });
      const data = (await res.json()) as TranslateResponse & { message?: string };
      if (!res.ok) {
        setTransError(data.message || 'Không dịch được nội dung này.');
        return;
      }
      setTransResult(data);
    } catch {
      setTransError('Không kết nối được tới máy chủ AI.');
    } finally {
      setTransLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#141418]">Học theo từng môn</h1>
          <p className="text-sm text-[#52525E] mt-1">
            Ôn dạng bài Toán, tư duy Đọc hiểu – dàn bài Văn, và luyện lại vocab/cấu trúc sau đề Anh.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#F4F5F8]">
          {[
            { id: 'toan' as Subject, label: 'Toán · Dạng bài' },
            { id: 'van' as Subject, label: 'Ngữ văn · Tư duy & Dàn bài' },
            { id: 'anh' as Subject, label: 'Tiếng Anh · Practice & Dịch' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubject(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                subject === tab.id
                  ? 'bg-white text-[#141418] shadow-sm'
                  : 'text-[#52525E] hover:text-[#141418]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TOAN: Archetypes with Think-First step reveal */}
      {subject === 'toan' && (
        <div className="space-y-4">
          {MATH_PATTERNS.map((pattern) => {
            const open = Boolean(revealedMathIds[pattern.id]);
            return (
              <div
                key={pattern.id}
                className="bg-[#E0E8FA] border border-[#C7D6F5] rounded-2xl p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <p className="text-xs text-[#52525E] mb-1">
                      {pattern.points} · {pattern.frequency}
                    </p>
                    <h2 className="text-lg font-bold text-[#141418]">{pattern.title}</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onSaveToNotebook({
                          subject: 'toan',
                          category: 'Dạng bài Toán',
                          title: pattern.title,
                          content: pattern.steps.join('\n'),
                          example: pattern.quickFormula,
                        })
                      }
                      className="p-2 rounded-xl bg-white border border-black/10 text-[#141418] hover:border-[#EF3D8B] transition-colors"
                      aria-label="Lưu vào Sổ tay"
                    >
                      <BookMarked className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedMathIds((prev) => ({ ...prev, [pattern.id]: !open }))
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-black/10 text-xs font-semibold text-[#141418] hover:border-[#141418] transition-colors whitespace-nowrap"
                    >
                      {open ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {open ? 'Ẩn hướng dẫn' : 'Tôi đã nghĩ xong, xem gợi ý'}
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-black/5 p-4 text-sm text-[#141418] mb-3">
                  <span className="text-xs font-semibold text-[#52525E] block mb-1">
                    Ví dụ điển hình
                  </span>
                  {pattern.examplePrompt}
                </div>

                {open && (
                  <div className="bg-white rounded-xl border border-black/5 p-5 space-y-3">
                    <div className="text-xs font-bold text-[#141418]">Các bước tư duy</div>
                    <ol className="list-decimal list-inside space-y-1.5 text-sm text-[#141418]">
                      {pattern.steps.map((s, i) => (
                        <li key={i} className="leading-relaxed">
                          {s}
                        </li>
                      ))}
                    </ol>
                    <div className="pt-3 border-t border-[#F1F3F7] flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span className="font-mono text-[#141418] bg-[#E0E8FA]/60 px-3 py-1.5 rounded-lg">
                        {pattern.quickFormula}
                      </span>
                      <span className="text-[#EF3D8B] font-medium">
                        Lưu ý dễ mất điểm: {pattern.commonTrap}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* NGU VAN: Reading comprehension thinking + NLVH & NLXH Outlines */}
      {subject === 'van' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#FFFEF3] border border-[#F2E8B6] w-fit">
            {[
              { id: 'reading' as const, label: 'Đọc hiểu (4,0đ) · Dạng câu hỏi' },
              { id: 'nlvh' as const, label: 'Dàn bài đoạn NLVH (2,0đ)' },
              { id: 'nlxh' as const, label: 'Dàn bài bài NLXH (4,0đ)' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setLitMode(t.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  litMode === t.id
                    ? 'bg-[#FFE26F] text-[#141418]'
                    : 'text-[#52525E] hover:text-[#141418]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {litMode === 'reading' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {LITERATURE_READING_TYPES.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#FFFEF3] border border-[#F2E8B6] rounded-2xl p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <p className="text-xs text-[#52525E]">{item.points}</p>
                        <h3 className="text-base font-bold text-[#141418]">{item.type}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onSaveToNotebook({
                            subject: 'van',
                            category: 'Đọc hiểu',
                            title: item.type,
                            content: item.thinkingFlow.join('\n'),
                            example: item.answerTemplate,
                          })
                        }
                        aria-label="Lưu vào Sổ tay"
                        className="p-1.5 text-[#52525E] hover:text-[#EF3D8B] transition-colors"
                      >
                        <BookMarked className="w-4 h-4" />
                      </button>
                    </div>
                    <ol className="list-decimal list-inside space-y-1.5 text-sm text-[#141418] mb-4">
                      {item.thinkingFlow.map((step, i) => (
                        <li key={i} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="space-y-2 pt-3 border-t border-[#F2E8B6]">
                    <div className="bg-white rounded-xl p-3 text-xs text-[#141418] border border-black/5">
                      <span className="font-bold">Khung trả lời gợi ý: </span>
                      {item.answerTemplate}
                    </div>
                    <p className="text-xs text-[#EF3D8B] font-medium">Tránh lỗi: {item.watchOut}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            (() => {
              const outline = LITERATURE_OUTLINES[litMode];
              return (
                <div className="bg-[#FFFEF3] border border-[#F2E8B6] rounded-2xl p-6 max-w-3xl space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-[#141418]">{outline.title}</h2>
                      <p className="text-xs text-[#52525E] mt-1">{outline.target}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveToNotebook({
                          subject: 'van',
                          category: litMode === 'nlvh' ? 'NLVH' : 'NLXH',
                          title: outline.title,
                          content: outline.steps.map((s) => `${s.label}: ${s.detail}`).join('\n'),
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-black/10 text-xs font-semibold text-[#141418] hover:border-[#EF3D8B] transition-colors"
                    >
                      <BookMarked className="w-3.5 h-3.5" /> Lưu dàn bài
                    </button>
                  </div>

                  <div className="space-y-3">
                    {outline.steps.map((step, idx) => (
                      <div
                        key={idx}
                        className="bg-white rounded-xl border border-black/5 p-4 flex gap-4 items-start"
                      >
                        <span className="w-7 h-7 rounded-lg bg-[#FFE26F] text-[#141418] font-mono tabular-nums text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="text-sm font-bold text-[#141418] mb-0.5">{step.label}</div>
                          <p className="text-sm text-[#52525E] leading-relaxed">{step.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* TIENG ANH: Post-Exam Vocab & Structure Practice + AI Translate */}
      {subject === 'anh' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#E8F7D0] border border-[#C9E6A4] w-fit">
              {[
                { id: 'cards' as const, label: 'Flashcard Vocab & Cấu trúc' },
                { id: 'quiz' as const, label: 'Luyện điền từ nhanh' },
                { id: 'translate' as const, label: 'Dịch Anh ⇄ Việt (AI)' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEngMode(t.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    engMode === t.id
                      ? 'bg-[#B5ED79] text-[#141418]'
                      : 'text-[#141418]/70 hover:text-[#141418]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="text-xs font-medium text-[#141418] bg-white border border-[#E6E8EE] px-3.5 py-2 rounded-xl font-mono tabular-nums">
              Đã nắm vững: {masteredCount} / {allEnglishItems.length}
            </div>
          </div>

          {engMode === 'cards' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allEnglishItems.map((item, idx) => {
                const key = `${item.assignmentId}__${item.term}__${idx}`;
                const flipped = Boolean(flippedCard[key]);
                const mastered = isMastered(item.assignmentId, item.term);
                return (
                  <div
                    key={key}
                    className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                      mastered
                        ? 'bg-[#E8F7D0] border-[#141418]'
                        : 'bg-white border-[#E6E8EE]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setFlippedCard((prev) => ({ ...prev, [key]: !flipped }))}
                      className="text-left min-h-[120px] flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between text-xs text-[#52525E] mb-2">
                        <span className="truncate max-w-[80%]">{item.assignmentTitle}</span>
                        <RotateCw className="w-3.5 h-3.5 shrink-0" />
                      </div>
                      {!flipped ? (
                        <div>
                          <div className="text-lg font-bold text-[#141418]">{item.term}</div>
                          <p className="text-xs text-[#52525E] mt-1">
                            Nhấn để lật xem nghĩa & cấu trúc
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <div className="text-sm font-bold text-[#141418]">{item.meaning}</div>
                          <p className="text-xs text-[#52525E]">{item.structureNote}</p>
                          {item.example && (
                            <p className="text-xs text-[#141418] italic pt-1">{item.example}</p>
                          )}
                        </div>
                      )}
                    </button>

                    <div className="flex items-center justify-between pt-3 border-t border-black/10 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onToggleVocabMastered(item.assignmentId, item.term, !mastered)
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          mastered
                            ? 'bg-[#141418] text-white'
                            : 'bg-[#E8F7D0] text-[#141418] hover:bg-[#B5ED79]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {mastered ? 'Đã thuộc' : 'Đánh dấu đã thuộc'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onSaveToNotebook({
                            subject: 'anh',
                            category: 'Từ vựng sau đề',
                            title: item.term,
                            content: `${item.meaning}\n${item.structureNote}`,
                            example: item.example,
                            sourceRef: item.assignmentTitle,
                          })
                        }
                        aria-label="Lưu vào sổ tay"
                        className="p-1.5 text-[#52525E] hover:text-[#EF3D8B]"
                      >
                        <BookMarked className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {engMode === 'quiz' && (
            <div className="space-y-3 max-w-2xl">
              {allEnglishItems
                .filter((item) => item.quizBlank && item.quizAnswer)
                .map((item, idx) => {
                  const key = `${item.assignmentId}__${idx}`;
                  const userVal = quizInputs[key] ?? '';
                  const checked = Boolean(quizChecked[key]);
                  const isCorrect =
                    userVal.trim().toLowerCase() === (item.quizAnswer ?? '').trim().toLowerCase();
                  return (
                    <div
                      key={key}
                      className="bg-white border border-[#E6E8EE] rounded-2xl p-5 space-y-3"
                    >
                      <div className="text-xs text-[#52525E]">
                        Gợi ý nghĩa: <span className="font-semibold text-[#141418]">{item.meaning}</span>
                      </div>
                      <p className="text-sm font-medium text-[#141418]">{item.quizBlank}</p>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          value={userVal}
                          onChange={(e) => {
                            setQuizInputs((prev) => ({ ...prev, [key]: e.target.value }));
                            setQuizChecked((prev) => ({ ...prev, [key]: false }));
                          }}
                          placeholder="Nhập từ/cụm cần điền..."
                          className="flex-1 min-w-[180px] px-3.5 py-2 rounded-xl border border-[#E6E8EE] text-sm focus:outline-none focus:border-[#EF3D8B]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setQuizChecked((prev) => ({ ...prev, [key]: true }));
                            if (isCorrect) {
                              void onToggleVocabMastered(item.assignmentId, item.term, true);
                            }
                          }}
                          className="px-4 py-2 rounded-xl bg-[#B5ED79] text-[#141418] text-xs font-semibold hover:opacity-90"
                        >
                          Kiểm tra
                        </button>
                      </div>
                      {checked && (
                        <div
                          className={`text-xs font-medium p-2.5 rounded-lg ${
                            isCorrect
                              ? 'bg-[#E8F7D0] text-[#141418]'
                              : 'bg-[#FFF0F6] text-[#141418]'
                          }`}
                        >
                          {isCorrect
                            ? `Chính xác! Đã đánh dấu "${item.term}" là đã thuộc.`
                            : `Chưa đúng. Đáp án gợi ý: "${item.quizAnswer}" (${item.term}).`}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          )}

          {engMode === 'translate' && (
            <div className="max-w-3xl bg-white border border-[#E6E8EE] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#141418]">Dịch & giải thích cấu trúc</h2>
                <button
                  type="button"
                  onClick={() => setTransDir((d) => (d === 'en-vi' ? 'vi-en' : 'en-vi'))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E0E8FA] text-[#141418] text-xs font-semibold"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  {transDir === 'en-vi' ? 'Anh → Việt' : 'Việt → Anh'}
                </button>
              </div>

              <textarea
                rows={4}
                value={transText}
                onChange={(e) => setTransText(e.target.value)}
                placeholder={
                  transDir === 'en-vi'
                    ? 'Dán câu Tiếng Anh muốn dịch và phân tích từ vựng...'
                    : 'Nhập ý Tiếng Việt muốn diễn đạt sang Tiếng Anh...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm focus:outline-none focus:border-[#EF3D8B]"
              />

              <button
                type="button"
                disabled={transLoading}
                onClick={handleTranslate}
                className="px-5 py-2.5 rounded-xl bg-[#EF3D8B] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
              >
                {transLoading ? 'Đang dịch...' : 'Dịch & phân tích bằng AI'}
              </button>

              {transError && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-[#FFF0F6] text-xs text-[#141418]">
                  <AlertCircle className="w-4 h-4 text-[#EF3D8B] shrink-0 mt-0.5" />
                  <span>{transError}</span>
                </div>
              )}

              {transResult && (
                <div className="bg-[#FFFEF3] border border-[#F2E8B6] rounded-xl p-4 space-y-3">
                  <div>
                    <div className="text-xs font-bold text-[#52525E] mb-1">Bản dịch gợi ý</div>
                    <p className="text-sm font-medium text-[#141418] leading-relaxed">
                      {transResult.translation}
                    </p>
                  </div>
                  {transResult.grammarTip && (
                    <div className="text-xs text-[#141418] bg-white rounded-lg p-3 border border-black/5">
                      <span className="font-bold">Lưu ý ngữ pháp: </span>
                      {transResult.grammarTip}
                    </div>
                  )}
                  {transResult.keyVocab?.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {transResult.keyVocab.map((v, i) => (
                        <div
                          key={i}
                          className="bg-white rounded-lg p-3 border border-black/5 flex items-start justify-between gap-2"
                        >
                          <div>
                            <div className="text-xs font-bold text-[#141418]">{v.term}</div>
                            <div className="text-xs text-[#52525E]">{v.meaning}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onSaveToNotebook({
                                subject: 'anh',
                                category: 'Dịch nhanh',
                                title: v.term,
                                content: `${v.meaning}\n${v.note}`,
                              })
                            }
                            aria-label={`Lưu ${v.term}`}
                            className="p-1 text-[#52525E] hover:text-[#EF3D8B]"
                          >
                            <BookMarked className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
