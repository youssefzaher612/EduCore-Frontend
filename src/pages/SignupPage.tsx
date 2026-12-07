import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApiAuthentication, useAuth } from "../contexts/AuthContext";
import { authService } from "../services";
import type { Role } from "../types";

const roles: { id: Role; label: string }[] = [
  { id: "student", label: "طالب" },
  { id: "teacher", label: "مدرس" },
  { id: "secretary", label: "سكرتيرة" },
  { id: "admin", label: "مدير السنتر" },
  { id: "solo", label: "معلم مستقل" },
];

export function SignupPage() {
  const { registerPreview } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [invitationToken, setInvitationToken] = useState("");
  const [error, setError] = useState("");
  const [created, setCreated] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("كلمتا المرور مش متطابقتين.");
      return;
    }
    if (useApiAuthentication) {
      try {
        await authService.acceptInvitation(invitationToken, fullName, password);
        setCreated(true);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "تعذر تفعيل الحساب.");
      }
      return;
    }
    registerPreview(fullName.trim(), email.trim(), role);
    navigate("/app/home");
  };

  return (
    <div className="login-layout">
      <section className="login-story">
        <div className="brand large"><div className="logo-mark">E</div><div><b>EduCore</b><span>التعليم أوضح</span></div></div>
        <div className="story-copy"><span className="eyebrow">مساحة جديدة للتعلّم</span><h1>ابدأ رحلتك<br />مع EduCore.</h1><p>أنشئ حسابك وادخل لمساحتك التعليمية.</p></div>
        <div className="story-foot"><span className="ms" aria-hidden="true">person_add</span> حساب واحد لمساحتك التعليمية</div>
      </section>
      <section className="login-panel signup-panel">
        {created ? <div className="signup-success"><span className="success-mark ms" aria-hidden="true">check_circle</span><h2>تم تفعيل حسابك</h2><p>تقدر دلوقتي تسجّل الدخول بالبريد وكلمة المرور.</p><Link className="button primary full" to="/login">اذهب لتسجيل الدخول</Link></div> : <>
          <div className="login-heading"><span className="eyebrow">إنشاء حساب</span><h2>{useApiAuthentication ? "فعّل حسابك" : "حساب جديد"}</h2><p>{useApiAuthentication ? "أدخل بيانات الدعوة التي وصلتك لإكمال التسجيل." : "املأ بياناتك عشان تدخل للمعاينة بحسابك."}</p></div>
          <form className="signup-form" onSubmit={submit}>
            {useApiAuthentication && <label className="field-label">رمز الدعوة<input className="input" value={invitationToken} onChange={(event) => setInvitationToken(event.target.value)} required autoComplete="one-time-code" /></label>}
            <label className="field-label">الاسم بالكامل<input className="input" value={fullName} onChange={(event) => setFullName(event.target.value)} required autoComplete="name" /></label>
            {!useApiAuthentication && <>
              <label className="field-label">البريد الإلكتروني<input className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" /></label>
              <label className="field-label">هتستخدم EduCore بصفتك<select className="input" value={role} onChange={(event) => setRole(event.target.value as Role)}>{roles.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}</select></label>
            </>}
            <label className="field-label">كلمة المرور<input className="input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} autoComplete="new-password" /></label>
            <label className="field-label">تأكيد كلمة المرور<input className="input" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={8} autoComplete="new-password" /></label>
            {error && <div className="inline-notice error-notice" role="alert">{error}</div>}
            {!useApiAuthentication && <p className="signup-preview-note">حساب معاينة مؤقت؛ مفيش بيانات هتتبعت أو تتخزن على خادم.</p>}
            <button className="button primary full" type="submit">{useApiAuthentication ? "تفعيل الحساب" : "إنشاء حساب ودخول"}<span className="ms" aria-hidden="true">arrow_back</span></button>
          </form>
          <p className="auth-switch">عندك حساب بالفعل؟ <Link to="/login">سجّل الدخول</Link></p>
        </>}
      </section>
    </div>
  );
}
