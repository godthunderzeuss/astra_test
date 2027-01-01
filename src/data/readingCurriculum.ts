export interface MethodStep {
  num: 1 | 2 | 3;
  title: string;
  detail: string;
  color: string;
  border: string;
}

export interface GlossaryItem {
  term: string;
  meaning: string;
}

export interface QuizQuestion {
  id: string;
  q: string;
  options: Array<{ text: string; ok: boolean; explain: string }>;
}

export interface AnswerPart {
  stepNum: 1 | 2 | 3;
  label: string;
  text: string;
  checkText: string;
}

export interface PracticePassage {
  id: string;
  label: string;
  source: string;
  passage: string;
  question: string;
  frame?: string;
  answerParts: AnswerPart[];
}

export interface ReadingTopic {
  id: string;
  genreId: GenreId;
  title: string;
  shortDesc: string;
  keywords: string[];
  examplePrompt: string;
  exampleSourceNote: string;
  glossary: GlossaryItem[];
  steps: MethodStep[];
  warningNote: string;
  extraPdfNote?: string;
  sampleTitle: string;
  sampleSource: string;
  samplePassage: string;
  sampleQuestion: string;
  sampleSteps: Array<{ num: 1 | 2 | 3; label: string; text: string }>;
  quiz: QuizQuestion[];
  practiceFill: PracticePassage;
  practiceSolo: PracticePassage;
  practiceReview3d: PracticePassage;
}

export interface ExamQuestion {
  num: number;
  level: 'Nhận biết' | 'Thông hiểu' | 'Vận dụng';
  points: number;
  q: string;
  answerParts: string[];
  checks: string[];
}

export interface GenreExam {
  id: string;
  genreId: GenreId;
  title: string;
  source: string;
  note?: string;
  passage: string;
  defaultMinutes: 20 | 25;
  questions: ExamQuestion[];
}

export type GenreId = 'truyen' | 'tho' | 'nghi-luan' | 'thong-tin';

export interface GenreMeta {
  id: GenreId;
  order: number;
  name: string;
  subtitle: string;
}

export const GENRES: GenreMeta[] = [
  {
    id: 'truyen',
    order: 1,
    name: 'Truyện',
    subtitle: 'Ngôi kể, chi tiết không gian, biện pháp tu từ, nhận xét nhân vật & thông điệp.',
  },
  {
    id: 'tho',
    order: 2,
    name: 'Thơ',
    subtitle: 'Thể thơ, hình ảnh & nghĩa của từ, biện pháp tu từ, tình cảm tác giả & đoạn cảm nghĩ.',
  },
  {
    id: 'nghi-luan',
    order: 3,
    name: 'Nghị luận',
    subtitle: 'Luận điểm, lí lẽ, lời dẫn trực tiếp, hiểu câu nói & tác dụng dẫn chứng.',
  },
  {
    id: 'thong-tin',
    order: 4,
    name: 'Văn bản thông tin',
    subtitle: 'Thông tin chính, số liệu, giải thích “Vì sao…?” & yếu tố phi ngôn ngữ.',
  },
];

const C_BLUE = { color: '#d9e4ff', border: '#8fa9e6' };
const C_YELLOW = { color: '#ffe9b0', border: '#d9ab3a' };
const C_GREEN = { color: '#dcf3e3', border: '#72b886' };

