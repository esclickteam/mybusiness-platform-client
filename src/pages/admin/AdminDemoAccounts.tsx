import React, { useEffect, useState } from "react";
import AdminHeader from "./AdminsHeader";
import AdminPageHeader from "./shell/AdminPageHeader";
import API from "../../api";

type DemoRow = {
  userId: string;
  name: string;
  email: string;
  role: string;
  businessId?: string | null;
  language?: string;
};

type IssuedLogin = {
  email: string;
  password: string;
  role: string;
  loginUrl?: string;
};

export default function AdminDemoAccounts() {
  const [items, setItems] = useState<DemoRow[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [issued, setIssued] = useState<IssuedLogin[]>([]);
  const [name, setName] = useState("סטודיו דמו");
  const [email, setEmail] = useState("");

  async function refresh() {
    const { data } = await API.get("/admin/demo-accounts");
    setItems(Array.isArray(data?.items) ? data.items : []);
  }

  useEffect(() => {
    refresh().catch((err) => setError(err?.response?.data?.error || err.message));
  }, []);

  function remember(login: IssuedLogin | null | undefined) {
    if (!login?.email || !login.password) return;
    setIssued((current) => [login, ...current.filter((row) => row.email !== login.email)]);
  }

  return (
    <div dir="rtl">
      <AdminHeader />
      <main className="mx-auto max-w-[1100px] px-4 py-6">
        <AdminPageHeader
          title="חשבונות דמו"
          description="חשבונות מבודדים עם כל המודולים. שליחה, חיוב ושיחות אמיתיות נשארים מדומים."
        />
        {error ? (
          <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-900">
            {error}
          </p>
        ) : null}
        {issued.length ? (
          <section className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
            <p className="font-bold">הסיסמאות מוצגות פעם אחת. שמרו אותן עכשיו.</p>
            {issued.map((login) => (
              <p key={login.email} className="mt-2">
                {login.role}: {login.email} / {login.password}
              </p>
            ))}
          </section>
        ) : null}
        <div className="mb-6 flex flex-wrap gap-3">
          <button
            type="button"
            className="biz-btn biz-btn-primary"
            disabled={Boolean(busy)}
            onClick={async () => {
              setBusy("sales");
              setError("");
              try {
                const { data } = await API.post("/admin/demo-accounts/sales-pair", {
                  language: "he",
                });
                remember(data?.business);
                remember(data?.partner);
                await refresh();
              } catch (err: any) {
                setError(err?.response?.data?.error || err.message);
              } finally {
                setBusy("");
              }
            }}
          >
            {busy === "sales" ? "מכין חשבונות..." : "יצירת חשבון עסקי וחשבון Partner"}
          </button>
        </div>
        <form
          className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_1fr_auto]"
          onSubmit={async (event) => {
            event.preventDefault();
            setBusy("create");
            setError("");
            try {
              const { data } = await API.post("/admin/demo-accounts", {
                kind: "business",
                name,
                email,
                language: "he",
              });
              remember(data?.account);
              setEmail("");
              await refresh();
            } catch (err: any) {
              setError(err?.response?.data?.error || err.message);
            } finally {
              setBusy("");
            }
          }}
        >
          <input
            className="rounded-xl border border-slate-200 px-3 py-2"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="שם העסק"
          />
          <input
            className="rounded-xl border border-slate-200 px-3 py-2"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="אימייל להתחברות"
            type="email"
            required
          />
          <button className="biz-btn biz-btn-secondary" type="submit" disabled={Boolean(busy)}>
            חשבון דמו נוסף
          </button>
        </form>
        <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {items.map((row) => (
            <li key={row.userId} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-bold">{row.name || row.email}</p>
                <p className="text-sm text-slate-600">
                  {row.email} · {row.role}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="biz-btn biz-btn-secondary"
                  onClick={async () => {
                    setBusy(row.userId);
                    setError("");
                    try {
                      const { data } = await API.post(`/admin/demo-accounts/${row.userId}/reset`);
                      remember(data?.account);
                      await refresh();
                    } catch (err: any) {
                      setError(err?.response?.data?.error || err.message);
                    } finally {
                      setBusy("");
                    }
                  }}
                >
                  איפוס
                </button>
                <button
                  type="button"
                  className="biz-btn biz-btn-secondary"
                  onClick={async () => {
                    if (!window.confirm(`למחוק את ${row.email}?`)) return;
                    setBusy(row.userId);
                    setError("");
                    try {
                      await API.delete(`/admin/demo-accounts/${row.userId}`);
                      await refresh();
                    } catch (err: any) {
                      setError(err?.response?.data?.error || err.message);
                    } finally {
                      setBusy("");
                    }
                  }}
                >
                  מחיקה
                </button>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
