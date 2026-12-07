import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { useApiAuthentication, useAuth } from "../contexts/AuthContext";
import type { Role } from "../types";

const profiles: { role: Role; title: string; caption: string; icon: string }[] = [
  { role: "admin", title: "مدير السنتر", caption: "إشراف وإدارة", icon: "domain" },
  { role: "teacher", title: "مدرس", caption: "محتوى وامتحانات", icon: "co_present" },
  { role: "secretary", title: "سكرتيرة", caption: "تحصيل ومتابعة", icon: "support_agent" },
  { role: "solo", title: "معلم مستقل", caption: "مساحة تعليمية كاملة", icon: "person" },
  { role: "student", title: "طالب", caption: "مذاكرة واختبارات", icon: "school" },
];

export function LoginPage() {
  const { loginPreview, loginApi, loading, error } = useAuth();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Role>("student");
  const [email, setEmail] = useState(useApiAuthentication ? "" : "student@educore.local");
  const [password, setPassword] = useState("");
  const login = async (event?: FormEvent) => {
    event?.preventDefault();
    if (useApiAuthentication) {
      try { await loginApi(email, password); navigate("/app/home"); } catch { /* message is shown below */ }
    } else {
      loginPreview(selected);
      navigate("/app/home");
    }
  };
  const loginPreviewRole = (role: Role) => { setSelected(role); loginPreview(role); navigate("/app/home"); };
  return (
    <div className="login-layout">
      <section className="login-story">
        <div className="brand large"><div className="logo-mark">E</div><div><b>EduCore</b><span>التعليم أوضح</span></div></div>
        <div className="story-copy"><span className="eyebrow">منصة تعليمية متكاملة</span><h1>مساحة واحدة<br />للتعليم اللي يفرق.</h1><p>نظّم يومك الدراسي، تابع تقدمك، وخلي المذاكرة أقرب للفهم.</p></div>
        <div className="story-foot"><span className="ms" aria-hidden="true">auto_awesome</span> مساحة تعليمية للمدرس والطالب والإدارة</div>
      </section>
      <section className="login-panel">
        <div className="login-heading"><span className="eyebrow">أهلاً بعودتك</span><h2>تسجيل الدخول</h2><p>{useApiAuthentication ? "سجّل الدخول بحساب EduCore الخاص بك." : "اختار بوابة المعاينة لعرض صفحات الدور."}</p></div>
        <form onSubmit={login}>
          <label className="field-label">البريد الإلكتروني<input className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required={useApiAuthentication} /></label>
          {useApiAuthentication && <label className="field-label">كلمة المرور<input className="input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>}
          {!useApiAuthentication && <label className="field-label">كلمة المرور<input className="input" type="password" value="Preview123!" autoComplete="current-password" readOnly /></label>}
          <button className="button primary full" type="submit" disabled={loading}>{loading ? "جارٍ استعادة الجلسة…" : useApiAuthentication ? "تسجيل الدخول" : "دخول للمعاينة"} <span className="ms" aria-hidden="true">arrow_back</span></button>
        </form>
        {error && <div className="inline-notice" role="alert">{error}</div>}
        {!useApiAuthentication && <>
        <div className="divider"><span>أو استكشف بوابة حسب دورك</span></div>
        <div className="profile-grid">
          {profiles.map((profile) => <button type="button" key={profile.role} className={"profile-choice" + (selected === profile.role ? " selected" : "")} onClick={() => loginPreviewRole(profile.role)}>
            <span className="profile-icon ms" aria-hidden="true">{profile.icon}</span><span><b>{profile.title}</b><small>{profile.caption}</small></span><span className="ms choice-arrow" aria-hidden="true">chevron_left</span>
          </button>)}
        </div>
        </>}
        <p className="login-note">{useApiAuthentication ? "تسجيل الدخول يستخدم جلسة آمنة من الباك إند." : "نسخة واجهات تجريبية · البيانات المعروضة للتوضيح"}</p>
        <p className="auth-switch">{useApiAuthentication ? "معاك دعوة حساب؟" : "أول مرة تستخدم EduCore؟"} <Link to="/signup">{useApiAuthentication ? "فعّل حسابك" : "أنشئ حسابًا جديدًا"}</Link></p>
      </section>
    </div>
  );
}