export const READING_TOPICS: ReadingTopic[] = [
  /* ===================== 1. TRUYỆN ===================== */
  {
    id: 'truyen-nhan-vat',
    genreId: 'truyen',
    title: 'Nhận xét về nhân vật',
    shortDesc: 'Gọi tên phẩm chất, dẫn đúng lời nói/việc làm và nêu lí lẽ ý nghĩa.',
    keywords: ['Nhận xét', 'phẩm chất', 'tính cách', 'vẻ đẹp', 'hình tượng nhân vật'],
    examplePrompt: '“Nhận xét một phẩm chất nổi bật của nhân vật ‘tôi’ trong truyện.”',
    exampleSourceNote: 'Tham khảo dạng Câu 4, Đề 1 trong tài liệu chuyên đề (Nguyễn Phan Khuê, Hương hoa hoàng lan, NXB Kim Đồng, 2023).',
    glossary: [
      { term: 'Phẩm chất', meaning: 'tính tốt bên trong của nhân vật (như yêu sách, sẻ chia, trung thực).' },
      { term: 'Dẫn chứng', meaning: 'chi tiết, lời nói, việc làm có thật lấy từ đoạn đọc.' },
      { term: 'Lí lẽ', meaning: 'lời giải thích vì sao chi tiết đó có ý nghĩa.' },
    ],
    steps: [
      { num: 1, title: 'Gọi tên một phẩm chất nổi bật của nhân vật.', detail: 'Chọn đúng tính cách hiện rõ nhất qua cả đoạn đọc.', ...C_BLUE },
      { num: 2, title: 'Trích đúng lời nói, việc làm trong bài làm dẫn chứng.', detail: 'Không kể lại dài dòng cả truyện, chỉ lấy chi tiết chứng minh.', ...C_YELLOW },
      { num: 3, title: 'Nêu lí lẽ vì sao chi tiết ấy đẹp và thông điệp gửi gắm.', detail: 'Gắn thẳng với hoàn cảnh nhân vật, tránh khen chung chung.', ...C_GREEN },
    ],
    warningNote: 'Tránh viết câu chung chung kiểu “nhân vật được xây dựng sinh động, hấp dẫn”. Phải bám vào từ ngữ cụ thể trong bài.',
    extraPdfNote: 'Với câu hỏi rộng hơn về “hình tượng nhân vật”, tài liệu gốc gợi ý xét thêm: nhân vật đại diện cho nhóm người nào và có đem lại giá trị cho mọi người không.',
    sampleTitle: 'Làm mẫu: Phân tích nhân vật “tôi” trong đoạn luyện đọc',
    sampleSource: 'Đoạn soạn để luyện tập (gần với dạng Câu 4 Đề 1 trong tài liệu)',
    samplePassage:
      'Thấy em nhỏ mới chuyển đến đứng rụt rè ngoài cửa thư viện vì chưa biết làm thẻ, tôi cất cuốn truyện đang đọc dở vào cặp, kéo ghế mời em ngồi cạnh. Hôm nào tan học tôi cũng kiên nhẫn chỉ em cách tìm mục sách, đọc mẫu cho em nghe từng trang đến khi em tự mỉm cười mở trang tiếp theo.',
    sampleQuestion: 'Nhận xét một phẩm chất nổi bật của nhân vật “tôi” trong đoạn trên.',
    sampleSteps: [
      { num: 1, label: 'Bước 1 · Gọi tên phẩm chất', text: 'Phẩm chất nổi bật của nhân vật “tôi” là lòng tốt bụng và sự kiên nhẫn sẻ chia.' },
      { num: 2, label: 'Bước 2 · Trích dẫn chứng cụ thể', text: 'Nhân vật chủ động “cất cuốn truyện đang đọc dở vào cặp”, kéo ghế mời em ngồi cạnh, “kiên nhẫn chỉ em cách tìm mục sách” và đọc mẫu từng trang cho em.' },
      { num: 3, label: 'Bước 3 · Lí lẽ và thông điệp', text: 'Việc tạm gác niềm vui đọc riêng để giúp người khác vượt qua bỡ ngỡ cho thấy sự tử tế rất tự nhiên; qua đó nhắc nhở mỗi người biết quan tâm và lan tỏa thói quen tốt quanh mình.' },
    ],
    quiz: [
      {
        id: 't1-q1',
        q: 'Câu hỏi nào thuộc kiểu “Nhận xét về nhân vật”?',
        options: [
          { text: 'Truyện được kể theo ngôi thứ mấy?', ok: false, explain: 'Đây là câu hỏi nhận biết ngôi kể, không yêu cầu nhận xét nhân vật.' },
          { text: 'Nhận xét một phẩm chất nổi bật của nhân vật “tôi” trong truyện.', ok: true, explain: 'Đúng rồi! Có từ khóa “Nhận xét” và “phẩm chất nổi bật”.' },
          { text: 'Tìm từ ngữ miêu tả không gian trong truyện.', ok: false, explain: 'Đây là câu hỏi nhận biết chi tiết không gian.' },
        ],
      },
      {
        id: 't1-q2',
        q: 'Câu nào đạt yêu cầu ở Bước 2 (dẫn chứng)?',
        options: [
          { text: 'Chi tiết về nhân vật được miêu tả sinh động, hấp dẫn.', ok: false, explain: 'Viết chung chung, chưa trích hành động hoặc lời nói nào trong bài.' },
          { text: 'Nhân vật “cất cuốn truyện đang đọc dở vào cặp” để chỉ em mới tìm sách.', ok: true, explain: 'Đúng rồi! Trích trực tiếp chi tiết cụ thể có trong đoạn đọc.' },
          { text: 'Nhân vật là người rất đáng quý và tốt bụng.', ok: false, explain: 'Mới chỉ khen chung, chưa có bằng chứng từ văn bản.' },
        ],
      },
      {
        id: 't1-q3',
        q: 'Bạn viết: “An là người trung thực.” Bạn ấy còn thiếu bước nào?',
        options: [
          { text: 'Thiếu Bước 1 (gọi tên phẩm chất).', ok: false, explain: 'Đã có Bước 1 là “trung thực”.' },
          { text: 'Thiếu Bước 2 (dẫn chứng cụ thể) và Bước 3 (lí lẽ, thông điệp).', ok: true, explain: 'Chính xác! Phải thêm hành động/lời nói cụ thể và ý nghĩa của nó.' },
          { text: 'Không thiếu bước nào.', ok: false, explain: 'Chỉ gọi tên phẩm chất chưa đủ chứng cứ để được trọn điểm.' },
        ],
      },
    ],
    practiceFill: {
      id: 't1-fill',
      label: 'Luyện tập 1: Điền khung',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Chiều nào bà cũng cặm cụi nhặt từng cọng rau sâu, để lại bó rau non nhất đặt vào rổ riêng gửi sang nhà hàng xóm mới chuyển đến. Khi tôi hỏi sao bà không giữ lại ăn, bà chỉ cười: “Người ta mới dọn về, chưa quen chợ búa.”',
      question: 'Nhận xét một phẩm chất nổi bật của nhân vật bà trong đoạn trên.',
      frame:
        'Phẩm chất nổi bật của bà là …… (Bước 1). Điều đó thể hiện qua việc bà …… và câu nói “……” (Bước 2). Việc làm ấy cho thấy ……, nhắc nhở mỗi người …… (Bước 3).',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Gọi tên phẩm chất', text: 'Phẩm chất nổi bật của bà là giàu lòng quan tâm, biết sẻ chia với hàng xóm.', checkText: 'Đã gọi tên rõ 1 phẩm chất của bà.' },
        { stepNum: 2, label: 'Bước 2 · Dẫn chứng trong bài', text: 'Bà để “bó rau non nhất” gửi nhà mới chuyển đến và nói: “Người ta mới dọn về, chưa quen chợ búa.”', checkText: 'Đã trích đúng việc làm hoặc lời nói trong đoạn.' },
        { stepNum: 3, label: 'Bước 3 · Lí lẽ và thông điệp', text: 'Sự chu đáo giúp người mới cảm thấy ấm áp nơi ở mới, nhắc ta quan tâm người quanh mình từ việc nhỏ.', checkText: 'Đã giải thích ý nghĩa cụ thể, không viết chung chung.' },
      ],
    },
    practiceSolo: {
      id: 't1-solo',
      label: 'Luyện tập 2: Tự làm ra vở (không khung)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Trước giờ trả bài, cả tổ phát hiện bảng nhóm bị rách một góc do gió thổi rơi. Nhiều bạn định đổ tại trực nhật quên đóng cửa. An lặng lẽ lấy băng keo dán lại mép giấy, rồi đứng dậy thưa với cô: “Hôm qua em kê bàn gần cửa sổ làm bảng bị nghiêng, em xin chịu trách nhiệm ạ.”',
      question: 'Nhận xét một phẩm chất nổi bật của nhân vật An trong đoạn trên.',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Gọi tên phẩm chất', text: 'An là người trung thực và có tinh thần trách nhiệm.', checkText: 'Đã gọi tên phẩm chất (trung thực / trách nhiệm).' },
        { stepNum: 2, label: 'Bước 2 · Dẫn chứng trong bài', text: 'An “lặng lẽ lấy băng keo dán lại mép giấy” rồi đứng dậy nhận phần lỗi kê bàn gần cửa sổ.', checkText: 'Đã trích cụ thể hành động và lời nhận lỗi của An.' },
        { stepNum: 3, label: 'Bước 3 · Lí lẽ và thông điệp', text: 'Nhận lỗi và tự sửa giúp nhóm tháo gỡ việc nhanh thay vì đổ tại nhau; nhắc học sinh dám chịu trách nhiệm.', checkText: 'Đã nêu lí lẽ vì sao đáng quý và bài học rút ra.' },
      ],
    },
    practiceReview3d: {
      id: 't1-review',
      label: 'Ôn lại sau 3 ngày (đoạn mới)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Xe buýt đông nghẹt. Minh đang ngồi gần cửa sổ, tay cầm hộp sữa chua định mở ra ăn thì thấy một bác lớn tuổi xách túi đồ nặng loay hoay chưa tìm được chỗ bám. Minh vội cất hộp sữa vào cặp, đứng dậy đỡ lấy túi đồ và nói: “Bác ngồi chỗ cháu đi ạ.”',
      question: 'Nhận xét một phẩm chất nổi bật của nhân vật Minh trong đoạn trên.',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Gọi tên phẩm chất', text: 'Minh là học sinh lễ phép, biết quan tâm người lớn tuổi.', checkText: 'Đã gọi tên đúng phẩm chất của Minh.' },
        { stepNum: 2, label: 'Bước 2 · Dẫn chứng trong bài', text: 'Minh “vội cất hộp sữa vào cặp, đứng dậy đỡ lấy túi đồ” và mời: “Bác ngồi chỗ cháu đi ạ.”', checkText: 'Đã trích đúng hành động và lời nói lịch sự.' },
        { stepNum: 3, label: 'Bước 3 · Lí lẽ và thông điệp', text: 'Gác việc riêng để giúp người cần hỗ trợ hơn mình cho thấy nếp sống văn minh nơi công cộng.', checkText: 'Đã giải thích ý nghĩa cụ thể và bài học.' },
      ],
    },
  },
  {
    id: 'truyen-ngoi-ke',
    genreId: 'truyen',
    title: 'Ngôi kể & tác dụng ngôi kể',
    shortDesc: 'Phân biệt ngôi thứ nhất và thứ ba, gắn tác dụng với người kể trong bài.',
    keywords: ['ngôi thứ mấy', 'người kể chuyện', 'tác dụng của ngôi kể'],
    examplePrompt: '“Truyện được kể theo ngôi thứ mấy? Nêu tác dụng của ngôi kể đó.”',
    exampleSourceNote: 'Theo mục Ngôi kể (trang 4 & 6–7) trong tài liệu chuyên đề.',
    glossary: [
      { term: 'Ngôi thứ nhất', meaning: 'người kể tự xưng “tôi”, “em”, “mình” và trực tiếp tham gia câu chuyện.' },
      { term: 'Ngôi thứ ba', meaning: 'người kể giấu mình, gọi tên nhân vật (Lan, Minh, cô, anh ấy…).' },
    ],
    steps: [
      { num: 1, title: 'Gọi đúng ngôi kể (thứ nhất hay thứ ba).', detail: 'Nhìn đại từ xưng hô ở đầu và giữa đoạn đọc.', ...C_BLUE },
      { num: 2, title: 'Chỉ ra dấu hiệu trong văn bản.', detail: 'Ví dụ: xưng “tôi”, hoặc gọi tên nhân vật “Nam”, “cậu”.', ...C_YELLOW },
      { num: 3, title: 'Nêu tác dụng gắn với nội dung đoạn truyện.', detail: 'Ngôi 1 → bộc lộ rõ tâm lí nhân vật đó; Ngôi 3 → bao quát được nhiều nhân vật khách quan.', ...C_GREEN },
    ],
    warningNote: 'Đừng chỉ viết “làm câu chuyện chân thực, sinh động” rồi dừng. Hãy nói rõ ngôi kể đó giúp ta thấy được suy nghĩ của nhân vật nào hoặc bao quát việc gì trong đoạn.',
    sampleTitle: 'Làm mẫu: Xác định ngôi kể và tác dụng',
    sampleSource: 'Đoạn soạn để luyện tập',
    samplePassage:
      'Lần đầu tự đi xe buýt về quê, em cứ ôm chặt quai ba lô. Đến ngã tư đông người, tim em đập nhanh hơn vì sợ xuống nhầm trạm. Bác tài xế nhìn qua gương chiếu hậu rồi bảo: “Cháu cứ yên tâm, tới bến bác gọi.”',
    sampleQuestion: 'Xác định ngôi kể và nêu tác dụng của ngôi kể trong đoạn trên.',
    sampleSteps: [
      { num: 1, label: 'Bước 1 · Gọi đúng ngôi kể', text: 'Đoạn văn được kể theo ngôi thứ nhất.' },
      { num: 2, label: 'Bước 2 · Chỉ ra dấu hiệu', text: 'Người kể trực tiếp xưng “em” (“em cứ ôm chặt quai ba lô”, “tim em đập nhanh hơn”).' },
      { num: 3, label: 'Bước 3 · Nêu tác dụng cụ thể', text: 'Giúp người đọc cảm nhận trực tiếp nỗi hồi hộp sợ xuống nhầm trạm và sự nhẹ nhõm của nhân vật “em” khi được bác tài xế trấn an.' },
    ],
    quiz: [
      {
        id: 't2-q1',
        q: 'Đoạn văn gọi nhân vật là “Hà”, “cô bé” và không có chữ “tôi” kể chuyện. Đó là ngôi kể nào?',
        options: [
          { text: 'Ngôi thứ nhất.', ok: false, explain: 'Ngôi thứ nhất người kể phải tự xưng “tôi/em/mình”.' },
          { text: 'Ngôi thứ ba.', ok: true, explain: 'Đúng rồi! Người kể ẩn mình và gọi tên nhân vật.' },
          { text: 'Ngôi thứ hai.', ok: false, explain: 'Truyện phổ thông thi vào 10 xét ngôi thứ nhất hoặc thứ ba.' },
        ],
      },
      {
        id: 't2-q2',
        q: 'Câu nào nêu tác dụng ngôi kể cụ thể nhất?',
        options: [
          { text: 'Làm câu chuyện hấp dẫn và lôi cuốn hơn.', ok: false, explain: 'Quá chung chung, không gắn với nhân vật trong đoạn.' },
          { text: 'Giúp người đọc hiểu rõ nỗi lo xuống nhầm trạm của nhân vật “em”.', ok: true, explain: 'Đúng rồi! Gắn sát cảm xúc và tình huống cụ thể trong bài.' },
          { text: 'Giúp đoạn văn có nhiều nhân vật hơn.', ok: false, explain: 'Ngôi thứ nhất chỉ nhìn rõ từ một phía nhân vật xưng “tôi/em”.' },
        ],
      },
    ],
    practiceFill: {
      id: 't2-fill',
      label: 'Luyện tập 1: Điền khung',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Sáng chủ nhật, Tuấn ra công viên chạy bộ. Thấy cụ ông làm rơi chùm chìa khóa cạnh ghế đá, Tuấn chạy lại nhặt rồi trao tận tay cụ. Cụ mỉm cười cảm ơn, còn Tuấn thấy lòng nhẹ tênh.',
      question: 'Xác định ngôi kể và nêu tác dụng của ngôi kể.',
      frame:
        'Đoạn văn kể theo ngôi …… (Bước 1), dấu hiệu là …… (Bước 2). Tác dụng: giúp người đọc nhìn thấy khách quan …… (Bước 3).',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Gọi đúng ngôi kể', text: 'Ngôi thứ ba.', checkText: 'Gọi đúng ngôi thứ ba.' },
        { stepNum: 2, label: 'Bước 2 · Dấu hiệu', text: 'Người kể ẩn mình, gọi tên nhân vật là “Tuấn”, “cụ ông”.', checkText: 'Chỉ đúng từ gọi nhân vật.' },
        { stepNum: 3, label: 'Bước 3 · Tác dụng cụ thể', text: 'Giúp bao quát được cả việc làm nhặt chìa khóa của Tuấn lẫn nét mặt cảm ơn của cụ ông một cách khách quan.', checkText: 'Gắn tác dụng với hành động hai nhân vật.' },
      ],
    },
    practiceSolo: {
      id: 't2-solo',
      label: 'Luyện tập 2: Tự làm ra vở (không khung)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Cầm tờ bài kiểm tra bị điểm kém, tôi giấu vội vào ngăn bàn. Cả buổi tối hôm đó tôi cứ thấp thỏm không biết nên nói thật với mẹ hay đợi sang tuần rồi tính.',
      question: 'Xác định ngôi kể và nêu tác dụng.',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Ngôi kể', text: 'Ngôi thứ nhất.', checkText: 'Xác định đúng ngôi thứ nhất.' },
        { stepNum: 2, label: 'Bước 2 · Dấu hiệu', text: 'Người kể xưng “tôi” (“tôi giấu vội”, “tôi cứ thấp thỏm”).', checkText: 'Trích đúng dấu hiệu xưng “tôi”.' },
        { stepNum: 3, label: 'Bước 3 · Tác dụng', text: 'Tái hiện trực tiếp nỗi băn khoăn, giằng co giữa giấu lỗi và nói thật của nhân vật “tôi”.', checkText: 'Nêu rõ tâm lí cụ thể trong bài.' },
      ],
    },
    practiceReview3d: {
      id: 't2-review',
      label: 'Ôn lại sau 3 ngày (đoạn mới)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Mưa tạnh, trên sân chỉ còn hai chiếc xe đạp. Chi đứng chờ bạn dưới hiên, thi thoảng ngó ra cổng. Từ cuối hành lang, Vy hớt hải chạy xuống với tập vở ôm sát ngực.',
      question: 'Xác định ngôi kể và nêu tác dụng.',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Ngôi kể', text: 'Ngôi thứ ba.', checkText: 'Xác định đúng ngôi thứ ba.' },
        { stepNum: 2, label: 'Bước 2 · Dấu hiệu', text: 'Gọi tên “Chi”, “Vy”, người kể không xuất hiện.', checkText: 'Trích đúng tên gọi nhân vật.' },
        { stepNum: 3, label: 'Bước 3 · Tác dụng', text: 'Cho phép người đọc quan sát cùng lúc cả cảnh Chi chờ ngoài hiên lẫn cảnh Vy vội chạy từ hành lang.', checkText: 'Nêu tác dụng bao quát 2 phía.' },
      ],
    },
  },
  {
    id: 'truyen-bp-thong-diep',
    genreId: 'truyen',
    title: 'Biện pháp tu từ & thông điệp',
    shortDesc: 'Chỉ rõ cụm từ chứa biện pháp, tác dụng gắn nội dung và rút bài học.',
    keywords: ['biện pháp tu từ', 'tác dụng', 'thông điệp', 'bài học'],
    examplePrompt: '“Tìm biện pháp tu từ liệt kê và nêu tác dụng” / “Rút ra thông điệp ý nghĩa nhất và lí giải”.',
    exampleSourceNote: 'Theo mục Biện pháp tu từ (trang 5–6) & Thông điệp (trang 9) trong tài liệu chuyên đề.',
    glossary: [
      { term: 'Liệt kê', meaning: 'kể ra liên tiếp nhiều sự vật, việc làm, hình ảnh cùng loại.' },
      { term: 'Thông điệp', meaning: 'một câu khuyên/nhắc nhủ mở đầu bằng “Hãy / Nên / Cần / Đừng”.' },
    ],
    steps: [
      { num: 1, title: 'Gọi tên biện pháp và trích đúng cụm từ ngữ.', detail: 'Ví dụ: liệt kê “đọc sách, vẽ tranh, làm thí nghiệm”.', ...C_BLUE },
      { num: 2, title: 'Giải thích tác dụng gắn với ý các từ vừa trích.', detail: 'Các từ đó cho thấy rõ quy mô, số lượng hay cảm xúc gì?', ...C_YELLOW },
      { num: 3, title: 'Chốt thông điệp (Hãy / Cần…) kèm lí do vì sao.', detail: 'Không chép nguyên câu trong bài làm thông điệp.', ...C_GREEN },
    ],
    warningNote: 'Công thức tác dụng phải nói rõ ý của cụm từ trong bài, KHÔNG chép thuộc lòng câu “tăng sức gợi hình, gợi cảm, sinh động hấp dẫn”.',
    sampleTitle: 'Làm mẫu: Phân tích liệt kê & rút thông điệp',
    sampleSource: 'Đoạn soạn để luyện tập',
    samplePassage:
      'Ông bảo: chỉ cần chịu khó mở từng trang sách mỗi tối, cháu sẽ tự hiểu cách những dòng sông đổ ra biển, cách bác nông dân giữ hạt giống qua mùa lũ và cách con người lắng nghe nhau hơn.',
    sampleQuestion: 'Chỉ ra biện pháp tu từ liệt kê và nêu tác dụng trong câu trên.',
    sampleSteps: [
      { num: 1, label: 'Bước 1 · Tên biện pháp & từ ngữ', text: 'Biện pháp liệt kê qua 3 cụm: “cách những dòng sông đổ ra biển”, “cách bác nông dân giữ hạt giống qua mùa lũ”, “cách con người lắng nghe nhau hơn”.' },
      { num: 2, label: 'Bước 2 · Tác dụng gắn từ ngữ', text: 'Kể liên tiếp cả hiểu biết tự nhiên, kinh nghiệm lao động lẫn cách ứng xử, cho thấy việc đọc sách mỗi tối mở rộng vốn hiểu biết trên nhiều mặt.' },
      { num: 3, label: 'Bước 3 · Thông điệp gửi gắm', text: 'Hãy duy trì thói quen đọc sách đều đặn để hiểu thế giới và sống sâu sắc hơn.' },
    ],
    quiz: [
      {
        id: 't3-q1',
        q: 'Câu viết thông điệp nào đúng yêu cầu nhất?',
        options: [
          { text: '“Cháu sẽ tự hiểu cách những dòng sông đổ ra biển.”', ok: false, explain: 'Không chép nguyên văn câu trong bài làm thông điệp.' },
          { text: 'Hãy kiên trì đọc sách mỗi ngày vì sách giúp ta mở rộng hiểu biết cả về tự nhiên lẫn cuộc sống.', ok: true, explain: 'Đúng rồi! Dùng từ “Hãy” và có lí giải gắn nội dung bài.' },
          { text: 'Sách rất hay.', ok: false, explain: 'Quá cụt, chưa thành một lời nhắn nhủ có lí lẽ.' },
        ],
      },
      {
        id: 't3-q2',
        q: 'Khi nêu tác dụng liệt kê, cách viết nào tránh sáo rỗng?',
        options: [
          { text: 'Làm câu văn sinh động, hấp dẫn, tạo nhịp điệu.', ok: false, explain: 'Câu chung chung, dùng cho bài nào cũng được nên dễ mất điểm.' },
          { text: 'Làm rõ 3 mặt lợi ích của đọc sách: tự nhiên, lao động và cách đối xử với nhau.', ok: true, explain: 'Chính xác! Bám thẳng vào 3 ý cụ thể đã liệt kê trong câu.' },
        ],
      },
    ],
    practiceFill: {
      id: 't3-fill',
      label: 'Luyện tập 1: Điền khung',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Buổi sáng trong gian bếp cũ, tôi nghe tiếng chổi tre quét sân sột soạt, tiếng ấm nước reo khe khẽ và tiếng mẹ gọi dậy ăn cơm nóng.',
      question: 'Chỉ ra và nêu tác dụng của biện pháp liệt kê trong câu trên.',
      frame:
        'Biện pháp liệt kê qua các âm thanh: …… (Bước 1). Tác dụng: tái hiện trọn vẹn …… (Bước 2). Qua đó gợi nhắc người đọc …… (Bước 3).',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Tên biện pháp & từ ngữ', text: 'Liệt kê: “tiếng chổi tre quét sân sột soạt”, “tiếng ấm nước reo khe khẽ”, “tiếng mẹ gọi dậy ăn cơm nóng”.', checkText: 'Trích đủ 3 âm thanh được liệt kê.' },
        { stepNum: 2, label: 'Bước 2 · Tác dụng gắn nội dung', text: 'Tái hiện không khí buổi sáng bình yên, thân thuộc đầy sự chăm lo thầm lặng của mẹ.', checkText: 'Gắn đúng ý của 3 âm thanh gia đình.' },
        { stepNum: 3, label: 'Bước 3 · Thông điệp / tình cảm', text: 'Nhắc người đọc biết trân trọng những thanh âm giản dị bên gia đình.', checkText: 'Nêu rõ tình cảm hoặc lời nhắn nhủ.' },
      ],
    },
    practiceSolo: {
      id: 't3-solo',
      label: 'Luyện tập 2: Tự làm ra vở (không khung)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Trước kỳ thi, Hà gấp gọn máy tính bảng cất vào ngăn kéo, viết ba việc cần làm lên giấy nhớ và bấm đồng hồ học đúng ba mươi phút mỗi lượt.',
      question: 'Nêu tác dụng liệt kê và rút ra một thông điệp cho học sinh.',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Liệt kê', text: 'Liệt kê 3 hành động: gấp cất máy tính bảng, viết 3 việc cần làm, bấm đồng hồ học 30 phút.', checkText: 'Chỉ đúng 3 việc làm cụ thể.' },
        { stepNum: 2, label: 'Bước 2 · Tác dụng', text: 'Làm rõ cách Hà loại bỏ xao nhãng và tự kỷ luật theo từng bước nhỏ rõ ràng.', checkText: 'Giải thích đúng ý nghĩa của 3 việc đó.' },
        { stepNum: 3, label: 'Bước 3 · Thông điệp', text: 'Hãy học cách chia nhỏ việc và chủ động cất thiết bị gây mất tập trung để ôn thi hiệu quả hơn.', checkText: 'Có từ khóa Hãy/Nên/Cần và lí do.' },
      ],
    },
    practiceReview3d: {
      id: 't3-review',
      label: 'Ôn lại sau 3 ngày (đoạn mới)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Sau cơn bão, học sinh trong xóm cùng nhau nhặt cành gãy, lau sạch bàn ghế và phơi lại những cuốn sách bị ướt ngoài sân trường.',
      question: 'Nêu tác dụng của biện pháp liệt kê trong câu trên.',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Liệt kê', text: 'Liệt kê: “nhặt cành gãy”, “lau sạch bàn ghế”, “phơi lại những cuốn sách bị ướt”.', checkText: 'Trích đúng 3 hành động.' },
        { stepNum: 2, label: 'Bước 2 · Tác dụng', text: 'Cho thấy tinh thần chung tay, làm nhiều việc cụ thể để sớm khôi phục lớp học sau bão.', checkText: 'Gắn đúng với bối cảnh sau bão.' },
        { stepNum: 3, label: 'Bước 3 · Thông điệp', text: 'Hãy biết đoàn kết góp sức khi tập thể gặp khó khăn.', checkText: 'Chốt thông điệp ngắn gọn.' },
      ],
    },
  },

  /* ===================== 2. THƠ ===================== */
  {
    id: 'tho-the-tho-tu-ngu',
    genreId: 'tho',
    title: 'Thể thơ, hình ảnh & nghĩa của từ',
    shortDesc: 'Đếm số chữ nhận diện thể thơ, tìm đúng từ ngữ miêu tả và giải nghĩa từ.',
    keywords: ['thể thơ', 'từ ngữ miêu tả', 'nghĩa của từ', 'hình ảnh'],
    examplePrompt: '“Xác định thể thơ” / “Tìm từ ngữ miêu tả đặc điểm hình ảnh trong khổ đầu”.',
    exampleSourceNote: 'Tham khảo dạng Câu 1–2 Đề 2, 3, 4 trong tài liệu chuyên đề (Lưu Quang Vũ, Lữ Giang, Nguyễn Văn Chung).',
    glossary: [
      { term: 'Thơ tự do', meaning: 'số chữ mỗi dòng không đều nhau, không theo khuôn cố định.' },
      { term: 'Thơ 5 chữ / 7 chữ / lục bát', meaning: 'đếm số tiếng trong từng dòng thơ (lục bát xen kẽ 6–8).' },
    ],
    steps: [
      { num: 1, title: 'Đếm số tiếng (chữ) ở từng dòng trong đoạn được hỏi.', detail: 'Phải đếm cả khổ chứ không chỉ nhìn dòng đầu.', ...C_BLUE },
      { num: 2, title: 'Trích đúng từ ngữ, không bịa thêm hoặc thiếu chữ.', detail: 'Câu hỏi bảo tìm “từ ngữ miêu tả” thì chép đúng các cụm tính từ, hình ảnh.', ...C_YELLOW },
      { num: 3, title: 'Giải nghĩa từ theo đúng ngữ cảnh dòng thơ.', detail: 'Ví dụ từ “đi” trong đời người nghĩa là “sống, trải qua”.', ...C_GREEN },
    ],
    warningNote: 'Khi giải nghĩa từ, phải đặt từ đó trở lại câu thơ để xem nó mang nghĩa gốc hay nghĩa chuyển.',
    sampleTitle: 'Làm mẫu: Đếm thể thơ & tìm hình ảnh',
    sampleSource: 'Đoạn soạn để luyện tập',
    samplePassage:
      'Đôi dép mẹ đi mòn quai\nGót hằn vệt bụi sớm mai\nQua bao con dốc dài\nNuôi con lớn khôn từng ngày.',
    sampleQuestion: 'Xác định thể thơ và tìm từ ngữ miêu tả đôi dép của mẹ.',
    sampleSteps: [
      { num: 1, label: 'Bước 1 · Đếm số chữ', text: 'Các dòng lần lượt có 6 – 6 – 5 – 6 chữ → số chữ không đều nhau → Thể thơ: tự do.' },
      { num: 2, label: 'Bước 2 · Trích đúng từ ngữ', text: 'Từ ngữ miêu tả đôi dép: “mòn quai”, “hằn vệt bụi sớm mai”.' },
      { num: 3, label: 'Bước 3 · Gợi ý nghĩa hình ảnh', text: 'Hai hình ảnh cụ thể đó gợi ra sự vất vả, tần tảo đi lại sớm hôm của mẹ.' },
    ],
    quiz: [
      {
        id: 'th1-q1',
        q: 'Đoạn thơ có 4 dòng với số chữ là 5 – 5 – 5 – 5. Đó là thể thơ nào?',
        options: [
          { text: 'Thơ tự do.', ok: false, explain: 'Các dòng bằng nhau cả 5 chữ nên không phải tự do.' },
          { text: 'Thơ năm chữ (ngũ ngôn).', ok: true, explain: 'Chính xác! Cả 4 dòng đều có 5 tiếng.' },
          { text: 'Thơ lục bát.', ok: false, explain: 'Lục bát là xen kẽ dòng 6 chữ và dòng 8 chữ.' },
        ],
      },
      {
        id: 'th1-q2',
        q: 'Từ “vai” trong câu “gánh nặng trên vai mẹ” nên hiểu theo nghĩa nào?',
        options: [
          { text: 'Chỉ là một bộ phận cơ thể.', ok: false, explain: 'Đó chỉ là nghĩa đen, chưa diễn tả hết ý câu thơ.' },
          { text: 'Gợi trách nhiệm và nhọc nhằn mẹ lặng lẽ chịu đựng.', ok: true, explain: 'Đúng rồi! Đặt trong ngữ cảnh “gánh nặng”, câu thơ gợi sự hi sinh.' },
        ],
      },
    ],
    practiceFill: {
      id: 'th1-fill',
      label: 'Luyện tập 1: Điền khung',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Chiếc cặp sờn hai góc\nQuai đeo bạc màu mưa\nTheo em qua từng bậc\nTrường làng mỗi sớm trưa.',
      question: 'Xác định thể thơ và tìm từ ngữ miêu tả chiếc cặp.',
      frame: 'Thể thơ: …… (Bước 1). Từ ngữ miêu tả chiếc cặp: “……”, “……” (Bước 2). Các từ đó gợi …… (Bước 3).',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Thể thơ', text: 'Thơ năm chữ (mỗi dòng đều 5 tiếng).', checkText: 'Đếm đúng 5 chữ/dòng.' },
        { stepNum: 2, label: 'Bước 2 · Từ ngữ miêu tả', text: '“sờn hai góc”, “quai đeo bạc màu mưa”.', checkText: 'Trích đúng 2 cụm từ trong bài.' },
        { stepNum: 3, label: 'Bước 3 · Ý nghĩa hình ảnh', text: 'Gợi chiếc cặp đã gắn bó lâu năm qua nắng mưa trên đường đi học.', checkText: 'Nêu đúng ý gắn bó, cũ kĩ.' },
      ],
    },
    practiceSolo: {
      id: 'th1-solo',
      label: 'Luyện tập 2: Tự làm ra vở (không khung)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Bàn tay cha chai sần\nNắng gió bám quanh năm\nCầm viên phấn nhỏ bé\nMà ấm cả ánh trăng.',
      question: 'Xác định thể thơ và giải thích ý hình ảnh “bàn tay cha chai sần”.',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Thể thơ', text: 'Thơ năm chữ.', checkText: 'Đếm đúng 5 tiếng mỗi dòng.' },
        { stepNum: 2, label: 'Bước 2 · Chi tiết', text: '“chai sần”, “nắng gió bám quanh năm”.', checkText: 'Trích đúng chi tiết từ khổ thơ.' },
        { stepNum: 3, label: 'Bước 3 · Giải nghĩa ngữ cảnh', text: 'Gợi sự lao động vất vả lâu ngày của cha nhưng vẫn dành hơi ấm, sự dạy dỗ cho con.', checkText: 'Nêu rõ sự hi sinh của cha.' },
      ],
    },
    practiceReview3d: {
      id: 'th1-review',
      label: 'Ôn lại sau 3 ngày (đoạn mới)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Hàng phượng đứng ngoài sân\nHoa rơi đỏ góc bậc\nTiếng ve ngân dần tắt\nChờ ngày tựu trường gần.',
      question: 'Xác định thể thơ và chỉ ra hai hình ảnh báo hiệu mùa hè qua đi.',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Thể thơ', text: 'Thơ năm chữ.', checkText: 'Đúng thể thơ 5 chữ.' },
        { stepNum: 2, label: 'Bước 2 · Hai hình ảnh', text: '“hoa rơi đỏ góc bậc”, “tiếng ve ngân dần tắt”.', checkText: 'Đủ 2 hình ảnh cụ thể.' },
        { stepNum: 3, label: 'Bước 3 · Ý nghĩa', text: 'Gợi khoảnh khắc cuối hè lắng lại, chuyển sang mong chờ ngày quay lại trường.', checkText: 'Giải thích đúng tâm trạng chờ tựu trường.' },
      ],
    },
  },
  {
    id: 'tho-bptt-tinh-cam',
    genreId: 'tho',
    title: 'Biện pháp tu từ & tình cảm tác giả',
    shortDesc: 'Phân tích so sánh/điệp ngữ gắn đúng hình ảnh và nêu thái độ người viết.',
    keywords: ['so sánh', 'điệp ngữ', 'tác dụng', 'tình cảm', 'cảm xúc', 'thông điệp'],
    examplePrompt: '“Phân tích hiệu quả biện pháp tu từ so sánh” / “Nêu tình cảm tác giả gửi gắm qua bài thơ”.',
    exampleSourceNote: 'Tham khảo dạng Câu 3–5 Đề 2, 3, 4 trong tài liệu chuyên đề.',
    glossary: [
      { term: 'So sánh', meaning: 'đối chiếu 2 sự vật có nét giống nhau (thường có “như”, “là”).' },
      { term: 'Điệp ngữ', meaning: 'lặp lại cố ý một từ/cụm từ để nhấn mạnh ý và tạo nhịp.' },
    ],
    steps: [
      { num: 1, title: 'Gọi đúng tên biện pháp và nêu rõ vế A – vế B / cụm lặp.', detail: 'Phải trích cụ thể từ câu thơ (không nói trống).', ...C_BLUE },
      { num: 2, title: 'Giải thích nét giống nhau hoặc ý được nhấn mạnh.', detail: 'Nói thẳng điều hình ảnh đó gợi lên cho người đọc.', ...C_YELLOW },
      { num: 3, title: 'Nêu tình cảm của tác giả và lời nhắn người đọc.', detail: 'Dùng từ gọi đúng cảm xúc: biết ơn, trân trọng, tự hào, thương nhớ…', ...C_GREEN },
    ],
    warningNote: 'Tuyệt đối tránh công thức rỗng “giúp câu thơ sinh động, hấp dẫn”. Phải gắn trực tiếp với hình ảnh được so sánh/lặp lại.',
    sampleTitle: 'Làm mẫu: Phân tích so sánh trong câu thơ',
    sampleSource: 'Đoạn soạn để luyện tập',
    samplePassage:
      'Tiếng mẹ ru bên nôi\nÊm như dòng suối mát\nDắt con qua đêm tối\nTới bình minh ngát hương.',
    sampleQuestion: 'Chỉ ra và nêu tác dụng của biện pháp tu từ so sánh.',
    sampleSteps: [
      { num: 1, label: 'Bước 1 · Tên & dấu hiệu', text: 'So sánh: “Tiếng mẹ ru” được so sánh với “dòng suối mát” qua từ “như”.' },
      { num: 2, label: 'Bước 2 · Tác dụng gắn hình ảnh', text: 'Hình ảnh dòng suối mát giúp người đọc cảm nhận tiếng ru nhẹ nhàng, dịu lành, làm dịu nỗi sợ “đêm tối” của đứa con.' },
      { num: 3, label: 'Bước 3 · Tình cảm tác giả', text: 'Thể hiện lòng yêu thương, biết ơn của người con trước sự chở che của mẹ.' },
    ],
    quiz: [
      {
        id: 'th2-q1',
        q: 'Câu “Con nhớ lời mẹ dặn / Con nhớ bữa cơm chiều” dùng biện pháp gì?',
        options: [
          { text: 'So sánh.', ok: false, explain: 'Không có 2 sự vật đối chiếu với nhau.' },
          { text: 'Điệp ngữ “Con nhớ”.', ok: true, explain: 'Đúng rồi! Lặp cụm “Con nhớ” để nhấn mạnh nỗi nhớ.' },
          { text: 'Nhân hóa.', ok: false, explain: 'Không có đồ vật được gán hành động người.' },
        ],
      },
      {
        id: 'th2-q2',
        q: 'Cách nêu tác dụng nào ĐẠT yêu cầu cụ thể?',
        options: [
          { text: 'Điệp ngữ giúp thơ hay hơn, sinh động và giàu cảm xúc.', ok: false, explain: 'Quá chung chung, không nói rõ tác dụng của cụm “Con nhớ”.' },
          { text: 'Điệp ngữ “Con nhớ” nhấn mạnh nỗi nhớ da diết về cả lời dạy lẫn bữa cơm ấm áp với mẹ.', ok: true, explain: 'Đúng! Bám thẳng vào hai điều người con nhắc lại.' },
        ],
      },
    ],
    practiceFill: {
      id: 'th2-fill',
      label: 'Luyện tập 1: Điền khung',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Mỗi lần con bước hụt\nCha là ngọn đèn soi\nChỉ đường không lên tiếng\nSáng bền suốt đường đời.',
      question: 'Nêu biện pháp tu từ và tác dụng trong hai dòng đầu.',
      frame:
        'Biện pháp …… (vế A: ……, vế B: ……) (Bước 1). Tác dụng: giúp hình dung cha …… (Bước 2). Qua đó thể hiện tình cảm …… (Bước 3).',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Tên & vế so sánh', text: 'So sánh: “Cha” với “ngọn đèn soi” (qua từ “là”).', checkText: 'Chỉ đúng vế A và vế B.' },
        { stepNum: 2, label: 'Bước 2 · Tác dụng cụ thể', text: 'Gợi người cha lặng lẽ dẫn hướng, soi sáng những lúc con “bước hụt” trên đường đời.', checkText: 'Gắn đúng với ý “bước hụt” và “chỉ đường”.' },
        { stepNum: 3, label: 'Bước 3 · Tình cảm', text: 'Thể hiện sự kính trọng và biết ơn của người con đối với cha.', checkText: 'Nêu rõ tình cảm cụ thể.' },
      ],
    },
    practiceSolo: {
      id: 'th2-solo',
      label: 'Luyện tập 2: Tự làm ra vở (không khung)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Cảm ơn sân trường nắng\nCảm ơn ghế đá xanh\nCảm ơn thầy lặng lẽ\nƯơm xanh ước mơ lành.',
      question: 'Chỉ ra điệp ngữ, nêu tác dụng và tình cảm của tác giả.',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Điệp ngữ', text: 'Điệp ngữ “Cảm ơn” lặp 3 lần ở đầu các dòng thơ.', checkText: 'Gọi đúng cụm “Cảm ơn”.' },
        { stepNum: 2, label: 'Bước 2 · Tác dụng', text: 'Nhấn mạnh lòng biết ơn sâu sắc hướng tới cả cảnh vật thân quen (sân trường, ghế đá) lẫn người thầy.', checkText: 'Chỉ rõ 3 đối tượng được cảm ơn.' },
        { stepNum: 3, label: 'Bước 3 · Tình cảm', text: 'Tác giả trân trọng tuổi học trò và công lao dạy dỗ thầm lặng của thầy cô.', checkText: 'Chốt rõ cảm xúc trân trọng, tri ân.' },
      ],
    },
    practiceReview3d: {
      id: 'th2-review',
      label: 'Ôn lại sau 3 ngày (đoạn mới)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Giọng bà như hơi ấm\nBếp chiều đỏ than hồng\nChuyện ngày xưa chậm chậm\nRu yên cả mùa đông.',
      question: 'Phân tích biện pháp tu từ so sánh trong hai dòng đầu.',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Vế so sánh', text: 'So sánh “Giọng bà” với “hơi ấm bếp chiều đỏ than hồng”.', checkText: 'Nêu đủ 2 vế.' },
        { stepNum: 2, label: 'Bước 2 · Tác dụng', text: 'Biến âm thanh giọng nói thành cảm giác ấm nóng, xua tan cái lạnh “mùa đông”.', checkText: 'Gắn đúng với ý ấm áp giữa mùa đông.' },
        { stepNum: 3, label: 'Bước 3 · Tình cảm', text: 'Bộc lộ tình thương yêu, gắn bó với bà và kỉ niệm tuổi thơ.', checkText: 'Nêu rõ cảm xúc gắn bó với bà.' },
      ],
    },
  },

  /* ===================== 3. NGHỊ LUẬN ===================== */
  {
    id: 'nl-luan-diem-loi-dan',
    genreId: 'nghi-luan',
    title: 'Luận điểm, lí lẽ & lời dẫn trực tiếp',
    shortDesc: 'Tìm câu nêu ý chính, phân biệt lí lẽ với dẫn chứng và trích lời dẫn trực tiếp.',
    keywords: ['luận điểm', 'lí lẽ', 'lời dẫn trực tiếp', 'dẫn chứng'],
    examplePrompt: '“Câu văn nào chứa luận điểm của văn bản?” / “Chỉ ra lời dẫn trực tiếp trong đoạn 1.”',
    exampleSourceNote: 'Tham khảo dạng Câu 1–2 Đề 5 trong tài liệu chuyên đề (Rosie Nguyễn, Tuổi trẻ đáng giá bao nhiêu).',
    glossary: [
      { term: 'Luận điểm', meaning: 'ý chính/quan điểm tác giả muốn thuyết phục người đọc (thường ở đầu hoặc cuối đoạn).' },
      { term: 'Lí lẽ', meaning: 'lời giải thích vì sao luận điểm đúng.' },
      { term: 'Lời dẫn trực tiếp', meaning: 'câu trích nguyên văn lời nói của ai đó, đặt trong dấu ngoặc kép “ ”.' },
    ],
    steps: [
      { num: 1, title: 'Đọc câu đầu và câu cuối đoạn để khoanh luận điểm.', detail: 'Luận điểm thường là câu khẳng định ngắn, rõ thái độ.', ...C_BLUE },
      { num: 2, title: 'Tìm dấu hai chấm và ngoặc kép để lấy lời dẫn trực tiếp.', detail: 'Chép nguyên văn phần trong ngoặc kép, không tự sửa chữ.', ...C_YELLOW },
      { num: 3, title: 'Phân tách đâu là lí lẽ (giải thích), đâu là dẫn chứng (ví dụ).', detail: 'Dẫn chứng thường là số liệu, người thật, việc thật.', ...C_GREEN },
    ],
    warningNote: 'Đừng nhầm lời giải thích (lí lẽ) với câu chuyện/ví dụ cụ thể (dẫn chứng).',
    sampleTitle: 'Làm mẫu: Tìm luận điểm và lời dẫn trực tiếp',
    sampleSource: 'Đoạn soạn để luyện tập',
    samplePassage:
      'Thói quen tự ghi chép ngắn giúp học sinh nhớ bài lâu hơn. Một cô giáo dạy Văn từng dặn lớp: “Ba dòng tự viết bằng lời mình đáng giá hơn cả trang chép máy móc.” Khi phải tự tóm ý, não bộ buộc phải hiểu thật trước khi đặt bút.',
    sampleQuestion: 'Xác định câu chứa luận điểm và lời dẫn trực tiếp trong đoạn trên.',
    sampleSteps: [
      { num: 1, label: 'Bước 1 · Luận điểm', text: '“Thói quen tự ghi chép ngắn giúp học sinh nhớ bài lâu hơn.” (câu mở đoạn).' },
      { num: 2, label: 'Bước 2 · Lời dẫn trực tiếp', text: '“Ba dòng tự viết bằng lời mình đáng giá hơn cả trang chép máy móc.” (nằm sau dấu hai chấm, trong ngoặc kép).' },
      { num: 3, label: 'Bước 3 · Lí lẽ đi kèm', text: '“Khi phải tự tóm ý, não bộ buộc phải hiểu thật trước khi đặt bút.”' },
    ],
    quiz: [
      {
        id: 'nl1-q1',
        q: 'Dấu hiệu dễ nhận biết nhất của lời dẫn trực tiếp là gì?',
        options: [
          { text: 'Bắt đầu bằng chữ “Vì vậy”.', ok: false, explain: '“Vì vậy” là từ nối kết luận.' },
          { text: 'Lời nói nguyên văn đặt trong dấu ngoặc kép “ ” (thường sau dấu hai chấm).', ok: true, explain: 'Chính xác!' },
          { text: 'Câu hỏi kết thúc bằng dấu chấm hỏi.', ok: false, explain: 'Không phải dấu hiệu lời dẫn trực tiếp.' },
        ],
      },
      {
        id: 'nl1-q2',
        q: '“Lí lẽ” trong văn nghị luận có nghĩa là gì?',
        options: [
          { text: 'Lời giải thích vì sao quan điểm đó đúng.', ok: true, explain: 'Đúng rồi! Lí lẽ dùng để giải thích, phân tích.' },
          { text: 'Tên tác giả và năm xuất bản.', ok: false, explain: 'Đó là thông tin nguồn trích dẫn.' },
        ],
      },
    ],
    practiceFill: {
      id: 'nl1-fill',
      label: 'Luyện tập 1: Điền khung',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Biết lắng nghe là nền tảng của một tình bạn bền vững. Một nhà tâm lí học từng chia sẻ: “Nghe để hiểu khác hẳn nghe chỉ để chờ tới lượt mình nói.” Khi bạn cảm thấy được tôn trọng, họ sẽ sẵn lòng chia sẻ những khó khăn thật sự.',
      question: 'Chỉ ra câu chứa luận điểm và lời dẫn trực tiếp.',
      frame:
        'Câu chứa luận điểm: “……” (Bước 1). Lời dẫn trực tiếp: “……” (Bước 2). Câu nêu lí lẽ giải thích: “……” (Bước 3).',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Luận điểm', text: 'Biết lắng nghe là nền tảng của một tình bạn bền vững.', checkText: 'Chép đúng câu mở đoạn.' },
        { stepNum: 2, label: 'Bước 2 · Lời dẫn trực tiếp', text: '“Nghe để hiểu khác hẳn nghe chỉ để chờ tới lượt mình nói.”', checkText: 'Chép nguyên văn trong ngoặc kép.' },
        { stepNum: 3, label: 'Bước 3 · Lí lẽ', text: 'Khi bạn cảm thấy được tôn trọng, họ sẽ sẵn lòng chia sẻ những khó khăn thật sự.', checkText: 'Chỉ đúng câu giải thích vì sao.' },
      ],
    },
    practiceSolo: {
      id: 'nl1-solo',
      label: 'Luyện tập 2: Tự làm ra vở (không khung)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Đọc kỹ đề bài trước khi làm là cách tránh mất điểm đáng tiếc nhất. Thầy chủ nhiệm thường nhắc: “Làm nhanh mà lạc ý còn tốn giờ hơn đọc chậm một phút.” Thói quen gạch từ khóa giúp em bám sát đúng yêu cầu câu hỏi.',
      question: 'Tìm luận điểm và lời dẫn trực tiếp trong đoạn trên.',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Luận điểm', text: 'Đọc kỹ đề bài trước khi làm là cách tránh mất điểm đáng tiếc nhất.', checkText: 'Xác định đúng luận điểm.' },
        { stepNum: 2, label: 'Bước 2 · Lời dẫn trực tiếp', text: '“Làm nhanh mà lạc ý còn tốn giờ hơn đọc chậm một phút.”', checkText: 'Trích đúng trong ngoặc kép.' },
        { stepNum: 3, label: 'Bước 3 · Lí lẽ', text: 'Thói quen gạch từ khóa giúp bám sát đúng yêu cầu câu hỏi.', checkText: 'Phân biệt đúng phần lí lẽ.' },
      ],
    },
    practiceReview3d: {
      id: 'nl1-review',
      label: 'Ôn lại sau 3 ngày (đoạn mới)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Ngủ đủ giấc giúp bộ não làm việc sáng suốt vào hôm sau. Nhiều bác sĩ khuyến cáo: “Học khuya triền miên khiến trí nhớ ngắn hạn sụt giảm rõ rệt.” Vì thế, sắp xếp ôn bài ban ngày luôn hiệu quả hơn thức trắng đêm.',
      question: 'Tìm luận điểm và lời dẫn trực tiếp trong đoạn trên.',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Luận điểm', text: 'Ngủ đủ giấc giúp bộ não làm việc sáng suốt vào hôm sau.', checkText: 'Đúng luận điểm chính.' },
        { stepNum: 2, label: 'Bước 2 · Lời dẫn trực tiếp', text: '“Học khuya triền miên khiến trí nhớ ngắn hạn sụt giảm rõ rệt.”', checkText: 'Đúng lời trích trong ngoặc kép.' },
        { stepNum: 3, label: 'Bước 3 · Kết luận/lí lẽ', text: 'Sắp xếp ôn bài ban ngày hiệu quả hơn thức trắng đêm.', checkText: 'Nắm đúng ý củng cố.' },
      ],
    },
  },
  {
    id: 'nl-hieu-cau-noi',
    genreId: 'nghi-luan',
    title: 'Hiểu câu nói & thông điệp nghị luận',
    shortDesc: 'Giải thích nghĩa đen → nghĩa bóng rồi rút ra bài học cụ thể cho bản thân.',
    keywords: ['Em hiểu thế nào', 'ý nghĩa câu nói', 'liệt kê dẫn chứng', 'thông điệp'],
    examplePrompt: '“Em hiểu thế nào về câu: Cây kiên nhẫn đắng chát nhưng quả nó rất ngọt?”',
    exampleSourceNote: 'Tham khảo dạng Câu 3–5 Đề 5 trong tài liệu chuyên đề.',
    glossary: [
      { term: 'Nghĩa tường minh (nghĩa đen)', meaning: 'ý hiểu trực tiếp ngay trên mặt chữ.' },
      { term: 'Nghĩa hàm ẩn (nghĩa bóng)', meaning: 'ý sâu xa câu nói muốn ẩn dụ về cuộc sống.' },
    ],
    steps: [
      { num: 1, title: 'Giải thích từ khóa hình ảnh trong câu nói (nghĩa bóng).', detail: 'Tách từng vế của câu nói để giải thích dễ hiểu.', ...C_BLUE },
      { num: 2, title: 'Diễn giải trọn vẹn cả câu bằng lời văn của mình.', detail: 'Câu nói khẳng định hay khuyên điều gì?', ...C_YELLOW },
      { num: 3, title: 'Rút ra bài học/hành động cụ thể (không hô khẩu hiệu suông).', detail: 'Nêu 1 việc học sinh làm được ngay.', ...C_GREEN },
    ],
    warningNote: 'Đừng dừng lại ở “nghĩa là chúng ta phải cố gắng” — phải giải thích RÕ từng vế hình ảnh trong câu hỏi.',
    sampleTitle: 'Làm mẫu: Giải thích câu nói giàu hình ảnh',
    sampleSource: 'Đoạn soạn để luyện tập',
    samplePassage:
      'Người ta thường ví việc rèn thói quen tốt giống như leo một con dốc dài: những bước đầu mỏi chân và chậm rãi, nhưng tầm nhìn trên đỉnh mới thật rộng mở.',
    sampleQuestion: 'Em hiểu thế nào về câu nói “những bước đầu mỏi chân nhưng tầm nhìn trên đỉnh mới thật rộng mở”?',
    sampleSteps: [
      { num: 1, label: 'Bước 1 · Giải thích từng hình ảnh', text: '“bước đầu mỏi chân” chỉ những khó khăn, chán nản khi mới rèn luyện; “tầm nhìn trên đỉnh rộng mở” chỉ thành quả và cơ hội tốt đẹp đạt được.' },
      { num: 2, label: 'Bước 2 · Khái quát cả câu', text: 'Câu nói khuyên ta đừng bỏ cuộc ở giai đoạn đầu vất vả vì kết quả bền vững luôn đòi hỏi sự kiên trì.' },
      { num: 3, label: 'Bước 3 · Liên hệ hành động', text: 'Khi mới tập làm bài đọc hiểu hoặc toán khó, em cần kiên nhẫn sửa lỗi từng ngày thay vì nản chí.' },
    ],
    quiz: [
      {
        id: 'nl2-q1',
        q: '“Nghĩa hàm ẩn” là gì?',
        options: [
          { text: 'Nghĩa nằm sâu bên trong, cần suy luận từ hình ảnh/từ khóa.', ok: true, explain: 'Đúng rồi!' },
          { text: 'Nghĩa trong từ điển không cần đọc ngữ cảnh.', ok: false, explain: 'Đó là nghĩa gốc/bề mặt.' },
        ],
      },
      {
        id: 'nl2-q2',
        q: 'Khi giải thích câu nói có 2 vế tương phản, em cần làm gì?',
        options: [
          { text: 'Chỉ chọn 1 vế dễ hơn để giải thích.', ok: false, explain: 'Sẽ mất nửa số điểm vì thiếu ý.' },
          { text: 'Giải thích đủ cả 2 vế rồi nối lại thành lời khuyên.', ok: true, explain: 'Chính xác!' },
        ],
      },
    ],
    practiceFill: {
      id: 'nl2-fill',
      label: 'Luyện tập 1: Điền khung',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Có câu nói rằng: “Vấp ngã trên đường tập luyện còn hơn bỏ cuộc ngay từ vạch xuất phát.”',
      question: 'Em hiểu thế nào về câu nói trên?',
      frame:
        '“Vấp ngã trên đường tập luyện” là ……; “bỏ cuộc từ vạch xuất phát” là …… (Bước 1). Cả câu muốn khẳng định …… (Bước 2). Vì vậy, em cần …… (Bước 3).',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Giải thích 2 vế', text: '“Vấp ngã khi tập luyện” là mắc lỗi khi đang cố gắng; “bỏ cuộc từ vạch xuất phát” là chưa thử đã sợ sai mà dừng lại.', checkText: 'Giải thích đủ cả 2 vế.' },
        { stepNum: 2, label: 'Bước 2 · Khái quát ý cả câu', text: 'Khẳng định sai lầm trong quá trình nỗ lực còn giúp ta tiến bộ, hơn hẳn việc không dám bắt đầu.', checkText: 'Diễn xuôi rõ nghĩa cả câu.' },
        { stepNum: 3, label: 'Bước 3 · Bài học hành động', text: 'Mạnh dạn bắt tay làm bài khó và xem lỗi sai là bước học thêm.', checkText: 'Có hành động cụ thể.' },
      ],
    },
    practiceSolo: {
      id: 'nl2-solo',
      label: 'Luyện tập 2: Tự làm ra vở (không khung)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Mọi năng lực vững chắc đều được bồi đắp từ những giờ tự học lặng lẽ không ai vỗ tay.',
      question: 'Em hiểu thế nào về ý “những giờ tự học lặng lẽ không ai vỗ tay”?',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Giải thích cụm hình ảnh', text: 'Là khoảng thời gian tự rèn luyện bền bỉ, không cần khoe khoang hay chờ người khác khen ngay.', checkText: 'Giải thích đúng nghĩa ẩn dụ.' },
        { stepNum: 2, label: 'Bước 2 · Ý nghĩa câu nói', text: 'Kết quả thật sự được xây từ kỷ luật tự giác hàng ngày chứ không đến từ phô trương.', checkText: 'Chốt rõ ý cả câu.' },
        { stepNum: 3, label: 'Bước 3 · Liên hệ', text: 'Mỗi ngày giữ 30 phút tự ôn đều đặn dù không có ai nhắc.', checkText: 'Có liên hệ thực tế của em.' },
      ],
    },
    practiceReview3d: {
      id: 'nl2-review',
      label: 'Ôn lại sau 3 ngày (đoạn mới)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Hạt giống muốn nảy mầm phải chịu đựng lớp đất tối trước khi chạm tới nắng mặt trời.',
      question: 'Em hiểu thế nào về câu nói trên?',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · 2 vế hình ảnh', text: '“đất tối” tượng trưng cho khó khăn âm thầm; “nắng mặt trời” là thành quả sau nỗ lực.', checkText: 'Đủ cả 2 hình ảnh.' },
        { stepNum: 2, label: 'Bước 2 · Ý cả câu', text: 'Muốn đạt kết quả tốt phải kiên nhẫn vượt qua giai đoạn thử thách.', checkText: 'Rõ ý khái quát.' },
        { stepNum: 3, label: 'Bước 3 · Bài học', text: 'Giữ vững tinh thần học khi gặp bài khó thay vì bỏ dở.', checkText: 'Có bài học cụ thể.' },
      ],
    },
  },

  /* ===================== 4. VĂN BẢN THÔNG TIN ===================== */
  {
    id: 'tt-thong-tin-vi-sao',
    genreId: 'thong-tin',
    title: 'Thông tin chính & câu hỏi “Vì sao…?”',
    shortDesc: 'Tìm đúng số liệu, tên riêng trong văn bản và giải thích nguyên nhân dựa vào dữ kiện.',
    keywords: ['số liệu', 'xếp thứ', 'trước khi có tên', 'vì sao', 'theo văn bản'],
    examplePrompt: '“Theo đoạn trích, vì sao người ta nói một chiếc máy bay lớn có thể bay qua hang?”',
    exampleSourceNote: 'Tham khảo dạng Câu 1–3 Đề 6 (Hang Sơn Đoòng — Hoàng Nam, dẫn theo tienphong.vn, 07/03/2024).',
    glossary: [
      { term: 'Số liệu', meaning: 'con số đo kích thước, thời gian, thứ hạng, tỉ lệ có thật trong bài.' },
      { term: 'Dựa vào văn bản', meaning: 'trả lời từ dữ kiện đã cho, không tự bịa số liệu bên ngoài.' },
    ],
    steps: [
      { num: 1, title: 'Gạch từ khóa câu hỏi (tên riêng, năm, “vì sao”).', detail: 'Khoanh ngay đoạn chứa đúng tên hoặc số đó.', ...C_BLUE },
      { num: 2, title: 'Trích đúng số liệu / dữ kiện nguyên nhân trong bài.', detail: 'Viết đủ đơn vị (km, m, %, năm…).', ...C_YELLOW },
      { num: 3, title: 'Nối nguyên nhân sang câu hỏi bằng chữ “Vì… nên…”.', detail: 'Trả lời gọn, trực tiếp, đủ chủ–vị.', ...C_GREEN },
    ],
    warningNote: 'Với văn bản thông tin, thiếu đơn vị đo (m, km, năm…) hoặc đổi lệch số liệu là bị trừ điểm ngay.',
    sampleTitle: 'Làm mẫu: Trả lời câu hỏi số liệu & “Vì sao?”',
    sampleSource: 'Đoạn soạn để luyện tập',
    samplePassage:
      'Tuyến đường sắt leo núi dài 3,2 km ở một khu bảo tồn mở cửa năm 2022. Do tuyến chạy hoàn toàn bằng điện tái tạo và đi trên cầu cạn cao 12 m thay vì xẻ đất rừng, lượng cây xanh bị ảnh hưởng giảm hơn 80% so với phương án làm đường bộ.',
    sampleQuestion: 'Vì sao tuyến đường sắt này giảm được hơn 80% lượng cây xanh bị ảnh hưởng?',
    sampleSteps: [
      { num: 1, label: 'Bước 1 · Xác định từ khóa', text: 'Từ khóa: “vì sao”, “giảm hơn 80% lượng cây xanh”.' },
      { num: 2, label: 'Bước 2 · Trích dữ kiện nguyên nhân', text: 'Dữ kiện trong bài: “chạy hoàn toàn bằng điện tái tạo” và “đi trên cầu cạn cao 12 m thay vì xẻ đất rừng”.' },
      { num: 3, label: 'Bước 3 · Ghép câu trả lời trọn ý', text: 'Vì tuyến chạy bằng điện tái tạo và đi trên cầu cạn cao 12 m thay vì xẻ đất rừng nên giảm được hơn 80% lượng cây xanh bị ảnh hưởng.' },
    ],
    quiz: [
      {
        id: 'tt1-q1',
        q: 'Khi trả lời câu hỏi số liệu trong văn bản thông tin, điều nào bắt buộc?',
        options: [
          { text: 'Làm tròn số tùy ý cho gọn.', ok: false, explain: 'Không được tự làm tròn lệch số liệu văn bản.' },
          { text: 'Ghi chính xác con số và kèm đủ đơn vị (m, km, %, năm).', ok: true, explain: 'Chính xác!' },
        ],
      },
      {
        id: 'tt1-q2',
        q: 'Với câu hỏi “Theo văn bản, vì sao…?”, nên tìm đáp án ở đâu trước?',
        options: [
          { text: 'Ngay trong câu/đoạn văn chứa ý được trích ở câu hỏi.', ok: true, explain: 'Đúng rồi! Đọc sát câu trước và câu sau cụm từ khóa.' },
          { text: 'Tự suy đoán theo ý kiến cá nhân không đọc bài.', ok: false, explain: 'Dễ lạc khỏi dữ kiện văn bản.' },
        ],
      },
    ],
    practiceFill: {
      id: 'tt1-fill',
      label: 'Luyện tập 1: Điền khung',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Thư viện cộng đồng khu phố mở cửa miễn phí từ năm 2021 với hơn 4.500 đầu sách. Nhờ có góc đọc sáng thoáng và các buổi trao đổi sách cũ cuối tuần, số lượt bạn đọc học sinh tăng gấp 3 lần chỉ sau hai năm.',
      question: 'Vì sao số lượt bạn đọc học sinh tăng gấp 3 lần sau hai năm?',
      frame:
        'Số lượt bạn đọc tăng gấp 3 lần nhờ: (1) …… và (2) …… (Bước 2). Điều đó giúp thư viện …… (Bước 3).',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Xác định từ khóa', text: 'Từ khóa: “tăng gấp 3 lần”, nguyên nhân sau chữ “Nhờ”.', checkText: 'Tìm đúng cụm từ khóa trong đoạn.' },
        { stepNum: 2, label: 'Bước 2 · Hai dữ kiện', text: '(1) góc đọc sáng thoáng; (2) các buổi trao đổi sách cũ cuối tuần.', checkText: 'Trích đủ cả 2 nguyên nhân.' },
        { stepNum: 3, label: 'Bước 3 · Câu hoàn chỉnh', text: 'Giúp học sinh dễ tìm sách hay miễn phí và có hứng thú quay lại đọc thường xuyên.', checkText: 'Nối rõ nguyên nhân – kết quả.' },
      ],
    },
    practiceSolo: {
      id: 'tt1-solo',
      label: 'Luyện tập 2: Tự làm ra vở (không khung)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Năm 2024, trường triển khai chương trình “Bình nước cá nhân” thay chai nhựa dùng một lần. Sau 1 học kỳ, lượng rác thải nhựa tại căn-tin giảm từ 40 kg/tuần xuống còn 11 kg/tuần.',
      question: 'Lượng rác thải nhựa giảm bao nhiêu kg mỗi tuần và nhờ đâu?',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Từ khóa & phép trừ', text: 'Giảm từ 40 kg/tuần xuống 11 kg/tuần → giảm 29 kg/tuần.', checkText: 'Tính đúng 29 kg/tuần kèm đơn vị.' },
        { stepNum: 2, label: 'Bước 2 · Nguyên nhân', text: 'Nhờ chương trình “Bình nước cá nhân” thay chai nhựa dùng một lần.', checkText: 'Nêu đúng tên chương trình.' },
        { stepNum: 3, label: 'Bước 3 · Câu hoàn chỉnh', text: 'Viết đủ chủ – vị rõ ràng, có đơn vị kg/tuần.', checkText: 'Câu đầy đủ, mạch lạc.' },
      ],
    },
    practiceReview3d: {
      id: 'tt1-review',
      label: 'Ôn lại sau 3 ngày (đoạn mới)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Làng gốm ven sông lưu giữ nghề nung thủ công gần 300 năm. Nhờ chuyển từ lò củi sang lò gas cải tiến từ năm 2020, lượng khói bụi giảm 65% nhưng màu men gốm vẫn giữ được nét đặc trưng.',
      question: 'Vì sao làng gốm giảm được 65% lượng khói bụi mà vẫn giữ được nghề?',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Từ khóa', text: 'Giảm 65% khói bụi, từ năm 2020.', checkText: 'Khoanh đúng số liệu.' },
        { stepNum: 2, label: 'Bước 2 · Nguyên nhân', text: 'Chuyển từ lò củi sang lò gas cải tiến từ năm 2020.', checkText: 'Trích đúng giải pháp kỹ thuật.' },
        { stepNum: 3, label: 'Bước 3 · Kết quả', text: 'Vừa bảo vệ không khí vừa giữ được màu men gốm truyền thống gần 300 năm.', checkText: 'Nối đủ 2 vế.' },
      ],
    },
  },
  {
    id: 'tt-phi-ngon-ngu',
    genreId: 'thong-tin',
    title: 'Yếu tố phi ngôn ngữ & liên hệ thực tế',
    shortDesc: 'Giải thích vai trò của sơ đồ/bảng/hình ảnh gắn đúng số liệu trong hình.',
    keywords: ['phi ngôn ngữ', 'hình ảnh', 'sơ đồ', 'bảng số liệu', 'vai trò', 'kinh tế - xã hội'],
    examplePrompt: '“Theo em, yếu tố phi ngôn ngữ (hình ảnh, sơ đồ) có vai trò như thế nào đối với văn bản?”',
    exampleSourceNote: 'Tham khảo dạng Câu 4–5 Đề 6 trong tài liệu chuyên đề (trang 22–23).',
    glossary: [
      { term: 'Yếu tố phi ngôn ngữ', meaning: 'thông tin không viết bằng đoạn văn, như hình ảnh, biểu đồ, sơ đồ 3D, bảng số liệu.' },
    ],
    steps: [
      { num: 1, title: 'Gọi đúng tên yếu tố phi ngôn ngữ (ảnh, sơ đồ, bảng…).', detail: 'Kể rõ hình đó đang vẽ hoặc ghi số liệu gì.', ...C_BLUE },
      { num: 2, title: 'Nêu thông tin cụ thể mà hình giúp đọc nhanh hơn.', detail: 'Ví dụ: nhìn ngay chiều dài, chiều cao, tỉ lệ so sánh.', ...C_YELLOW },
      { num: 3, title: 'Nêu tác dụng hỗ trợ cho đoạn chữ & độ tin cậy.', detail: 'Tránh câu sáo rỗng “làm đẹp, sinh động” không kèm nội dung.', ...C_GREEN },
    ],
    warningNote: 'Phải chỉ ra SỐ LIỆU hoặc CHI TIẾT cụ thể nằm trong hình/sơ đồ đó.',
    sampleTitle: 'Làm mẫu: Phân tích vai trò bảng/sơ đồ',
    sampleSource: 'Đoạn soạn để luyện tập',
    samplePassage:
      'Bài báo giới thiệu một cây cầu mới, đi kèm [Sơ đồ mặt cắt cầu ghi rõ: tổng dài 1,8 km · cao 42 m · 4 làn xe · làn xe đạp tách riêng 2,5 m].',
    sampleQuestion: 'Vai trò của sơ đồ mặt cắt cầu trong văn bản là gì?',
    sampleSteps: [
      { num: 1, label: 'Bước 1 · Gọi tên yếu tố', text: 'Sơ đồ mặt cắt cầu là yếu tố phi ngôn ngữ.' },
      { num: 2, label: 'Bước 2 · Nêu dữ kiện trong sơ đồ', text: 'Giúp người đọc nhìn nhanh các thông số: dài 1,8 km, cao 42 m, 4 làn xe và làn xe đạp rộng 2,5 m.' },
      { num: 3, label: 'Bước 3 · Tác dụng cho văn bản', text: 'Làm thông tin kỹ thuật dễ hình dung hơn so với đọc chữ liền mạch, tăng độ tin cậy và rõ ràng cho bài báo.' },
    ],
    quiz: [
      {
        id: 'tt2-q1',
        q: 'Đâu là yếu tố phi ngôn ngữ?',
        options: [
          { text: 'Một câu tục ngữ in nghiêng.', ok: false, explain: 'Đó vẫn là chữ viết (ngôn ngữ).' },
          { text: 'Sơ đồ, biểu đồ, bảng số liệu, hình ảnh minh họa.', ok: true, explain: 'Đúng rồi!' },
        ],
      },
      {
        id: 'tt2-q2',
        q: 'Câu trả lời nào tốt hơn?',
        options: [
          { text: 'Hình ảnh làm văn bản sinh động, đẹp mắt.', ok: false, explain: 'Chung chung, chưa nói hình cung cấp thông tin gì.' },
          { text: 'Sơ đồ thể hiện trực quan chiều dài 1,8 km và làn xe đạp riêng 2,5 m, giúp người đọc dễ hình dung quy mô cầu.', ok: true, explain: 'Đúng! Bám thẳng vào thông số trong hình.' },
        ],
      },
    ],
    practiceFill: {
      id: 'tt2-fill',
      label: 'Luyện tập 1: Điền khung',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Bài viết về tiết kiệm điện lớp học có kèm [Biểu đồ cột: Tháng 9: 320 kWh · Tháng 10: 260 kWh · Tháng 11: 210 kWh].',
      question: 'Nêu vai trò của biểu đồ cột trong bài viết.',
      frame:
        'Biểu đồ cột (yếu tố phi ngôn ngữ) giúp người đọc so sánh ngay …… (Bước 2), từ đó tăng …… cho lời kêu gọi tiết kiệm điện (Bước 3).',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Tên yếu tố', text: 'Biểu đồ cột so sánh lượng điện tiêu thụ 3 tháng.', checkText: 'Gọi đúng biểu đồ cột.' },
        { stepNum: 2, label: 'Bước 2 · Dữ kiện cụ thể', text: 'Cho thấy rõ lượng điện giảm dần: 320 → 260 → 210 kWh qua 3 tháng.', checkText: 'Nêu đúng con số giảm dần.' },
        { stepNum: 3, label: 'Bước 3 · Tác dụng', text: 'Tăng sức thuyết phục và độ tin cậy cho hiệu quả tiết kiệm điện.', checkText: 'Nêu rõ giá trị chứng minh.' },
      ],
    },
    practiceSolo: {
      id: 'tt2-solo',
      label: 'Luyện tập 2: Tự làm ra vở (không khung)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Tờ rơi giới thiệu bảo tàng địa phương in kèm [Bản đồ nhỏ chỉ rõ 3 khu trưng bày: Tầng 1 Khảo cổ · Tầng 2 Lịch sử · Tầng 3 Thủ công truyền thống].',
      question: 'Nêu vai trò của bản đồ nhỏ trong tờ rơi.',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Gọi tên', text: 'Bản đồ chỉ dẫn 3 tầng là yếu tố phi ngôn ngữ.', checkText: 'Gọi đúng bản đồ chỉ dẫn.' },
        { stepNum: 2, label: 'Bước 2 · Dữ kiện', text: 'Cho biết nhanh vị trí 3 khu trưng bày: Khảo cổ (tầng 1), Lịch sử (tầng 2), Thủ công (tầng 3).', checkText: 'Nêu đủ 3 tầng/khu.' },
        { stepNum: 3, label: 'Bước 3 · Tác dụng', text: 'Giúp khách tham quan dễ định hướng di chuyển mà không phải đọc đoạn văn dài.', checkText: 'Chỉ đúng lợi ích thực tế.' },
      ],
    },
    practiceReview3d: {
      id: 'tt2-review',
      label: 'Ôn lại sau 3 ngày (đoạn mới)',
      source: 'Đoạn soạn để luyện tập',
      passage:
        'Bản tin dự báo bão đăng kèm [Đường đi của bão trên bản đồ biển Đông kèm mốc giờ đổ bộ dự kiến].',
      question: 'Vai trò của bản đồ đường đi của bão trong bản tin là gì?',
      answerParts: [
        { stepNum: 1, label: 'Bước 1 · Gọi tên', text: 'Bản đồ đường đi của bão là yếu tố phi ngôn ngữ.', checkText: 'Đúng tên yếu tố.' },
        { stepNum: 2, label: 'Bước 2 · Dữ kiện', text: 'Minh họa trực quan hướng di chuyển và mốc giờ đổ bộ dự kiến.', checkText: 'Nêu đúng 2 thông tin trên bản đồ.' },
        { stepNum: 3, label: 'Bước 3 · Tác dụng', text: 'Giúp người dân nhanh chóng nắm vùng ảnh hưởng để chủ động phòng tránh kịp thời.', checkText: 'Gắn đúng giá trị thực tế.' },
      ],
    },
  },
];

