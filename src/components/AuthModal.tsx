import { useState } from 'react';
import { LogOut, X, GraduationCap, BookOpenCheck, Check, ShieldCheck } from 'lucide-react';
import type { Subject, TeacherRequest, UserProfile, UserRole } from '../types';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile | null;
  pendingRole: UserRole;
  onChangePendingRole: (role: UserRole) => void;
  onGoogleLogin: (role: UserRole) => Promise<void>;
  onUpdateProfile: (updates: {
    role?: UserRole;
    targetSchool?: string;
    subjectSpecialty?: 'all' | Subject;
    schoolName?: string;
  }) => Promise<void>;
  onRequestTeacherRole: (subjectSpecialty: 'all' | Subject, schoolName: string) => Promise<void>;
  teacherRequests: TeacherRequest[];
  onResolveTeacherRequest: (req: TeacherRequest, approve: boolean) => Promise<void>;
  onSignOut: () => Promise<void>;
  errorMsg: string | null;
}

const DA_NANG_SCHOOLS = [
  'THPT Phan Châu Trinh',
  'THPT Trần Phú',
  'THPT Hoàng Hoa Thám',
  'THPT Hòa Vang',
  'THPT Thái Phiên',
  'THPT chuyên Lê Quý Đôn',
  'THPT Nguyễn Hiền',
];

