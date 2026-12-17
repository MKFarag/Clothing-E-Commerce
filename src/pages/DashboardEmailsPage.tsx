import { useEffect, useState } from 'react';
import { emailLogApi } from '../api';
import { MailIcon } from '../components/icons/Icons';
import { Badge, Button } from '../components/ui';
import { BRAND_NAME } from '../config/brand';
import { useDashboard } from '../features/dashboard/DashboardContext';
import type { EmailLog } from '../types';
import { formatArabicDateTime, toArabicDigits } from '../utils/format';

export function DashboardEmailsPage() {
  const { dataVersion } = useDashboard();
  const [emails, setEmails] = useState<EmailLog[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    emailLogApi
      .list()
      .then((list) => {
        if (cancelled) return;
        setEmails(list);
        setSelectedId((prev) =>
          prev && list.some((email) => email.id === prev)
            ? prev
            : (list[0]?.id ?? null)
        );
      })
      .catch(() => {
        if (!cancelled) {
          setError('تعذر تحميل سجل الإيميلات المرسلة حالياً.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dataVersion, reloadTick]);

  const selectedEmail =
    emails.find((email) => email.id === selectedId) ?? emails[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-line">
        <div>
          <p className="text-xs text-muted mb-1">سجل المحاكاة البريدية</p>
          <h1 className="font-serif text-3xl font-bold text-ink">
            الإيميلات المرسلة
          </h1>
        </div>
        {!loading && (
          <p className="text-sm text-muted">
            {toArabicDigits(emails.length)} رسالة
          </p>
        )}
      </div>

      {loading ? (
        <div className="h-72 rounded-2xl bg-line/45 animate-pulse" />
      ) : error ? (
        <div className="border border-line rounded-2xl p-10 text-center">
          <p className="text-sm text-muted mb-4">{error}</p>
          <Button
            variant="secondary"
            onClick={() => setReloadTick((prev) => prev + 1)}
          >
            إعادة المحاولة
          </Button>
        </div>
      ) : emails.length === 0 ? (
        <div className="border border-line rounded-2xl py-16 px-6 text-center">
          <h2 className="font-serif text-xl font-bold text-ink mb-2">
            لا توجد رسائل مرسلة بعد
          </h2>
          <p className="text-sm text-muted">
            عند تسجيل أو محاكاة طلب جديد ستظهر هنا معاينة البريد الإلكتروني المرسل.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 border border-line rounded-2xl bg-cream divide-y divide-line overflow-hidden">
            {emails.map((email) => {
              const selected = selectedEmail?.id === email.id;
              return (
                <button
                  key={email.id}
                  type="button"
                  onClick={() => setSelectedId(email.id)}
                  className={`w-full min-h-11 p-4 text-start transition-colors cursor-pointer ${
                    selected ? 'bg-blush/35' : 'hover:bg-blush/15'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="text-sm font-semibold text-ink">
                      {email.subject}
                    </span>
                    <span className="text-[11px] text-muted shrink-0">
                      {formatArabicDateTime(email.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-muted truncate">إلى: {email.to}</p>
                </button>
              );
            })}
          </div>

          {selectedEmail && (
            <article className="lg:col-span-7 border border-line rounded-2xl bg-white text-ink overflow-hidden">
              <div className="px-6 py-4 border-b border-line bg-blush/20 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-ink">
                  <MailIcon className="w-5 h-5" />
                  <span className="text-sm font-semibold">
                    معاينة البريد الإلكتروني
                  </span>
                </div>
                <Badge variant="outline">محاكاة إرسال</Badge>
              </div>

              <div className="p-6 space-y-6">
                <div className="space-y-2 pb-5 border-b border-line text-sm">
                  <h2 className="font-serif text-2xl font-bold text-ink">
                    {selectedEmail.subject}
                  </h2>
                  <div className="flex flex-col gap-1 text-xs sm:text-sm text-muted pt-1">
                    <p>
                      <span className="font-medium text-ink">المرسل: </span>
                      متجر {BRAND_NAME}
                    </p>
                    <p>
                      <span className="font-medium text-ink">إلى: </span>
                      {selectedEmail.to}
                    </p>
                    <p>
                      <span className="font-medium text-ink">التاريخ: </span>
                      {formatArabicDateTime(selectedEmail.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="text-sm sm:text-base leading-relaxed text-ink whitespace-pre-line">
                  {selectedEmail.body}
                </div>

                <div className="pt-5 border-t border-line text-xs text-muted">
                  إشعار آلي من نظام المتجر — هذه معاينة تجريبية للعرض فقط.
                </div>
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
