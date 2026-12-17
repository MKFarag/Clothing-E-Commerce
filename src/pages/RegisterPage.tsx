import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Input, useToast } from '../components/ui';
import { ROUTES } from '../constants';
import { useAuth } from '../features/auth/AuthContext';
import { resolvePostAuthDestination } from '../features/auth/roleRedirect';
import { normalizeDigits } from '../utils/format';

export function RegisterPage() {
  const { user, loading: authLoading, register } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const rawReturnUrl = searchParams.get('returnUrl');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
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

    const normalizedPhone = normalizeDigits(phone).replace(/\s+/g, '');
    const errors: typeof fieldErrors = {};

    if (name.trim().length < 2) {
      errors.name = 'يرجى إدخال الاسم بالكامل';
    }
    if (!email.trim() || !email.includes('@')) {
      errors.email = 'يرجى إدخال بريد إلكتروني صحيح';
    }
    if (!/^01[0125]\d{8}$/.test(normalizedPhone)) {
      errors.phone = 'يرجى إدخال رقم موبايل مصري صحيح (١١ رقماً يبدأ بـ ٠١)';
    }
    if (password.length < 6) {
      errors.password = 'كلمة المرور يجب أن تكون ٦ أحرف على الأقل';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const registeredUser = await register({
        name: name.trim(),
        email: email.trim(),
        phone: normalizedPhone,
        password,
      });
      showToast('تم إنشاء الحساب بنجاح', 'success');
      navigate(resolvePostAuthDestination(registeredUser.role, rawReturnUrl), {
        replace: true,
      });
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : 'تعذر إنشاء الحساب حالياً'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const loginHref = rawReturnUrl
    ? `${ROUTES.LOGIN}?returnUrl=${encodeURIComponent(rawReturnUrl)}`
    : ROUTES.LOGIN;

  return (
    <section className="max-w-md mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="border border-line rounded-2xl p-6 sm:p-8 bg-cream">
        <h1 className="font-serif text-3xl font-bold text-ink mb-2">
          إنشاء حساب جديد
        </h1>
        <p className="text-sm text-muted mb-6">
          أنشئي حسابك لتسهيل إتمام الطلب ومتابعة حالة التوصيل.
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
            label="الاسم بالكامل"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="أدخلي اسمك"
            error={fieldErrors.name}
          />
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
            label="رقم الموبايل"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="مثال: ٠١٠١٢٣٤٥٦٧٨"
            error={fieldErrors.phone}
          />
          <Input
            label="كلمة المرور"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="٦ أحرف على الأقل"
            error={fieldErrors.password}
          />

          <Button
            type="submit"
            variant="primary"
            fullWidth
            disabled={submitting}
          >
            {submitting ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          لديك حساب بالفعل؟{' '}
          <Link
            to={loginHref}
            className="text-ink font-medium underline underline-offset-4 hover:text-muted"
          >
            تسجيل الدخول
          </Link>
        </p>
      </div>
    </section>
  );
}
