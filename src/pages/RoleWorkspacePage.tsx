import { useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { demoGroups, demoStudents, demoTeachers } from "../data/demo";
import { navigation } from "../data/navigation";
import type { Role } from "../types";

const copy: Record<string, { description: string; action: string }> = {
  teachers: { description: "تابع نشاط المدرسين ومحتوى المواد في السنتر.", action: "إضافة مدرس" },
  groups: { description: "الصفوف الدراسية والمجموعات والطلاب المرتبطون بها.", action: "إضافة مجموعة" },
  collection: { description: "سجل التحصيل والمدفوعات وحالة الاشتراكات.", action: "تسجيل تحصيل" },
  staff: { description: "إدارة صلاحيات المدرسين والموظفين.", action: "تعديل الصلاحيات" },
  content: { description: "ارفع فيديو أو مذكرة أو ملفًا تعليميًا للمجموعة.", action: "رفع ملف" },
  announcements: { description: "شارك إعلانًا أو تحديثًا مع طلاب المجموعة.", action: "إعلان جديد" },
  exams: { description: "الامتحانات المنشورة والمسودات والنتائج.", action: "إنشاء امتحان" },
  assignments: { description: "الواجبات والتسليمات ومتابعة المراجعة.", action: "إضافة واجب" },
  videos: { description: "شاهد فيديوهات المراجعة المرتبطة بمقرراتك.", action: "عرض الفيديوهات" },
  notes: { description: "مذكرات وملفات المواد التي يشاركها المدرسون.", action: "استعراض المذكرات" },
  journal: { description: "دفتر يومي لعمليات التحصيل المسجلة.", action: "تصدير اليومية" },
  parents: { description: "تنبيهات ومتابعات أولياء الأمور.", action: "رسالة جديدة" },
};

function SecretaryJournal() {
  const rows = [
    ["RC-2401", "٤:١٥ م", "ملك حسام", "عربي ٣ث", "نقدي", "٣٥٠ ج.م"],
    ["RC-2402", "٤:٣٢ م", "عمر خالد", "عربي ٣ث", "نقدي", "٣٥٠ ج.م"],
    ["RC-2403", "٥:٠٥ م", "يوسف أحمد", "كيمياء ٣ث — أ", "تحويل", "٥٠٠ ج.م"],
  ];
  return <section className="card table-card"><div className="section-heading"><div><h2>تحصيلات اليوم</h2><p className="muted">سجل تجريبي لعمليات الاستقبال</p></div><span className="status status-dark">٣ عمليات</span></div><div className="table-scroll"><table><thead><tr><th>رقم الإيصال</th><th>الوقت</th><th>الطالب</th><th>المجموعة</th><th>الطريقة</th><th>المبلغ</th></tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={cell}>{index === 0 ? <span dir="ltr">{cell}</span> : cell}</td>)}</tr>)}</tbody></table></div></section>;
}

