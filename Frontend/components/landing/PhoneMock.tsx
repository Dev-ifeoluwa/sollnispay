import type { CSSProperties, ReactNode } from "react";
import { ArrowLeft, ArrowLeftRight, ArrowRight, Check, ChevronDown, EyeOff, FileText, Gift, PhoneCall, Plus, Send, Tv, User, Wifi, Zap } from "lucide-react";

type Kind = "dash" | "data" | "card";

const C = { bg: "#130A07", panel: "#2A1811", line: "rgba(255,255,255,.1)", brand: "#F67237", gold: "#F4B860", muted: "#C9A892", cream: "#FBF3EA", chip: "#3D2418" };
const grad: CSSProperties = { background: "linear-gradient(180deg,#F67237,#DA5B24)", color: "#130A07" };
const serif: CSSProperties = { fontFamily: "'Playfair Display', serif", fontWeight: 700, fontStyle: "italic" };
const panel: CSSProperties = { background: C.panel, border: `1px solid ${C.line}`, borderRadius: 14 };
const row: CSSProperties = { display: "flex", alignItems: "center" };
const circle = (s: number): CSSProperties => ({ width: s, height: s, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" });

export default function PhoneMock({ kind, className = "" }: { kind: Kind; className?: string }) {
  return (
    <div
      className={className}
      aria-hidden="true"
      style={{
        position: "relative", width: 220, height: 450, boxSizing: "border-box", overflow: "hidden",
        borderRadius: 38, border: "6px solid #3A281C", background: C.bg, color: C.cream,
        boxShadow: "0 30px 60px rgba(0,0,0,.5)",
      }}
    >
      {/* Screen drawn at 390px wide, then scaled to fit the 208px inner width */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 390, height: 821, transform: "scale(0.5333)", transformOrigin: "top left", padding: "30px 20px 0", boxSizing: "border-box", background: "radial-gradient(120% 22% at 50% 0%, #40210F 0%, transparent 70%)" }}>
        {kind === "dash" && <Dash />}
        {kind === "data" && <Data />}
        {kind === "card" && <Card />}
      </div>
    </div>
  );
}

function Header({ title, right }: { title: string; right?: string }) {
  return (
    <div style={{ ...row, justifyContent: "space-between" }}>
      <div style={{ ...row, gap: 12 }}>
        <span style={{ ...circle(36), background: "rgba(255,255,255,.06)", border: `1px solid ${C.line}` }}><ArrowLeft size={16} /></span>
        <span style={{ ...serif, fontSize: 22 }}>{title}</span>
      </div>
      {right && <span style={{ fontSize: 13, fontWeight: 600, color: C.brand }}>{right}</span>}
    </div>
  );
}

/* ---------------- Dashboard ---------------- */
function Tile({ icon, label, small }: { icon: ReactNode; label: string; small?: boolean }) {
  return (
    <div style={{ ...panel, padding: 12, borderRadius: 16 }}>
      <span style={{ ...circle(32), borderRadius: 10, background: C.chip, color: C.brand }}>{icon}</span>
      <div style={{ marginTop: small ? 10 : 18, fontSize: 13, fontWeight: 700 }}>{label}</div>
    </div>
  );
}

function Dash() {
  return (
    <>
      <div style={{ ...row, justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 12, color: C.muted }}>Welcome</div>
          <div style={{ ...serif, fontSize: 22, lineHeight: 1.1 }}>Ifeoluwa</div>
        </div>
        <span style={{ ...circle(40), ...grad, fontSize: 13, fontWeight: 700 }}>IF</span>
      </div>

      <div style={{ position: "relative", marginTop: 18, padding: 20, borderRadius: 22, overflow: "hidden", border: `1px solid ${C.line}`, background: "linear-gradient(135deg,#5A301D 0%,#321C14 55%,#271911 100%)" }}>
        {[150, 108, 66].map((s) => (
          <span key={s} style={{ position: "absolute", right: 50 - s / 2, top: 80 - s / 2, width: s, height: s, borderRadius: "50%", border: "1px solid rgba(246,114,55,.2)" }} />
        ))}
        <span style={{ position: "absolute", right: 38, top: 68, width: 24, height: 24, borderRadius: "50%", background: "#7F4527" }} />
        <span style={{ position: "relative", display: "inline-block", padding: "4px 12px", borderRadius: 999, background: "rgba(255,255,255,.1)", fontSize: 12, fontWeight: 600 }}>₦ NGN</span>
        <div style={{ position: "relative", marginTop: 22, fontSize: 12, color: C.muted }}>Available balance</div>
        <div style={{ position: "relative", ...row, gap: 6, marginTop: 6 }}>
          <span style={{ fontSize: 16, color: C.gold }}>₦</span>
          <span style={{ ...serif, fontSize: 34, lineHeight: 1 }}>48,250.00</span>
          <span style={{ ...circle(28), marginLeft: "auto", background: "rgba(255,255,255,.1)", color: C.muted }}><EyeOff size={14} /></span>
        </div>
        <div style={{ position: "relative", marginTop: 14, fontSize: 9, letterSpacing: 1.5, color: C.muted }}>WALLET HOLDER</div>
        <div style={{ position: "relative", fontSize: 14, fontWeight: 600 }}>Ifeoluwa Fowobaje</div>
        <div style={{ position: "relative", ...row, gap: 10, marginTop: 18 }}>
          <div style={{ ...grad, ...row, justifyContent: "center", gap: 6, flex: 1, height: 44, borderRadius: 12, fontSize: 14, fontWeight: 700 }}><Plus size={16} />Fund wallet</div>
          <div style={{ ...row, justifyContent: "center", gap: 6, flex: 1, height: 44, borderRadius: 12, fontSize: 14, fontWeight: 700, background: "rgba(255,255,255,.1)", border: `1px solid ${C.line}` }}><Send size={14} />Send</div>
        </div>
      </div>

      <div style={{ ...row, justifyContent: "center", gap: 6, marginTop: 14 }}>
        <span style={{ width: 22, height: 6, borderRadius: 3, background: C.brand }} />
        {[0, 1, 2].map((i) => <span key={i} style={{ width: 6, height: 6, borderRadius: 3, background: "rgba(255,255,255,.2)" }} />)}
      </div>

      <div style={{ ...row, justifyContent: "space-between", marginTop: 22 }}>
        <span style={{ ...serif, fontSize: 20 }}>Services</span>
        <span style={{ fontSize: 12, fontWeight: 600, color: C.brand }}>See all</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}>
        <div style={{ ...panel, gridRow: "span 2", padding: 14, display: "flex", flexDirection: "column", justifyContent: "space-between", borderRadius: 16 }}>
          <div>
            <span style={{ padding: "3px 10px", borderRadius: 999, background: "rgba(244,184,96,.2)", color: C.gold, fontSize: 11, fontWeight: 700 }}>Popular</span>
            <div style={{ ...serif, fontSize: 19, marginTop: 14 }}>Mobile data</div>
          </div>
          <span style={{ ...circle(34), ...grad }}><ArrowRight size={16} /></span>
        </div>
        <Tile icon={<PhoneCall size={16} />} label="Airtime" />
        <Tile icon={<Tv size={16} />} label="Cable TV" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginTop: 10 }}>
        <Tile small icon={<Zap size={16} />} label="Electricity" />
        <Tile small icon={<Gift size={16} />} label="Gift cards" />
        <Tile small icon={<ArrowLeftRight size={16} />} label="Swap" />
      </div>
    </>
  );
}

