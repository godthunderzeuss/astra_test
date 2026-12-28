import type { SampleSegment, Subject } from '../types';

/**
 * Splits a teacher's pasted model essay or math solution into structured study
 * segments without calling an AI model. Recognizes blank lines, "Bước X",
 * "Mở bài / Thân bài / Kết bài", "Mở đoạn / Thân đoạn / Kết đoạn", and Roman numerals.
 */
export function splitSampleTextLocally(rawText: string, subject: Subject): SampleSegment[] {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const blockRegex =
    /\n\s*\n+|(?=^(?:Bước\s*\d+|Bài\s*\d+|Câu\s*\d+|Ý\s*\d+|Mở\s*(?:bài|đoạn)|Thân\s*(?:bài|đoạn)|Kết\s*(?:bài|đoạn)|Luận\s*điểm\s*\d+|Phần\s*[IVX\d]+|Question\s*\d+|Part\s*\d+))/gim;

  const chunks = normalized
    .split(blockRegex)
    .map((c) => c.trim())
    .filter((c) => c.length > 0);

  const limited = chunks.slice(0, 16);

  return limited.map((chunk, idx) => {
    const firstLineBreak = chunk.indexOf('\n');
    let label = defaultLabelFor(subject, idx, limited.length);
    let content = chunk;

    if (firstLineBreak > 0 && firstLineBreak <= 60) {
      const firstLine = chunk.slice(0, firstLineBreak).trim();
      if (/^(Bước|Câu|Ý|Mở|Thân|Kết|Luận|Phần|Part|Question|Giải|\d+\.)/i.test(firstLine)) {
        label = firstLine.replace(/[:：]+$/, '');
        content = chunk.slice(firstLineBreak + 1).trim() || firstLine;
      }
    } else if (/^(Mở\s*(?:bài|đoạn)|Thân\s*(?:bài|đoạn)|Kết\s*(?:bài|đoạn)|Bước\s*\d+)[:：]/i.test(chunk)) {
      const colonIdx = chunk.search(/[:：]/);
      label = chunk.slice(0, colonIdx).trim();
      content = chunk.slice(colonIdx + 1).trim() || chunk;
    }

    return {
      label: label.slice(0, 80),
      content: content.slice(0, 2000),
      analysis: defaultAnalysisHint(subject, idx, limited.length),
    };
  });
}

function defaultLabelFor(subject: Subject, idx: number, total: number): string {
  if (subject === 'toan') {
    return `Bước ${idx + 1}`;
  }
  if (subject === 'van') {
    if (idx === 0) return 'Mở đoạn / Mở bài';
    if (idx === total - 1 && total > 1) return 'Kết đoạn / Kết bài';
    return `Ý triển khai ${idx}`;
  }
  return `Phần ${idx + 1}`;
}

function defaultAnalysisHint(subject: Subject, idx: number, total: number): string {
  if (subject === 'toan') {
    return idx === 0
      ? 'Xác định điều kiện xác định và công thức nền tảng trước khi biến đổi.'
      : idx === total - 1
        ? 'Kiểm tra lại điều kiện nghiệm và kết luận rõ ràng bằng câu đầy đủ.'
        : 'Trình bày mạch lạc từng bước tương đương để không mất điểm thành phần.';
  }
  if (subject === 'van') {
    return idx === 0
      ? 'Nêu trực tiếp vấn đề nghị luận ngắn gọn, đúng trọng tâm đề bài.'
      : idx === total - 1 && total > 1
        ? 'Khái quát lại thông điệp và rút ra liên hệ bản thân tự nhiên.'
        : 'Kết hợp chặt chẽ lí lẽ và dẫn chứng sát yêu cầu, tránh kể lể dài dòng.';
  }
  return 'Chú ý cấu trúc ngữ pháp, giới từ đi kèm và cách dùng từ học thuật tự nhiên.';
}
