import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '../components/icons/Icons';
import { Badge, Button, buttonClasses, Input, useToast } from '../components/ui';
import { ROUTES, USER_ROLE_LABELS } from '../constants';
import { useAuth } from '../features/auth/AuthContext';
import { toArabicDigits } from '../utils/format';

interface PasswordErrors {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

export function AccountPage() {
  const { user, changePassword, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<PasswordErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    showToast('تم تسجيل الخروج', 'info');
    navigate(ROUTES.HOME, { replace: true });
  };

  const handlePasswordSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors: PasswordErrors = {};
    if (!currentPassword) {
      nextErrors.currentPassword = 'يرجى إدخال كلمة المرور الحالية';
    }
    if (newPassword.length < 6) {
      nextErrors.newPassword = 'كلمة المرور الجديدة يجب أن تكون ٦ أحرف على الأقل';
    }
    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'تأكيد كلمة المرور غير مطابق لكلمة المرور الجديدة';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('تم تغيير كلمة المرور بنجاح', 'success');
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : 'تعذر تغيير كلمة المرور حالياً'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-line mb-8">
        <div>
          <p className="text-xs text-muted mb-2">حساب العميلة</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            أهلاً، {user.name}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={ROUTES.ACCOUNT_ORDERS}
            className={buttonClasses({ variant: 'primary', size: 'sm' })}
          >
            <span>طلباتي</span>
            <ArrowLeftIcon />
          </Link>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void handleLogout()}
          >
            تسجيل الخروج
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-5 border border-line rounded-2xl p-6 bg-cream space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-xl font-bold text-ink">
              بيانات الحساب
            </h2>
            <Badge variant="blush">{USER_ROLE_LABELS[user.role]}</Badge>
          </div>

          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-xs text-muted mb-1">الاسم</dt>
              <dd className="font-medium text-ink">{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted mb-1">البريد الإلكتروني</dt>
              <dd className="font-medium text-ink">{user.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted mb-1">رقم الموبايل</dt>
              <dd className="font-medium text-ink">
                {toArabicDigits(user.phone)}
              </dd>
            </div>
          </dl>

          <div className="pt-2 border-t border-line">
            <Link
              to={ROUTES.ACCOUNT_ORDERS}
              className={buttonClasses({
                variant: 'secondary',
                fullWidth: true,
              })}
            >
              استعراض سجل الطلبات
            </Link>
          </div>
        </section>

        <section className="lg:col-span-7 border border-line rounded-2xl p-6 bg-cream space-y-5">
          <div>
            <h2 className="font-serif text-xl font-bold text-ink mb-1">
              تغيير كلمة المرور
            </h2>
            <p className="text-xs sm:text-sm text-muted">
              احرصي على اختيار كلمة مرور لا تقل عن ٦ أحرف.
            </p>
          </div>

          {submitError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl border border-ink bg-blush/35 text-sm text-ink"
            >
              {submitError}
            </div>
          )}

          <form
            onSubmit={handlePasswordSubmit}
            noValidate
            className="space-y-4"
          >
            <Input
              label="كلمة المرور الحالية"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              placeholder="أدخلي كلمة المرور الحالية"
              error={errors.currentPassword}
            />
            <Input
              label="كلمة المرور الجديدة"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="٦ أحرف على الأقل"
              error={errors.newPassword}
            />
            <Input
              label="تأكيد كلمة المرور الجديدة"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="أعيدي كتابة كلمة المرور الجديدة"
              error={errors.confirmPassword}
            />

            <div className="pt-1">
              <Button
                type="submit"
                variant="primary"
                disabled={submitting}
              >
                {submitting ? 'جاري التحديث...' : 'حفظ كلمة المرور الجديدة'}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