export function AuthModal({
  open,
  onClose,
  profile,
  pendingRole,
  onChangePendingRole,
  onGoogleLogin,
  onUpdateProfile,
  onRequestTeacherRole,
  teacherRequests,
  onResolveTeacherRequest,
  onSignOut,
  errorMsg,
}: AuthModalProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>(profile?.role ?? pendingRole);
  const [targetSchool, setTargetSchool] = useState<string>(
    profile?.targetSchool ?? '',
  );
  const [reqSpecialty, setReqSpecialty] = useState<'all' | Subject>(
    profile?.subjectSpecialty ?? 'all',
  );
  const [reqSchool, setReqSchool] = useState<string>(profile?.schoolName ?? '');
  const [busy, setBusy] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  if (!open) return null;

  const handleLogin = async () => {
    setBusy(true);
    try {
      await onGoogleLogin(pendingRole);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async () => {
    setBusy(true);
    setSavedNotice(null);
    try {
      await onUpdateProfile({
        role: profile?.isAdmin ? selectedRole : undefined,
        targetSchool: targetSchool.trim(),
        subjectSpecialty: reqSpecialty,
        schoolName: reqSchool.trim(),
      });
      setSavedNotice('Đã cập nhật hồ sơ lên đám mây.');
    } finally {
      setBusy(false);
    }
  };

  const handleRequestTeacher = async () => {
    setBusy(true);
    setSavedNotice(null);
    try {
      await onRequestTeacherRole(reqSpecialty, reqSchool.trim());
      setSavedNotice('Đã gửi yêu cầu cấp quyền Giáo viên. Vui lòng chờ quản trị viên duyệt.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    try {
      await onSignOut();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const pendingRequests = teacherRequests.filter((r) => r.status === 'pending');

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-[#141418]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-[#E6E8EE] p-6 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute top-4 right-4 p-2 rounded-lg text-[#52525E] hover:bg-[#F4F4F5] hover:text-[#141418] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {!profile ? (
          <div>
            <h2 id="auth-modal-title" className="text-xl font-bold text-[#141418] mb-1.5">
              Đăng nhập vào astra
            </h2>
            <p className="text-sm text-[#52525E] mb-5">
              Dữ liệu Học sinh và Giáo viên được lưu tách biệt hoàn toàn trên đám mây.
            </p>

            <div className="grid grid-cols-2 gap-3 mb-5">
              <button
                type="button"
                onClick={() => onChangePendingRole('student')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  pendingRole === 'student'
                    ? 'bg-[#E8F7D0] border-[#141418]'
                    : 'bg-white border-[#E6E8EE] hover:bg-[#FFFEF3]'
                }`}
              >
                <GraduationCap className="w-5 h-5 text-[#141418] mb-2" />
                <div className="text-sm font-semibold text-[#141418]">Học sinh</div>
                <div className="text-xs text-[#52525E] mt-0.5">
                  Lưu tại nhánh /students
                </div>
              </button>

              <button
                type="button"
                onClick={() => onChangePendingRole('teacher')}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  pendingRole === 'teacher'
                    ? 'bg-[#E0E8FA] border-[#141418]'
                    : 'bg-white border-[#E6E8EE] hover:bg-[#FFFEF3]'
                }`}
              >
                <BookOpenCheck className="w-5 h-5 text-[#141418] mb-2" />
                <div className="text-sm font-semibold text-[#141418]">Giáo viên</div>
                <div className="text-xs text-[#52525E] mt-0.5">
                  Lưu tại nhánh /teachers (cần duyệt)
                </div>
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-[#FFF0F6] border border-[#EF3D8B]/30 text-xs text-[#141418]">
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={handleLogin}
              className="w-full py-3 rounded-xl bg-[#EF3D8B] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
            >
              {busy ? 'Đang kết nối Google...' : 'Tiếp tục với tài khoản Google'}
            </button>
            <p className="text-xs text-[#52525E] text-center mt-3">
              Tài khoản thường đăng ký nhánh Giáo viên sẽ vào danh sách chờ quản trị viên duyệt để chống tự nâng quyền.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <h2 id="auth-modal-title" className="text-xl font-bold text-[#141418] mb-1">
                Hồ sơ của bạn
              </h2>
              <p className="text-sm text-[#52525E]">
                {profile.displayName} · Nhánh dữ liệu:{' '}
                <span className="font-mono text-xs font-semibold text-[#141418]">
                  {profile.role === 'teacher' ? '/teachers' : '/students'}
                </span>
              </p>
            </div>

            {profile.isAdmin && (
              <div>
                <div className="text-xs font-semibold text-[#52525E] mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#EF3D8B]" /> Chế độ xem quản trị viên
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRole('student');
                      setSavedNotice(null);
                    }}
                    className={`py-2.5 px-3 rounded-xl border text-sm font-semibold transition-colors ${
                      selectedRole === 'student'
                        ? 'bg-[#E8F7D0] border-[#141418] text-[#141418]'
                        : 'bg-white border-[#E6E8EE] text-[#52525E]'
                    }`}
                  >
                    Học sinh
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRole('teacher');
                      setSavedNotice(null);
                    }}
                    className={`py-2.5 px-3 rounded-xl border text-sm font-semibold transition-colors ${
                      selectedRole === 'teacher'
                        ? 'bg-[#E0E8FA] border-[#141418] text-[#141418]'
                        : 'bg-white border-[#E6E8EE] text-[#52525E]'
                    }`}
                  >
                    Giáo viên
                  </button>
                </div>
              </div>
            )}

            {(profile.role === 'student' || (profile.isAdmin && selectedRole === 'student')) && (
              <div>
                <label
                  htmlFor="target-school-select"
                  className="block text-xs font-semibold text-[#52525E] mb-2"
                >
                  Trường mục tiêu tại Đà Nẵng
                </label>
                <select
                  id="target-school-select"
                  value={targetSchool}
                  onChange={(e) => {
                    setTargetSchool(e.target.value);
                    setSavedNotice(null);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] bg-white text-sm text-[#141418] focus:outline-none focus:border-[#EF3D8B]"
                >
                  <option value="">-- Chưa chọn trường mục tiêu --</option>
                  {DA_NANG_SCHOOLS.map((school) => (
                    <option key={school} value={school}>
                      {school}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {(profile.role === 'teacher' || (profile.isAdmin && selectedRole === 'teacher')) && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#52525E] mb-1.5">
                    Môn phụ trách
                  </label>
                  <select
                    value={reqSpecialty}
                    onChange={(e) => setReqSpecialty(e.target.value as 'all' | Subject)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] bg-white text-sm"
                  >
                    <option value="all">Cả 3 môn</option>
                    <option value="toan">Toán</option>
                    <option value="van">Ngữ văn</option>
                    <option value="anh">Tiếng Anh</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#52525E] mb-1.5">
                    Trường / Lớp công tác
                  </label>
                  <input
                    value={reqSchool}
                    onChange={(e) => setReqSchool(e.target.value)}
                    placeholder="VD: THCS Trưng Vương, Đà Nẵng"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E8EE] text-sm"
                  />
                </div>
              </div>
            )}

            {/* Non-admin student can send a teacher approval request */}
            {!profile.isAdmin && profile.role === 'student' && (
              <div className="p-3.5 rounded-xl bg-[#E0E8FA]/60 border border-[#C7D6F5] space-y-2.5">
                <div className="text-xs font-bold text-[#141418]">
                  Bạn là giáo viên?
                </div>
                {profile.teacherRequestStatus === 'pending' ? (
                  <p className="text-xs text-[#52525E]">
                    Yêu cầu cấp quyền Giáo viên của bạn đang chờ quản trị viên duyệt.
                  </p>
                ) : (
                  <>
                    <p className="text-xs text-[#52525E]">
                      Gửi yêu cầu để quản trị viên kích hoạt nhánh tài khoản Giáo viên (/teachers).
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleRequestTeacher}
                      className="px-3.5 py-2 rounded-lg bg-white border border-[#141418]/20 text-xs font-semibold text-[#141418] hover:border-[#141418]"
                    >
                      Gửi yêu cầu quyền Giáo viên
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Admin Teacher Approval Queue */}
            {profile.isAdmin && (
              <div className="pt-3 border-t border-[#F1F3F7] space-y-2.5">
                <div className="text-xs font-bold text-[#141418]">
                  Yêu cầu Giáo viên chờ duyệt ({pendingRequests.length})
                </div>
                {pendingRequests.length === 0 ? (
                  <p className="text-xs text-[#52525E]">Không có yêu cầu mới nào.</p>
                ) : (
                  pendingRequests.map((req) => (
                    <div
                      key={req.uid}
                      className="bg-[#FFFEF3] border border-[#F2E8B6] rounded-xl p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#141418] truncate">
                          {req.displayName}
                        </div>
                        <div className="text-[11px] text-[#52525E] truncate">
                          {req.schoolName || 'Chưa ghi trường'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void onResolveTeacherRequest(req, true)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#B5ED79] text-[#141418] text-xs font-semibold"
                        >
                          Duyệt
                        </button>
                        <button
                          type="button"
                          onClick={() => void onResolveTeacherRequest(req, false)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#FFF0F6] text-[#EF3D8B] text-xs font-semibold"
                        >
                          Từ chối
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-[#FFF0F6] border border-[#EF3D8B]/30 text-xs text-[#141418]">
                {errorMsg}
              </div>
            )}

            {savedNotice && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#E8F7D0] text-xs font-medium text-[#141418]">
                <Check className="w-4 h-4 shrink-0" /> <span>{savedNotice}</span>
              </div>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={handleSave}
                className="flex-1 py-2.5 rounded-xl bg-[#141418] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
              >
                {busy ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleLogout}
                className="px-4 py-2.5 rounded-xl border border-[#E6E8EE] text-sm font-medium text-[#52525E] hover:bg-[#FFF0F6] hover:text-[#EF3D8B] transition-colors flex items-center gap-1.5"
              >
                <LogOut className="w-4 h-4" /> Thoát
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
