"use client";

import { useEffect, useRef, useState } from "react";
import { Wifi } from "lucide-react";
import Image from "next/image";

type Look = { bg: string; ring: string; c1: string; c2: string; mark: string; chip: string };

const brown: Look = {
    bg: "linear-gradient(135deg,#2E160C 0%,#5A2B15 38%,#A84E1C 72%,#E8731F 100%)",
    ring: "rgba(255,255,255,.14)",
    c1: "rgba(240,128,48,.5)",
    c2: "rgba(255,170,90,.28)",
    mark: "rgba(46,22,12,.85)",
    chip: "linear-gradient(135deg,#F7CE82,#E0A04A)",
};

const orange: Look = {
    bg: "linear-gradient(135deg,#FFB070 0%,#F67237 50%,#DA5B24 100%)",
    ring: "rgba(255,255,255,.25)",
    c1: "rgba(255,255,255,.2)",
    c2: "rgba(255,255,255,.12)",
    mark: "rgba(120,40,10,.7)",
    chip: "linear-gradient(135deg,#FFE3A8,#F0B35A)",
};

const abs = { position: "absolute" as const };
const font = "var(--font-grotesk), system-ui, sans-serif";

function CardFace({ look, sheen }: { look: Look; sheen?: boolean }) {
    return (
        <div
            style={{
                position: "relative", width: 380, height: 240, overflow: "hidden", borderRadius: 26,
                color: "#FBF3EA", background: look.bg, border: "1px solid rgba(255,255,255,.14)",
                boxShadow: "0 30px 60px rgba(0,0,0,.45)", fontFamily: "system-ui, sans-serif",
            }}
        >
            {[220, 160, 100].map((s) => (
                <span key={s} style={{ ...abs, width: s, height: s, left: 340 - s / 2, top: 30 - s / 2, borderRadius: "50%", border: `1px solid ${look.ring}` }} />
            ))}
            <span style={{ ...abs, width: 280, height: 280, left: 175, top: 150, borderRadius: "50%", background: look.c1 }} />
            <span style={{ ...abs, width: 210, height: 210, left: 225, top: 190, borderRadius: "50%", background: look.c2 }} />

            <div style={{ ...abs, left: 24, right: 24, top: 20, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    {/* <span style={{ fontFamily: font, fontSize: 26, fontWeight: 700, lineHeight: 1, color: "#FFE3A8" }}>S</span> */}
                    <span className="rounded-full bg-[#0a0503] p-1 ring-1 ring-[#ff7a3d]/40">
                        <Image src="/favicon.ico" alt="" height={15} width={15} />
                    </span>
                    <span style={{ fontSize: 15, fontWeight: 700 }}>Sollnispay</span>
                </div>
                <span style={{ padding: "3px 12px", borderRadius: 999, background: "rgba(255,255,255,.25)", fontSize: 12, fontWeight: 500 }}>Virtual</span>
            </div>

            <div style={{ ...abs, left: 24, top: 82, display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ display: "block", width: 48, height: 36, borderRadius: 8, boxSizing: "border-box", background: look.chip, border: "2px solid #C98B2F" }} />
                <Wifi size={28} style={{ transform: "rotate(90deg)" }} />
            </div>

            <div style={{ ...abs, left: 24, top: 148, display: "flex", gap: 24 }}>
                {[0, 1, 2, 3].map((g) => (
                    <div key={g} style={{ display: "flex", gap: 7 }}>
                        {[0, 1, 2, 3].map((d) => (
                            <span key={d} style={{ width: 8, height: 8, borderRadius: "50%", background: "#fff" }} />
                        ))}
                    </div>
                ))}
            </div>

            <div style={{ ...abs, left: 24, bottom: 20, display: "flex", gap: 36 }}>
                <div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,.85)" }}>Card holder</div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>*****</div>
                </div>
                <div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,.85)" }}>Expires</div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>••/••</div>
                </div>
            </div>
            <div style={{ ...abs, right: 24, bottom: 20, display: "flex" }}>
                <span style={{ width: 32, height: 32, borderRadius: "50%", background: look.mark }} />
                <span style={{ width: 32, height: 32, borderRadius: "50%", background: "#FFD9B0", marginLeft: -12 }} />
            </div>

            {sheen && (
                <div
                    style={{ ...abs, top: 0, bottom: 0, left: 0, width: 50, background: "rgba(255,255,255,.07)", pointerEvents: "none", animation: "sheen 4.5s ease-in-out infinite" }}
                />
            )}
        </div>
    );
}

export default function CardStack() {
    const ref = useRef<HTMLDivElement>(null);
    const [s, setS] = useState(1);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const fit = () => setS(Math.min(1, el.clientWidth / 460));
        fit();
        const ro = new ResizeObserver(fit);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    return (
        <div ref={ref} style={{ width: "100%" }}>
            <div style={{ position: "relative", width: 360 * s, height: 310 * s, margin: "0 auto" }}>
                <div style={{ ...abs, left: 0, top: 0, width: 360, height: 310, transform: `scale(${s})`, transformOrigin: "top left", perspective: 1000 }}>
                    <div style={{ ...abs, left: 35, top: 24, transform: "rotate(6deg)" }}>
                        <CardFace look={orange} />
                    </div>
                    <div style={{ ...abs, left: 0, top: 60, animation: "tilt 9s ease-in-out infinite" }}>
                        <CardFace look={brown} sheen />
                    </div>
                </div>
            </div>
        </div>
    );
}