import { useEffect, useState, type FormEvent } from "react";
import { Helmet } from "react-helmet-async";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import API from "../../../api";
import { academyCopy, ACADEMY_LOCALES, type AcademyLocale } from "./academyCopy";
import StudyRoom from "./StudyRoom";
import "./academy.css";

type Overview = {
  closed: boolean;
  flags: Record<string, boolean>;
  counts: { domains: number; courses: number; writtenLessons: number; publishedLessons: number; videos: number };
  pricing: { status: string };
  readinessPercent: number;
};

type CourseRow = {
  slug: string;
  domainSlug?: string;
  titles: Record<string, string>;
  family: string;
  style: string;
  syllabusCount: number;
  publishedCount: number;
  availability: Record<string, string>;
  syllabus: Array<{ slug: string; titles: Record<string, string>; minutes?: number }>;
  sellable: boolean;
  priceAmountMinor: number | null;
};

const STUDY_AREAS: Array<{ id: string; he: string; en: string; domains: string[] }> = [
  { id: "ai", he: "לימודי AI וכלי AI", en: "AI and AI tools", domains: ["ai-foundations", "ai-tools", "prompt-engineering", "ai-content", "ai-images", "ai-video", "ai-audio", "research", "machine-learning", "model-systems"] },
  { id: "vibe", he: "Vibe Coding", en: "Vibe Coding", domains: ["vibe-coding"] },
  { id: "code", he: "לימודי כתיבת קוד", en: "Writing code", domains: ["foundations", "professional-code", "frontend", "what-code-is"] },
  { id: "systems", he: "פיתוח מערכות", en: "Building systems", domains: ["backend", "fullstack", "databases", "design"] },
  { id: "infra", he: "תשתיות, אוטומציות ואינטגרציות", en: "Infrastructure, automation, and integrations", domains: ["cloud", "integrations", "agents", "security"] },
  { id: "bizuply", he: "Bizuply Masterclass", en: "Bizuply Masterclass", domains: ["bizuply"] },
  { id: "business", he: "הקמת עסקים דיגיטליים", en: "Digital business", domains: ["business", "saas", "growth"] },
  { id: "sales", he: "שיווק ומכירות", en: "Marketing and sales", domains: ["marketing", "sales"] },
];

function areaFor(domainSlug: string) {
  return STUDY_AREAS.find((area) => area.domains.includes(domainSlug)) || { id: "other", he: "תחומים נוספים", en: "Other areas", domains: [] };
}

function accessMessage(code: string, hebrew: boolean) {
  if (code === "academy_not_allowlisted") {
    return hebrew
      ? "החשבון הוא אדמין, אבל יש לו רשימת הרשאות מפורשת בלי academy.owner. בעל מערכת ותיק, בלי רשימת הרשאות, נכנס. admin.super לבדו לא פותח את האקדמיה."
      : "This admin has an explicit permission list without academy.owner. A legacy system owner, with no permission list, can enter. admin.super alone does not open the academy.";
  }
  if (code === "academy_database_unconfigured" || code === "academy_database_refused") {
    return hebrew
      ? "מסד bizuply_academy לא נפתח על ה-Cluster הקיים. לא נפתח Cluster חדש."
      : "The bizuply_academy database did not open on the existing cluster. No new cluster was created.";
  }
  return code;
}

type LessonPayload = {
  lesson: {
    title: string;
    blocks: Array<{ type: string; text?: string; code?: string }>;
    tokens: Array<{ text: string; body?: Record<string, string> }>;
    requiresVideo: boolean;
    video: { storageKey?: string } | null;
  };
  exercise: { prompt: string } | null;
  assessment: { questions: Array<{ prompt: string; choices: string[] }> } | null;
  progress: { status?: string; exercisePassed?: boolean; quizPassed?: boolean } | null;
};

const emptyOverview: Overview = {
  closed: true,
  flags: { publicMarketing: false, publicRegistration: false, publicCheckout: false, publicIndexing: false, studentPortal: false, mentor: false },
  counts: { domains: 0, courses: 0, writtenLessons: 0, publishedLessons: 0, videos: 0 },
  pricing: { status: "unset" },
  readinessPercent: 0,
};

