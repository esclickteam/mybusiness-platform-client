import { useEffect, useState } from "react";
import API from "../../api";
import AdminPageHeader from "./shell/AdminPageHeader";

type Snapshot = {
  activeSubscriptions?: number;
  canceledSubscriptions?: number;
  pastDueSubscriptions?: number;
  mrrMinor?: number;
  arrMinor?: number;
  revenueMinor?: number;
  figuresComplete?: boolean;
  failedPayments?: Array<{ id: string; status: string; amountDue: number }>;
  refunds?: Array<{ id: string; amount: number; status: string }>;
  invoices?: Array<{ id: string; status: string; amountPaid: number; billingReason: string }>;
  subscriptions?: Array<{ id: string; status: string; planCode: string; cancelAtPeriodEnd: boolean }>;
};

function money(minor?: number) {
  return `$${((Number(minor) || 0) / 100).toFixed(2)}`;
}

export default function AdminStripeBilling() {
  const [stripe, setStripe] = useState<Snapshot | null>(null);
  const [migrationCount, setMigrationCount] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("/admin/stripe-billing")
      .then((res) => {
        setStripe(res.data?.stripe || null);
        setMigrationCount(Number(res.data?.migration?.count || 0));
      })
      .catch((err) => {
        setError(err?.response?.data?.error || "Stripe billing is unavailable");
      });
  }, []);

  return (
    <div className="space-y-4 p-4" dir="rtl">
      <AdminPageHeader title="חיוב Stripe" />
      {error ? <p className="font-bold text-rose-700">{error}</p> : null}
      {stripe ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border bg-white p-4">
              <p className="text-sm text-slate-500">MRR</p>
              <p className="text-2xl font-black">{money(stripe.mrrMinor)}</p>
            </div>
            <div className="rounded-2xl border bg-white p-4">
              <p className="text-sm text-slate-500">ARR</p>
              <p className="text-2xl font-black">{money(stripe.arrMinor)}</p>
            </div>
            <div className="rounded-2xl border bg-white p-4">
              <p className="text-sm text-slate-500">הכנסות בחשבוניות ששולמו</p>
              <p className="text-2xl font-black">{money(stripe.revenueMinor)}</p>
            </div>
          </div>
          <p className="font-bold">
            מנויים פעילים {stripe.activeSubscriptions || 0} · באיחור {stripe.pastDueSubscriptions || 0} · בוטלו{" "}
            {stripe.canceledSubscriptions || 0}
          </p>
          <p className="text-sm text-slate-600">
            הסכומים בדולר מחשבון Stripe. MRR כולל מנויים פעילים, בתקופת ניסיון ובאיחור. מנויי Lemon שעדיין לא הועברו: {migrationCount}. ההעברה לא מתבצעת בלי אמצעי תשלום שמור ב-Stripe ובלי אישור.
          </p>
          {stripe.figuresComplete === false ? (
            <p className="text-sm font-bold text-amber-700">הנתונים חלקיים כי ל-Stripe יש יותר רשומות ממה שהמסך טוען.</p>
          ) : null}
          <section>
            <h2 className="font-black">תשלומים שנכשלו</h2>
            <ul className="text-sm">
              {(stripe.failedPayments || []).map((row) => (
                <li key={row.id}>
                  {row.id} · {row.status} · {money(row.amountDue)}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-black">החזרים</h2>
            <ul className="text-sm">
              {(stripe.refunds || []).map((row) => (
                <li key={row.id}>
                  {row.id} · {row.status} · {money(row.amount)}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-black">חשבוניות</h2>
            <ul className="text-sm">
              {(stripe.invoices || []).map((row) => (
                <li key={row.id}>
                  {row.id} · {row.status} · {row.billingReason} · {money(row.amountPaid)}
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : null}
    </div>
  );
}
