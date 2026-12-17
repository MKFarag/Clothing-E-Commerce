import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Input, useToast } from '../components/ui';
import { ROUTES, USER_ROLE_LABELS, UserRole } from '../constants';
import { useAuth } from '../features/auth/AuthContext';
import { resolvePostAuthDestination } from '../features/auth/roleRedirect';

const DEMO_ACCOUNTS = [
  {
    role: UserRole.CUSTOMER,
    label: USER_ROLE_LABELS[UserRole.CUSTOMER],
    email: 'customer@demo.com',
  },
  {
    role: UserRole.OWNER,
    label: USER_ROLE_LABELS[UserRole.OWNER],
    email: 'owner@demo.com',
  },
  {
    role: UserRole.ADMIN,
    label: USER_ROLE_LABELS[UserRole.ADMIN],
    email: 'admin@demo.com',
  },
] as const;

export function LoginPage() {
  const { user, loading: authLoading, login } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const rawReturnUrl = searchParams.get('returnUrl');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!authLoading && user) {
    return (
      <Navigate
        to={resolvePostAuthDestination(user.role, rawReturnUrl)}
        replace
      />
    );
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      errors.email = 'يرجى إدخال البريد الإلكتروني';
    }
    if (!password) {
      errors.password = 'يرجى إدخال كلمة المرور';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      showToast('تم تسجيل الدخول بنجاح', 'success');
      navigate(resolvePostAuthDestination(loggedInUser.role, rawReturnUrl), {
        replace: true,
      });
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : 'تعذر تسجيل الدخول حالياً'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillDemoAccount = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Demo@123');
    setFieldErrors({});
    setSubmitError(null);
  };

  const registerHref = rawReturnUrl
    ? `${ROUTES.REGISTER}?returnUrl=${encodeURIComponent(rawReturnUrl)}`
    : ROUTES.REGISTER;

  return (
    <section className="max-w-md mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="border border-line rounded-2xl p-6 sm:p-8 bg-cream">
        <h1 className="font-serif text-3xl font-bold text-ink mb-2">
          تسجيل الدخول
        </h1>
        <p className="text-sm text-muted mb-6">
          سجلي دخولك لمتابعة إتمام الطلب أو إدارة المتجر.
        </p>

        {submitError && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-xl border border-ink bg-blush/35 text-sm text-ink"
          >
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="البريد الإلكتروني"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="أدخلي البريد الإلكتروني"
            error={fieldErrors.email}
          />
          <Input
            label="كلمة المرور"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="أدخلي كلمة المرور"
            error={fieldErrors.password}
          />

          <Button
            type="submit"
            variant="primary"
            fullWidth
            disabled={submitting}
          >
            {submitting ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-line">
          <p className="text-xs text-muted mb-3">
            حسابات تجريبية للمعاينة (اضغطي لتعبئة البيانات):
          </p>
          <div className="flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((account) => {
              const selected = email === account.email;
              return (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => handleFillDemoAccount(account.email)}
                  className={`min-h-11 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-ink text-cream border-ink'
                      : 'bg-cream text-ink border-line hover:border-ink'
                  }`}
                >
                  {account.label}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          ليس لديك حساب؟{' '}
          <Link
            to={registerHref}
            className="text-ink font-medium underline underline-offset-4 hover:text-muted"
          >
            إنشاء حساب جديد
          </Link>
        </p>
      </div>
    </section>
  );
}
