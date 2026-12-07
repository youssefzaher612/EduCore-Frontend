import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { StatCard } from "../components/StatCard";
import { demoGroups, demoStudents, demoTeachers } from "../data/demo";

export function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;
  const student = user.role === "student";
  const teacher = user.role === "teacher" || user.role === "solo";
  const independentTeacher = user.role === "solo";
  const subject = user.subject?.trim() || (student ? "الكيمياء" : "مادتك");
  const secretary = user.role === "secretary";
  const title = student ? `أهلًا يا ${user.name} 👋` : `صباح الخير يا ${user.name}`;
  const description = student ? "جاهز تكمل مذاكرتك؟ آخر نشاط لك كان في الكيمياء." : secretary ? "تابعي تحصيل اليوم ومجموعات السنتر ورسائل أولياء الأمور." : independentTeacher ? `مساحتك مستقلة ومخصصة لمادة ${subject}.` : teacher ? "نظرة سريعة على مجموعاتك ومحتواك لهذا الأسبوع." : "نظرة إشرافية على المدرسين والمجموعات والتحصيل.";
  const stats = student
    ? [["مجموعاتي", "٣", "مواد دراسية", "groups"], ["اختبارات قادمة", "٢", "هذا الأسبوع", "quiz"], ["إنجاز المذاكرة", "٧٢٪", "من خطتك", "trending_up"], ["مذكرات جديدة", "٤", "بانتظارك", "menu_book"]]
    : teacher
      ? independentTeacher
        ? [["مجموعاتي", "٠", "في " + subject, "groups"], ["طلابي", "٠", "في " + subject, "school"], ["امتحانات", "٠", "خاصة بمادتك", "quiz"], ["ملفات المادة", "٠", subject, "library_books"]]
        : [["مجموعاتي", "٤", "مجموعة نشطة", "groups"], ["طلابي", "٨٦", "طالب", "school"], ["امتحانات", "٣", "٢ منشور · ١ مسودة", "quiz"], ["ملفات المقرر", "١٨", "مذكرة وفيديو", "library_books"]]
      : secretary
        ? [["تحصيل اليوم", "١٢", "عملية مسجلة", "payments"], ["مبالغ معلقة", "٣", "تحتاج متابعة", "pending_actions"], ["مجموعات اليوم", "٤", "مجموعة نشطة", "groups"], ["رسائل أولياء الأمور", "٢", "متابعة جديدة", "phone_in_talk"]]
        : [["المدرسون", String(demoTeachers.length), "مدرس نشط", "co_present"], ["الطلاب", String(demoStudents.length), "طالب في المعاينة", "school"], ["المجموعات", String(demoGroups.length), "مجموعة", "groups"], ["متابعة اليوم", "٨", "مهام مفتوحة", "task_alt"]];
  const activityItems = student
    ? [
        ["مراجعة الدرس", "٤٥ دقيقة · " + subject],
        ["حل أسئلة المادة", "٣٠ دقيقة · " + subject],
        ["مشاهدة شرح الدرس", "فيديو · ١٨ دقيقة"],
      ]
    : independentTeacher ? [] : demoGroups.slice(0, 3).map((group) => [group.name, group.teacher + " · " + group.students + " طالب"]);
  return <div className="dashboard-page">
    <section className="welcome-banner"><span className="eyebrow light">{student ? "مساحة الطالب" : secretary ? "مساحة الاستقبال" : independentTeacher ? `مساحة المدرس المستقل · ${subject}` : teacher ? "مساحة المدرس" : "إدارة السنتر"}</span><h1>{title}</h1><p>{description}</p><div className="welcome-actions"><Link className="button white" to={student ? "/app/ai" : secretary ? "/app/collection" : "/app/groups"}>{student ? "افتح مساعد المذاكرة" : secretary ? "سجّلي عملية تحصيل" : "استعرض المجموعات"}<span className="ms" aria-hidden="true">arrow_back</span></Link>{student && <Link className="button outline-light" to="/app/exams">ابدأ اختبارًا</Link>}{secretary && <Link className="button outline-light" to="/app/journal">افتح اليومية</Link>}</div><span className="banner-orb orb-one" /><span className="banner-orb orb-two" /></section>
    <div className="stats-grid">{stats.map(([label, value, detail, icon]) => <StatCard key={label} label={label} value={value} detail={detail} icon={icon} />)}</div>
    <div className="dashboard-columns">
      <section className="card"><div className="section-heading"><div><h2>{student ? "خطتك لهذا الأسبوع" : secretary ? "مهام الاستقبال" : teacher ? "مجموعاتك" : "متابعة المدرسين"}</h2><p className="muted">{student ? "خطوات صغيرة بتقربك من هدفك" : secretary ? "متابعات سريعة تساعدك تنظمي يومك" : "نظرة سريعة على النشاط"}</p></div><button className="text-button">عرض الكل <span className="ms" aria-hidden="true">arrow_back</span></button></div>
        {activityItems.length ? activityItems.map(([item, detail], index) => <div className="list-row" key={item}><span className="list-avatar">{student ? index + 1 : "م"}</span><div className="row-copy"><b>{item}</b><span className="muted">{detail}</span></div><span className={"status " + (index === 0 ? "status-dark" : "")}>{student ? index === 0 ? "قيد التنفيذ" : "مخطط" : "نشطة"}</span></div>) : independentTeacher && <div className="empty-state"><span className="ms" aria-hidden="true">menu_book</span><b>لسه ما ضفتش مجموعات في مادة {subject}</b><span>ابدأ بمجموعة جديدة، وهتظهر بياناتها هنا.</span></div>}
      </section>
      <section className="card focus-card"><div className="focus-icon ms" aria-hidden="true">{student ? "auto_awesome" : secretary ? "menu_book" : "calendar_today"}</div><h2>{student ? "مساعد المذاكرة جاهز" : secretary ? "يومية التحصيل" : "أجندة اليوم"}</h2><p>{student ? "اسأل عن نقطة في المذكرة أو اطلب خطة مراجعة مناسبة لوقتك." : secretary ? "راجعي العمليات المسجلة وسجّلي أي تحصيل جديد." : "تابع مهام اليوم ومواعيد مجموعاتك من مكان واحد."}</p><Link className="button primary" to={student ? "/app/ai" : secretary ? "/app/journal" : "/app/groups"}>{student ? "ابدأ المحادثة" : secretary ? "افتح اليومية" : "افتح الجدول"}<span className="ms" aria-hidden="true">arrow_back</span></Link></section>
    </div>
  </div>;
}