export const GENRE_EXAMS: GenreExam[] = [
  {
    id: 'exam-truyen',
    genreId: 'truyen',
    title: 'Đề trọn 5 câu · Truyện (4,0 điểm)',
    source: 'Đoạn soạn để luyện tập (bám sát cấu trúc Đề 1 trong tài liệu: 0,75–0,75–1,0–0,5–1,0)',
    passage:
      'Chiều mưa cuối thu, tôi sang nhà ông ngoại chơi. Gian gác nhỏ của ông mùi gỗ cũ và giấy mới quấn quyện. Ông không giàu, nhưng dọc bức tường gỗ là ba kệ sách xếp ngay ngắn theo từng chủ đề. Tôi thốt lên: “Chao ôi, cả thế giới nằm hết trên ba kệ gỗ này rồi!” Ông cười hiền, kéo chiếc ghế mây thấp cạnh cửa sổ và đưa cho tôi một quyển sổ tay bìa vải.\n\nHôm nào rảnh, tôi cũng chạy sang đọc cùng ông. Có lần tôi vội gấp mép trang sách để đánh dấu đi đá bóng, ông nhẹ nhàng lấy ra một dải ruy-băng đỏ đặt vào chỗ cũ rồi bảo: “Giữ gìn từng trang giấy sạch đẹp cũng là giữ sự tôn trọng với người viết ra nó, cháu ạ. Mỗi trang sách sẽ mở ra một vùng đất mới, đưa cháu gặp những người bạn hiền và dạy cháu cách đứng dậy sau những lần vấp ngã.” Từ bữa ấy, tôi chưa bao giờ gấp mép sách nữa.',
    defaultMinutes: 25,
    questions: [
      {
        num: 1,
        level: 'Nhận biết',
        points: 0.75,
        q: 'Đoạn truyện trên được kể theo ngôi thứ mấy? Dựa vào đâu em biết?',
        answerParts: ['Ngôi thứ nhất.', 'Người kể trực tiếp xưng “tôi”.'],
        checks: ['Ghi đúng ngôi thứ nhất', 'Chỉ ra dấu hiệu xưng “tôi”'],
      },
      {
        num: 2,
        level: 'Nhận biết',
        points: 0.75,
        q: 'Gian gác nhỏ của ông ngoại được miêu tả qua những chi tiết nào?',
        answerParts: ['Mùi gỗ cũ và giấy mới quấn quyện.', 'Dọc bức tường gỗ là ba kệ sách xếp ngay ngắn theo từng chủ đề.'],
        checks: ['Nêu đủ chi tiết mùi gỗ/giấy', 'Nêu đủ chi tiết ba kệ sách ngay ngắn'],
      },
      {
        num: 3,
        level: 'Thông hiểu',
        points: 1.0,
        q: 'Chỉ ra và nêu tác dụng biện pháp liệt kê trong câu cuối lời ông nói.',
        answerParts: [
          'Liệt kê: “mở ra một vùng đất mới”, “đưa cháu gặp những người bạn hiền”, “dạy cháu cách đứng dậy sau những lần vấp ngã”.',
          'Tác dụng: chỉ cụ thể 3 giá trị của sách (tri thức, tình bạn/tâm hồn và bản lĩnh vượt khó), làm rõ lí do cần trân trọng sách.',
        ],
        checks: ['Trích đúng 3 cụm liệt kê', 'Giải thích rõ 3 giá trị cụ thể (không viết chung chung)'],
      },
      {
        num: 4,
        level: 'Thông hiểu',
        points: 0.5,
        q: 'Nhận xét một phẩm chất nổi bật của người ông trong đoạn truyện.',
        answerParts: [
          'Ông là người trân trọng tri thức và dạy cháu nhẹ nhàng, sâu sắc.',
          'Dẫn chứng: xếp ba kệ sách ngay ngắn; thay vì mắng khi cháu gấp mép sách, ông nhẹ nhàng dùng dải ruy-băng đỏ làm dấu và giải thích ý nghĩa.',
        ],
        checks: ['Gọi tên rõ phẩm chất của ông', 'Dẫn đúng việc làm/lời nói trong bài'],
      },
      {
        num: 5,
        level: 'Vận dụng',
        points: 1.0,
        q: 'Rút ra một thông điệp ý nghĩa nhất với em từ đoạn truyện và lí giải vì sao.',
        answerParts: [
          'Thông điệp: Hãy biết giữ gìn và trân trọng sách.',
          'Lí giải: Sách chứa đựng công sức người viết, mở rộng hiểu biết và rèn cách sống tốt; giữ gìn sách cũng là giữ thói quen học tập nghiêm túc.',
        ],
        checks: ['Nêu 1 thông điệp rõ (Hãy/Nên/Cần)', 'Có lí giải vì sao gắn với đoạn đọc'],
      },
    ],
  },
  {
    id: 'exam-tho',
    genreId: 'tho',
    title: 'Đề trọn 5 câu · Thơ (4,0 điểm)',
    source: 'Đoạn soạn để luyện tập (bám sát cấu trúc Đề 3 trong tài liệu: 0,5–0,5–1,0–1,0–1,0)',
    passage:
      'Chiếc khăn len sờn mép\nMẹ đan từ mùa đông\nMàu chỉ phai theo tháng\nMà hơi ấm chẳng mòn.\n\nKhăn như vòng tay mẹ\nQuấn chặt cổ con đi\nQua bao ngày gió bấc\nNghe lòng bớt lo gì.\n\nHãy thương từng sợi cũ\nĐã che chở đời con\nThời gian trôi nhanh lắm\nĐừng để tình phai mòn.',
    defaultMinutes: 25,
    questions: [
      {
        num: 1,
        level: 'Nhận biết',
        points: 0.5,
        q: 'Xác định thể thơ được sử dụng trong bài thơ trên.',
        answerParts: ['Thơ năm chữ (mỗi dòng đều có 5 tiếng).'],
        checks: ['Xác định đúng thể thơ 5 chữ'],
      },
      {
        num: 2,
        level: 'Nhận biết',
        points: 0.5,
        q: 'Tìm các từ ngữ miêu tả chiếc khăn len trong khổ thơ đầu.',
        answerParts: ['“sờn mép”, “màu chỉ phai theo tháng”, “hơi ấm chẳng mòn”.'],
        checks: ['Trích đủ từ ngữ trong khổ 1'],
      },
      {
        num: 3,
        level: 'Thông hiểu',
        points: 1.0,
        q: 'Chỉ ra và nêu tác dụng của biện pháp tu từ so sánh trong câu “Khăn như vòng tay mẹ”.',
        answerParts: [
          'So sánh “Khăn” với “vòng tay mẹ” qua từ “như”.',
          'Tác dụng: gợi chiếc khăn không chỉ giữ ấm cơ thể mà còn mang sự ôm ấp, chở che của mẹ giữa ngày “gió bấc”; thể hiện lòng biết ơn của con.',
        ],
        checks: ['Chỉ đúng 2 vế so sánh', 'Gắn ý nghĩa với “vòng tay mẹ” và “gió bấc”'],
      },
      {
        num: 4,
        level: 'Thông hiểu',
        points: 1.0,
        q: 'Em hiểu thông điệp nào được gửi gắm trong khổ thơ cuối?',
        answerParts: [
          'Hãy trân trọng những đồ vật cũ gắn với công sức của cha mẹ và biết yêu thương mẹ kịp lúc trước khi thời gian trôi qua.',
        ],
        checks: ['Nêu rõ ý trân trọng kỉ niệm/tình mẹ', 'Gắn với ý “thời gian trôi nhanh lắm”'],
      },
      {
        num: 5,
        level: 'Vận dụng',
        points: 1.0,
        q: 'Viết đoạn văn khoảng 5–7 câu ghi lại cảm nghĩ của em khi đọc bài thơ trên.',
        answerParts: [
          'Nêu cảm xúc chung về tình mẹ qua chiếc khăn len cũ.',
          'Gợi nhắc 1–2 chi tiết (sờn mép nhưng hơi ấm chẳng mòn; khăn như vòng tay mẹ) và bài học biết quan tâm cha mẹ.',
        ],
        checks: ['Đúng dung lượng 5–7 câu', 'Có dẫn chi tiết trong thơ và liên hệ tình cảm'],
      },
    ],
  },
  {
    id: 'exam-nghi-luan',
    genreId: 'nghi-luan',
    title: 'Đề trọn 5 câu · Nghị luận (4,0 điểm)',
    source: 'Đoạn soạn để luyện tập (bám sát cấu trúc Đề 5 trong tài liệu: 0,5–0,5–1,0–1,0–1,0)',
    passage:
      'Sức mạnh lớn nhất giúp học sinh vượt qua áp lực ôn thi chính là tính kỷ luật đều đặn. Một giáo viên nhiều năm ôn thi lớp 10 từng nói: “Không ai giỏi lên nhờ một đêm thức trắng, nhưng ai cũng tiến bộ sau ba mươi ngày tự học nghiêm túc.”\n\nCon đường rèn kỷ luật lúc đầu chật chội nhưng đích đến rất rộng. Nhiều tiến bộ lớn trên thế giới đều nhờ làm bền bỉ từng việc nhỏ mỗi ngày: một nhà khoa học kiểm chứng hàng trăm mẫu thử, một vận động viên tập lặp lại một động tác suốt nhiều năm, một học sinh kiên trì sửa từng lỗi sai trong sổ tay.',
    defaultMinutes: 25,
    questions: [
      {
        num: 1,
        level: 'Nhận biết',
        points: 0.5,
        q: 'Câu văn nào nêu luận điểm chính của đoạn văn trên?',
        answerParts: ['“Sức mạnh lớn nhất giúp học sinh vượt qua áp lực ôn thi chính là tính kỷ luật đều đặn.”'],
        checks: ['Trích đúng câu mở đoạn'],
      },
      {
        num: 2,
        level: 'Nhận biết',
        points: 0.5,
        q: 'Chỉ ra lời dẫn trực tiếp trong đoạn đầu.',
        answerParts: ['“Không ai giỏi lên nhờ một đêm thức trắng, nhưng ai cũng tiến bộ sau ba mươi ngày tự học nghiêm túc.”'],
        checks: ['Chép nguyên văn trong ngoặc kép'],
      },
      {
        num: 3,
        level: 'Thông hiểu',
        points: 1.0,
        q: 'Em hiểu thế nào về câu: “Con đường rèn kỷ luật lúc đầu chật chội nhưng đích đến rất rộng”?',
        answerParts: [
          '“Lúc đầu chật chội” là cảm giác gò bó, khó khăn khi mới tự ép bản thân vào nếp học.',
          '“Đích đến rất rộng” là sự tự tin, kiến thức vững và nhiều cơ hội mở ra khi đã quen kỷ luật.',
        ],
        checks: ['Giải thích đủ cả 2 vế', 'Khái quát được lời khuyên'],
      },
      {
        num: 4,
        level: 'Thông hiểu',
        points: 1.0,
        q: 'Nêu hiệu quả của biện pháp liệt kê trong câu cuối đoạn 2.',
        answerParts: [
          'Liệt kê 3 dẫn chứng: nhà khoa học kiểm chứng hàng trăm mẫu thử, vận động viên tập lặp động tác, học sinh kiên trì sửa lỗi.',
          'Tác dụng: chứng minh thuyết phục rằng ở bất kỳ lĩnh vực nào, thành công đều đi từ kiên trì làm từng việc nhỏ.',
        ],
        checks: ['Trích đủ 3 đối tượng liệt kê', 'Nêu rõ giá trị chứng minh luận điểm'],
      },
      {
        num: 5,
        level: 'Vận dụng',
        points: 1.0,
        q: 'Qua đoạn trích, em rút ra thông điệp gì cho việc ôn thi của bản thân?',
        answerParts: ['Hãy giữ lịch tự học ngắn nhưng đều đặn mỗi ngày và sửa lỗi ngay thay vì dồn hết vào đêm sát thi.'],
        checks: ['Thông điệp rõ ràng (Hãy/Nên/Cần)', 'Có liên hệ cách ôn thi của em'],
      },
    ],
  },
  {
    id: 'exam-thong-tin',
    genreId: 'thong-tin',
    title: 'Đề trọn 5 câu · Văn bản thông tin (4,0 điểm)',
    source: 'Đoạn soạn để luyện tập (bám sát cấu trúc Đề 6 trong tài liệu: 0,5–0,5–1,0–1,0–1,0)',
    passage:
      'Vườn chim ngập mặn rộng 180 ha nằm ven cửa biển đã được địa phương bảo vệ từ năm 2016. Trước đây khu vực này chỉ có tên quen gọi là “Bãi Rừng Sác”, đến năm 2019 mới được đặt tên chính thức là Khu bảo tồn Sinh thái Bãi Ngang.\n\n[Sơ đồ minh họa ghi rõ: Diện tích 180 ha · Hơn 65 loài chim nước · Mùa di trú cao điểm tháng 10–12 · Tuyến xuồng gỗ chạy bằng pin để giảm tiếng ồn].\n\nSở dĩ số lượng chim quay về trú ngụ tăng mạnh trong những năm gần đây là vì khu bảo tồn cấm khai thác lưới dày và chuyển toàn bộ xuồng tham quan sang chạy pin êm ái.',
    defaultMinutes: 25,
    questions: [
      {
        num: 1,
        level: 'Nhận biết',
        points: 0.5,
        q: 'Vườn chim ngập mặn có diện tích bao nhiêu và được bảo vệ từ năm nào?',
        answerParts: ['Diện tích 180 ha, được bảo vệ từ năm 2016.'],
        checks: ['Đúng 180 ha (kèm đơn vị)', 'Đúng năm 2016'],
      },
      {
        num: 2,
        level: 'Nhận biết',
        points: 0.5,
        q: 'Trước khi có tên chính thức năm 2019, khu vực này được gọi là gì?',
        answerParts: ['“Bãi Rừng Sác”.'],
        checks: ['Chép đúng tên “Bãi Rừng Sác”'],
      },
      {
        num: 3,
        level: 'Thông hiểu',
        points: 1.0,
        q: 'Theo đoạn trích, vì sao số lượng chim quay về trú ngụ tăng mạnh?',
        answerParts: ['Vì khu bảo tồn cấm khai thác lưới dày và chuyển toàn bộ xuồng tham quan sang chạy pin êm ái (giảm tiếng ồn).'],
        checks: ['Nêu đủ cả 2 nguyên nhân từ bài'],
      },
      {
        num: 4,
        level: 'Thông hiểu',
        points: 1.0,
        q: 'Theo em, yếu tố phi ngôn ngữ (sơ đồ minh họa) có vai trò gì đối với văn bản?',
        answerParts: [
          'Tóm tắt trực quan các thông số chính: 180 ha, hơn 65 loài chim nước, mùa di trú tháng 10–12 và xuồng pin.',
          'Giúp người đọc nắm nhanh số liệu quan trọng, tăng tính rõ ràng và đáng tin cậy cho bản tin.',
        ],
        checks: ['Nêu ít nhất 2 số liệu trong sơ đồ', 'Giải thích lợi ích nắm thông tin nhanh'],
      },
      {
        num: 5,
        level: 'Vận dụng',
        points: 1.0,
        q: 'Từ văn bản trên, em có suy nghĩ gì về vai trò của khu bảo tồn thiên nhiên với địa phương?',
        answerParts: [
          'Giữ gìn đa dạng sinh học, bảo vệ môi trường sống cho loài chim.',
          'Gắn với phát triển du lịch sinh thái bền vững, tạo thu nhập cho người dân địa phương.',
        ],
        checks: ['Nêu lợi ích môi trường', 'Nêu lợi ích kinh tế – xã hội địa phương'],
      },
    ],
  },
];

export function getTopicsByGenre(genreId: GenreId): ReadingTopic[] {
  return READING_TOPICS.filter((t) => t.genreId === genreId);
}

export function getExamByGenre(genreId: GenreId): GenreExam | undefined {
  return GENRE_EXAMS.find((e) => e.genreId === genreId);
}