/* ---------------- Mobile data ---------------- */
const plans = [
  ["200MB", "14 Days", "₦84"], ["CG 200.0MB", "14 Days", "₦100"], ["300MB", "7 Days", "₦103"],
  ["500MB", "3 Days", "₦155"], ["500MB", "1 Day", "₦189"], ["500MB", "30 Days", "₦210"],
  ["CG 500.0MB", "30 Days", "₦224"], ["SME 750MB", "1 Day", "₦226"], ["SME 1.5GB", "1 Day", "₦315"],
];

function Data() {
  return (
    <>
      <Header title="Mobile Data" right="History" />

      <div style={{ ...panel, ...row, gap: 12, marginTop: 18, padding: "0 14px", height: 54, borderRadius: 16 }}>
        <span style={{ ...row, gap: 4, fontSize: 14, fontWeight: 600 }}>Glo <ChevronDown size={14} /></span>
        <span style={{ width: 1, height: 20, background: C.line }} />
        <span style={{ flex: 1, fontSize: 14, color: C.muted }}>Phone number</span>
        <span style={{ ...circle(32), background: C.chip, color: C.brand }}><User size={16} /></span>
      </div>

      <div style={{ ...panel, marginTop: 14, padding: 12, borderRadius: 16 }}>
        <div style={{ ...row, gap: 6 }}>
          {["Hot", "Daily", "Weekly", "Monthly", "All"].map((t, i) => (
            <span key={t} style={{ padding: "5px 11px", borderRadius: 999, fontSize: 12, fontWeight: 600, ...(i === 0 ? grad : { background: "rgba(255,255,255,.1)", color: C.muted }) }}>{t}</span>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginTop: 12 }}>
          {plans.map(([size, days, price], i) => (
            <div key={i} style={{ textAlign: "center", padding: "12px 2px", borderRadius: 12, background: "rgba(255,255,255,.05)", border: `1px solid ${C.line}` }}>
              <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.2 }}>{size}</div>
              <span style={{ ...grad, display: "inline-block", marginTop: 8, padding: "2px 9px", borderRadius: 999, fontSize: 10, fontWeight: 700 }}>{days}</span>
              <div style={{ marginTop: 8, fontSize: 11, color: C.muted }}>{price}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ ...panel, ...row, gap: 12, marginTop: 14, padding: 14, borderRadius: 16 }}>
        <span style={{ ...circle(36), borderRadius: 10, background: C.chip, color: C.brand }}><FileText size={16} /></span>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>USSD enquiry</div>
          <div style={{ fontSize: 11, color: C.muted }}>Check phone and more</div>
        </div>
      </div>
    </>
  );
}

