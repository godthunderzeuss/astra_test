import type { Assignment, NotebookEntry, SampleWork, Subject } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_study_desk_1798388778515.jpg';

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: 'builtin-toan-viet',
    title: 'Hệ thức Vi-ét và tìm tham số m',
    subject: 'toan',
    category: 'Phương trình bậc hai & Vi-ét',
    difficulty: 'kha',
    durationMinutes: 20,
    hintDelayMinutes: 2,
    isBuiltin: true,
    authorId: 'astra-system',
    authorName: 'Tổ Toán astra',
    promptText:
      'Cho phương trình x² - 2(m + 1)x + m² + 2m = 0 (với m là tham số).\n' +
      'a) Giải phương trình khi m = 1.\n' +
      'b) Tìm tất cả các giá trị của m để phương trình có hai nghiệm phân biệt x₁, x₂ thỏa mãn x₁² + x₂² = 10.',
    rubricText:
      'Câu a (1,0đ): Thay đúng m = 1, tính biệt thức Δ\' và ra đúng 2 nghiệm.\n' +
      'Câu b (1,5đ): Tìm điều kiện Δ\' > 0 (luôn đúng hoặc ra khoảng m), áp dụng đúng x₁ + x₂ và x₁x₂, biến đổi x₁² + x₂² = (x₁ + x₂)² - 2x₁x₂, giải ra m và đối chiếu điều kiện.',
    answerKey:
      'a) Khi m = 1: x² - 4x + 3 = 0 => x = 1 hoặc x = 3.\n' +
      'b) Δ\' = (m+1)² - (m²+2m) = 1 > 0 với mọi m nên phương trình luôn có 2 nghiệm phân biệt.\n' +
      'Theo Vi-ét: x₁ + x₂ = 2(m+1); x₁x₂ = m²+2m.\n' +
      'Ta có (x₁+x₂)² - 2x₁x₂ = 10 <=> 4(m²+2m+1) - 2(m²+2m) = 10 <=> 2m² + 4m - 6 = 0 <=> m² + 2m - 3 = 0 <=> m = 1 hoặc m = -3.',
    hintSteps: [
      'Ở câu b, đừng vội áp dụng Vi-ét ngay: hãy kiểm tra điều kiện để phương trình có hai nghiệm phân biệt (tính Δ hoặc Δ\').',
      'Ghi rõ tổng S = x₁ + x₂ và tích P = x₁x₂ theo tham số m từ hệ số a, b, c.',
      'Hãy đưa x₁² + x₂² về dạng biểu thức đối xứng chỉ chứa S và P: x₁² + x₂² = S² - 2P.',
      'Sau khi giải ra m, nhớ đối chiếu lại với điều kiện có nghiệm phân biệt ở bước 1 rồi mới kết luận.',
    ],
  },
  {
    id: 'builtin-toan-can',
    title: 'Rút gọn biểu thức chứa căn bậc hai',
    subject: 'toan',
    category: 'Căn bậc hai & rút gọn',
    difficulty: 'co_ban',
    durationMinutes: 15,
    hintDelayMinutes: 1,
    isBuiltin: true,
    authorId: 'astra-system',
    authorName: 'Tổ Toán astra',
    promptText:
      'Cho biểu thức P = (√x / (√x - 1) - 1 / (x - √x)) : (1 / (√x + 1) + 2 / (x - 1)) với x > 0 và x ≠ 1.\n' +
      'a) Rút gọn biểu thức P.\n' +
      'b) Tìm x để P = 2.',
    rubricText:
      'Câu a (1,25đ): Phân tích đúng mẫu thức thành nhân tử, quy đồng cẩn thận hai ngoặc và rút gọn chính xác.\n' +
      'Câu b (0,75đ): Giải phương trình chứa căn và đối chiếu điều kiện x > 0, x ≠ 1.',
    answerKey:
      'a) Ngoặc 1: (x - 1)/(√x(√x - 1)) = (√x + 1)/√x. Ngoặc 2: (√x - 1 + 2)/(x - 1) = (√x + 1)/(x - 1). Chia nhau ra P = (x - 1)/√x.\n' +
      'b) P = 2 => x - 2√x - 1 = 0 => √x = 1 + √2 (nhận vì > 0) => x = 3 + 2√2.',
    hintSteps: [
      'Quan sát mẫu số x - √x = √x(√x - 1) và x - 1 = (√x - 1)(√x + 1).',
      'Quy đồng riêng từng ngoặc trước khi đổi phép chia thành phép nhân nghịch đảo.',
      'Ở câu b, đặt t = √x (t > 0, t ≠ 1) để chuyển về phương trình bậc hai quen thuộc.',
    ],
  },
  {
    id: 'builtin-van-dochieu',
    title: 'Đọc hiểu ngữ liệu ngoài sách giáo khoa',
    subject: 'van',
    category: 'Đọc hiểu (4,0 điểm)',
    difficulty: 'co_ban',
    durationMinutes: 25,
    hintDelayMinutes: 2,
    isBuiltin: true,
    authorId: 'astra-system',
    authorName: 'Tổ Ngữ văn astra',
    promptText:
      'Đọc đoạn trích sau:\n' +
      '"Trưởng thành không phải là khoảnh khắc ta đột ngột trở nên hoàn hảo, mà là lúc ta đủ dũng cảm gọi tên những sai sót của mình và kiên nhẫn sửa lại từng nét vẽ lệch. Như con sông muốn ra biển lớn phải học cách vòng qua ghềnh đá, tuổi trẻ cũng cần những quãng chững lại để hiểu rõ mình đang đi về đâu."\n\n' +
      'Câu 1 (0,5đ): Xác định phương thức biểu đạt chính của đoạn trích.\n' +
      'Câu 2 (1,0đ): Theo tác giả, trưởng thành được hiểu như thế nào?\n' +
      'Câu 3 (1,5đ): Chỉ ra và nêu tác dụng của một biện pháp tu từ trong câu văn thứ hai.\n' +
      'Câu 4 (1,0đ): Em có đồng tình với quan điểm "tuổi trẻ cũng cần những quãng chững lại" không? Vì sao? (Trình bày 3–5 câu).',
    rubricText:
      'Câu 1: Nghị luận (0,5đ).\n' +
      'Câu 2: Trích đúng ý từ văn bản (1,0đ).\n' +
      'Câu 3: Gọi tên đúng biện pháp so sánh (0,5đ) + chỉ ra hình ảnh so sánh (0,25đ) + nêu tác dụng về nội dung & diễn đạt (0,75đ).\n' +
      'Câu 4: Nêu rõ quan điểm + 2 lí lẽ hợp lý, diễn đạt mạch lạc (1,0đ).',
    answerKey:
      'Câu 1: Nghị luận.\nCâu 2: Đủ dũng cảm gọi tên sai sót và kiên nhẫn sửa lại từng nét vẽ lệch.\nCâu 3: So sánh ("tuổi trẻ cũng cần những quãng chững lại" với "con sông muốn ra biển lớn phải học cách vòng qua ghềnh đá"). Giúp diễn đạt sinh động, cụ thể hóa quy luật trưởng thành cần sự thích nghi và kiên trì.\nCâu 4: Đồng tình, giải thích giúp nhìn nhận bản thân, tránh vội vã và chuẩn bị nội lực cho chặng đường dài.',
    hintSteps: [
      'Với câu hỏi nhận biết phương thức biểu đạt, hãy hỏi: đoạn trích đang bàn luận một quan niệm, kể lại sự kiện hay miêu tả cảnh vật?',
      'Câu hỏi "Theo tác giả..." luôn bám sát nguyên văn ngữ liệu, không suy diễn vượt quá đoạn văn.',
      'Câu biện pháp tu từ cần đủ 3 ý: Tên biện pháp → Từ ngữ/hình ảnh thể hiện → Tác dụng (nghệ thuật gợi hình/nhấn mạnh + nội dung tư tưởng).',
    ],
  },
  {
    id: 'builtin-van-nlxh',
    title: 'Bài văn NLXH: Học cách giữ sự tập trung',
    subject: 'van',
    category: 'Nghị luận xã hội (4,0 điểm)',
    difficulty: 'kha',
    durationMinutes: 40,
    hintDelayMinutes: 3,
    isBuiltin: true,
    authorId: 'astra-system',
    authorName: 'Tổ Ngữ văn astra',
    promptText:
      'Viết bài văn nghị luận xã hội (khoảng 400–500 chữ) bàn về ý nghĩa của khả năng tập trung sâu đối với học sinh trong thời đại nhiều thông báo và mạng xã hội.',
    rubricText:
      'Bố cục rõ 3 phần Mở bài – Thân bài – Kết bài (0,5đ). Giải thích đúng khái niệm tập trung sâu (0,5đ). Phân tích ý nghĩa + thực trạng/nguyên nhân (1,25đ). Dẫn chứng thực tế thuyết phục (0,5đ). Giải pháp & phản đề (0,75đ). Diễn đạt, chính tả (0,5đ).',
    hintSteps: [
      'Mở bài đi từ thực tế quen thuộc của học sinh (vừa mở sách đã bị tiếng thông báo làm đứt mạch suy nghĩ) rồi nêu vấn đề.',
      'Đoạn giải thích ngắn gọn 2–3 câu: tập trung sâu là dành trọn sự chú ý cho một nhiệm vụ duy nhất trong khoảng thời gian nhất định.',
      'Nhớ đưa 1 dẫn chứng cụ thể, gần gũi (nhân vật, vận động viên, hoặc chính quá trình ôn thi) thay vì nói chung chung.',
      'Thêm một ý phản đề nhỏ: tập trung không có nghĩa là học dồn đến kiệt sức hay tách biệt hoàn toàn khỏi giao tiếp.',
    ],
  },
  {
    id: 'builtin-anh-rewrite',
    title: 'Đề luyện Tiếng Anh: Ngữ pháp & Viết lại câu',
    subject: 'anh',
    category: 'Rewrite & Word Form',
    difficulty: 'kha',
    durationMinutes: 25,
    hintDelayMinutes: 2,
    isBuiltin: true,
    authorId: 'astra-system',
    authorName: 'Tổ Tiếng Anh astra',
    promptText:
      'Hoàn thành các câu sau (ghi rõ số câu và đáp án):\n' +
      '1. (Word form) We should encourage students to take part in ______ activities after school. (CULTURE)\n' +
      '2. (Grammar) If I ______ (have) more free time, I would join the English debate club.\n' +
      '3. (Rewrite) "Where did you buy this dictionary?" Lan asked me.\n' +
      '   → Lan asked me ________________________________.\n' +
      '4. (Rewrite) People speak English in many countries around the world.\n' +
      '   → English ______________________________________.\n' +
      '5. (Rewrite) Although the exam was difficult, Nam still got a high score.\n' +
      '   → Despite ______________________________________.',
    rubricText:
      'Mỗi câu đúng hoàn toàn được 2,0 điểm (tổng 10,0 điểm quy đổi). Sai chính tả/thì/dấu câu trừ 0,25–0,5 điểm mỗi câu.',
    answerKey:
      '1. cultural\n2. had\n3. Lan asked me where I had bought that dictionary.\n4. English is spoken in many countries around the world.\n5. Despite the difficult exam, Nam still got a high score. (hoặc Despite the fact that the exam was difficult, ...)',
    hintSteps: [
      'Câu 1 đứng trước danh từ "activities" nên cần một tính từ.',
      'Câu 2 là câu điều kiện loại 2 (mệnh đề chính có "would + V"), vậy mệnh đề If dùng thì gì?',
      'Câu 3 là câu hỏi Wh- tường thuật: bỏ trợ động từ "did", lùi thì và đổi đại từ/chỉ định từ ("this" → "that").',
      'Câu 5 chú ý sau "Despite" là cụm danh từ (hoặc V-ing), khác với "Although + mệnh đề".',
    ],
    englishPractice: [
      {
        term: 'encourage sb to V',
        meaning: 'khuyến khích ai đó làm gì',
        example: 'Teachers encourage students to ask questions before reading the hints.',
        structureNote: 'Sau "encourage" + tân ngữ là to-infinitive.',
        quizBlank: 'Our school ______ students to participate in green projects.',
        quizAnswer: 'encourages',
      },
      {
        term: 'take part in',
        meaning: 'tham gia vào (hoạt động, sự kiện)',
        example: 'Many ninth-graders take part in the speaking contest every spring.',
        structureNote: 'Đồng nghĩa với participate in + N/V-ing.',
        quizBlank: 'Would you like to ______ in our study group this Saturday?',
        quizAnswer: 'take part',
      },
      {
        term: 'Despite + N / V-ing',
        meaning: 'mặc dù (đứng trước cụm danh từ hoặc danh động từ)',
        example: 'Despite the heavy rain, they arrived at the exam room on time.',
        structureNote: 'Khác với Although + S + V; có thể dùng "Despite the fact that + S + V".',
        quizBlank: '______ feeling tired, Minh finished writing the outline.',
        quizAnswer: 'Despite',
      },
      {
        term: 'cultural activities',
        meaning: 'các hoạt động văn hóa',
        example: 'The festival offers various cultural activities for young visitors.',
        structureNote: 'culture (n) → cultural (adj) → culturally (adv).',
        quizBlank: 'Visiting museums helps us learn about ______ heritage.',
        quizAnswer: 'cultural',
      },
    ],
  },
  {
    id: 'builtin-anh-reading',
    title: 'Đọc hiểu & Từ vựng: Thói quen học tập hiệu quả',
    subject: 'anh',
    category: 'Reading & Vocab',
    difficulty: 'co_ban',
    durationMinutes: 20,
    hintDelayMinutes: 1,
    isBuiltin: true,
    authorId: 'astra-system',
    authorName: 'Tổ Tiếng Anh astra',
    promptText:
      'Đọc đoạn văn ngắn và trả lời bằng tiếng Anh ngắn gọn:\n' +
      '"Reviewing new words for fifteen minutes every evening is far more effective than memorizing a long list the night before a test. When students connect a new phrase to a real example sentence, they are much more likely to remember it under exam pressure. Consistent daily habits turn difficult subjects into manageable routines."\n\n' +
      '1. How long should students review new words each evening?\n' +
      '2. Why should learners connect a new phrase to an example sentence?\n' +
      '3. Write one English sentence about your own daily study habit using "be likely to" or "far more effective than".',
    rubricText:
      'Câu 1 (3,0đ): Trả lời đúng ý 15 minutes.\nCâu 2 (3,0đ): Nêu đúng mục đích giúp ghi nhớ tốt hơn khi áp lực thi cử.\nCâu 3 (4,0đ): Câu đúng ngữ pháp, dùng chính xác cấu trúc yêu cầu và có ý nghĩa.',
    answerKey:
      '1. For fifteen minutes every evening.\n2. Because they are much more likely to remember it under exam pressure.\n3. Practicing writing outlines is far more effective than copying answers blindly.',
    hintSteps: [
      'Với câu hỏi "How long", tìm cụm từ chỉ khoảng thời gian bắt đầu bằng "for...".',
      'Với câu hỏi "Why", đọc câu ngay sau cụm "connect a new phrase to a real example sentence".',
    ],
    englishPractice: [
      {
        term: 'far more effective than',
        meaning: 'hiệu quả hơn nhiều so với',
        example: 'Active recall is far more effective than passive rereading.',
        structureNote: 'Dùng "far / much" trước tính từ so sánh hơn để nhấn mạnh.',
        quizBlank: 'Short daily reviews are ______ effective than cramming once a week.',
        quizAnswer: 'far more',
      },
      {
        term: 'be likely to V',
        meaning: 'có khả năng làm gì',
        example: 'Students who outline first are more likely to write clearly.',
        structureNote: 'Dạng phủ định: be unlikely to V.',
        quizBlank: 'If you sleep well, you are more ______ to stay focused in class.',
        quizAnswer: 'likely',
      },
      {
        term: 'under exam pressure',
        meaning: 'dưới áp lực phòng thi',
        example: 'Timed practice helps you stay calm under exam pressure.',
        structureNote: 'Giới từ cố định đi với "pressure" là "under".',
        quizBlank: 'She managed to remember every formula ______ exam pressure.',
        quizAnswer: 'under',
      },
      {
        term: 'turn A into B',
        meaning: 'biến A thành B',
        example: 'Small goals turn a big syllabus into manageable steps.',
        structureNote: 'Cụm động từ thường gặp trong bài đọc hiểu.',
        quizBlank: 'Daily practice can ______ weak points into strengths.',
        quizAnswer: 'turn',
      },
    ],
  },
];

