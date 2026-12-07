import { useEffect, useState, type FormEvent } from "react";
import { PageHeader } from "../components/PageHeader";
import type { Role } from "../types";

type TabId = "chat" | "plan" | "quiz" | "draft" | "insights";
type Message = { from: "student" | "assistant"; text: string; sources?: string[] };
type Conversation = { id: string; title: string; messages: Message[]; updatedAt: string };
type Quiz = { topic: string; questions: string[] };
type Draft = { subject: string; topic: string; questions: string[] };
const icon = (name: string) => <span className="ms" aria-hidden="true">{name}</span>;

function SourcePanel({ files, onFiles }: { files: File[]; onFiles: (files: File[]) => void }) {
  return <section className="card source-panel">
    <div className="section-heading"><div><h2>{icon("library_books")} مصادر المقرر</h2><p className="muted">الملفات اللي هتعتمد عليها تجربة المساعد</p></div><span className="source-count">{files.length}</span></div>
    <label className="source-drop"><input type="file" accept=".pdf,.doc,.docx,.txt,.md" multiple onChange={(event) => onFiles([...files, ...Array.from(event.target.files || [])])} /><span className="source-drop-icon">{icon("cloud_upload")}</span><b>ارفع كتاب أو مذكرة</b><small>PDF · DOCX · TXT · عرض محلي فقط</small></label>
    {files.length > 0 ? <div className="source-list">{files.map((file, index) => <div className="source-file" key={file.name + index}><span className="source-file-icon">{icon("description")}</span><span className="source-file-copy"><b>{file.name}</b><small>{(file.size / 1024).toFixed(0)} KB · ملف معاينة</small></span><button className="icon-button" aria-label={"إزالة " + file.name} onClick={() => onFiles(files.filter((_, fileIndex) => fileIndex !== index))}>{icon("close")}</button></div>)}</div> : <div className="source-empty">مفيش مصادر مضافة لسه.</div>}
    <div className="helper-note">{icon("info")} بعد الربط، الملفات هتترفع وتتعمل لها فهرسة عشان تظهر كمصادر داخل الإجابات.</div>
  </section>;
}

function readChatHistory(key: string): Conversation[] {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return [];
    const parsed = JSON.parse(saved) as Conversation[];
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.id === "string" && Array.isArray(item.messages)) : [];
  } catch {
    return [];
  }
}

