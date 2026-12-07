import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { StatCard } from "../components/StatCard";
import { demoGroups, demoStudents, demoTeachers } from "../data/demo";

export function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;
  const student = user.role === "student";
  const teacher = user.role === "teacher" || user.role === "solo";
  const title = student ? "أهلًا يا يوسف 👋" : teacher ? "صباح الخير يا أ/ سامح" : "صباح الخير يا أ/ يوسف";
  const description = student ? "جاهز تكمل مذاكرتك؟ آخر نشاط لك كان في الكيمياء." : teacher ? "نظرة سريعة على مجموعاتك ومحتواك لهذا الأسبوع." : "نظرة إشرافية على المدرسين والمجموعات والتحصيل.";
  const stats = student
    ? [["مجموعاتي", "٣", "مواد دراسية", "groups"], ["اختبارات قادمة", "٢", "هذا الأسبوع", "quiz"], ["إنجاز المذاكرة", "٧٢٪", "من خطتك", "trending_up"], ["مذكرات جديدة", "٤", "بانتظارك", "menu_book"]]
    : teacher
      ? [["مجموعاتي", "٤", "مجموعة نشطة", "groups"], ["طلابي", "٨٦", "طالب", "school"], ["امتحانات", "٣", "٢ منشور · ١ مسودة", "quiz"], ["ملفات المقرر", "١٨", "مذكرة وفيديو", "library_books"]]
      : [["المدرسون", String(demoTeachers.length), "مدرس نشط", "co_present"], ["الطلاب", String(demoStudents.length), "طالب في المعاينة", "school"], ["المجموعات", String(demoGroups.length), "مجموعة", "groups"], ["متابعة اليوم", "٨", "مهام مفتوحة", "task_alt"]];
  return <div className="dashboard-page">
    <section className="welcome-banner"><span className="eyebrow light">{student ? "مساحة الطالب" : teacher ? "مساحة المدرس" : "إدارة السنتر"}</span><h1>{title}</h1><p>{description}</p><div className="welcome-actions"><Link className="button white" to={student ? "/app/ai" : "/app/groups"}>{student ? "افتح مساعد المذاكرة" : "استعرض المجموعات"}<span className="ms" aria-hidden="true">arrow_back</span></Link>{student && <Link className="button outline-light" to="/app/exams">ابدأ اختبارًا</Link>}</div><span className="banner-orb orb-one" /><span className="banner-orb orb-two" /></section>
    <div className="stats-grid">{stats.map(([label, value, detail, icon]) => <StatCard key={label} label={label} value={value} detail={detail} icon={icon} />)}</div>
    <div className="dashboard-columns">
      <section className="card"><div className="section-heading"><div><h2>{student ? "خطتك لهذا الأسبوع" : teacher ? "مجموعاتك" : "متابعة المدرسين"}</h2><p className="muted">{student ? "خطوات صغيرة بتقربك من هدفك" : "نظرة سريعة على النشاط"}</p></div><button className="text-button">عرض الكل <span className="ms" aria-hidden="true">arrow_back</span></button></div>
        {(student ? ["مراجعة الاتزان الكيميائي", "حل أسئلة الروابط", "مشاهدة شرح الدرس"] : demoGroups.slice(0, 3).map((group) => group.name)).map((item, index) => <div className="list-row" key={item}><span className="list-avatar">{student ? index + 1 : "م"}</span><div className="row-copy"><b>{item}</b><span className="muted">{student ? ["٤٥ دقيقة · كيمياء", "٣٠ دقيقة · كيمياء", "فيديو · ١٨ دقيقة"][index] : demoGroups[index].teacher + " · " + demoGroups[index].students + " طالب"}</span></div><span className={"status " + (index === 0 ? "status-dark" : "")}>{student ? index === 0 ? "قيد التنفيذ" : "مخطط" : "نشطة"}</span></div>)}
      </section>
      <section className="card focus-card"><div className="focus-icon ms" aria-hidden="true">{student ? "auto_awesome" : "calendar_today"}</div><h2>{student ? "مساعد المذاكرة جاهز" : "أجندة اليوم"}</h2><p>{student ? "اسأل عن نقطة في المذكرة أو اطلب خطة مراجعة مناسبة لوقتك." : "تابع مهام اليوم ومواعيد مجموعاتك من مكان واحد."}</p><Link className="button primary" to={student ? "/app/ai" : "/app/groups"}>{student ? "ابدأ المحادثة" : "افتح الجدول"}<span className="ms" aria-hidden="true">arrow_back</span></Link></section>
    </div>
  </div>;
}