export const INITIAL_SAMPLES: SampleWork[] = [
  {
    id: 'sample-van-nlvh',
    title: 'Đoạn văn NLVH phân tích vẻ đẹp người lao động trong thơ',
    subject: 'van',
    category: 'Nghị luận văn học (2,0 điểm)',
    scoreTag: 'Bài tham khảo',
    promptSummary:
      'Viết đoạn văn 12-15 câu phân tích hình ảnh người mẹ lao động trong bốn câu thơ (thơ soạn để luyện tập):\n"Sớm mai mẹ bước ra đồng,\nSương còn ướt áo, nắng hồng đã lên.\nTay cấy lúa, miệng cười hiền,\nMồ hôi rơi xuống, mọc lên mùa vàng."',
    isBuiltin: true,
    authorId: 'astra-system',
    authorName: 'Bài tham khảo của astra',
    segments: [
      {
        label: 'Mở đoạn',
        content:
          'Bốn câu thơ đã khắc họa hình ảnh người mẹ nông dân cần cù và lạc quan. Vẻ đẹp ấy hiện lên qua những chi tiết rất đỗi bình dị.',
        analysis:
          'Vào thẳng trọng tâm, giới thiệu rõ đối tượng phân tích là hình ảnh người mẹ nông dân cần cù và lạc quan.',
      },
      {
        label: 'Thân đoạn 1',
        content:
          'Ngay từ "sớm mai", mẹ đã bước ra đồng. Chi tiết "sương còn ướt áo" cho thấy mẹ bắt đầu công việc khi ngày mới chưa kịp ấm. Hình ảnh "nắng hồng đã lên" mở ra một khung cảnh tươi sáng. Nắng như cùng mẹ bắt đầu một ngày lao động.',
        analysis:
          'Trích đúng từ ngữ trong đoạn thơ ("sớm mai", "sương còn ướt áo", "nắng hồng đã lên") để phân tích vẻ đẹp chăm chỉ.',
      },
      {
        label: 'Thân đoạn 2',
        content:
          'Đẹp nhất là hình ảnh "tay cấy lúa, miệng cười hiền". Đôi tay làm việc không ngơi mà nụ cười vẫn nở trên môi. Nụ cười ấy cho thấy mẹ yêu công việc và tin vào ngày mai. Câu thơ cuối đặt "mồ hôi rơi xuống" bên cạnh "mọc lên mùa vàng". Hai hành động "rơi xuống" và "mọc lên" đối nhau, cho thấy thành quả được làm nên từ vất vả. "Mùa vàng" vừa là lúa chín, vừa gợi cuộc sống no ấm mẹ mang lại cho gia đình.',
        analysis:
          'Làm rõ phép đối và lớp nghĩa ẩn dụ của "mùa vàng" để phân tích sâu công lao và tinh thần lạc quan của mẹ.',
      },
      {
        label: 'Kết đoạn',
        content:
          'Với thể thơ lục bát nhẹ nhàng, đoạn thơ ca ngợi người mẹ chịu khó mà vẫn lạc quan. Đọc thơ, em thêm biết ơn mẹ và quý trọng từng hạt gạo mình ăn.',
        analysis:
          'Khái quát nghệ thuật thể thơ lục bát, nội dung ca ngợi người mẹ và liên hệ tình cảm biết ơn chân thành.',
      },
    ],
  },
  {
    id: 'sample-toan-hinh',
    title: 'Trình bày chuẩn bài toán thực tế Hệ thức lượng',
    subject: 'toan',
    category: 'Hình học thực tế',
    promptSummary:
      'Một học sinh đứng cách chân cột cờ 12m, mắt cách mặt đất 1,5m, nhìn đỉnh cột cờ với góc nâng 38°. Tính chiều cao cột cờ (làm tròn đến chữ số thập phân thứ nhất, đơn vị mét).',
    isBuiltin: true,
    authorId: 'astra-system',
    authorName: 'Bài tham khảo của astra',
    segments: [
      {
        label: 'Bước 1: Mô hình hóa hình học',
        content:
          'Gọi AB là chiều cao cột cờ, CD là chiều cao từ chân đến mắt học sinh (CD = 1,5m). Kẻ DH ⊥ AB tại H. Khi đó tứ giác CDHB là hình chữ nhật nên DH = CB = 12m và BH = CD = 1,5m.',
        analysis:
          'Bài toán thực tế bắt buộc giải thích ký hiệu và chứng minh ngắn gọn tứ giác là hình chữ nhật để có số đo DH, BH.',
      },
      {
        label: 'Bước 2: Áp dụng tỉ số lượng giác',
        content:
          'Xét tam giác AHD vuông tại H, ta có góc ADH = 38°. Theo tỉ số lượng giác của góc nhọn:\nAH = DH · tan(38°) = 12 · tan(38°) ≈ 9,38 (m).',
        analysis:
          'Nêu rõ tam giác vuông tại đâu trước khi viết công thức tan. Nên giữ ít nhất 2 chữ số thập phân ở bước trung gian.',
      },
      {
        label: 'Bước 3: Cộng chiều cao mắt & kết luận',
        content:
          'Chiều cao của cột cờ là: AB = AH + BH ≈ 9,38 + 1,5 = 10,88 ≈ 10,9 (m).\nVậy cột cờ cao khoảng 10,9 mét.',
        analysis:
          'Rất nhiều học sinh quên cộng chiều cao mắt (1,5m) hoặc làm tròn sai yêu cầu đề bài.',
      },
    ],
  },
  {
    id: 'sample-anh-paragraph',
    title: 'Đoạn văn ngắn Tiếng Anh: Lợi ích tự lập khi ôn thi',
    subject: 'anh',
    category: 'Writing & Structures',
    promptSummary:
      'Write a short paragraph (80–100 words) about why thinking before checking hints helps students improve.',
    isBuiltin: true,
    authorId: 'astra-system',
    authorName: 'Bài tham khảo của astra',
    segments: [
      {
        label: 'Topic Sentence (Câu mở đoạn)',
        content:
          'Thinking independently before checking hints plays an essential role in preparing for the Grade 10 entrance exam.',
        analysis:
          'Cụm "play an essential role in + V-ing" rất gọn và ăn điểm tự nhiên cho mở đoạn.',
      },
      {
        label: 'Supporting Idea 1 (Lý do thứ nhất)',
        content:
          'First, spending a few quiet minutes analyzing a problem encourages students to recall formulas and structures actively, which is far more effective than copying solutions blindly.',
        analysis:
          'Kết hợp mệnh đề quan hệ không xác định (", which...") và cấu trúc so sánh nhấn mạnh "far more effective than".',
      },
      {
        label: 'Supporting Idea 2 (Lý do thứ hai)',
        content:
          'Second, even when learners make mistakes, they are more likely to remember the correction and stay calm under exam pressure. For example, a student who tries first can see exactly which step is still difficult.',
        analysis:
          'Dùng mượt hai cụm "be more likely to" và "under exam pressure" vừa học trong đề chữa.',
      },
      {
        label: 'Concluding Sentence (Câu kết)',
        content:
          'In short, patience and active thinking gradually turn difficult exams into manageable challenges.',
        analysis:
          'Chốt gọn bằng "In short" + cụm động từ "turn A into B".',
      },
    ],
  },
];