export default function AcademyWorkspace({ fixture = false }: { fixture?: boolean }) {
  const [locale, setLocale] = useState<AcademyLocale>("he");
  const location = useLocation();
  const copy = academyCopy[locale];
  const base = fixture ? "/dev/academy-preview" : "/admin/academy";
  const section = location.pathname.startsWith(base)
    ? location.pathname.slice(base.length).replace(/^\//, "").split("/")[0]
    : "";
  let panel = <OverviewPanel copy={copy} locale={locale} fixture={fixture} />;
  if (!section && !fixture) panel = <StudyRoom key={locale} copy={copy} locale={locale} />;
  if (section === "library") panel = <LibraryPanel copy={copy} locale={locale} fixture={fixture} />;
  if (section === "studio") panel = <StudioPanel copy={copy} locale={locale} fixture={fixture} />;
  if (section === "readiness") panel = <ReadinessPanel copy={copy} locale={locale} fixture={fixture} />;
  if (section === "study") {
    panel = fixture
      ? (import.meta.env.PROD ? null : <StudyPanel key={locale} copy={copy} locale={locale} fixture={fixture} />)
      : <StudyRoom key={locale} copy={copy} locale={locale} />;
  }
  return (
    <div className="academy-app" dir={copy.dir} lang={locale} data-robots="noindex">
      <Helmet>
        <title>Bizuply Academy</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <header className="academy-top">
        <div>
          <p className="academy-kicker">Learn. Code. Build. Launch.</p>
          <h1>{copy.title}</h1>
        </div>
        <p className="academy-closed">{copy.closed}</p>
      </header>
      <nav className="academy-nav" aria-label="Academy">
        <NavLink to={fixture ? "/dev/academy-preview" : "/admin/academy"} end>{copy.overview}</NavLink>
        <NavLink to={fixture ? "/dev/academy-preview/library" : "/admin/academy/library"}>{copy.library}</NavLink>
        <NavLink to={fixture ? "/dev/academy-preview/studio" : "/admin/academy/studio"}>{copy.studio}</NavLink>
        <NavLink to={fixture ? "/dev/academy-preview/readiness" : "/admin/academy/readiness"}>{copy.readiness}</NavLink>
        <NavLink to={fixture ? "/dev/academy-preview/study" : "/admin/academy/study"}>{copy.study}</NavLink>
        {ACADEMY_LOCALES.map((code) => (
          <button key={code} type="button" aria-pressed={locale === code} onClick={() => setLocale(code)}>
            {code === "he" ? "עברית" : code === "en" ? "English" : code === "es" ? "Español" : code === "pt-BR" ? "Português" : "العربية"}
          </button>
        ))}
      </nav>
      {panel}
    </div>
  );
}

function OverviewPanel({ copy, locale, fixture }: { copy: (typeof academyCopy)["he"]; locale: AcademyLocale; fixture: boolean }) {
  const [data, setData] = useState<Overview>(fixture ? { ...emptyOverview, counts: { domains: 20, courses: 22, writtenLessons: 4, publishedLessons: 4, videos: 0 }, readinessPercent: 3 } : emptyOverview);
  const [error, setError] = useState("");
  useEffect(() => {
    if (fixture) return undefined;
    let cancelled = false;
    API.get("/academy/admin/overview")
      .then((response) => {
        if (!cancelled) setData(response.data);
      })
      .catch((reason) => {
        if (!cancelled) setError(reason?.response?.data?.code || "academy_request_failed");
      });
    return () => {
      cancelled = true;
    };
  }, [fixture]);
  return (
    <section>
      <p>{copy.publicOff}</p>
      {error ? <p className="academy-error" role="alert">{accessMessage(error, copy.dir === "rtl")}</p> : null}
      <div className="academy-stats">
        <div><strong>{data.counts?.domains ?? 0}</strong><span>{copy.library}</span></div>
        <div><strong>{data.counts?.courses ?? 0}</strong><span>{locale === "he" ? "קורסים" : "Courses"}</span></div>
        <div><strong>{data.counts?.publishedLessons ?? 0}</strong><span>{locale === "he" ? "שיעורים מפורסמים" : "Published lessons"}</span></div>
        <div><strong>{data.readinessPercent}%</strong><span>{copy.readiness}</span></div>
      </div>
      <div className="academy-panel">
        <p>{copy.prices}: {copy.pricesUnset}</p>
        <p>{copy.noMentor}</p>
        <p>{copy.noVideo}</p>
        <p><NavLink to={fixture ? "/dev/academy-preview/study" : "/admin/academy/study"}>{copy.study}</NavLink></p>
        <p>videos: {data.counts?.videos ?? 0}. publicMarketing: {String(data.flags?.publicMarketing)}</p>
      </div>
    </section>
  );
}

function LibraryPanel({ copy, locale, fixture }: { copy: (typeof academyCopy)["he"]; locale: AcademyLocale; fixture: boolean }) {
  const fixtureRows: CourseRow[] = [{
    slug: "what-code-is",
    titles: { he: "מהו קוד", en: "What code is" },
    family: "shared",
    style: "live-coding",
    syllabusCount: 6,
    publishedCount: 2,
    availability: { he: "study", en: "study", es: "missing", "pt-BR": "missing", ar: "missing" },
    syllabus: [{ slug: "files", titles: { he: "קובץ, תיקייה וסיומת", en: "Files, folders, and extensions" } }],
    sellable: false,
    priceAmountMinor: null,
  }];
  const [courses, setCourses] = useState<CourseRow[]>(fixture ? fixtureRows : []);
  const [error, setError] = useState("");
  useEffect(() => {
    if (fixture) return undefined;
    let cancelled = false;
    API.get("/academy/admin/library")
      .then((response) => {
        if (!cancelled) setCourses(response.data.courses || []);
      })
      .catch((reason) => {
        if (!cancelled) setError(reason?.response?.data?.code || "academy_request_failed");
      });
    return () => {
      cancelled = true;
    };
  }, [fixture]);
  const grouped = new Map<string, { title: string; rows: CourseRow[] }>();
  for (const course of courses) {
    const area = areaFor(course.domainSlug || "");
    const current = grouped.get(area.id) || { title: copy.dir === "rtl" ? area.he : area.en, rows: [] };
    current.rows.push(course);
    grouped.set(area.id, current);
  }
  return (
    <section>
      {error ? <p className="academy-error" role="alert">{accessMessage(error, copy.dir === "rtl")}</p> : null}
      {[...grouped.values()].map((group) => (
        <section key={group.title} className="academy-panel">
          <h2>{group.title}</h2>
          <table className="academy-table">
            <thead>
              <tr>
                <th>{copy.library}</th>
                <th>{copy.readiness}</th>
                <th>{locale === "he" ? "דקות בסילבוס" : "Syllabus minutes"}</th>
              </tr>
            </thead>
            <tbody>
              {group.rows.map((course) => {
                const minutes = (course.syllabus || []).reduce((sum, item) => sum + Number(item.minutes || 0), 0);
                return (
                  <tr key={course.slug}>
                    <td>
                      <NavLink to={fixture ? `/dev/academy-preview/study` : `/admin/academy/study`}>{course.titles[locale] || course.titles.he || course.titles.en || course.slug}</NavLink>
                      <div>{course.publishedCount}/{course.syllabusCount} · {course.family}</div>
                    </td>
                    <td>{course.availability[locale] === "study" ? copy.partial : copy.planned}</td>
                    <td>{minutes || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ))}
    </section>
  );
}

function StudioPanel({ copy, locale, fixture }: { copy: (typeof academyCopy)["he"]; locale: AcademyLocale; fixture: boolean }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function save(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (fixture) {
      setMessage(copy.draft);
      return;
    }
    try {
      await API.post("/academy/admin/studio/lessons", {
        courseSlug: "what-code-is",
        locale,
        aiAssisted: false,
        title,
        blocks: [{ type: "markdown", text: body }],
      });
      setMessage(copy.draft);
    } catch (reason: unknown) {
      const code = (reason as { response?: { data?: { code?: string } } })?.response?.data?.code;
      setError(code || "academy_request_failed");
    }
  }
  return (
    <form className="academy-panel" onSubmit={save}>
      <h2>{copy.studio}</h2>
      <label className="academy-field">{copy.library}
        <input value={title} onChange={(event) => setTitle(event.target.value)} required minLength={4} />
      </label>
      <label className="academy-field">
        <textarea value={body} onChange={(event) => setBody(event.target.value)} required minLength={40} rows={6} />
      </label>
      <div className="academy-actions">
        <button className="academy-primary" type="submit">{copy.studio}</button>
        <button type="button" onClick={async () => {
          if (fixture) {
            setMessage(copy.draft);
            return;
          }
          try {
            const response = await API.post("/academy/admin/studio/jobs", {
              scope: "lesson",
              courseSlug: "what-ai-is",
              locale,
              topic: title,
              useModel: false,
            });
            setMessage(`${copy.draft} ${response.data.job.generator}`);
          } catch (reason: unknown) {
            const code = (reason as { response?: { data?: { code?: string } } })?.response?.data?.code;
            setError(code || "academy_request_failed");
          }
        }}>{copy.studio}</button>
      </div>
      {message ? <p>{message}</p> : null}
      {error ? <p className="academy-error" role="alert">{error}</p> : null}
    </form>
  );
}

const COURSE_STATUS: Record<string, Record<string, string>> = {
  he: { complete: "הושלם", in_progress: "בפיתוח", not_started: "חסר" },
  en: { complete: "Complete", in_progress: "In progress", not_started: "Missing" },
  es: { complete: "Completo", in_progress: "En desarrollo", not_started: "Falta" },
  "pt-BR": { complete: "Concluído", in_progress: "Em desenvolvimento", not_started: "Falta" },
  ar: { complete: "مكتمل", in_progress: "قيد التطوير", not_started: "ناقص" },
};

function ReadinessPanel({ copy, locale, fixture }: { copy: (typeof academyCopy)["he"]; locale: AcademyLocale; fixture: boolean }) {
  const [percent, setPercent] = useState<number | null>(fixture ? 3 : null);
  const [note, setNote] = useState(fixture ? "a syllabus row without a published lesson counts as missing" : "");
  const [summary, setSummary] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (fixture) return;
    API.get("/academy/admin/readiness")
      .then((response) => {
        setPercent(response.data.percent);
        setNote(response.data.note || "");
        setSummary(response.data.summary || null);
      })
      .catch((reason) => setError(reason?.response?.data?.code || "academy_request_failed"));
  }, [fixture]);
  return (
    <section className="academy-panel">
      <h2>{copy.readiness}</h2>
      <p>{percent == null ? "…" : `${percent}%`}</p>
      <p>{note}</p>
      {summary ? (
        <ul className="academy-summary">
          {Object.entries(summary).filter(([key, value]) => key !== "courseReports" && typeof value !== "object").map(([key, value]) => (
            <li key={key}><strong>{key}</strong> {String(value)}</li>
          ))}
        </ul>
      ) : null}
      {Array.isArray(summary?.courseReports) ? (
        <table className="academy-table">
          <tbody>
            {(summary.courseReports as Array<{ slug: string; status: string; missing: string[] }>).map((course) => (
              <tr key={course.slug}>
                <td>{course.slug}</td>
                <td>{COURSE_STATUS[locale]?.[course.status] || course.status}</td>
                <td>{(course.missing || []).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      {error ? <p className="academy-error" role="alert">{error}</p> : null}
    </section>
  );
}

function StudyPanel({ copy, locale, fixture }: { copy: (typeof academyCopy)["he"]; locale: AcademyLocale; fixture: boolean }) {
  const navigate = useNavigate();
  const fixtureCourses = locale === "he" || locale === "en"
    ? [{ slug: "what-code-is", title: locale === "he" ? "מהו קוד" : "What code is", partial: true }]
    : [];
  const [remoteCourses, setRemoteCourses] = useState<Array<{ slug: string; title: string; partial: boolean }>>([]);
  const courses = fixture ? fixtureCourses : remoteCourses;
  const [lesson, setLesson] = useState<LessonPayload | null>(null);
  const [code, setCode] = useState("");
  const [feedback, setFeedback] = useState("");
  const [term, setTerm] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (fixture || (locale !== "he" && locale !== "en")) return undefined;
    let cancelled = false;
    API.get("/academy/learn/courses", { params: { locale } })
      .then((response) => {
        if (!cancelled) setRemoteCourses(response.data.courses || []);
      })
      .catch((reason) => {
        if (!cancelled) setError(reason?.response?.data?.code || "academy_request_failed");
      });
    return () => {
      cancelled = true;
    };
  }, [fixture, locale]);

  async function openLesson() {
    setError("");
    if (fixture) {
      setLesson({
        lesson: {
          title: locale === "he" ? "השורה הראשונה: const" : "The first line: const",
          blocks: [{ type: "code", code: 'const businessName = "Bizuply";' }],
          tokens: [{ text: "const", body: { he: "הצהרה על שם שלא נקשר מחדש.", en: "Declares a name that is not rebound." } }],
          requiresVideo: false,
          video: null,
        },
        exercise: { prompt: locale === "he" ? "כתבו שורת const." : "Write a const line." },
        assessment: null,
        progress: null,
      });
      return;
    }
    const response = await API.get("/academy/learn/lessons/what-code-is/const-line", { params: { locale } });
    setLesson(response.data);
  }

  async function grade() {
    if (fixture) {
      const passed = /const\s+businessName\s*=\s*["']Bizuply["']\s*;?/.test(code);
      setFeedback(passed ? copy.saved : copy.check);
      return;
    }
    const response = await API.post("/academy/learn/lessons/what-code-is/const-line/grade", { locale, code });
    setFeedback(response.data.feedback || "");
  }

  async function reset() {
    if (!fixture) await API.post("/academy/learn/reset");
    setLesson(null);
    setFeedback("");
    navigate(fixture ? "/dev/academy-preview/study" : "/admin/academy/study");
  }

  if (locale !== "he" && locale !== "en") {
    return <section className="academy-panel"><p>{copy.missingLanguage}</p></section>;
  }

  return (
    <section className="academy-grid">
      <aside className="academy-panel">
        {courses.map((course) => (
          <button key={course.slug} type="button" onClick={openLesson}>{course.title}</button>
        ))}
        <p>{courses[0]?.partial ? copy.partial : ""}</p>
        <button type="button" onClick={reset}>{copy.reset}</button>
      </aside>
      <article className="academy-panel">
        {error ? <p className="academy-error" role="alert">{error}</p> : null}
        {!lesson ? <p>{copy.study}</p> : null}
        {lesson ? (
          <>
            <h2>{lesson.lesson.title}</h2>
            {lesson.lesson.blocks.map((block, index) => (
              block.type === "code"
                ? <pre key={index} className="academy-code">{block.code}</pre>
                : <p key={index} className={block.type === "callout" ? "academy-note" : undefined}>{block.text}</p>
            ))}
            <div className="academy-tokens">
              {lesson.lesson.tokens.map((token) => (
                <button key={token.text} type="button" className="academy-token" onClick={() => setTerm(token.body?.[locale] || token.body?.en || "")}>{token.text}</button>
              ))}
            </div>
            {term ? <p>{term}</p> : null}
            <p>{lesson.lesson.requiresVideo || lesson.lesson.video?.storageKey ? "" : copy.noVideo}</p>
            <p>{copy.noMentor}</p>
            {lesson.exercise ? (
              <label className="academy-field">{lesson.exercise.prompt}
                <textarea dir="ltr" value={code} onChange={(event) => setCode(event.target.value)} rows={3} />
              </label>
            ) : null}
            <div className="academy-actions">
              <button className="academy-primary" type="button" onClick={grade}>{copy.check}</button>
            </div>
            {feedback ? <p>{feedback}</p> : null}
            {lesson.progress?.status === "completed" ? <p>{copy.saved}</p> : null}
          </>
        ) : null}
      </article>
    </section>
  );
}
