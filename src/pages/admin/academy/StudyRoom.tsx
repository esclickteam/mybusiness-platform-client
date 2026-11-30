import { useEffect, useRef, useState } from "react";
import API from "../../../api";
import CodeLab from "./CodeLab";
import { academyCopy, type AcademyLocale } from "./academyCopy";

type CourseCard = { slug: string; title: string; family: string; style: string; partial: boolean };
type SyllabusItem = {
  slug: string;
  title: string;
  objective: string;
  available: boolean;
  requiresVideo: boolean;
  progress: { status?: string } | null;
};
type CourseDetail = {
  title: string;
  summary: string;
  family: string;
  prerequisites: Array<{ slug: string; title: string }>;
  syllabus: SyllabusItem[];
};
type LessonPayload = {
  lesson: {
    title: string;
    kind: string;
    runner?: string;
    blocks: Array<{ type: string; text?: string; code?: string; calculator?: string }>;
    tokens: Array<{ text: string; body?: Record<string, string> }>;
    video: { storageKey?: string; captionsKey?: string; durationSeconds?: number; naturalVoice?: boolean; chapters?: Array<{ title: string; start: number }> } | null;
  };
  exercise: { prompt: string } | null;
  assessment: { questions: Array<{ prompt: string; choices: string[] }> } | null;
};

const modes = [
  ["ai-tools", "AI"],
  ["vibe", "Vibe"],
  ["coding", "Code"],
  ["business", "Business"],
] as const;

function UnitMargin() {
  const [cost, setCost] = useState("");
  const [price, setPrice] = useState("");
  const [margin, setMargin] = useState("");
  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      API.post("/academy/learn/calculators/unit-margin", { cost: Number(cost), price: Number(price) })
        .then((response) => setMargin(String(response.data.margin)))
        .catch(() => setMargin(""));
    }}>
      <label className="academy-field">cost<input dir="ltr" value={cost} onChange={(event) => setCost(event.target.value)} /></label>
      <label className="academy-field">price<input dir="ltr" value={price} onChange={(event) => setPrice(event.target.value)} /></label>
      <button className="academy-primary" type="submit">margin</button>
      {margin ? <p>{margin}</p> : null}
    </form>
  );
}