export interface MathPattern {
  id: string;
  title: string;
  points: string;
  frequency: string;
  steps: string[];
  commonTrap: string;
  examplePrompt: string;
  quickFormula: string;
}

export const MATH_PATTERNS: MathPattern[] = [
  {
    id: 'mp-can',
    title: 'Căn bậc hai, ĐKXĐ và rút gọn biểu thức',
    points: '1,5 điểm',
    frequency: 'Xuất hiện hằng năm',
    steps: [
      'Tìm điều kiện xác định (biểu thức dưới căn ≥ 0, mẫu số ≠ 0).',
      'Phân tích các mẫu số thành nhân tử, đặc biệt dạng x - 1 = (√x - 1)(√x + 1).',
      'Quy đồng gọn từng ngoặc rồi mới rút gọn nhân tử chung.',
      'Giải câu hỏi phụ (tìm x để P = k, P nguyên, hoặc P đạt GTNN) và luôn đối chiếu ĐKXĐ.',
    ],
    commonTrap: 'Quên loại nghiệm không thỏa mãn x > 0 hoặc x ≠ 1 sau khi bình phương.',
    examplePrompt: 'Rút gọn P = (1/(√x - 1) + 1/(√x + 1)) · (x - 1)/2 với x ≥ 0, x ≠ 1.',
    quickFormula: '√(A²) = |A|   ·   A/(√B) = (A√B)/B',
  },
  {
    id: 'mp-viet',
    title: 'Phương trình bậc hai & Hệ thức Vi-ét',
    points: '2,0 điểm',
    frequency: 'Xuất hiện hằng năm',
    steps: [
      'Kiểm tra hệ số a, b, c; chứng minh Δ > 0 hoặc tìm điều kiện Δ ≥ 0 (chú ý phân biệt "có nghiệm" và "có 2 nghiệm phân biệt").',
      'Viết rõ S = x₁ + x₂ = -b/a và P = x₁x₂ = c/a.',
      'Biến đổi biểu thức đề yêu cầu về theo S và P (x₁² + x₂² = S² - 2P; (x₁ - x₂)² = S² - 4P).',
      'Giải phương trình ẩn m và đối chiếu điều kiện ban đầu.',
    ],
    commonTrap: 'Nhầm dấu của S = -b/a hoặc quên điều kiện có nghiệm trước khi dùng Vi-ét.',
    examplePrompt: 'Tìm m để phương trình x² - 2mx + m - 1 = 0 có 2 nghiệm thỏa x₁² + x₂² = 4.',
    quickFormula: 'x₁² + x₂² = S² - 2P   ·   x₁³ + x₂³ = S³ - 3SP',
  },
  {
    id: 'mp-xacsuat',
    title: 'Toán thực tế về Xác suất & Dữ liệu',
    points: '1,0 điểm',
    frequency: 'Trọng tâm chương trình mới',
    steps: [
      'Xác định rõ không gian mẫu Ω (tổng số kết quả đồng khả năng).',
      'Liệt kê gọn gàng các kết quả thuận lợi cho biến cố A.',
      'Tính xác suất P(A) = n(A) / n(Ω), rút gọn tối giản phân số.',
    ],
    commonTrap: 'Đếm lặp cặp số hoặc quên kiểm tra điều kiện "không hoàn lại / khác nhau".',
    examplePrompt: 'Chọn ngẫu nhiên 1 thẻ từ hộp gồm 12 thẻ đánh số 1 đến 12. Tính xác suất chọn được số chia hết cho 3.',
    quickFormula: 'P(A) = n(A) / n(Ω)   (0 ≤ P(A) ≤ 1)',
  },
  {
    id: 'mp-luonggiac',
    title: 'Hệ thức lượng trong tam giác vuông thực tế',
    points: '1,5 điểm',
    frequency: 'Rất thường gặp',
    steps: [
      'Vẽ hình minh họa đơn giản, đặt tên các điểm gắn với đại lượng thực tế.',
      'Gọi tên tam giác vuông và góc nâng/góc hạ tương ứng.',
      'Chọn đúng sin, cos, tan, cot theo 2 cạnh liên quan rồi bấm máy tính.',
      'Chú ý cộng chiều cao mắt người hoặc quy đổi đơn vị cm/m và làm tròn đúng chữ số.',
    ],
    commonTrap: 'Để máy tính ở chế độ Radian (R) thay vì Degree (D) khi tính tan/sin.',
    examplePrompt: 'Một cột đèn cao 8m có bóng dài 6m. Tính góc tạo bởi tia sáng mặt trời với mặt đất.',
    quickFormula: 'sin = đối/huyền   ·   cos = kề/huyền   ·   tan = đối/kề',
  },
  {
    id: 'mp-duongtron',
    title: 'Đường tròn & Tứ giác nội tiếp',
    points: '2,5–3,0 điểm',
    frequency: 'Phân loại khá – giỏi',
    steps: [
      'Vẽ hình to, chính xác bằng compa (dùng gần nửa trang giấy để dễ nhìn góc).',
      'Câu a thường chứng minh 4 điểm cùng thuộc đường tròn bằng tổng hai góc đối 180° hoặc hai đỉnh cùng nhìn đoạn nối dưới góc 90°.',
      'Câu b thường chứng minh đẳng thức tích bằng tam giác đồng dạng.',
      'Câu c tìm mối liên hệ góc phụ nhau / tiếp tuyến / thẳng hàng qua góc trung gian.',
    ],
    commonTrap: 'Dùng tính chất tứ giác nội tiếp trước khi chứng minh xong nó nội tiếp.',
    examplePrompt: 'Cho đường tròn (O) và điểm M ngoài (O). Kẻ hai tiếp tuyến MA, MB. Chứng minh MAOB nội tiếp.',
    quickFormula: '∠A + ∠C = 180°   ·   ∠AMB = ∠ANB',
  },
];

