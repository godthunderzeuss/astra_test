/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  clampStr,
  db,
  generateDocId,
  handleFirestoreError,
  OperationType,
  safeId,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './lib/firebase';
import { todayIsoDate, yesterdayIsoDate } from './lib/date';
import type {
  AiGradeResult,
  Assignment,
  Attempt,
  NavTab,
  NotebookEntry,
  SampleWork,
  StudentGoals,
  Subject,
  TeacherRequest,
  UserProfile,
  UserRole,
  VocabProgressRecord,
} from './types';
import { INITIAL_ASSIGNMENTS, INITIAL_SAMPLES, NOTEBOOK_PRESETS } from './data/seedContent';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopBar } from './components/TopBar';
import { AuthModal } from './components/AuthModal';
import { OverviewView } from './components/OverviewView';
import ReadingCoachView from './components/ReadingCoachView';
import NlxhCoachView from './components/NlxhCoachView';
import { PracticeView } from './components/PracticeView';
import { LearnView } from './components/LearnView';
import { SamplesView } from './components/SamplesView';
import { NotebookView } from './components/NotebookView';

const ADMIN_EMAIL = 'rsienga@gmail.com';

function isAdminUser(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email &&
      user.email.toLowerCase() === ADMIN_EMAIL,
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [learnSubject, setLearnSubject] = useState<Subject>('toan');
  const [practiceSubject, setPracticeSubject] = useState<'all' | Subject>('all');
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);

  // Auth & Separated Role Profile state
  const [authReady, setAuthReady] = useState(false);
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingRole, setPendingRole] = useState<UserRole>('student');
  const [authError, setAuthError] = useState<string | null>(null);

  // Separated Cloud data state
  const [cloudAssignments, setCloudAssignments] = useState<Assignment[]>([]);
  const [cloudSamples, setCloudSamples] = useState<SampleWork[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [userNotebooks, setUserNotebooks] = useState<NotebookEntry[]>([]);
  const [vocabProgress, setVocabProgress] = useState<VocabProgressRecord[]>([]);
  const [teacherRequests, setTeacherRequests] = useState<TeacherRequest[]>([]);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3400);
  }, []);

  useEffect(() => {
    void testConnection();
  }, []);

  // Load public assignments (no secret answerKey) & model samples
  const loadPublicContent = useCallback(async () => {
    try {
      const assignQ = query(
        collection(db, 'assignments'),
        where('subject', 'in', ['toan', 'van', 'anh']),
        limit(50),
      );
      const assignSnap = await getDocs(assignQ);
      setCloudAssignments(
        assignSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Assignment, 'id'>) })),
      );

      const sampleQ = query(
        collection(db, 'samples'),
        where('subject', 'in', ['toan', 'van', 'anh']),
        limit(50),
      );
      const sampleSnap = await getDocs(sampleQ);
      setCloudSamples(
        sampleSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SampleWork, 'id'>) })),
      );
    } catch (error) {
      console.error('Public content read warning:', error);
    }
  }, []);

  useEffect(() => {
    void loadPublicContent();
  }, [loadPublicContent]);

  // Load strictly separated collections depending on active role branch
  const loadRoleCollections = useCallback(async (currentProfile: UserProfile) => {
    const uid = currentProfile.uid;
    try {
      // 1. Student submissions (/studentAttempts)
      const attemptQ =
        currentProfile.role === 'teacher' || currentProfile.isAdmin
          ? query(collection(db, 'studentAttempts'), limit(50))
          : query(collection(db, 'studentAttempts'), where('studentId', '==', uid), limit(50));
      const attemptSnap = await getDocs(attemptQ);
      const loadedAttempts = attemptSnap.docs.map((d) => {
        const data = d.data() as Omit<Attempt, 'id'> & { createdAt?: { toMillis?: () => number } };
        return {
          id: d.id,
          ...data,
          createdAtMs: data.createdAt?.toMillis ? data.createdAt.toMillis() : 0,
        };
      });
      loadedAttempts.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
      setAttempts(loadedAttempts);

      // 2. Role-separated personal notebook subcollection
      const nbPath =
        currentProfile.role === 'teacher'
          ? `teachers/${uid}/notebooks`
          : `students/${uid}/notebooks`;
      try {
        const nbQ = query(collection(db, nbPath), where('ownerId', '==', uid), limit(60));
        const nbSnap = await getDocs(nbQ);
        setUserNotebooks(
          nbSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotebookEntry, 'id'>) })),
        );
      } catch {
        setUserNotebooks([]);
      }

      // 3. Student-only vocab progress subcollection
      if (currentProfile.role === 'student') {
        const vpPath = `students/${uid}/vocabProgress`;
        const vpQ = query(collection(db, vpPath), where('studentId', '==', uid), limit(80));
        const vpSnap = await getDocs(vpQ);
        setVocabProgress(
          vpSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<VocabProgressRecord, 'id'>) })),
        );
      } else {
        setVocabProgress([]);
      }

      // 4. Admin-only pending teacher requests
      if (currentProfile.isAdmin) {
        const reqQ = query(
          collection(db, 'teacherRequests'),
          where('status', 'in', ['pending', 'approved', 'rejected']),
          limit(30),
        );
        const reqSnap = await getDocs(reqQ);
        setTeacherRequests(reqSnap.docs.map((d) => d.data() as TeacherRequest));
      } else {
        setTeacherRequests([]);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'separated-role-collections');
    }
  }, []);

  // Resolve user profile strictly from /teachers/{uid} or /students/{uid}
  const resolveOrCreateProfile = useCallback(
    async (user: User, preferredRole: UserRole): Promise<UserProfile> => {
      const admin = isAdminUser(user);
      const displayName = clampStr(
        user.displayName || user.email?.split('@')[0] || 'Học viên',
        100,
      );
      const photoURL = clampStr(user.photoURL || '', 500);

      // Check /teachers/{uid} first
      const teacherRef = doc(db, 'teachers', user.uid);
      const teacherSnap = await getDoc(teacherRef);
      if (teacherSnap.exists() && (!admin || preferredRole !== 'student')) {
        const tData = teacherSnap.data();
        return {
          uid: user.uid,
          displayName: tData.displayName || displayName,
          photoURL: tData.photoURL || photoURL,
          role: 'teacher',
          isAdmin: admin,
          subjectSpecialty: tData.subjectSpecialty || 'all',
          schoolName: tData.schoolName || '',
          streakCount: 0,
        };
      }

      // Admin wanting teacher mode auto-creates own /teachers/{uid} doc
      if (admin && preferredRole === 'teacher') {
        await setDoc(teacherRef, {
          uid: user.uid,
          displayName,
          photoURL,
          subjectSpecialty: 'all',
          schoolName: 'Quản trị viên astra',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return {
          uid: user.uid,
          displayName,
          photoURL,
          role: 'teacher',
          isAdmin: true,
          subjectSpecialty: 'all',
          schoolName: 'Quản trị viên astra',
          streakCount: 0,
        };
      }

      // Check /students/{uid}
      const studentRef = doc(db, 'students', user.uid);
      const studentSnap = await getDoc(studentRef);
      let reqStatus: UserProfile['teacherRequestStatus'] | undefined;
      try {
        const reqSnap = await getDoc(doc(db, 'teacherRequests', user.uid));
        if (reqSnap.exists()) {
          reqStatus = (reqSnap.data() as TeacherRequest).status;
        }
      } catch {
        // ignore if none
      }

      if (studentSnap.exists()) {
        const sData = studentSnap.data();
        return {
          uid: user.uid,
          displayName: sData.displayName || displayName,
          photoURL: sData.photoURL || photoURL,
          role: 'student',
          isAdmin: admin,
          targetSchool: sData.targetSchool || '',
          examDate: sData.examDate || '',
          targetToan: typeof sData.targetToan === 'number' ? sData.targetToan : undefined,
          targetVan: typeof sData.targetVan === 'number' ? sData.targetVan : undefined,
          targetAnh: typeof sData.targetAnh === 'number' ? sData.targetAnh : undefined,
          streakCount: Number(sData.streakCount) || 0,
          lastPracticeDate: sData.lastPracticeDate || '',
          teacherRequestStatus: reqStatus,
        };
      }

      // New student profile under /students/{uid}
      await setDoc(studentRef, {
        uid: user.uid,
        displayName,
        photoURL,
        targetSchool: '',
        streakCount: 0,
        lastPracticeDate: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // If non-admin picked "Giáo viên", submit request to /teacherRequests/{uid}
      if (!admin && preferredRole === 'teacher' && user.emailVerified) {
        await setDoc(doc(db, 'teacherRequests', user.uid), {
          uid: user.uid,
          displayName,
          photoURL,
          subjectSpecialty: 'all',
          schoolName: '',
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        reqStatus = 'pending';
      }

      return {
        uid: user.uid,
        displayName,
        photoURL,
        role: 'student',
        isAdmin: admin,
        targetSchool: '',
        streakCount: 0,
        lastPracticeDate: '',
        teacherRequestStatus: reqStatus,
      };
    },
    [],
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      if (!user) {
        setProfile(null);
        setAttempts([]);
        setUserNotebooks([]);
        setVocabProgress([]);
        setTeacherRequests([]);
        setAuthReady(true);
        return;
      }
      try {
        // Default branch check: if user exists in /teachers, load as teacher; otherwise /students
        const teacherSnap = await getDoc(doc(db, 'teachers', user.uid));
        const defaultRole: UserRole =
          teacherSnap.exists() || isAdminUser(user) ? 'teacher' : 'student';
        const loaded = await resolveOrCreateProfile(user, defaultRole);
        setProfile(loaded);
        await loadRoleCollections(loaded);
      } catch (err) {
        console.error('Auth profile sync error:', err);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, [resolveOrCreateProfile, loadRoleCollections]);

  const handleGoogleLogin = async (role: UserRole) => {
    setAuthError(null);
    setPendingRole(role);
    try {
      const user = await signInWithGoogle();
      const loaded = await resolveOrCreateProfile(user, role);
      setProfile(loaded);
      await loadRoleCollections(loaded);
      if (role === 'teacher' && loaded.role !== 'teacher') {
        showToast('Đã gửi yêu cầu nhánh Giáo viên — tạm thời bạn dùng nhánh Học sinh chờ duyệt.');
      } else {
        showToast(
          loaded.role === 'teacher'
            ? 'Đã đăng nhập nhánh Giáo viên (/teachers).'
            : 'Đã đăng nhập nhánh Học sinh (/students).',
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không đăng nhập được.';
      setAuthError(msg);
      throw err;
    }
  };

  const handleUpdateProfile = async (updates: {
    role?: UserRole;
    targetSchool?: string;
    subjectSpecialty?: 'all' | Subject;
    schoolName?: string;
  }) => {
    if (!fbUser || !profile) return;
    setAuthError(null);

    // Admin switching between /teachers and /students preview modes
    if (profile.isAdmin && updates.role && updates.role !== profile.role) {
      const switched = await resolveOrCreateProfile(fbUser, updates.role);
      setProfile(switched);
      await loadRoleCollections(switched);
      showToast(
        switched.role === 'teacher'
          ? 'Đã chuyển sang nhánh Giáo viên (/teachers).'
          : 'Đã chuyển sang nhánh Học sinh (/students).',
      );
      return;
    }

    if (profile.role === 'teacher') {
      const ref = doc(db, 'teachers', fbUser.uid);
      try {
        await updateDoc(ref, {
          subjectSpecialty: updates.subjectSpecialty ?? profile.subjectSpecialty ?? 'all',
          schoolName: clampStr(updates.schoolName, 120),
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                subjectSpecialty: updates.subjectSpecialty ?? prev.subjectSpecialty,
                schoolName: updates.schoolName ?? prev.schoolName,
              }
            : prev,
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `teachers/${fbUser.uid}`);
      }
    } else {
      const ref = doc(db, 'students', fbUser.uid);
      try {
        await updateDoc(ref, {
          targetSchool: clampStr(updates.targetSchool, 120),
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) =>
          prev ? { ...prev, targetSchool: updates.targetSchool ?? prev.targetSchool } : prev,
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `students/${fbUser.uid}`);
      }
    }
  };

  const handleRequestTeacherRole = async (
    subjectSpecialty: 'all' | Subject,
    schoolName: string,
  ) => {
    if (!fbUser || !profile) return;
    const reqRef = doc(db, 'teacherRequests', fbUser.uid);
    try {
      await setDoc(reqRef, {
        uid: fbUser.uid,
        displayName: clampStr(profile.displayName, 100),
        photoURL: clampStr(profile.photoURL, 500),
        subjectSpecialty,
        schoolName: clampStr(schoolName, 120),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setProfile((prev) => (prev ? { ...prev, teacherRequestStatus: 'pending' } : prev));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `teacherRequests/${fbUser.uid}`);
    }
  };

  const handleResolveTeacherRequest = async (req: TeacherRequest, approve: boolean) => {
    if (!profile?.isAdmin) return;
    try {
      const batch = writeBatch(db);
      if (approve) {
        batch.set(doc(db, 'teachers', req.uid), {
          uid: req.uid,
          displayName: clampStr(req.displayName, 100),
          photoURL: clampStr(req.photoURL, 500),
          subjectSpecialty: req.subjectSpecialty ?? 'all',
          schoolName: clampStr(req.schoolName, 120),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batch.update(doc(db, 'teacherRequests', req.uid), {
        status: approve ? 'approved' : 'rejected',
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      await loadRoleCollections(profile);
      showToast(
        approve
          ? `Đã duyệt ${req.displayName} vào nhánh /teachers.`
          : `Đã từ chối yêu cầu của ${req.displayName}.`,
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `teacherRequests/${req.uid}`);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    showToast('Đã đăng xuất.');
  };

  // Teacher creates assignment (public prompt) + isolated secret answer key subcollection
  const handleCreateAssignment = async (
    data: Omit<Assignment, 'id' | 'authorId' | 'authorName' | 'createdAt' | 'updatedAt'>,
  ) => {
    if (!profile || profile.role !== 'teacher') {
      setAuthModalOpen(true);
      return;
    }
    const id = generateDocId('asg');
    const ref = doc(db, 'assignments', id);
    const publicPayload = {
      title: clampStr(data.title, 160),
      subject: data.subject,
      category: clampStr(data.category, 80),
      difficulty: data.difficulty,
      promptText: clampStr(data.promptText, 4000),
      rubricText: clampStr(data.rubricText, 3000),
      hintDelayMinutes: Math.max(0, Math.min(60, Math.round(data.hintDelayMinutes))),
      durationMinutes: Math.max(5, Math.min(180, Math.round(data.durationMinutes))),
      hintSteps: (data.hintSteps ?? []).slice(0, 8).map((h) => clampStr(h, 600)),
      englishPractice: (data.englishPractice ?? []).slice(0, 12),
      authorId: profile.uid,
      authorName: clampStr(profile.displayName, 100),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      const batch = writeBatch(db);
      batch.set(ref, publicPayload);
      if (data.answerKey && data.answerKey.trim().length > 0) {
        batch.set(doc(db, 'assignments', id, 'answerKeys', 'main'), {
          assignmentId: id,
          answerKey: clampStr(data.answerKey, 4000),
          teacherNote: '',
          authorId: profile.uid,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await loadPublicContent();
      showToast('Đã đăng đề và đáp án gốc đồng bộ (tách riêng cho nhánh Giáo viên).');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `assignments/${id}`);
    }
  };

  const handleLoadSecretAnswerKey = useCallback(
    async (assignmentId: string): Promise<string | null> => {
      if (!profile || profile.role !== 'teacher') return null;
      try {
        const snap = await getDoc(doc(db, 'assignments', assignmentId, 'answerKeys', 'main'));
        if (!snap.exists()) return null;
        return String(snap.data().answerKey || '') || null;
      } catch {
        return null;
      }
    },
    [profile],
  );

  const bumpStreakIfNeeded = async () => {
    if (!profile || profile.role !== 'student') return;
    const today = todayIsoDate();
    if (profile.lastPracticeDate === today) return;
    const nextStreak =
      profile.lastPracticeDate === yesterdayIsoDate() ? profile.streakCount + 1 : 1;
    try {
      await updateDoc(doc(db, 'students', profile.uid), {
        streakCount: nextStreak,
        lastPracticeDate: today,
        updatedAt: serverTimestamp(),
      });
      setProfile((prev) =>
        prev ? { ...prev, streakCount: nextStreak, lastPracticeDate: today } : prev,
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `students/${profile.uid}`);
    }
  };

  const handleSubmitAttempt = async (payload: {
    assignment: Assignment;
    approach: string;
    outline: string;
    answerText: string;
    durationSec: number;
    aiResult?: AiGradeResult | null;
  }): Promise<string | null> => {
    if (!profile) return null;
    const id = generateDocId('att');
    const ref = doc(db, 'studentAttempts', id);
    const hasAi = Boolean(payload.aiResult);

    try {
      await setDoc(ref, {
        studentId: profile.uid,
        studentName: clampStr(profile.displayName, 100),
        assignmentId: safeId(payload.assignment.id),
        assignmentTitle: clampStr(payload.assignment.title, 160),
        subject: payload.assignment.subject,
        approach: clampStr(payload.approach, 1000),
        outline: clampStr(payload.outline, 3000),
        answerText: clampStr(payload.answerText, 8000),
        durationSec: Math.max(0, Math.min(14400, Math.round(payload.durationSec))),
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (hasAi && payload.aiResult) {
        try {
          await updateDoc(ref, {
            status: 'ai_graded',
            aiScore: Math.max(0, Math.min(10, Number(payload.aiResult.score) || 0)),
            aiSummary: clampStr(payload.aiResult.summary, 2000),
            aiStrengths: clampStr(payload.aiResult.strengths, 1500),
            aiMistakes: clampStr(payload.aiResult.mistakes, 2000),
            aiImproved: clampStr(payload.aiResult.improved, 3000),
            updatedAt: serverTimestamp(),
          });
        } catch {
          showToast('Đã lưu bài nộp, nhưng chưa đồng bộ được điểm AI tham khảo.');
        }
      }

      await bumpStreakIfNeeded();
      await loadRoleCollections(profile);
      return id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `studentAttempts/${id}`);
    }
  };

  const handleUpdateAttemptAiGrade = async (attemptId: string, aiResult: AiGradeResult) => {
    if (!profile) return;
    try {
      await updateDoc(doc(db, 'studentAttempts', attemptId), {
        status: 'ai_graded',
        aiScore: Math.max(0, Math.min(10, Number(aiResult.score) || 0)),
        aiSummary: clampStr(aiResult.summary, 2000),
        aiStrengths: clampStr(aiResult.strengths, 1500),
        aiMistakes: clampStr(aiResult.mistakes, 2000),
        aiImproved: clampStr(aiResult.improved, 3000),
        updatedAt: serverTimestamp(),
      });
      await loadRoleCollections(profile);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `studentAttempts/${attemptId}`);
    }
  };

  const handleTeacherGrade = async (attemptId: string, score: number, comment: string) => {
    if (!profile || profile.role !== 'teacher') return;
    try {
      await updateDoc(doc(db, 'studentAttempts', attemptId), {
        status: 'teacher_graded',
        teacherScore: Math.max(0, Math.min(10, score)),
        teacherComment: clampStr(comment, 2000),
        teacherId: profile.uid,
        teacherName: clampStr(profile.displayName, 100),
        updatedAt: serverTimestamp(),
      });
      await loadRoleCollections(profile);
      showToast('Đã lưu điểm giáo viên và trả bài.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `studentAttempts/${attemptId}`);
    }
  };

  const handleCreateSample = async (
    data: Omit<SampleWork, 'id' | 'authorId' | 'authorName' | 'createdAt' | 'updatedAt'>,
  ) => {
    if (!profile || profile.role !== 'teacher') {
      setAuthModalOpen(true);
      return;
    }
    const id = generateDocId('smp');
    try {
      await setDoc(doc(db, 'samples', id), {
        title: clampStr(data.title, 160),
        subject: data.subject,
        category: clampStr(data.category, 80),
        scoreTag: clampStr(data.scoreTag, 20),
        promptSummary: clampStr(data.promptSummary, 600),
        segments: data.segments.slice(0, 20),
        authorId: profile.uid,
        authorName: clampStr(profile.displayName, 100),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await loadPublicContent();
      showToast('Đã xuất bản bài mẫu chia đoạn.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `samples/${id}`);
    }
  };

  // Save notebook entry strictly under owner's role subcollection
  const handleSaveToNotebook = async (entry: {
    subject: Subject;
    category: string;
    title: string;
    content: string;
    example?: string;
    sourceRef?: string;
  }) => {
    if (!profile) {
      setAuthModalOpen(true);
      return;
    }
    const id = generateDocId('nb');
    const baseCollection = profile.role === 'teacher' ? 'teachers' : 'students';
    try {
      await setDoc(doc(db, baseCollection, profile.uid, 'notebooks', id), {
        ownerId: profile.uid,
        subject: entry.subject,
        category: clampStr(entry.category, 80),
        title: clampStr(entry.title, 160),
        content: clampStr(entry.content, 2500),
        example: clampStr(entry.example, 1000),
        sourceRef: clampStr(entry.sourceRef, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await loadRoleCollections(profile);
      showToast(`Đã lưu "${entry.title}" vào Sổ tay.`);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.CREATE,
        `${baseCollection}/${profile.uid}/notebooks/${id}`,
      );
    }
  };

  const handleDeleteNotebookEntry = async (entryId: string) => {
    if (!profile) return;
    const baseCollection = profile.role === 'teacher' ? 'teachers' : 'students';
    try {
      await deleteDoc(doc(db, baseCollection, profile.uid, 'notebooks', entryId));
      setUserNotebooks((prev) => prev.filter((e) => e.id !== entryId));
      showToast('Đã xóa ghi chú khỏi Sổ tay.');
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.DELETE,
        `${baseCollection}/${profile.uid}/notebooks/${entryId}`,
      );
    }
  };

  // Student-only vocab progress under /students/{uid}/vocabProgress
  const handleToggleVocabMastered = async (
    assignmentId: string,
    term: string,
    nextMastered: boolean,
  ) => {
    if (!profile) {
      setAuthModalOpen(true);
      return;
    }
    if (profile.role !== 'student') {
      showToast('Chế độ Giáo viên chỉ xem mẫu; chuyển sang nhánh Học sinh để lưu tiến độ ôn từ.');
      return;
    }
    const id = safeId(`vp_${assignmentId.slice(0, 20)}_${term}`);
    const existingRec = vocabProgress.find((p) => p.id === id);
    const ref = doc(db, 'students', profile.uid, 'vocabProgress', id);
    try {
      if (existingRec) {
        await updateDoc(ref, {
          mastered: nextMastered,
          practiceCount: existingRec.practiceCount + 1,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          studentId: profile.uid,
          assignmentId: safeId(assignmentId),
          term: clampStr(term, 160),
          mastered: nextMastered,
          practiceCount: 1,
          updatedAt: serverTimestamp(),
        });
      }
      await loadRoleCollections(profile);
      showToast(nextMastered ? `Đã thuộc "${term}".` : `Đã chuyển "${term}" sang cần ôn lại.`);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `students/${profile.uid}/vocabProgress/${id}`,
      );
    }
  };

  const allAssignments = [...cloudAssignments, ...INITIAL_ASSIGNMENTS];
  const allSamples = [...cloudSamples, ...INITIAL_SAMPLES];

  const handleNavigate = (tab: NavTab, subject?: Subject) => {
    setActiveTab(tab);
    if (tab === 'learn' && subject) {
      setLearnSubject(subject);
    }
    if (tab === 'practice' && subject) {
      setPracticeSubject(subject);
      setSelectedAssignment(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartAssignment = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setActiveTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col text-[#141418]">
        <TopBar
          activeTab={activeTab}
          onSelectTab={(tab) => handleNavigate(tab)}
          profile={profile}
          authLoading={!authReady}
          onOpenAuth={() => setAuthModalOpen(true)}
        />

        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
          {activeTab === 'overview' && (
            <OverviewView
              profile={profile}
              assignments={allAssignments}
              attempts={attempts}
              samplesCount={allSamples.length}
              onStartAssignment={handleStartAssignment}
              onNavigate={handleNavigate}
              onOpenAuth={() => setAuthModalOpen(true)}
              onSaveGoals={async (goals: StudentGoals) => {
                if (!fbUser || !profile || profile.role !== 'student') return;
                try {
                  await updateDoc(doc(db, 'students', fbUser.uid), {
                    targetSchool: clampStr(goals.targetSchool, 120),
                    examDate: clampStr(goals.examDate, 20),
                    targetToan: Math.max(0, Math.min(10, goals.targetToan)),
                    targetVan: Math.max(0, Math.min(10, goals.targetVan)),
                    targetAnh: Math.max(0, Math.min(10, goals.targetAnh)),
                    updatedAt: serverTimestamp(),
                  });
                  setProfile((prev) =>
                    prev
                      ? {
                          ...prev,
                          targetSchool: goals.targetSchool,
                          examDate: goals.examDate,
                          targetToan: goals.targetToan,
                          targetVan: goals.targetVan,
                          targetAnh: goals.targetAnh,
                        }
                      : prev,
                  );
                  showToast('Đã lưu mục tiêu trường, điểm số và ngày thi.');
                } catch (err) {
                  handleFirestoreError(err, OperationType.UPDATE, `students/${fbUser.uid}`);
                }
              }}
            />
          )}

          {activeTab === 'practice' && (
            <PracticeView
              profile={profile}
              initialSubject={practiceSubject}
              selectedAssignment={selectedAssignment}
              onSelectAssignment={setSelectedAssignment}
              assignments={allAssignments}
              attempts={attempts}
              onCreateAssignment={handleCreateAssignment}
              onSubmitAttempt={handleSubmitAttempt}
              onUpdateAttemptAiGrade={handleUpdateAttemptAiGrade}
              onTeacherGrade={handleTeacherGrade}
              onSaveToNotebook={handleSaveToNotebook}
              onLoadSecretAnswerKey={handleLoadSecretAnswerKey}
              onOpenAuth={() => setAuthModalOpen(true)}
              onGoToEnglishPractice={() => {
                setLearnSubject('anh');
                setActiveTab('learn');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activeTab === 'learn' && (
            <LearnView
              key={learnSubject}
              initialSubject={learnSubject}
              assignments={allAssignments}
              vocabProgress={vocabProgress}
              onToggleVocabMastered={handleToggleVocabMastered}
              onSaveToNotebook={handleSaveToNotebook}
            />
          )}

          {activeTab === 'reading' && <ReadingCoachView userUid={profile?.uid ?? null} />}

          {activeTab === 'nlxh' && (
            <NlxhCoachView
              profile={profile}
              assignments={allAssignments}
              onCreateAssignment={handleCreateAssignment}
              onSubmitAttempt={handleSubmitAttempt}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          )}

          {activeTab === 'samples' && (
            <SamplesView
              profile={profile}
              samples={allSamples}
              onCreateSample={handleCreateSample}
              onSaveToNotebook={handleSaveToNotebook}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          )}

          {activeTab === 'notebook' && (
            <NotebookView
              profile={profile}
              presets={NOTEBOOK_PRESETS}
              userEntries={userNotebooks}
              onAddEntry={handleSaveToNotebook}
              onDeleteEntry={handleDeleteNotebookEntry}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          )}
        </main>

        <footer className="no-print border-t border-[#E6E8EE] py-6 mt-8">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#52525E]">
            <span>astra · Ôn thi tuyển sinh vào lớp 10 Đà Nẵng (Toán · Ngữ văn · Tiếng Anh)</span>
            <span>Tự tư duy trước · Luyện sâu từng dạng · Đồng bộ đám mây</span>
          </div>
        </footer>

        <AuthModal
          open={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          profile={profile}
          pendingRole={pendingRole}
          onChangePendingRole={setPendingRole}
          onGoogleLogin={handleGoogleLogin}
          onUpdateProfile={handleUpdateProfile}
          onRequestTeacherRole={handleRequestTeacherRole}
          teacherRequests={teacherRequests}
          onResolveTeacherRequest={handleResolveTeacherRequest}
          onSignOut={handleSignOut}
          errorMsg={authError}
        />

        {toast && (
          <div
            role="status"
            className="no-print fixed bottom-5 right-5 z-50 bg-[#141418] text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg"
          >
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