function ChatTab({ role, userId, files }: { role: Role; userId: string; files: File[] }) {
  const student = role === "student";
  const storageKey = `educore.ai.chats.${userId}.${role}`;
  const [conversations, setConversations] = useState<Conversation[]>(() => readChatHistory(storageKey));
  const [activeId, setActiveId] = useState(() => readChatHistory(storageKey)[0]?.id || crypto.randomUUID());
  const [text, setText] = useState("");
  const activeConversation = conversations.find((conversation) => conversation.id === activeId);
  const messages = activeConversation?.messages || [];
  const prompts = student ? ["لخّص لي درس من المذكرة", "اشرح الفكرة خطوة بخطوة", "اسألني سؤال مراجعة"] : ["اقترح طريقة لشرح الدرس", "لخّص أهم مفاهيم الوحدة", "اقترح نشاطًا للطلاب"];
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(conversations)); } catch { /* local history is optional when browser storage is unavailable */ }
  }, [storageKey, conversations]);

  const startNewChat = () => {
    setActiveId(crypto.randomUUID());
    setText("");
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    const question = text.trim();
    const newMessages: Message[] = [{ from: "student", text: question }, {
      from: "assistant",
      text: files.length ? "هنا هتظهر إجابة EduCore AI اعتمادًا على محتوى المذكرة، مع المراجع ورقم الصفحة." : "ارفع مصدرًا دراسيًا أو اختاره بعد ربط خدمة EduCore AI عشان تكون الإجابة مرتبطة بالمقرر.",
      sources: files.length ? [files[0].name, "صفحة من المصدر"] : [],
    }];
    const questionTitle = question.length > 44 ? `${question.slice(0, 44)}…` : question;
    setConversations((current) => {
      const existing = current.find((conversation) => conversation.id === activeId);
      const updated: Conversation = existing
        ? { ...existing, messages: [...existing.messages, ...newMessages], updatedAt: new Date().toISOString() }
        : { id: activeId, title: questionTitle, messages: newMessages, updatedAt: new Date().toISOString() };
      return [updated, ...current.filter((conversation) => conversation.id !== activeId)];
    });
    setText("");
  };
  const formatChatTime = (value: string) => new Intl.DateTimeFormat("ar-EG", { hour: "numeric", minute: "2-digit" }).format(new Date(value));
  return <div className="chat-history-layout">
    <section className="card chat-workspace">
    <div className="chat-topline"><div><h2>{icon("forum")} {student ? "محادثة المذاكرة" : "مساعد المدرس"}</h2><p className="muted">محادثة تعليمية مبنية على مصادر المقرر</p></div>{activeConversation && <span className="status">{formatChatTime(activeConversation.updatedAt)}</span>}</div>
    <div className="chat-messages" aria-live="polite">
      {messages.length === 0 ? <div className="chat-welcome"><div className="welcome-glyph">{icon("auto_awesome")}</div><b>{student ? "خلّي مذاكرتك أوضح" : "مساعدك في إعداد المحتوى"}</b><p>{student ? "اسأل عن فكرة في المذكرة أو ابدأ بأحد الاقتراحات." : "اسأل عن شرح درس أو طريقة تبسيط مفهوم لطلابك."}</p><div className="prompt-list">{prompts.map((prompt) => <button key={prompt} className="button outline compact" onClick={() => setText(prompt)}>{prompt}</button>)}</div></div> : messages.map((message, index) => <article className={"chat-message " + message.from} key={index}><div className="message-avatar">{message.from === "student" ? "أنت" : icon("auto_awesome")}</div><div className="message-body"><div className="message-name">{message.from === "student" ? "أنت" : "EduCore AI"}</div><div className="message-bubble">{message.text}</div>{message.sources && message.sources.length > 0 && <div className="citation-row">{message.sources.map((source) => <span className="citation-chip" key={source}>{icon("menu_book")} {source}</span>)}</div>}</div></article>)}
    </div>
    <form className="chat-composer" onSubmit={send}><label className="sr-only" htmlFor="chat-prompt">اكتب سؤالك</label><input id="chat-prompt" className="input" value={text} onChange={(event) => setText(event.target.value)} placeholder={student ? "اسأل عن درس أو فكرة من المقرر…" : "اسأل عن شرح أو محتوى دراسي…"} /><button className="send-button" type="submit" aria-label="إرسال السؤال">{icon("arrow_upward")}</button></form>
    <div className="chat-disclaimer">{icon("info")} المحادثات محفوظة على هذا الجهاز؛ ربط سجل سحابي يحتاج خدمة المحادثات بالباك إند.</div>
    </section>
    <aside className="card chat-history-panel" aria-label="المحادثات السابقة">
      <div className="chat-history-heading"><div><h2>محادثاتك</h2><p className="muted">{conversations.length} محادثة محفوظة</p></div><button className="icon-button" type="button" aria-label="محادثة جديدة" title="محادثة جديدة" onClick={startNewChat}>{icon("add")}</button></div>
      {conversations.length === 0 ? <div className="chat-history-empty">{icon("forum")}<span>لسه مفيش محادثات محفوظة.</span><small>ابدأ محادثة جديدة وهتظهر هنا.</small></div> : <div className="chat-history-list">{conversations.map((conversation) => <button className={"chat-history-item" + (activeId === conversation.id ? " active" : "")} type="button" key={conversation.id} onClick={() => { setActiveId(conversation.id); setText(""); }}><span className="chat-history-item-icon ms" aria-hidden="true">forum</span><span className="chat-history-item-copy"><b>{conversation.title || "محادثة جديدة"}</b><small>{formatChatTime(conversation.updatedAt)}</small></span></button>)}</div>}
    </aside>
  </div>;
}

function StudyPlanTab() {
  const [topic, setTopic] = useState("");
  const [hours, setHours] = useState("4");
  const [created, setCreated] = useState(false);
  return <section className="card ai-tool-card"><div className="tool-heading"><span className="tool-glyph">{icon("calendar_month")}</span><div><h2>خطة مذاكرة شخصية</h2><p className="muted">وزّع وقتك على جلسات قصيرة للمراجعة والتطبيق.</p></div></div>
    <form className="stack-form" onSubmit={(event) => { event.preventDefault(); setCreated(true); }}>
      <label className="field-label">الموضوع الدراسي<input className="input" value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="مثال: الاتزان الكيميائي" required /></label>
      <label className="field-label">ساعات المذاكرة أسبوعيًا<input className="input" type="number" min="1" max="40" value={hours} onChange={(event) => setHours(event.target.value)} required /></label>
      <button className="button primary" type="submit">{icon("auto_awesome")} جهّز الخطة</button>
    </form>
    {created && <div className="generated-plan"><div className="generated-heading"><div><small>خطة معاينة</small><h3>مراجعة {topic}</h3></div><span className="status status-dark">{hours} ساعات / أسبوع</span></div>{[
      ["فهم الأساسيات", "اقرأ المذكرة وحدد الأفكار الرئيسية."],
      ["تطبيق ومراجعة", "حل أمثلة وأسئلة قصيرة على الموضوع."],
      ["تثبيت المعلومات", "راجع النقاط الصعبة واختبر فهمك."],
    ].map(([title, description], index) => <div className="plan-step" key={title}><span className="step-number">{index + 1}</span><div><b>{title}</b><p>{description}</p></div><span className="muted">جلسة {index + 1}</span></div>)}</div>}
    <div className="helper-note">{icon("tips_and_updates")} بعد الربط، الخطة هتتخصص حسب تقدم الطالب ومحتوى المقرر.</div>
  </section>;
}