export interface LiteratureReadingType {
  id: string;
  type: string;
  points: string;
  thinkingFlow: string[];
  answerTemplate: string;
  watchOut: string;
}

export const LITERATURE_READING_TYPES: LiteratureReadingType[] = [
  {
    id: 'lr-nhanbiet',
    type: 'Nhận biết (PTBĐ, thể thơ, ngôi kể)',
    points: '0,5 – 1,0đ',
    thinkingFlow: [
      'Đọc lướt toàn văn bản để nắm mục đích chính: kể chuyện (tự sự), tả cảnh (miêu tả), bộc lộ cảm xúc (biểu cảm) hay bàn luận quan điểm (nghị luận).',
      'Nếu hỏi "phương thức biểu đạt chính", chỉ nêu DUY NHẤT 1 phương thức.',
      'Với thơ: đếm số tiếng mỗi dòng của ít nhất 4 dòng liên tiếp để xác định thể thơ (lục bát, 5 chữ, 7 chữ, tự do...).',
    ],
    answerTemplate: 'Phương thức biểu đạt chính của đoạn trích là [tên PTBĐ].',
    watchOut: 'Tránh liệt kê 2–3 phương thức khi đề yêu cầu "chính".',
  },
  {
    id: 'lr-thonghieu',
    type: 'Thông hiểu (Tìm ý theo tác giả, giải thích từ ngữ)',
    points: '1,0đ',
    thinkingFlow: [
      'Gạch chân từ khóa trong câu hỏi (ví dụ: "theo tác giả", "vì sao", "biểu hiện").',
      'Dò đúng câu chứa từ khóa trong ngữ liệu rồi chắt lọc ý trọn vẹn, không cắt cụt.',
      'Giải thích hình ảnh ẩn dụ: tách nghĩa đen (từ ngữ bề mặt) → nghĩa bóng (điều tác giả muốn gửi gắm).',
    ],
    answerTemplate: 'Theo tác giả, [từ khóa câu hỏi] là: [ý trích lọc đầy đủ 1] và [ý 2].',
    watchOut: 'Không chép nguyên cả đoạn dài 6–7 dòng thay cho việc trả lời đúng trọng tâm.',
  },
  {
    id: 'lr-tutu',
    type: 'Biện pháp tu từ & Tác dụng',
    points: '1,0 – 1,5đ',
    thinkingFlow: [
      'Bước 1: Gọi đúng tên biện pháp tu từ (so sánh, nhân hóa, ẩn dụ, điệp ngữ, liệt kê...).',
      'Bước 2: Chỉ rõ biểu hiện cụ thể trong câu (trích đúng từ/cụm từ).',
      'Bước 3: Tác dụng về nghệ thuật (gợi hình, gợi cảm, tạo nhịp điệu, nhấn mạnh...) + Tác dụng về nội dung (làm nổi bật điều gì? tình cảm gì?).',
    ],
    answerTemplate: 'Biện pháp [tên] qua "[từ ngữ]", gợi [hình ảnh cụ thể], nhấn mạnh [ý trong đoạn], thể hiện [tình cảm].',
    watchOut: 'Rất hay mất 0,5đ vì chỉ nêu "sinh động, hấp dẫn" mà thiếu ý nội dung gắn với đoạn văn.',
  },
  {
    id: 'lr-vandung',
    type: 'Vận dụng (Đồng tình/Không đồng tình, thông điệp)',
    points: '1,0đ',
    thinkingFlow: [
      'Nêu quan điểm dứt khoát ngay câu đầu tiên (Em đồng tình / Em không đồng tình / Em đồng tình một phần).',
      'Đưa ra ít nhất 2 lí lẽ thuyết phục, đi từ góc nhìn cá nhân đến tác động rộng hơn.',
      'Kết bằng 1 câu liên hệ hành động cụ thể của bản thân.',
    ],
    answerTemplate: 'Em [đồng tình / không đồng tình / đồng tình một phần] vì [lí lẽ 1]. Bên cạnh đó, [lí lẽ 2]. Vì vậy, em sẽ [việc cụ thể].',
    watchOut: 'Viết quá ngắn (1 dòng) hoặc quá lan man vượt 7–8 câu làm hụt giờ phần Viết.',
  },
];