function SecretaryParents() {
  const [notice, setNotice] = useState("");
  const rows = [
    ["أ/ حسام محمود", "ملك حسام", "تأكيد موعد مجموعة العربي", "منذ ١٥ دقيقة", "بانتظار الرد"],
    ["أ/ خالد مصطفى", "عمر خالد", "إشعار بموعد التحصيل", "اليوم · ٣:٤٠ م", "تم الإرسال"],
    ["أ/ أحمد يوسف", "يوسف أحمد", "متابعة غياب الحصة", "اليوم · ٢:١٠ م", "تم الإرسال"],
  ];
  return <section className="card table-card"><div className="section-heading"><div><h2>متابعات أولياء الأمور</h2><p className="muted">رسائل تجريبية للمعاينة</p></div><button className="button secondary compact" onClick={() => setNotice("إرسال الرسائل هيتفعل بعد ربط خدمة الإشعارات.")}>رسالة جديدة</button></div>{notice && <div className="inline-notice">{notice}</div>}<div className="table-scroll"><table><thead><tr><th>ولي الأمر</th><th>الطالب</th><th>موضوع المتابعة</th><th>آخر تحديث</th><th>الحالة</th></tr></thead><tbody>{rows.map((row) => <tr key={row[1]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}</tbody></table></div></section>;
}

export function RoleWorkspacePage({ role, page, subject }: { role: Role; page: string; subject?: string }) {
  const [notice, setNotice] = useState("");
  const item = navigation[role].find((entry) => entry.id === page);
  const baseCopy = copy[page] || { description: "مساحة العمل ومتابعة التفاصيل المرتبطة بدورك.", action: "إضافة جديد" };
  const pageCopy = role === "solo" && subject && page === "content"
    ? { ...baseCopy, description: `ارفع ملفات مادة ${subject} وشاركها مع طلاب مجموعاتك.` }
    : baseCopy;
  const title = role === "solo" && subject && page === "groups" ? `مجموعات ${subject}` : item?.label || "مساحة العمل";
  const studentsPage = page === "groups" || page === "collection" || page === "parents" || page === "assignments";
  return <div className="workspace-page">
    <PageHeader title={title} description={pageCopy.description} action={<button className="button primary" onClick={() => setNotice("تم تنفيذ الإجراء في وضع المعاينة.")}><span className="ms" aria-hidden="true">add</span>{pageCopy.action}</button>} />
    {notice && <div className="inline-notice" role="status">{notice}</div>}
    {role === "solo" && subject && ["groups", "collection", "assignments"].includes(page) ? <section className="card empty-workspace"><div className="empty-icon ms" aria-hidden="true">{page === "groups" ? "groups" : page === "collection" ? "payments" : "assignment"}</div><h2>{page === "groups" ? `ابدأ أول مجموعة لمادة ${subject}` : page === "collection" ? `تحصيلات ${subject}` : `واجبات ${subject}`}</h2><p>مساحتك مستقلة؛ بيانات السنتر التجريبية مش بتظهر هنا. لما تضيف بياناتك، هتظهر سجلات مادة {subject} فقط.</p><button className="button secondary" onClick={() => setNotice(`إضافة بيانات مادة ${subject} هتتفعل بعد ربط الباك إند.`)}>{page === "groups" ? "إضافة مجموعة" : page === "collection" ? "تسجيل تحصيل" : "إضافة واجب"}</button></section> : role === "secretary" && page === "journal" ? <SecretaryJournal /> : role === "secretary" && page === "parents" ? <SecretaryParents /> : page === "groups" ? <div className="data-grid">{demoGroups.map((group) => <article className="card group-card" key={group.name}><div className="group-top"><span className="group-icon ms" aria-hidden="true">groups</span><span className="status status-dark">نشطة</span></div><h2>{group.name}</h2><p className="muted">{group.teacher}</p><div className="group-meta"><span>{group.students} طالب</span><span>{group.schedule}</span></div><button className="text-button">تفاصيل المجموعة <span className="ms" aria-hidden="true">arrow_back</span></button></article>)}</div> : page === "teachers" ? <div className="data-grid">{demoTeachers.map((teacher) => <article className="card teacher-card" key={teacher.name}><div className="avatar">{teacher.name.slice(0, 1)}</div><div><h2>{teacher.name}</h2><p className="muted">{teacher.subject}</p></div><div className="teacher-metrics"><span><b>{teacher.videos}</b><small>فيديو</small></span><span><b>{teacher.exams}</b><small>امتحان</small></span><span><b>{teacher.average}%</b><small>متوسط</small></span></div><div className="progress-track"><i style={{ width: teacher.average + "%" }} /></div></article>)}</div> : page === "content" || page === "assignments" ? <section className="card upload-card"><span className="upload-icon ms" aria-hidden="true">{page === "content" ? "cloud_upload" : "add_a_photo"}</span><h2>{page === "content" ? subject && role === "solo" ? `أضف ملفات مادة ${subject}` : "أضف ملفات المقرر" : "ارفع أو راجع الواجبات"}</h2><p className="muted">ارفع ملفاتك هنا لعرض تجربة الواجهة. الربط والتخزين هيتضافوا لاحقًا.</p><label className="upload-zone"><input type="file" multiple /><span className="ms" aria-hidden="true">upload_file</span><b>اسحب الملفات هنا أو اضغط للاختيار</b><small>PDF · DOCX · صور · فيديو</small></label></section> : studentsPage ? <section className="card table-card"><div className="section-heading"><div><h2>{page === "collection" ? "حالة التحصيل" : "طلاب المجموعة"}</h2><p className="muted">بيانات تجريبية للمعاينة فقط</p></div><input className="search-input" placeholder="ابحث بالاسم أو المجموعة" /></div><div className="table-scroll"><table><thead><tr><th>الاسم</th><th>رقم الطالب</th><th>المجموعة</th><th>الحالة</th><th>إجراء</th></tr></thead><tbody>{demoStudents.map((student) => <tr key={student.id}><td><b>{student.name}</b></td><td dir="ltr">{student.id}</td><td>{student.group}</td><td><span className={"status " + (student.status === "مسدد" ? "status-ok" : student.status === "متأخر" ? "status-warn" : "status-dark")}>{student.status}</span></td><td><button className="text-button" onClick={() => setNotice("البيانات تجريبية — الإجراء يتفعل بعد الربط.")}>عرض</button></td></tr>)}</tbody></table></div></section> : <section className="card empty-workspace"><div className="empty-icon ms" aria-hidden="true">{item?.icon || "inbox"}</div><h2>{title}</h2><p>{pageCopy.description}</p><button className="button secondary" onClick={() => setNotice("تم حفظ الإجراء في وضع المعاينة.")}>{pageCopy.action}</button></section>}
  </div>;
}
