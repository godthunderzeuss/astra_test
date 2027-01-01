import express, { type Request, type Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { aiGuard } from './server/aiGuard';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-helium';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim().length < 8) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatGeminiError(error: unknown): { status: number; message: string; code: string } {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      code: 'API_KEY_INVALID',
      message: 'Khóa GEMINI_API_KEY chưa hợp lệ hoặc chưa đủ quyền. Vui lòng kiểm tra mục Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'RATE_LIMIT',
      message: 'Đã chạm giới hạn lượt gọi AI tạm thời. Vui lòng chờ ít giây rồi thử lại hoặc kiểm tra gói API trong Settings > Secrets.',
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: `Không tìm thấy mô hình ${MODEL_NAME} trên tài khoản hiện tại. Vui lòng kiểm tra cấu hình Gemini API.`,
    };
  }
  return {
    status: 500,
    code: 'AI_ERROR',
    message: `Không thể kết nối tới AI lúc này (${raw.slice(0, 140)}). Vui lòng thử lại sau.`,
  };
}

function safeJsonParse<T>(text: string | undefined, fallback: T): T {
  if (!text) return fallback;
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

async function startServer() {
  const app = express();
  const transcribeJsonParser = express.json({ limit: '12mb' });
  const defaultJsonParser = express.json({ limit: '1mb' });
  app.use((req, res, next) => {
    if (req.path === '/api/ai/transcribe') {
      return transcribeJsonParser(req, res, next);
    }
    return defaultJsonParser(req, res, next);
  });

  // Health check without leaking any key value
  app.get('/api/ai/health', (_req: Request, res: Response) => {
    const ai = getAiClient();
    res.json({
      configured: ai !== null,
      model: MODEL_NAME,
    });
  });

  // Mọi API AI khai báo bên dưới đều yêu cầu đăng nhập và bị giới hạn lượt
  app.use('/api/ai', aiGuard);

  // 1. Progressive Thinking Hint (never reveals full final answer)
  app.post('/api/ai/hint', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        code: 'KEY_MISSING',
        message: 'Chưa cấu hình GEMINI_API_KEY trong Settings > Secrets. Hãy thêm khóa rồi thử lại.',
      });
      return;
    }

    const { subject, category, promptText, studentDraft, hintStep } = req.body ?? {};
    if (!promptText || typeof promptText !== 'string') {
      res.status(400).json({ message: 'Thiếu nội dung đề bài.' });
      return;
    }

    const subjectLabel =
      subject === 'toan' ? 'Toán' : subject === 'van' ? 'Ngữ văn' : 'Tiếng Anh';

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        store: false,
        generation_config: { thinking_level: 'low' },
        system_instruction:
          'Bạn là giáo viên luyện thi vào lớp 10 tại Đà Nẵng trên nền tảng astra. Nhiệm vụ của bạn là đưa ra 1 gợi ý tư duy ngắn gọn (3-4 câu), đi thẳng vào bước tiếp theo giúp học sinh tự suy nghĩ. TUYỆT ĐỐI KHÔNG giải sẵn toàn bộ bài hoặc đưa đáp án cuối cùng. Trả lời bằng tiếng Việt rõ ràng, thân thiện.',
        input: [
          `Môn: ${subjectLabel} — Dạng bài: ${String(category ?? 'Tổng hợp').slice(0, 80)}`,
          `Mức gợi ý: Bước ${Number(hintStep) || 1}`,
          `Đề bài:\n${promptText.slice(0, 2500)}`,
          `Phần học sinh đã tự nghĩ/viết:\n${String(studentDraft ?? '(Học sinh chưa ghi nháp)').slice(0, 2000)}`,
        ].join('\n\n'),
      });

      res.json({
        hint: interaction.output_text?.trim() || 'Hãy đọc kỹ dữ kiện đề bài, xác định dạng toán/câu hỏi và thử lập bước đầu tiên trước nhé.',
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ code: formatted.code, message: formatted.message });
    }
  });

  // 2. Rubric-Based Grading (Scale 0-10, Da Nang exam structure)
  app.post('/api/ai/grade', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        code: 'KEY_MISSING',
        message: 'Chưa cấu hình GEMINI_API_KEY trong Settings > Secrets. Hãy thêm khóa rồi thử lại.',
      });
      return;
    }

    const { subject, category, promptText, rubricText, answerKey, studentAnswer, outline } =
      req.body ?? {};
    if (!promptText || !studentAnswer || typeof studentAnswer !== 'string') {
      res.status(400).json({ message: 'Vui lòng nhập nội dung bài làm trước khi chấm AI.' });
      return;
    }

    const subjectLabel =
      subject === 'toan' ? 'Toán' : subject === 'van' ? 'Ngữ văn' : 'Tiếng Anh';

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        store: false,
        generation_config: { thinking_level: 'medium' },
        system_instruction:
          'Bạn là giám khảo chấm thi tuyển sinh vào lớp 10 TP. Đà Nẵng. Hãy đánh giá bài làm học sinh theo thang điểm 10,0 một cách công tâm, mang tính xây dựng, chỉ rõ ưu điểm, lỗi cần sửa cụ thể và gợi ý cách trình bày/viết lại hay hơn. Toàn bộ nhận xét bằng tiếng Việt rõ ràng.',
        input: [
          `Môn: ${subjectLabel} — Dạng bài: ${String(category ?? '').slice(0, 80)}`,
          `Đề bài:\n${String(promptText).slice(0, 2500)}`,
          rubricText ? `Barem giáo viên:\n${String(rubricText).slice(0, 1500)}` : '',
          answerKey ? `Đáp án tham khảo (chỉ dùng đối chiếu, đừng chép nguyên văn):\n${String(answerKey).slice(0, 2000)}` : '',
          outline ? `Dàn ý / Bước trung gian của HS:\n${String(outline).slice(0, 1500)}` : '',
          `Bài làm chính thức của học sinh:\n${studentAnswer.slice(0, 5000)}`,
        ]
          .filter(Boolean)
          .join('\n\n'),
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              score: { type: 'number', description: 'Điểm ước tính từ 0 đến 10, làm tròn 0.25' },
              summary: { type: 'string', description: 'Nhận xét tổng quan ngắn gọn 2-3 câu' },
              strengths: { type: 'string', description: 'Những điểm làm tốt cần phát huy' },
              mistakes: { type: 'string', description: 'Lỗi cụ thể về kiến thức, lập luận, ngữ pháp hoặc trình bày' },
              improved: { type: 'string', description: 'Gợi ý đoạn/bước viết lại rõ ràng hơn để đạt điểm cao' },
              criteria: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    score: { type: 'number' },
                    maxScore: { type: 'number' },
                    note: { type: 'string' },
                  },
                  required: ['name', 'score', 'maxScore', 'note'],
                },
              },
            },
            required: ['score', 'summary', 'strengths', 'mistakes', 'improved', 'criteria'],
          },
        },
      });

      const parsed = safeJsonParse<{
        score: number;
        summary: string;
        strengths: string;
        mistakes: string;
        improved: string;
        criteria: Array<{ name: string; score: number; maxScore: number; note: string }>;
      }>(interaction.output_text, {
        score: 0,
        summary: 'AI không trả về đúng định dạng JSON. Vui lòng nhấn chấm lại.',
        strengths: '',
        mistakes: '',
        improved: '',
        criteria: [],
      });

      if (parsed.criteria.length === 0 || !Number.isFinite(Number(parsed.score))) {
        res.status(502).json({ code: 'AI_BAD_FORMAT', message: 'AI chưa chấm được bài này. Vui lòng nhấn chấm lại.' });
        return;
      }

      const rawCriteria = Array.isArray(parsed.criteria) ? parsed.criteria.slice(0, 6) : [];
      const normalizedCriteria = rawCriteria
        .map((c) => {
          const maxScore = Number(c?.maxScore);
          const score = Number(c?.score);
          if (!Number.isFinite(maxScore) || maxScore <= 0 || !Number.isFinite(score)) {
            return null;
          }
          const clampedMax = Math.max(0.25, Math.min(10, Math.round(maxScore * 4) / 4));
          const clampedPart = Math.max(0, Math.min(clampedMax, Math.round(score * 4) / 4));
          return {
            name: String(c?.name ?? 'Tiêu chí').trim().slice(0, 120),
            score: clampedPart,
            maxScore: clampedMax,
            note: String(c?.note ?? '').trim().slice(0, 400),
          };
        })
        .filter((c): c is { name: string; score: number; maxScore: number; note: string } => c !== null);

      if (normalizedCriteria.length === 0) {
        res.status(502).json({ code: 'AI_BAD_FORMAT', message: 'Điểm thành phần AI trả về chưa hợp lệ. Vui lòng nhấn chấm lại.' });
        return;
      }

      const maxSum = normalizedCriteria.reduce((acc, c) => acc + c.maxScore, 0);
      const partSum = normalizedCriteria.reduce((acc, c) => acc + c.score, 0);
      const consistentRawScore = maxSum >= 9.5 && maxSum <= 10.5 ? partSum : Number(parsed.score);
      const clampedScore = Math.max(0, Math.min(10, Math.round(consistentRawScore * 4) / 4));

      res.json({
        score: clampedScore,
        summary: String(parsed.summary || '').slice(0, 1800),
        strengths: String(parsed.strengths || '').slice(0, 1400),
        mistakes: String(parsed.mistakes || '').slice(0, 1800),
        improved: String(parsed.improved || '').slice(0, 2800),
        criteria: normalizedCriteria,
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ code: formatted.code, message: formatted.message });
    }
  });

  // 3. EN <-> VI Translation & Grammar Breakdown
  app.post('/api/ai/translate', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        code: 'KEY_MISSING',
        message: 'Chưa cấu hình GEMINI_API_KEY trong Settings > Secrets. Hãy thêm khóa rồi thử lại.',
      });
      return;
    }

    const { text, direction } = req.body ?? {};
    if (!text || typeof text !== 'string') {
      res.status(400).json({ message: 'Vui lòng nhập từ hoặc câu cần dịch.' });
      return;
    }

    const dirLabel = direction === 'en-vi' ? 'Tiếng Anh sang Tiếng Việt' : 'Tiếng Việt sang Tiếng Anh';

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        store: false,
        generation_config: { thinking_level: 'low' },
        system_instruction:
          'Bạn là trợ lý Tiếng Anh luyện thi vào lớp 10. Dịch tự nhiên, chuẩn xác theo ngữ cảnh học thuật THCS và phân tích ngắn gọn từ vựng + cấu trúc câu đáng nhớ để học sinh có thể ôn tập lại.',
        input: `Hãy dịch (${dirLabel}):\n${text.slice(0, 1500)}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              translation: { type: 'string' },
              keyVocab: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    term: { type: 'string' },
                    meaning: { type: 'string' },
                    note: { type: 'string' },
                  },
                  required: ['term', 'meaning', 'note'],
                },
              },
              grammarTip: { type: 'string' },
            },
            required: ['translation', 'keyVocab', 'grammarTip'],
          },
        },
      });

      const parsed = safeJsonParse(interaction.output_text, {
        translation: interaction.output_text?.trim() || '',
        keyVocab: [],
        grammarTip: '',
      });
      res.json(parsed);
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ code: formatted.code, message: formatted.message });
    }
  });

  // 4. Smart Model Essay / Solution Segmenter for Teachers
  app.post('/api/ai/split-sample', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        code: 'KEY_MISSING',
        message: 'Chưa cấu hình GEMINI_API_KEY. Bạn vẫn có thể dùng nút "Tách nhanh tự động" không cần AI.',
      });
      return;
    }

    const { subject, rawText } = req.body ?? {};
    if (!rawText || typeof rawText !== 'string') {
      res.status(400).json({ message: 'Vui lòng dán nội dung bài mẫu trước.' });
      return;
    }

    const subjectLabel =
      subject === 'toan' ? 'Toán' : subject === 'van' ? 'Ngữ văn' : 'Tiếng Anh';

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        store: false,
        generation_config: { thinking_level: 'low' },
        system_instruction:
          'Bạn giúp giáo viên chia một bài mẫu (lời giải Toán, bài văn Ngữ văn, hoặc bài chữa Tiếng Anh) thành 3 đến 8 phần rõ ràng để học sinh dễ học và chép lại. GIỮ NGUYÊN nội dung bài gốc trong trường content, đặt tiêu đề phần ngắn gọn trong label (ví dụ: Bước 1: Tìm điều kiện, Mở đoạn, Thân bài - Luận điểm 1...), và thêm 1 câu giải thích vì sao viết vậy sẽ ăn điểm trong analysis.',
        input: `Môn: ${subjectLabel}\n\nNội dung bài mẫu:\n${rawText.slice(0, 6000)}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              segments: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    label: { type: 'string' },
                    content: { type: 'string' },
                    analysis: { type: 'string' },
                  },
                  required: ['label', 'content', 'analysis'],
                },
              },
            },
            required: ['segments'],
          },
        },
      });

      const parsed = safeJsonParse<{
        segments?: Array<{ label: string; content: string; analysis: string }>;
      } | null>(interaction.output_text, null);

      if (!parsed || !Array.isArray(parsed.segments) || parsed.segments.length === 0) {
        res.status(502).json({
          code: 'AI_BAD_FORMAT',
          message: 'AI chưa tách được bài mẫu đúng định dạng. Vui lòng thử lại hoặc dùng nút "Tách nhanh tự động".',
        });
        return;
      }

      res.json({
        segments: parsed.segments.slice(0, 20),
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ code: formatted.code, message: formatted.message });
    }
  });

  // 5. NLXH Step 1: Review causal idea chains (guiding questions only, never writes for student)
  app.post('/api/ai/nlxh-outline-review', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        code: 'KEY_MISSING',
        message: 'Chưa cấu hình GEMINI_API_KEY trong Settings > Secrets. Hãy thêm khóa rồi thử lại.',
      });
      return;
    }

    const { promptText, chain1, chain2 } = req.body ?? {};
    if (!promptText || typeof promptText !== 'string') {
      res.status(400).json({ message: 'Thiếu đề bài NLXH.' });
      return;
    }

    const normalizeChain = (c: unknown) => {
      const obj = (c && typeof c === 'object' ? c : {}) as Record<string, unknown>;
      return {
        cause: String(obj.cause ?? '').trim().slice(0, 600),
        why: String(obj.why ?? '').trim().slice(0, 600),
        result: String(obj.result ?? '').trim().slice(0, 600),
      };
    };

    const c1 = normalizeChain(chain1);
    const c2 = normalizeChain(chain2);
    const hasInput = c1.cause || c1.why || c1.result || c2.cause || c2.why || c2.result;
    if (!hasInput) {
      res.status(400).json({ message: 'Hãy tự điền ít nhất một phần chuỗi ý trước khi nhờ nhận xét.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        store: false,
        generation_config: { thinking_level: 'low' },
        system_instruction:
          'Bạn là giáo viên Ngữ văn lớp 9 hướng dẫn viết Nghị luận xã hội thi vào lớp 10. Nhiệm vụ của bạn CHỈ là nhận xét mắt xích bị thiếu hoặc chỗ lập luận bị nhảy cóc trong 2 chuỗi ý (Nguyên nhân/biểu hiện -> Vì sao dẫn tới -> Kết quả) của học sinh bằng câu hỏi gợi mở ngắn gọn. TUYỆT ĐỐI KHÔNG viết hộ đoạn văn, KHÔNG đưa câu văn hoàn chỉnh để học sinh chép. Trả lời bằng tiếng Việt rõ ràng, khích lệ.',
        input: [
          `Đề bài:\n${promptText.slice(0, 1200)}`,
          `Chuỗi ý Thân bài 1:\n- Nguyên nhân/biểu hiện: ${c1.cause || '(trống)'}\n- Vì sao dẫn tới: ${c1.why || '(trống)'}\n- Kết quả: ${c1.result || '(trống)'}`,
          `Chuỗi ý Thân bài 2:\n- Nguyên nhân/biểu hiện: ${c2.cause || '(trống)'}\n- Vì sao dẫn tới: ${c2.why || '(trống)'}\n- Kết quả: ${c2.result || '(trống)'}`,
        ].join('\n\n'),
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              feedback1: { type: 'string', description: 'Nhận xét ngắn gọn chuỗi ý 1, chỉ ra mắt xích yếu hoặc thiếu' },
              feedback2: { type: 'string', description: 'Nhận xét ngắn gọn chuỗi ý 2, chỉ ra mắt xích yếu hoặc thiếu' },
              missingLink: { type: 'string', description: 'Tóm tắt 1 dòng mắt xích quan trọng nhất đang bị thiếu hoặc nhảy cóc' },
              questions: {
                type: 'array',
                items: { type: 'string' },
                description: 'Từ 2 đến 4 câu hỏi gợi mở ngắn để học sinh tự nghĩ và bổ sung',
              },
            },
            required: ['feedback1', 'feedback2', 'missingLink', 'questions'],
          },
        },
      });

      const parsed = safeJsonParse<{
        feedback1?: string;
        feedback2?: string;
        missingLink?: string;
        questions?: unknown;
      } | null>(interaction.output_text, null);

      if (
        !parsed ||
        typeof parsed.feedback1 !== 'string' ||
        typeof parsed.feedback2 !== 'string' ||
        typeof parsed.missingLink !== 'string' ||
        !Array.isArray(parsed.questions) ||
        parsed.questions.length === 0
      ) {
        res.status(502).json({
          code: 'AI_BAD_FORMAT',
          message: 'AI chưa trả về nhận xét đúng định dạng. Vui lòng thử lại.',
        });
        return;
      }

      res.json({
        feedback1: parsed.feedback1.trim().slice(0, 800),
        feedback2: parsed.feedback2.trim().slice(0, 800),
        missingLink: parsed.missingLink.trim().slice(0, 400),
        questions: parsed.questions
          .map((q) => String(q ?? '').trim().slice(0, 300))
          .filter(Boolean)
          .slice(0, 4),
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ code: formatted.code, message: formatted.message });
    }
  });

  // 6. NLXH Step 2: Verbatim handwriting transcription (images or PDF, max 3 files)
  app.post('/api/ai/transcribe', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        code: 'KEY_MISSING',
        message: 'Chưa cấu hình GEMINI_API_KEY trong Settings > Secrets. Hãy thêm khóa rồi thử lại.',
      });
      return;
    }

    const { files } = req.body ?? {};
    if (!Array.isArray(files) || files.length === 0 || files.length > 3) {
      res.status(400).json({ message: 'Vui lòng tải lên từ 1 đến 3 ảnh hoặc file PDF.' });
      return;
    }

    const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const contentBlocks: Array<
      | { type: 'text'; text: string }
      | { type: 'image'; mime_type: 'image/jpeg' | 'image/png' | 'image/webp'; data: string }
      | { type: 'document'; mime_type: 'application/pdf'; data: string }
    > = [];

    for (const file of files) {
      const mimeType = String(file?.mimeType ?? '').toLowerCase();
      const rawData = String(file?.data ?? '').trim();
      const base64Data = rawData.includes(',') ? rawData.split(',')[1] || '' : rawData;

      if (!base64Data || base64Data.length > 8_000_000) {
        res.status(400).json({ message: 'Dung lượng file không hợp lệ hoặc vượt quá giới hạn cho phép.' });
        return;
      }

      if (allowedImageTypes.has(mimeType)) {
        contentBlocks.push({
          type: 'image',
          mime_type: mimeType as 'image/jpeg' | 'image/png' | 'image/webp',
          data: base64Data,
        });
      } else if (mimeType === 'application/pdf') {
        contentBlocks.push({
          type: 'document',
          mime_type: 'application/pdf',
          data: base64Data,
        });
      } else {
        res.status(400).json({ message: 'Chỉ hỗ trợ ảnh (JPG, PNG, WebP) hoặc PDF.' });
        return;
      }
    }

    contentBlocks.push({
      type: 'text',
      text: [
        'Hãy chép lại NGUYÊN VĂN toàn bộ bài viết tay trong các trang theo đúng thứ tự.',
        'Quy tắc bắt buộc:',
        '1. TUYỆT ĐỐI KHÔNG sửa lỗi chính tả, không sửa dấu câu, không sửa ngữ pháp, không viết thêm hay tóm tắt.',
        '2. Chỗ nào mờ hoặc không chắc chắn đọc được thì ghi đúng chuỗi [không rõ].',
        '3. Giữ nguyên cách xuống dòng chia đoạn (Mở bài / Thân bài / Kết bài) của học sinh.',
        '4. Chỉ trả về đúng văn bản đã chép, không thêm lời mở đầu hay nhận xét.',
      ].join('\n'),
    });

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        store: false,
        generation_config: { thinking_level: 'low' },
        input: contentBlocks,
      });

      const text = (interaction.output_text ?? '').trim();
      const unclearMatches = text.match(/\[không rõ\]/gi);
      const unclearCount = unclearMatches ? unclearMatches.length : 0;
      const totalWords = text
        .replace(/\[không rõ\]/gi, ' ')
        .split(/\s+/)
        .filter(Boolean).length;
      const tooUnclear =
        text.length < 10 ||
        unclearCount >= 8 ||
        (totalWords > 0 && unclearCount / (totalWords + unclearCount) > 0.15);

      res.json({
        text: text.slice(0, 10000),
        unclearCount,
        totalWords,
        tooUnclear,
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ code: formatted.code, message: formatted.message });
    }
  });

  // 7. NLXH Step 3: Grade on 4.0 scale with exact 6 rubric criteria & max 3 sentence highlights
  app.post('/api/ai/nlxh-grade', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        code: 'KEY_MISSING',
        message: 'Chưa cấu hình GEMINI_API_KEY trong Settings > Secrets. Hãy thêm khóa rồi thử lại.',
      });
      return;
    }

    const { promptText, outline, essayText } = req.body ?? {};
    if (!promptText || typeof promptText !== 'string' || !essayText || typeof essayText !== 'string' || essayText.trim().length < 20) {
      res.status(400).json({ message: 'Vui lòng nhập hoặc chép lại bài viết đầy đủ trước khi chấm.' });
      return;
    }

    const RUBRIC_SPEC = [
      { key: 'boCuc', name: 'Bố cục', maxScore: 0.5 },
      { key: 'giaiThich', name: 'Giải thích', maxScore: 0.5 },
      { key: 'lapLuan', name: 'Lập luận', maxScore: 1.25 },
      { key: 'danChung', name: 'Dẫn chứng', maxScore: 0.5 },
      { key: 'phanDeGiaiPhap', name: 'Phản đề, giải pháp', maxScore: 0.75 },
      { key: 'dienDat', name: 'Diễn đạt', maxScore: 0.5 },
    ] as const;

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        store: false,
        generation_config: { thinking_level: 'medium' },
        system_instruction: [
          'Bạn là giám khảo chấm bài Nghị luận xã hội (400-500 chữ) thi vào lớp 10 theo thang điểm 4,0.',
          'Barem bắt buộc (đúng 6 tiêu chí, tổng tối đa 4,0 điểm):',
          '- Bố cục (tối đa 0.5)',
          '- Giải thích (tối đa 0.5)',
          '- Lập luận (tối đa 1.25)',
          '- Dẫn chứng (tối đa 0.5)',
          '- Phản đề, giải pháp (tối đa 0.75)',
          '- Diễn đạt (tối đa 0.5)',
          'Quy tắc bắt buộc:',
          '1. Tách bài viết của học sinh vào đúng 4 phần sections: intro (Mở bài), body1 (Thân bài 1), body2 (Thân bài 2), conclusion (Kết bài). GIỮ NGUYÊN văn chữ của học sinh, không tự viết thêm.',
          '2. Chỉ trả về tối đa 3 nhận xét highlights quan trọng nhất, ưu tiên lỗi nặng trước. severity là "red" (lỗi lập luận/lạc đề/thiếu ý chính), "yellow" (thiếu dẫn chứng/giải thích sơ sài), hoặc "blue" (lỗi diễn đạt/câu chữ).',
          '3. Trường quote phải là một cụm câu hoặc câu CÓ THẬT trích nguyên văn từ đúng phần section tương ứng.',
          '4. Trong question, đặt câu hỏi gợi mở để học sinh tự sửa, KHÔNG viết hộ cả đoạn.',
          '5. Trả lời bằng tiếng Việt rõ ràng, ngắn gọn, dễ hiểu cho học sinh lớp 9.',
        ].join('\n'),
        input: [
          `Đề bài:\n${promptText.slice(0, 1200)}`,
          outline ? `Dàn ý học sinh đã lập:\n${String(outline).slice(0, 2000)}` : '',
          `Bài viết của học sinh:\n${essayText.slice(0, 6000)}`,
        ]
          .filter(Boolean)
          .join('\n\n'),
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              totalScore: { type: 'number', description: 'Tổng điểm trên thang 4.0, bằng tổng 6 tiêu chí' },
              sections: {
                type: 'object',
                properties: {
                  intro: { type: 'string' },
                  body1: { type: 'string' },
                  body2: { type: 'string' },
                  conclusion: { type: 'string' },
                },
                required: ['intro', 'body1', 'body2', 'conclusion'],
              },
              criteria: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    score: { type: 'number' },
                    maxScore: { type: 'number' },
                    note: { type: 'string' },
                  },
                  required: ['name', 'score', 'maxScore', 'note'],
                },
              },
              nextAction: { type: 'string', description: '1 dòng ngắn chỉ rõ việc cần làm tiếp theo' },
              highlights: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    section: { type: 'string', description: 'intro | body1 | body2 | conclusion' },
                    quote: { type: 'string' },
                    title: { type: 'string' },
                    reason: { type: 'string' },
                    question: { type: 'string' },
                    severity: { type: 'string', description: 'red | yellow | blue' },
                  },
                  required: ['id', 'section', 'quote', 'title', 'reason', 'question', 'severity'],
                },
              },
            },
            required: ['totalScore', 'sections', 'criteria', 'nextAction', 'highlights'],
          },
        },
      });

      const parsed = safeJsonParse<{
        totalScore?: unknown;
        sections?: Record<string, unknown>;
        criteria?: unknown;
        nextAction?: unknown;
        highlights?: unknown;
      } | null>(interaction.output_text, null);

      if (
        !parsed ||
        !parsed.sections ||
        typeof parsed.sections !== 'object' ||
        !Array.isArray(parsed.criteria) ||
        parsed.criteria.length !== 6 ||
        !Number.isFinite(Number(parsed.totalScore))
      ) {
        res.status(502).json({
          code: 'AI_BAD_FORMAT',
          message: 'AI chưa chấm được bài viết này đúng cấu trúc barem 4,0. Vui lòng bấm "Chấm lại".',
        });
        return;
      }

      const normalizedCriteria = RUBRIC_SPEC.map((spec, idx) => {
        const raw = (parsed.criteria as Array<Record<string, unknown>>)[idx] ?? {};
        const matched =
          (parsed.criteria as Array<Record<string, unknown>>).find((c) =>
            String(c?.name ?? '').toLowerCase().includes(spec.name.split(',')[0].toLowerCase()),
          ) ?? raw;
        const numeric = Number(matched?.score);
        if (!Number.isFinite(numeric)) {
          return null;
        }
        return {
          key: spec.key,
          name: spec.name,
          score: Math.max(0, Math.min(spec.maxScore, Math.round(numeric * 4) / 4)),
          maxScore: spec.maxScore,
          note: String(matched?.note ?? '').trim().slice(0, 260),
        };
      });

      if (normalizedCriteria.some((c) => c === null)) {
        res.status(502).json({
          code: 'AI_BAD_FORMAT',
          message: 'Điểm thành phần AI trả về chưa hợp lệ. Vui lòng bấm "Chấm lại".',
        });
        return;
      }

      const validCriteria = normalizedCriteria as Array<{
        key: string;
        name: string;
        score: number;
        maxScore: number;
        note: string;
      }>;
      const sumScore = Math.max(
        0,
        Math.min(
          4,
          Math.round(validCriteria.reduce((acc, c) => acc + c.score, 0) * 4) / 4,
        ),
      );

      const severityOrder: Record<string, number> = { red: 0, yellow: 1, blue: 2 };
      const validSections = new Set(['intro', 'body1', 'body2', 'conclusion']);
      const validHighlights = Array.isArray(parsed.highlights)
        ? parsed.highlights
            .map((h, i) => {
              const obj = (h && typeof h === 'object' ? h : {}) as Record<string, unknown>;
              const sevRaw = String(obj.severity ?? 'blue').toLowerCase();
              const severity: 'red' | 'yellow' | 'blue' =
                sevRaw === 'red' || sevRaw === 'yellow' ? sevRaw : 'blue';
              const secRaw = String(obj.section ?? 'body1').toLowerCase();
              const section = validSections.has(secRaw)
                ? (secRaw as 'intro' | 'body1' | 'body2' | 'conclusion')
                : 'body1';
              return {
                id: String(obj.id || `hl_${i + 1}`).slice(0, 32),
                section,
                quote: String(obj.quote ?? '').trim().slice(0, 500),
                title: String(obj.title ?? 'Điểm cần sửa').trim().slice(0, 120),
                reason: String(obj.reason ?? '').trim().slice(0, 500),
                question: String(obj.question ?? '').trim().slice(0, 400),
                severity,
              };
            })
            .filter((h) => h.title && (h.reason || h.question))
            .sort((a, b) => (severityOrder[a.severity] ?? 9) - (severityOrder[b.severity] ?? 9))
            .slice(0, 3)
        : [];

      const sections = {
        intro: String(parsed.sections.intro ?? '').trim(),
        body1: String(parsed.sections.body1 ?? '').trim(),
        body2: String(parsed.sections.body2 ?? '').trim(),
        conclusion: String(parsed.sections.conclusion ?? '').trim(),
      };

      res.json({
        totalScore: sumScore,
        sections,
        criteria: validCriteria,
        nextAction: String(parsed.nextAction ?? 'Hãy đọc từng thẻ nhận xét và tự sửa lại câu văn tương ứng.').trim().slice(0, 260),
        highlights: validHighlights,
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ code: formatted.code, message: formatted.message });
    }
  });

  // Mount Vite middleware in dev, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`astra server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