export const LITERATURE_OUTLINES = {
  nlvh: {
    title: 'Dàn bài Đoạn văn Nghị luận văn học (2,0 điểm)',
    target: 'Khoảng 12–15 câu · Không xuống dòng giữa đoạn',
    steps: [
      { label: 'Mở đoạn (1–2 câu)', detail: 'Giới thiệu tác giả, tác phẩm/đoạn trích và nêu thẳng vấn đề cần phân tích (nhân vật, vẻ đẹp đoạn thơ, chi tiết nghệ thuật).' },
      { label: 'Thân đoạn — Ý 1 (4–5 câu)', detail: 'Trích ngắn gọn hình ảnh/câu thơ tiêu biểu, phân tích từ ngữ, hình ảnh và các biện pháp tu từ nổi bật.' },
      { label: 'Thân đoạn — Ý 2 (4–5 câu)', detail: 'Khái quát nét đẹp nội dung, cảm xúc hoặc tính cách nhân vật; liên kết với bối cảnh/ý nghĩa tác phẩm.' },
      { label: 'Kết đoạn (1–2 câu)', detail: 'Đánh giá lại giá trị nghệ thuật – nội dung và nêu bài học/cảm nhận đọng lại trong lòng người đọc.' },
    ],
  },
  nlxh: {
    title: 'Dàn bài Bài văn Nghị luận xã hội (4,0 điểm)',
    target: 'Khoảng 400–500 chữ · Tách đoạn rõ ràng 3 phần',
    steps: [
      { label: 'Mở bài', detail: 'Dẫn dắt từ hiện tượng thực tế hoặc câu nói ngắn gọn → nêu rõ vấn đề nghị luận.' },
      { label: 'Thân bài 1 — Giải thích', detail: 'Giải nghĩa ngắn gọn khái niệm/từ khóa cốt lõi (2–3 câu rõ ràng, dễ hiểu).' },
      { label: 'Thân bài 2 — Bàn luận (Ý nghĩa / Thực trạng)', detail: 'Phân tích vì sao vấn đề quan trọng (lợi ích hoặc hậu quả) ở góc độ cá nhân và cộng đồng.' },
      { label: 'Thân bài 3 — Dẫn chứng thực tế', detail: 'Chọn 1–2 dẫn chứng cụ thể, xác thực và phân tích ngắn gọn cách dẫn chứng chứng minh cho luận điểm.' },
      { label: 'Thân bài 4 — Phản đề & Giải pháp', detail: 'Mở rộng góc nhìn ngược lại (lưu ý giới hạn/biểu hiện lệch lạc) và nêu 2–3 việc làm thiết thực cho học sinh.' },
      { label: 'Kết bài', detail: 'Khẳng định lại giá trị thông điệp và gửi gắm liên hệ bản thân tự nhiên.' },
    ],
  },
};

