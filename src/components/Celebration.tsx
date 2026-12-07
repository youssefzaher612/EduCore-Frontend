import type { CSSProperties } from "react";

const confetti = Array.from({ length: 42 }, (_, index) => ({
  id: index,
  x: `${(index * 47 + 11) % 100}%`,
  drift: `${((index * 29) % 220) - 110}px`,
  delay: `${(index % 9) * 38}ms`,
  duration: `${780 + (index % 4) * 70}ms`,
  rotation: `${(index * 73) % 360}deg`,
  color: `var(--confetti-${index % 5 + 1})`,
}));

export function Celebration({ message, impact = false }: { message?: string; impact?: boolean }) {
  return <div className={"celebration-overlay" + (impact ? " celebration-impact" : "")} aria-hidden="true">
    <span className="celebration-glow" />
    {impact && <><span className="celebration-ring celebration-ring-one" /><span className="celebration-ring celebration-ring-two" /><span className="celebration-flash" /></>}
    {confetti.map((piece) => <i key={piece.id} className="confetti-piece" style={{
      "--confetti-x": piece.x,
      "--confetti-drift": piece.drift,
      "--confetti-delay": piece.delay,
      "--confetti-duration": piece.duration,
      "--confetti-rotation": piece.rotation,
      "--confetti-color": piece.color,
    } as CSSProperties} />)}
    <span className="celebration-badge ms">check</span>
    {message && <span className="celebration-message"><b>{message}</b><small>مساحتك جاهزة — يلا نبدأ</small></span>}
    <span className="sr-only">تم تسجيل الدخول بنجاح</span>
  </div>;
}