function PracticeQuizTab() {
  const [topic, setTopic] = useState("");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [hint, setHint] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const createQuiz = (event: FormEvent) => {
    event.preventDefault();
    setQuiz({ topic, questions: ["الفكرة الأساسية في الدرس", "تطبيق الفكرة في مثال", "مقارنة بين مفهومين"] });
    setAnswers({});
    setHint(null);
    setSubmitted(false);
  };
  return <section className="card ai-tool-card"><div className="tool-heading"><span className="tool-glyph">{icon("quiz")}</span><div><h2>اختبر نفسك</h2><p className="muted">اختبار قصير من محتوى الدرس، مع تلميحات تساعدك تفكر.</p></div></div>
    <form className="quiz-create" onSubmit={createQuiz}><label className="field-label">موضوع الاختبار<input className="input" value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="اكتب موضوعًا من المقرر" required /></label><label className="field-label">عدد الأسئلة<select className="input"><option>٥ أسئلة</option><option>١٠ أسئلة</option><option>١٥ سؤالًا</option></select></label><button className="button primary" type="submit">{icon("auto_awesome")} أنشئ اختبارًا</button></form>
    {quiz && <div className="generated-quiz"><div className="generated-heading"><div><small>اختبار معاينة</small><h3>{quiz.topic}</h3></div><span className="status">٣ أسئلة</span></div>{quiz.questions.map((question, index) => <article className="quiz-question" key={question}><div className="question-label"><span>{String(index + 1).padStart(2, "0")}</span><b>سؤال عن {question}</b></div><div className="answer-options">{["اختيار أول", "اختيار ثانٍ", "اختيار ثالث", "اختيار رابع"].map((answer, answerIndex) => <button type="button" className={"answer-option" + (answers[index] === answerIndex ? " chosen" : "")} onClick={() => setAnswers({ ...answers, [index]: answerIndex })} key={answer}><span className="radio-mark" />{answer}</button>)}</div><button className="hint-button" type="button" onClick={() => setHint(hint === index ? null : index)}>{icon("lightbulb")} اطلب تلميحًا</button>{hint === index && <div className="hint-box">ابدأ بمراجعة التعريف والمثال المرتبط بالموضوع في المذكرة.</div>}</article>)}{submitted ? <div className="inline-notice">{icon("check_circle")} تم تسليم الاختبار التجريبي. هتظهر النتيجة التفصيلية بعد ربط خدمة الـAI.</div> : <button className="button primary" onClick={() => setSubmitted(true)}>{icon("task_alt")} سلّم الاختبار</button>}</div>}
    <div className="helper-note">{icon("verified_user")} التلميح يوجّه التفكير من غير ما يكشف الإجابة.</div>
  </section>;
}

function TeacherDraftTab({ subject }: { subject?: string }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const generate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const subject = String(form.get("subject"));
    const topic = String(form.get("topic"));
    const excerpt = String(form.get("excerpt") || "").trim();
    setDraft({ subject, topic, questions: ["فهم الفكرة الرئيسية", "تطبيق على مثال من الدرس", excerpt ? "سؤال من المقتطف المضاف" : "تحليل مفهوم مرتبط بالموضوع"] });
  };
  return <div className="teacher-ai-grid"><section className="card ai-tool-card"><div className="tool-heading"><span className="tool-glyph">{icon("edit_note")}</span><div><h2>{subject ? `امتحان مادة ${subject}` : "إنشاء مسودة امتحان"}</h2><p className="muted">{subject ? "المادة محددة حسب تخصص مساحتك المستقلة." : "حدد المادة والموضوع وأضف مقتطفًا للمساعدة في grounding."}</p></div></div>
    <form className="stack-form" onSubmit={generate}><div className="form-pair"><label className="field-label">المادة<input className="input" name="subject" defaultValue={subject} placeholder="مثال: الكيمياء" readOnly={Boolean(subject)} required /></label><label className="field-label">موضوع الامتحان<input className="input" name="topic" placeholder="اكتب موضوعًا في مادتك" required /></label></div><div className="form-pair"><label className="field-label">عدد الأسئلة<input className="input" name="count" type="number" min="1" max="20" defaultValue="5" /></label><label className="field-label">الدرجة الكلية<input className="input" name="marks" type="number" min="1" defaultValue="10" /></label></div><label className="field-label">مقتطف من المذكرة<textarea className="input textarea" name="excerpt" placeholder="ألصق فقرة من الدرس لبناء أسئلة مرتبطة بالمحتوى." /></label><button className="button primary" type="submit">{icon("auto_awesome")} كوّن مسودة</button></form>
  </section><section className="card draft-preview"><div className="section-heading"><div><h2>معاينة المسودة</h2><p className="muted">راجع الأسئلة قبل الاعتماد والنشر.</p></div>{draft && <span className="status status-warn">مسودة</span>}</div>{draft ? <><div className="draft-title"><small>{draft.subject}</small><h3>{draft.topic}</h3></div>{draft.questions.map((question, index) => <div className="draft-question" key={question}><b>{index + 1}. {question}</b><span>سؤال مقترح · الإجابة النموذجية للمدرس</span></div>)}<div className="helper-note">{icon("fact_check")} المسودة لا تُنشر قبل مراجعة المدرس.</div></> : <div className="empty-state">{icon("description")}<b>المسودة هتظهر هنا</b><span>املأ بيانات الامتحان لعرض شكل المراجعة.</span></div>}</section></div>;
}