/* ---------------- Virtual card ---------------- */
function Card() {
  return (
    <>
      <Header title="Virtual card" />

      <div style={{ position: "relative", marginTop: 18, height: 190, borderRadius: 22, overflow: "hidden", padding: 18, boxSizing: "border-box", background: "linear-gradient(135deg,#6B3118 0%,#B5541F 55%,#F08030 100%)" }}>
        <span style={{ position: "absolute", right: -30, bottom: -50, width: 150, height: 150, borderRadius: "50%", background: "rgba(255,255,255,.1)" }} />
        <span style={{ position: "absolute", right: 10, top: -60, width: 130, height: 130, borderRadius: "50%", border: "1px solid rgba(255,255,255,.15)" }} />
        <div style={{ position: "relative", ...row, justifyContent: "space-between" }}>
          <div style={{ ...row, gap: 8 }}>
            <span style={{ ...circle(24), borderRadius: 7, background: C.bg, color: C.brand, fontSize: 13, fontWeight: 700 }}>S</span>
            <span style={{ fontSize: 16, fontWeight: 700 }}>Sollnispay</span>
          </div>
          <span style={{ padding: "3px 12px", borderRadius: 999, background: "rgba(255,255,255,.25)", fontSize: 11, fontWeight: 600 }}>Virtual</span>
        </div>
        <div style={{ position: "relative", ...row, gap: 10, marginTop: 16 }}>
          <span style={{ width: 36, height: 28, borderRadius: 6, background: C.gold, border: "2px solid #C98B2F", boxSizing: "border-box" }} />
          <Wifi size={18} style={{ transform: "rotate(90deg)" }} />
        </div>
        <div style={{ position: "relative", marginTop: 16, fontSize: 18, letterSpacing: 4 }}>•••• •••• •••• ••••</div>
        <div style={{ position: "relative", ...row, justifyContent: "space-between", marginTop: 12 }}>
          <div style={{ ...row, gap: 26 }}>
            <div><div style={{ fontSize: 9, opacity: 0.85 }}>Card holder</div><div style={{ fontSize: 12, fontWeight: 700 }}>*****</div></div>
            <div><div style={{ fontSize: 9, opacity: 0.85 }}>Expires</div><div style={{ fontSize: 12, fontWeight: 700 }}>••/••</div></div>
          </div>
          <span style={{ display: "flex" }}>
            <i style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(19,10,7,.85)" }} />
            <i style={{ width: 28, height: 28, borderRadius: "50%", background: "#FFD9B0", marginLeft: -12 }} />
          </span>
        </div>
      </div>

      <div style={{ ...panel, ...row, justifyContent: "space-between", gap: 12, marginTop: 14, padding: 14, borderRadius: 16 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>One-time card creation fee</div>
          <div style={{ marginTop: 4, fontSize: 11, lineHeight: 1.4, color: C.muted }}>Charged once when your card is created. Funding is separate.</div>
        </div>
        <span style={{ ...serif, fontSize: 28, color: C.brand }}>$6</span>
      </div>

      <div style={{ ...panel, marginTop: 14, padding: 14, borderRadius: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 700 }}>What you will need</div>
        {["Your BVN", "A valid ID: NIN, passport or voter's card", "A clear selfie"].map((t) => (
          <div key={t} style={{ ...row, gap: 8, marginTop: 10, fontSize: 12, color: C.muted }}>
            <Check size={14} color={C.brand} style={{ flex: "none" }} />
            {t}
          </div>
        ))}
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "14px 20px 24px", borderTop: `1px solid ${C.line}`, background: C.bg }}>
        <div style={{ ...grad, ...row, justifyContent: "center", height: 48, borderRadius: 12, fontSize: 15, fontWeight: 700 }}>Get your card</div>
      </div>
    </>
  );
}