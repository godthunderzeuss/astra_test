export type Subject = 'toan' | 'van' | 'anh';
export type UserRole = 'student' | 'teacher';
export type Difficulty = 'co_ban' | 'kha' | 'van_dung';
export type AttemptStatus = 'submitted' | 'ai_graded' | 'teacher_graded';
export type NavTab = 'overview' | 'practice' | 'learn' | 'reading' | 'nlxh' | 'samples' | 'notebook';

export interface StudentGoals {
  targetSchool: string;
  examDate: string;
  targetToan: number;
  targetVan: number;
  targetAnh: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  isAdmin?: boolean;
  targetSchool?: string;
  examDate?: string;
  targetToan?: number;
  targetVan?: number;
  targetAnh?: number;
  subjectSpecialty?: 'all' | Subject;
  schoolName?: string;
  streakCount: number;
  lastPracticeDate?: string;
  teacherRequestStatus?: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TeacherRequest {
  uid: string;
  displayName: string;
  photoURL?: string;
  subjectSpecialty?: 'all' | Subject;
  schoolName?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EnglishPracticeItem {
  term: string;
  meaning: string;
  example: string;
  structureNote: string;
  quizBlank?: string;
  quizAnswer?: string;
}

export interface Assignment {
  id: string;
  title: string;
  subject: Subject;
  category: string;
  difficulty: Difficulty;
  promptText: string;
  rubricText?: string;
  answerKey?: string;
  hintDelayMinutes: number;
  durationMinutes: number;
  hintSteps: string[];
  englishPractice?: EnglishPracticeItem[];
  authorId: string;
  authorName: string;
  isBuiltin?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SampleSegment {
  label: string;
  content: string;
  analysis: string;
}

export interface SampleWork {
  id: string;
  title: string;
  subject: Subject;
  category: string;
  scoreTag?: string;
  promptSummary?: string;
  segments: SampleSegment[];
  authorId: string;
  authorName: string;
  isBuiltin?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AiCriterion {
  name: string;
  score: number;
  maxScore: number;
  note: string;
}

export interface AiGradeResult {
  score: number;
  summary: string;
  strengths: string;
  mistakes: string;
  improved: string;
  criteria: AiCriterion[];
}

export interface Attempt {
  id: string;
  studentId: string;
  studentName: string;
  assignmentId: string;
  assignmentTitle: string;
  subject: Subject;
  approach?: string;
  outline?: string;
  answerText: string;
  durationSec: number;
  status: AttemptStatus;
  aiScore?: number;
  aiSummary?: string;
  aiStrengths?: string;
  aiMistakes?: string;
  aiImproved?: string;
  teacherScore?: number;
  teacherComment?: string;
  teacherId?: string;
  teacherName?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  createdAtMs?: number;
}

export interface NotebookEntry {
  id: string;
  ownerId: string;
  subject: Subject;
  category: string;
  title: string;
  content: string;
  example?: string;
  sourceRef?: string;
  isPreset?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VocabProgressRecord {
  id: string;
  studentId: string;
  assignmentId: string;
  term: string;
  mastered: boolean;
  practiceCount: number;
  updatedAt?: unknown;
}

export const SUBJECT_META: Record<
  Subject,
  {
    label: string;
    short: string;
    bg: string;
    accent: string;
    border: string;
    image: string;
    durationLabel: string;
  }
> = {
  toan: {
    label: 'Toán',
    short: 'Toán',
    bg: '#E0E8FA',
    accent: '#61D0FF',
    border: '#C7D6F5',
    image: '/src/assets/images/subject_math_1798388779164.jpg',
    durationLabel: '120 phút · Tự luận',
  },
  van: {
    label: 'Ngữ văn',
    short: 'Văn',
    bg: '#FFFEF3',
    accent: '#FFE26F',
    border: '#F2E8B6',
    image: '/src/assets/images/subject_literature_1798388779728.jpg',
    durationLabel: '120 phút · Tự luận',
  },
  anh: {
    label: 'Tiếng Anh',
    short: 'Anh',
    bg: '#E8F7D0',
    accent: '#B5ED79',
    border: '#C9E6A4',
    image: '/src/assets/images/subject_english_1798388778813.jpg',
    durationLabel: '60 phút · Trắc nghiệm & Tự luận',
  },
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  co_ban: 'Cơ bản',
  kha: 'Khá',
  van_dung: 'Vận dụng',
};

export const STATUS_LABEL: Record<AttemptStatus, string> = {
  submitted: 'Chờ chấm',
  ai_graded: 'AI đã chấm tham khảo',
  teacher_graded: 'Giáo viên đã chấm',
};