function InsightsTab() {
  return <section className="card insight-empty"><div className="tool-glyph">{icon("query_stats")}</div><h2>رؤى أداء الطلاب</h2><p>بعد ربط بيانات الامتحانات، هتظهر الموضوعات اللي محتاجة مراجعة ومؤشرات تقدم المجموعة.</p><div className="insight-placeholders"><span /><span /><span /></div><small>لوحة معاينة · لا توجد بيانات فعلية</small></section>;
}

export function AIAssistantPage({ role, userId, subject }: { role: Role; userId: string; subject?: string }) {
  const student = role === "student";
  const [tab, setTab] = useState<TabId>("chat");
  const [files, setFiles] = useState<File[]>([]);
  const tabs: { id: TabId; label: string; icon: string }[] = student
    ? [{ id: "chat", label: "مساعد المذاكرة", icon: "forum" }, { id: "plan", label: "خطة مذاكرة", icon: "calendar_month" }, { id: "quiz", label: "اختبر نفسك", icon: "quiz" }]
    : [{ id: "chat", label: "مساعد المدرس", icon: "forum" }, { id: "draft", label: "مسودة امتحان", icon: "edit_note" }, { id: "insights", label: "رؤى الطلاب", icon: "insights" }];
  return <div className="ai-page">
    <PageHeader title={student ? "مساعد المذاكرة" : "مساعد المدرس"} description={student ? "اسأل من محتوى المقرر، جهّز خطة، وراجع نفسك باختبار قصير." : role === "solo" && subject ? `مساعدك الدراسي لمادة ${subject}.` : "محادثة للمحتوى الدراسي ومسودات امتحانات قابلة للمراجعة."} action={<span className="preview-label">{icon("science")} معاينة الواجهة</span>} />
    <div className="ai-intro"><span className="ai-status-dot" /><div><b>EduCore AI</b><small>مصادر المقرر · شرح · مراجعة</small></div><span className="grounded-badge">{icon("menu_book")} إجابات مرتبطة بالمقرر</span></div>
    <div className="ai-workspace-grid">
      <div className="ai-main-column"><div className="ai-tabs" role="tablist">{tabs.map((item) => <button key={item.id} className={"ai-tab" + (tab === item.id ? " active" : "")} role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)}>{icon(item.icon)}{item.label}</button>)}</div>
        {tab === "chat" && <ChatTab key={`${userId}:${role}`} role={role} userId={userId} files={files} />}
        {tab === "plan" && <StudyPlanTab />}
        {tab === "quiz" && <PracticeQuizTab />}
        {tab === "draft" && <TeacherDraftTab subject={role === "solo" ? subject : undefined} />}
        {tab === "insights" && <InsightsTab />}
      </div>
      <aside className="ai-side-column"><SourcePanel files={files} onFiles={setFiles} /><section className="card ai-guidance"><span className="guidance-icon">{icon(student ? "tips_and_updates" : "fact_check")}</span><h2>{student ? "تعلّم من غير ما تحفظ" : "المراجعة تحت سيطرتك"}</h2><p>{student ? "مساعد المذاكرة يشرح المفاهيم من مصادر المقرر، والتلميحات تساعدك توصل للإجابة بنفسك." : "الأسئلة الناتجة تفضل مسودة لحد ما تراجع الصياغة والإجابات والمحتوى المرجعي."}</p></section></aside>
    </div>
  </div>;
}