export default function StudyRoom({ copy, locale }: { copy: (typeof academyCopy)["he"]; locale: AcademyLocale }) {
  const [courses, setCourses] = useState<CourseCard[]>([]);
  const [courseSlug, setCourseSlug] = useState("");
  const [detail, setDetail] = useState<CourseDetail | null>(null);
  const [lessonSlug, setLessonSlug] = useState("");
  const [lesson, setLesson] = useState<LessonPayload | null>(null);
  const [code, setCode] = useState("");
  const [files, setFiles] = useState<Array<{ name: string; value: string }>>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [term, setTerm] = useState("");
  const [question, setQuestion] = useState("");
  const [mentor, setMentor] = useState("");
  const [mode, setMode] = useState<(typeof modes)[number][0]>("coding");
  const [achievements, setAchievements] = useState({ completedLessons: 0, passedExercises: 0, passedQuizzes: 0 });
  const [error, setError] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [captionUrl, setCaptionUrl] = useState("");
  const [plan, setPlan] = useState<Array<{ courseSlug: string; slug: string; title: string }>>([]);
  const [level, setLevel] = useState("beginner");
  const [seed, setSeed] = useState<Array<{ name: string; value: string }> | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let cancelled = false;
    API.get("/academy/learn/courses", { params: { locale } })
      .then((response) => { if (!cancelled) setCourses(response.data.courses || []); })
      .catch((reason) => { if (!cancelled) setError(reason?.response?.data?.code || "academy_request_failed"); });
    API.get("/academy/learn/achievements")
      .then((response) => { if (!cancelled) setAchievements(response.data); })
      .catch(() => undefined);
    API.get("/academy/learn/continue")
      .then((response) => {
        const next = response.data.progress?.find((item: { status?: string; lessonKey?: string }) => item.status !== "completed");
        if (!cancelled && next?.lessonKey) {
          const [slug, lesson] = String(next.lessonKey).split(":");
          setCourseSlug(slug);
          setLessonSlug(lesson);
        }
      })
      .catch(() => undefined);
    API.get("/academy/learn/plan", { params: { locale } })
      .then((response) => {
        if (cancelled) return;
        setPlan(response.data.items || []);
        setLevel(response.data.level || "beginner");
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [locale]);

  useEffect(() => {
    if (!courseSlug) return undefined;
    let cancelled = false;
    API.get(`/academy/learn/courses/${courseSlug}`, { params: { locale } })
      .then((response) => { if (!cancelled) setDetail(response.data.course); })
      .catch((reason) => { if (!cancelled) setError(reason?.response?.data?.code || "academy_request_failed"); });
    return () => { cancelled = true; };
  }, [courseSlug, locale]);

  useEffect(() => {
    if (!courseSlug || !lessonSlug) return undefined;
    let cancelled = false;
    API.get(`/academy/learn/lessons/${courseSlug}/${lessonSlug}`, { params: { locale } })
      .then((response) => {
        if (cancelled) return;
        setLesson(response.data);
        setAnswers((response.data.assessment?.questions || []).map(() => ""));
        setFeedback("");
        setMentor("");
        setSeed(null);
        if (response.data.lesson?.kind === "lab") {
          API.get(`/academy/learn/code/${courseSlug}/${lessonSlug}`, { params: { locale } })
            .then((saved) => { if (!cancelled) setSeed(saved.data.versions?.[0]?.files || null); })
            .catch(() => undefined);
        }
      })
      .catch((reason) => { if (!cancelled) setError(reason?.response?.data?.code || "academy_request_failed"); });
    return () => { cancelled = true; };
  }, [courseSlug, lessonSlug, locale]);

  useEffect(() => {
    const storageKey = lesson?.lesson.video?.storageKey;
    const captionsKey = lesson?.lesson.video?.captionsKey;
    let videoObject = "";
    let captionObject = "";
    let cancelled = false;
    if (storageKey) {
      API.get(`/academy/learn/media/${storageKey}`, { responseType: "blob" }).then((response) => {
        if (cancelled) return;
        videoObject = URL.createObjectURL(response.data);
        setVideoUrl(videoObject);
      }).catch(() => { if (!cancelled) setVideoUrl(""); });
    }
    if (captionsKey) {
      API.get(`/academy/learn/media/${captionsKey}`, { responseType: "blob" }).then((response) => {
        if (cancelled) return;
        captionObject = URL.createObjectURL(response.data);
        setCaptionUrl(captionObject);
      }).catch(() => { if (!cancelled) setCaptionUrl(""); });
    }
    return () => {
      cancelled = true;
      if (videoObject) URL.revokeObjectURL(videoObject);
      if (captionObject) URL.revokeObjectURL(captionObject);
    };
  }, [lesson]);

  async function grade() {
    const response = await API.post(`/academy/learn/lessons/${courseSlug}/${lessonSlug}/grade`, { locale, code });
    setFeedback(response.data.passed ? copy.passed : copy.failed);
  }

  async function quiz() {
    const response = await API.post(`/academy/learn/lessons/${courseSlug}/${lessonSlug}/quiz`, { locale, answers });
    setFeedback(`${response.data.score}. ${response.data.passed ? copy.passed : copy.failed}`);
  }

  async function saveCode() {
    const response = await API.post(`/academy/learn/code/${courseSlug}/${lessonSlug}`, { locale, files });
    setFeedback(`${response.data.version}`);
  }

  async function complete() {
    try {
      await API.post(`/academy/learn/lessons/${courseSlug}/${lessonSlug}/complete`, { locale });
      setFeedback(copy.saved);
      const response = await API.get("/academy/learn/achievements");
      setAchievements(response.data);
    } catch (reason: unknown) {
      const code = (reason as { response?: { data?: { code?: string } } })?.response?.data?.code;
      setError(code || "academy_request_failed");
    }
  }

  async function ask() {
    setMentor("");
    try {
      const response = await API.post("/academy/learn/mentor", {
        locale,
        mode,
        courseSlug,
        lessonSlug,
        message: question,
      });
      setMentor(response.data.text || "");
    } catch (reason: unknown) {
      const code = (reason as { response?: { data?: { code?: string } } })?.response?.data?.code;
      setMentor(code || "academy_request_failed");
    }
  }

  async function reset() {
    await API.post("/academy/learn/reset");
    setLesson(null);
    setFeedback("");
    setAchievements({ completedLessons: 0, passedExercises: 0, passedQuizzes: 0 });
  }

  const video = lesson?.lesson.video?.storageKey ? videoUrl : "";
  const captions = lesson?.lesson.video?.captionsKey ? captionUrl : "";

  return (
    <section className={`academy-study academy-family-${detail?.family || "shared"}`}>
      {error ? <p className="academy-error" role="alert">{error}</p> : null}
      <aside className="academy-panel">
        <p>{copy.achievements}: {achievements.completedLessons} / {achievements.passedQuizzes} / {achievements.passedExercises}</p>
        <p>{copy.plan}</p>
        <label className="academy-field">{copy.level}
          <select value={level} onChange={(event) => {
            const next = event.target.value;
            setLevel(next);
            API.post("/academy/learn/level", { level: next }).then(() => API.get("/academy/learn/plan", { params: { locale } })).then((response) => setPlan(response.data.items || [])).catch(() => undefined);
          }}>
            <option value="beginner">beginner</option>
            <option value="practice">practice</option>
            <option value="advanced">advanced</option>
          </select>
        </label>
        {plan.map((item) => (
          <button key={`${item.courseSlug}:${item.slug}`} type="button" onClick={() => { setCourseSlug(item.courseSlug); setLessonSlug(item.slug); }}>{item.title}</button>
        ))}
        {courses.map((course) => (
          <button key={course.slug} type="button" className={`academy-course academy-style-${course.style}`} onClick={() => { setCourseSlug(course.slug); setLesson(null); setLessonSlug(""); }}>
            {course.title}
          </button>
        ))}
        <button type="button" onClick={reset}>{copy.reset}</button>
      </aside>
      <div className="academy-panel">
        {detail ? (
          <>
            <h2>{detail.title}</h2>
            <p>{detail.summary}</p>
            <p>{copy.prerequisites}: {detail.prerequisites.length ? detail.prerequisites.map((item) => item.title).join(", ") : "—"}</p>
            <ol className="academy-syllabus">
              {detail.syllabus.map((item) => (
                <li key={item.slug}>
                  <button type="button" disabled={!item.available} onClick={() => setLessonSlug(item.slug)}>{item.title}</button>
                  <span>{item.available ? item.objective : copy.planned}</span>
                </li>
              ))}
            </ol>
          </>
        ) : <p>{copy.study}</p>}
        {lesson ? (
          <article>
            <h3>{lesson.lesson.title}</h3>
            {video ? (
              <>
                <video ref={videoRef} className="academy-video" controls src={video}>
                  {captions ? <track kind="captions" srcLang={locale} src={captions} default /> : null}
                </video>
                <p>{copy.localVoice}</p>
              </>
            ) : <p>{copy.noVideo}</p>}
            {lesson.lesson.blocks.map((block, index) => (
              block.type === "code"
                ? <pre key={index} className="academy-code">{block.code}</pre>
                : block.type === "calculator"
                  ? <UnitMargin key={index} />
                  : <p key={index}>{block.text}</p>
            ))}
            <div className="academy-tokens">
              {lesson.lesson.tokens.map((token) => (
                <button key={token.text} type="button" className="academy-token" onClick={() => setTerm(token.body?.[locale] || token.body?.en || "")}>{token.text}</button>
              ))}
            </div>
            {term ? <p>{term}</p> : null}
            {lesson.lesson.video?.chapters?.length ? (
              <ol>
                {lesson.lesson.video.chapters.map((chapter) => (
                  <li key={`${chapter.title}-${chapter.start}`}>
                    <button type="button" onClick={() => { if (videoRef.current) videoRef.current.currentTime = chapter.start; }}>{copy.follow}: {chapter.title}</button>
                  </li>
                ))}
              </ol>
            ) : null}
            {lesson.lesson.kind === "lab" ? <CodeLab key={`${lesson.lesson.runner || "javascript"}:${seed ? seed.map((file) => file.name).join("|") : "starter"}`} onCode={setCode} onFiles={setFiles} seed={seed} runner={lesson.lesson.runner || "javascript"} /> : null}
            {lesson.exercise ? (
              <label className="academy-field">{lesson.exercise.prompt}
                <textarea dir="ltr" value={code} onChange={(event) => setCode(event.target.value)} rows={3} />
              </label>
            ) : null}
            {lesson.assessment?.questions.map((item, index) => (
              <fieldset key={item.prompt}>
                <legend>{item.prompt}</legend>
                {item.choices.map((choice, choiceIndex) => (
                  <label key={choice}>
                    <input type="radio" name={`q-${index}`} checked={answers[index] === String(choiceIndex)} onChange={() => setAnswers((prev) => prev.map((value, itemIndex) => itemIndex === index ? String(choiceIndex) : value))} />
                    {choice}
                  </label>
                ))}
              </fieldset>
            ))}
            <div className="academy-actions">
              {lesson.lesson.kind === "lab" ? <button type="button" onClick={saveCode}>{copy.saved}</button> : null}
              {lesson.exercise ? <button className="academy-primary" type="button" onClick={grade}>{copy.check}</button> : null}
              {lesson.assessment ? <button className="academy-primary" type="button" onClick={quiz}>{copy.quiz}</button> : null}
              <button type="button" onClick={complete}>{copy.next}</button>
            </div>
            {feedback ? <p>{feedback}</p> : null}
            <form onSubmit={(event) => { event.preventDefault(); void ask(); }}>
              <p>{copy.noMentor}</p>
              <div className="academy-actions">
                {modes.map(([value, label]) => (
                  <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}>{label}</button>
                ))}
              </div>
              <label className="academy-field">{copy.ask}
                <textarea value={question} onChange={(event) => setQuestion(event.target.value)} rows={3} />
              </label>
              <button className="academy-primary" type="submit">{copy.ask}</button>
              {mentor ? <p className="academy-note">{mentor}</p> : null}
            </form>
          </article>
        ) : null}
      </div>
    </section>
  );
}