export const NOTEBOOK_PRESETS: NotebookEntry[] = [
  {
    id: 'preset-toan-1',
    ownerId: 'preset',
    subject: 'toan',
    category: 'Hệ thức Vi-ét',
    title: 'Biến đổi đối xứng hai nghiệm',
    content: 'Với S = x₁ + x₂ = -b/a và P = x₁x₂ = c/a:\n• x₁² + x₂² = S² - 2P\n• (x₁ - x₂)² = S² - 4P\n• 1/x₁ + 1/x₂ = S/P (P ≠ 0)',
    example: 'Luôn kiểm tra Δ ≥ 0 (hoặc Δ > 0) trước khi áp dụng.',
    isPreset: true,
  },
  {
    id: 'preset-toan-2',
    ownerId: 'preset',
    subject: 'toan',
    category: 'Hệ thức lượng',
    title: 'Tỉ số lượng giác góc nhọn',
    content: 'Trong tam giác vuông: sin α = đối/huyền · cos α = kề/huyền · tan α = đối/kề · cot α = kề/đối.\nHằng đẳng thức: sin²α + cos²α = 1 · tan α = sin α / cos α.',
    example: 'Khi góc α = 30°, 45°, 60° nên ghi nhớ giá trị chính xác dạng căn thức.',
    isPreset: true,
  },
  {
    id: 'preset-van-1',
    ownerId: 'preset',
    subject: 'van',
    category: 'Đọc hiểu',
    title: 'Công thức trả lời Biện pháp tu từ đủ ý',
    content: '1. Gọi đúng tên biện pháp tu từ.\n2. Trích dẫn từ ngữ/hình ảnh chứa biện pháp.\n3. Tác dụng nghệ thuật (gợi hình, gợi cảm, tạo nhịp điệu, nhấn mạnh).\n4. Tác dụng nội dung (làm nổi bật ý nghĩa/thái độ tác giả).',
    example: 'Không bao giờ bỏ sót bước 2 (trích dẫn) và bước 4 (nội dung).',
    isPreset: true,
  },
  {
    id: 'preset-van-2',
    ownerId: 'preset',
    subject: 'van',
    category: 'NLXH',
    title: 'Khung 5 câu nối luận điểm tự nhiên',
    content: '• Trước hết, ta cần hiểu rằng...\n• Thực tế cho thấy...\n• Minh chứng rõ nét cho điều này là...\n• Tuy nhiên, nhìn nhận ở góc độ khác...\n• Chính vì vậy, mỗi chúng ta hãy bắt đầu từ...',
    example: 'Dùng chuyển đoạn mượt mà thay vì lặp lại "Thứ nhất, Thứ hai".',
    isPreset: true,
  },
  {
    id: 'preset-anh-1',
    ownerId: 'preset',
    subject: 'anh',
    category: 'Viết lại câu',
    title: 'Nhóm cấu trúc tương đương hay ra đề',
    content: '• Although + S + V ⇄ Despite / In spite of + N / V-ing\n• Because + S + V ⇄ Because of + N / V-ing\n• So + adj + that ⇄ Such + (a/an) + adj + N + that',
    example: 'Despite the difficult test, she kept calm.',
    isPreset: true,
  },
  {
    id: 'preset-anh-2',
    ownerId: 'preset',
    subject: 'anh',
    category: 'Từ vựng sau đề',
    title: 'Cụm từ học thuật dễ áp dụng khi viết đoạn',
    content: '• play an essential role in + V-ing (đóng vai trò thiết yếu)\n• be likely to V (có khả năng làm gì)\n• turn A into B (biến A thành B)\n• under exam pressure (dưới áp lực phòng thi)',
    example: 'Daily practice turns weak points into strengths.',
    isPreset: true,
  },
];

export const SUBJECT_FILTERS: Array<{ id: 'all' | Subject; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'toan', label: 'Toán' },
  { id: 'van', label: 'Ngữ văn' },
  { id: 'anh', label: 'Tiếng Anh' },
];
