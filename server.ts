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
  app.use(express.json({ limit: '1mb' }));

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

      const clampedScore = Math.max(0, Math.min(10, Math.round((Number(parsed.score) || 0) * 4) / 4));
      res.json({
        score: clampedScore,
        summary: String(parsed.summary || '').slice(0, 1800),
        strengths: String(parsed.strengths || '').slice(0, 1400),
        mistakes: String(parsed.mistakes || '').slice(0, 1800),
        improved: String(parsed.improved || '').slice(0, 2800),
        criteria: Array.isArray(parsed.criteria) ? parsed.criteria.slice(0, 6) : [],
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
        segments: Array<{ label: string; content: string; analysis: string }>;
      }>(interaction.output_text, { segments: [] });

      res.json({
        segments: Array.isArray(parsed.segments) ? parsed.segments.slice(0, 20) : [],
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
