import { useState, useRef, useMemo, useCallback } from "react";

// ── 초기 데이터 ──────────────────────────────────────────────
const SUPPLIERS = [
  { id: "s1", name: "리코파(주)", contact: "02-1234-5678", email: "order@ricopha.co.kr", lead: 3 },
  { id: "s2", name: "액티메디", contact: "02-9876-5432", email: "supply@actimedi.com", lead: 5 },
  { id: "s3", name: "메디라인코리아", contact: "031-555-1234", email: "kr@mediline.com", lead: 7 },
  { id: "s4", name: "한국존슨앤드존슨", contact: "02-2030-0114", email: "order@jnj.kr", lead: 10 },
];
const CATEGORIES = ["수술용품", "창상보호", "소모품", "재활기기", "의약품", "진단검사", "보호장구"];
const INIT_ITEMS = [
  { id: "i1",  name: "AccuPulse ALPHA",    model: "AP-100",  cat: "수술용품", stock: 3,  min: 5,  max: 20,  unit: "ea",   price: 185000,  supplierId: "s1", barcode: "8801234001001", location: "창고A-1",   expiry: null },
  { id: "i2",  name: "ARCBAN FILM",         model: "ARF-50",  cat: "창상보호", stock: 48, min: 20, max: 100, unit: "장",   price: 12000,   supplierId: "s1", barcode: "8801234002002", location: "창고A-2",   expiry: "2026-12" },
  { id: "i3",  name: "관절경 슬리브 6mm",   model: "AS-6",   cat: "수술용품", stock: 2,  min: 10, max: 40,  unit: "ea",   price: 45000,   supplierId: "s1", barcode: "8801234003003", location: "수술실B",   expiry: null },
  { id: "i4",  name: "흡인 튜브 세트",      model: "ST-200", cat: "소모품",   stock: 15, min: 10, max: 50,  unit: "set",  price: 8500,    supplierId: "s3", barcode: "8803333004004", location: "창고B-1",   expiry: "2027-06" },
  { id: "i5",  name: "exoPill 표면근전도",  model: "EP-01",  cat: "재활기기", stock: 1,  min: 2,  max: 5,   unit: "대",   price: 3200000, supplierId: "s2", barcode: "8802222005005", location: "재활실",    expiry: null },
  { id: "i6",  name: "SOLION 보행분석기",   model: "SL-02",  cat: "재활기기", stock: 1,  min: 1,  max: 3,   unit: "대",   price: 4500000, supplierId: "s2", barcode: "8802222006006", location: "재활실",    expiry: null },
  { id: "i7",  name: "봉합사 흡수성 세트",  model: "SU-ABS", cat: "수술용품", stock: 22, min: 15, max: 60,  unit: "box",  price: 35000,   supplierId: "s4", barcode: "8804444007007", location: "수술실A",   expiry: "2026-09" },
  { id: "i8",  name: "일회용 드레이프",     model: "DR-L",   cat: "소모품",   stock: 6,  min: 10, max: 40,  unit: "장",   price: 9800,    supplierId: "s3", barcode: "8803333008008", location: "창고B-2",   expiry: "2027-03" },
  { id: "i9",  name: "수술용 장갑 M",       model: "GL-M",   cat: "보호장구", stock: 120,min: 50, max: 300, unit: "쌍",   price: 1200,    supplierId: "s3", barcode: "8803333009009", location: "창고C",     expiry: "2027-12" },
  { id: "i10", name: "세팔로스포린 주사",   model: "CEF-1G", cat: "의약품",   stock: 8,  min: 20, max: 100, unit: "vial", price: 4500,    supplierId: "s4", barcode: "8804444010010", location: "약품냉장고", expiry: "2026-06" },
  { id: "i11", name: "X-ray 현상액",        model: "XRD-5L", cat: "진단검사", stock: 4,  min: 3,  max: 10,  unit: "통",   price: 28000,   supplierId: "s3", barcode: "8803333011011", location: "영상의학실", expiry: "2026-04" },
  { id: "i12", name: "IV 카테터 22G",       model: "IVC-22", cat: "소모품",   stock: 85, min: 30, max: 200, unit: "ea",   price: 1800,    supplierId: "s3", barcode: "8803333012012", location: "창고B-3",   expiry: "2028-01" },
];
const INIT_LOGS = [
  { id: "l1", itemId: "i1",  type: "in",  qty: 5,  note: "정기 발주",  date: "2026-05-28", user: "박지원" },
  { id: "l2", itemId: "i3",  type: "out", qty: 8,  note: "수술 사용",  date: "2026-06-01", user: "이재훈" },
  { id: "l3", itemId: "i7",  type: "in",  qty: 30, note: "정기 발주",  date: "2026-06-02", user: "박지원" },
  { id: "l4", itemId: "i2",  type: "out", qty: 12, note: "병동 출고",  date: "2026-06-03", user: "최수정" },
  { id: "l5", itemId: "i10", type: "out", qty: 12, note: "처방 출고",  date: "2026-06-04", user: "이재훈" },
  { id: "l6", itemId: "i9",  type: "in",  qty: 100,note: "발주 입고",  date: "2026-06-05", user: "박지원" },
  { id: "l7", itemId: "i4",  type: "out", qty: 5,  note: "처치 사용",  date: "2026-06-05", user: "최수정" },
  { id: "l8", itemId: "i12", type: "in",  qty: 50, note: "정기 발주",  date: "2026-06-06", user: "박지원" },
];

// ── 유틸 ──────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 9);
const pct = (s, mx) => Math.min(100, Math.round((s / mx) * 100));
const fmt = (n) => n?.toLocaleString("ko-KR");
const TODAY = "2026-06-06";
const stockStatus = (item) => {
  if (item.stock === 0) return "empty";
  if (item.stock < item.min) return "low";
  if (item.stock >= item.max * 0.9) return "full";
  return "ok";
};
// 유효기한 임박: YYYY-MM 형식 → 오늘로부터 남은 달 계산
const expiryStatus = (expiry) => {
  if (!expiry) return null;
  const [ey, em] = expiry.split("-").map(Number);
  const [ty, tm] = TODAY.split("-").map(Number);
  const diff = (ey - ty) * 12 + (em - tm);
  if (diff < 0) return "expired";
  if (diff <= 1) return "critical";
  if (diff <= 3) return "warning";
  return "ok";
};
const expiryLabel = (expiry) => {
  if (!expiry) return null;
  const s = expiryStatus(expiry);
  if (s === "expired") return "만료";
  if (s === "critical") return "1개월내";
  if (s === "warning") return "3개월내";
  return null;
};

// ── 색상 ──────────────────────────────────────────────────────
const C = {
  bg: "#0a0e1a", surface: "#111827", surface2: "#1a2235", border: "#1f2d45",
  accent: "#00d4ff", accentDim: "#00d4ff22",
  green: "#00e676", greenDim: "#00e67622",
  amber: "#ffab40", amberDim: "#ffab4022",
  red: "#ff5252", redDim: "#ff525222",
  purple: "#ce93d8", purpleDim: "#ce93d822",
  orange: "#ff9800", orangeDim: "#ff980022",
  text: "#e8eaf6", textMuted: "#546e7a", textSub: "#90a4ae",
};
const S = {
  app: { background: C.bg, minHeight: "100vh", color: C.text, fontFamily: "'JetBrains Mono','Fira Code',monospace", fontSize: 13 },
  topbar: { background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "0 20px", height: 52, display: "flex", alignItems: "center", gap: 14, position: "sticky", top: 0, zIndex: 100 },
  logo: { color: C.accent, fontWeight: 700, fontSize: 16, letterSpacing: 2 },
  layout: { display: "grid", gridTemplateColumns: "200px 1fr", minHeight: "calc(100vh - 52px)" },
  nav: { background: C.surface, borderRight: `1px solid ${C.border}`, padding: "16px 0" },
  navItem: (a) => ({ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", cursor: "pointer", fontSize: 12, fontWeight: a ? 600 : 400, color: a ? C.accent : C.textSub, background: a ? C.accentDim : "transparent", borderLeft: `2px solid ${a ? C.accent : "transparent"}`, transition: "all 0.15s", letterSpacing: 1 }),
  content: { padding: 20, overflow: "auto" },
  card: (x = {}) => ({ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, ...x }),
  badge: (color, bg) => ({ background: bg, color, fontSize: 10, padding: "2px 8px", borderRadius: 4, fontWeight: 600, letterSpacing: 1, display: "inline-block" }),
  btn: (v = "default") => {
    const m = { default: { bg: C.surface2, color: C.textSub, border: C.border }, primary: { bg: C.accent, color: C.bg, border: C.accent }, danger: { bg: C.redDim, color: C.red, border: C.red }, success: { bg: C.greenDim, color: C.green, border: C.green }, warning: { bg: C.amberDim, color: C.amber, border: C.amber }, purple: { bg: C.purpleDim, color: C.purple, border: C.purple } };
    const vv = m[v] || m.default;
    return { background: vv.bg, color: vv.color, border: `1px solid ${vv.border}`, borderRadius: 6, padding: "6px 14px", fontSize: 11, fontWeight: 600, cursor: "pointer", letterSpacing: 1, fontFamily: "inherit" };
  },
  input: { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 6, padding: "7px 12px", fontSize: 12, color: C.text, outline: "none", fontFamily: "inherit" },
};

function StockBadge({ item }) {
  const s = stockStatus(item);
  const m = { empty: [C.red, C.redDim, "재고없음"], low: [C.amber, C.amberDim, "부족"], ok: [C.green, C.greenDim, "정상"], full: [C.purple, C.purpleDim, "과잉"] };
  const [col, bg, label] = m[s];
  return <span style={S.badge(col, bg)}>{label}</span>;
}
function StockBar({ item }) {
  const p = pct(item.stock, item.max);
  const s = stockStatus(item);
  const col = s === "empty" ? C.red : s === "low" ? C.amber : s === "full" ? C.purple : C.green;
  return <div style={{ height: 4, borderRadius: 2, background: C.border, overflow: "hidden" }}><div style={{ height: "100%", width: `${p}%`, background: col, borderRadius: 2, transition: "width 0.4s" }} /></div>;
}
function Modal({ title, onClose, children, width = 480 }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div style={{ ...S.card(), width, maxHeight: "88vh", overflow: "auto", padding: 24 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: C.accent, letterSpacing: 2 }}>{title}</span>
          <button onClick={onClose} style={{ ...S.btn(), padding: "4px 10px" }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
function Field({ label, children }) {
  return <div style={{ marginBottom: 12 }}><div style={{ fontSize: 10, color: C.textMuted, marginBottom: 5, letterSpacing: 1 }}>{label}</div>{children}</div>;
}

// ══════════════════════════════════════════════
// 1. 엑셀 내보내기 유틸
// ══════════════════════════════════════════════
function exportToCSV(items, logs, suppliers) {
  // 재고 현황 CSV
  const headers = ["품목ID","품목명","모델","카테고리","재고","단위","최소","최대","단가","재고액","공급업체","위치","바코드","유효기한","상태"];
  const rows = items.map(i => [
    i.id, i.name, i.model, i.cat, i.stock, i.unit, i.min, i.max, i.price,
    i.stock * i.price,
    suppliers.find(s => s.id === i.supplierId)?.name || "",
    i.location, i.barcode || "", i.expiry || "",
    stockStatus(i)
  ]);
  const csvContent = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const BOM = "\uFEFF"; // UTF-8 BOM for Excel Korean
  const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `뉴민병원_재고현황_${TODAY}.csv`; a.click();
  URL.revokeObjectURL(url);
}
function exportLogCSV(logs, items) {
  const headers = ["이력ID","날짜","품목명","유형","수량","담당자","비고"];
  const rows = [...logs].reverse().map(l => {
    const item = items.find(i => i.id === l.itemId);
    return [l.id, l.date, item?.name || "", l.type === "in" ? "입고" : "출고", l.qty, l.user, l.note];
  });
  const csvContent = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const BOM = "\uFEFF";
  const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `뉴민병원_입출고이력_${TODAY}.csv`; a.click();
  URL.revokeObjectURL(url);
}

// ══════════════════════════════════════════════
// 2. Claude AI 발주 초안 패널
// ══════════════════════════════════════════════
function AIDraftPanel({ items, suppliers, onClose }) {
  const [messages, setMessages] = useState([
    { role: "bot", text: "안녕하세요! 뉴민병원 재고 AI입니다.\n발주 초안 작성, 재고 분석, 공급업체 연락 등을 도와드립니다." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const msgRef = useRef(null);

  const lowItems = items.filter(i => stockStatus(i) === "low" || stockStatus(i) === "empty");
  const expiryItems = items.filter(i => {
    const s = expiryStatus(i.expiry);
    return s === "critical" || s === "expired";
  });

  const scrollBottom = () => { setTimeout(() => { if (msgRef.current) msgRef.current.scrollTop = msgRef.current.scrollHeight; }, 50); };

  const addMsg = (role, text) => {
    setMessages(p => [...p, { role, text }]);
    scrollBottom();
  };

  const ask = async (prompt) => {
    if (loading) return;
    addMsg("user", prompt);
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `당신은 뉴민병원(정형외과/재활의학과 전문) 의료기기·소모품 재고관리 AI입니다.
현재 재고 현황:
부족 품목: ${lowItems.map(i => `${i.name}(현재${i.stock}${i.unit}/최소${i.min}${i.unit})`).join(", ") || "없음"}
유효기한 임박: ${expiryItems.map(i => `${i.name}(${i.expiry})`).join(", ") || "없음"}
주요 공급업체: 리코파(주)(AccuPulse ALPHA, ARCBAN FILM 등), 액티메디(재활기기)
실용적이고 간결한 한국어 답변. 발주 이메일은 실제 사용 가능한 형식으로.`,
          messages: [{ role: "user", content: prompt }]
        })
      });
      const data = await res.json();
      const text = data.content?.find(b => b.type === "text")?.text || "응답 오류";
      addMsg("bot", text);
    } catch (e) {
      addMsg("bot", "연결 오류가 발생했습니다.");
    }
    setLoading(false);
  };

  const quickPrompts = [
    { label: "부족품목 발주 초안", prompt: `현재 재고 부족 품목(${lowItems.map(i=>i.name).join(", ")})에 대한 발주 이메일 초안을 각 공급업체별로 작성해주세요.` },
    { label: "유효기한 임박 조치", prompt: `유효기한 임박 품목(${expiryItems.map(i=>`${i.name} ${i.expiry}`).join(", ")})에 대한 처리 방안을 제안해주세요.` },
    { label: "재고 현황 요약", prompt: `현재 전체 재고 현황을 요약하고 우선순위 조치 사항을 정리해주세요. 전체 품목: ${items.length}종, 부족: ${lowItems.length}건` },
    { label: "리코파 정기발주", prompt: "리코파(주)에게 AccuPulse ALPHA, ARCBAN FILM, 관절경 슬리브 6mm 정기발주 이메일을 작성해주세요." },
  ];

  return (
    <div style={{ position: "fixed", right: 0, top: 52, bottom: 0, width: 380, background: C.surface, borderLeft: `1px solid ${C.border}`, display: "flex", flexDirection: "column", zIndex: 150 }}>
      <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: C.green, display: "inline-block" }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: C.accent, letterSpacing: 1 }}>CLAUDE AI</span>
          <span style={{ fontSize: 10, color: C.textMuted }}>발주 어시스턴트</span>
        </div>
        <button style={{ ...S.btn(), padding: "3px 9px" }} onClick={onClose}>✕</button>
      </div>
      {/* 빠른 버튼 */}
      <div style={{ padding: "10px 12px", borderBottom: `1px solid ${C.border}`, display: "flex", flexWrap: "wrap", gap: 6 }}>
        {quickPrompts.map(q => (
          <button key={q.label} style={{ ...S.btn("default"), padding: "4px 9px", fontSize: 10 }} onClick={() => ask(q.prompt)}>{q.label}</button>
        ))}
      </div>
      {/* 메시지 */}
      <div ref={msgRef} style={{ flex: 1, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "90%" }}>
            <div style={{ background: m.role === "user" ? C.accentDim : C.surface2, border: `1px solid ${m.role === "user" ? C.accent + "44" : C.border}`, borderRadius: 8, padding: "8px 12px", fontSize: 12, color: m.role === "user" ? C.accent : C.text, lineHeight: 1.6, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ alignSelf: "flex-start" }}>
            <div style={{ background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 12px", fontSize: 12, color: C.textMuted }}>
              <span style={{ animation: "pulse 1s infinite" }}>● 생성 중...</span>
            </div>
          </div>
        )}
      </div>
      {/* 입력 */}
      <div style={{ padding: 10, borderTop: `1px solid ${C.border}`, display: "flex", gap: 8 }}>
        <input style={{ ...S.input, flex: 1 }} placeholder="질문 또는 요청사항 입력..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && input.trim()) { ask(input.trim()); setInput(""); } }} />
        <button style={{ ...S.btn("primary"), padding: "7px 12px" }} onClick={() => { if (input.trim()) { ask(input.trim()); setInput(""); } }}>▶</button>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════
// 3. 유효기한 임박 알림 컴포넌트
// ══════════════════════════════════════════════
function ExpiryPanel({ items }) {
  const expItems = items.filter(i => i.expiry).map(i => ({ ...i, expiryStatus: expiryStatus(i.expiry) })).filter(i => i.expiryStatus !== "ok").sort((a, b) => a.expiry.localeCompare(b.expiry));
  if (expItems.length === 0) return null;

  const statusConf = {
    expired:  { color: C.red,    bg: C.redDim,    label: "만료됨",   icon: "✕" },
    critical: { color: C.red,    bg: C.redDim,    label: "1개월내",  icon: "⚠" },
    warning:  { color: C.amber,  bg: C.amberDim,  label: "3개월내",  icon: "△" },
  };

  return (
    <div style={{ ...S.card({ padding: 18, marginBottom: 16, borderColor: C.red + "66" }) }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: C.red, fontSize: 16 }}>⏰</span>
          <span style={{ fontSize: 11, color: C.red, letterSpacing: 2, fontWeight: 700 }}>유효기한 임박 알림</span>
        </div>
        <span style={S.badge(C.red, C.redDim)}>{expItems.length}건</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 10 }}>
        {expItems.map(item => {
          const conf = statusConf[item.expiryStatus];
          return (
            <div key={item.id} style={{ ...S.card({ padding: "12px 14px", background: C.surface2, borderColor: conf.color + "55" }) }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                <div style={{ fontSize: 12, fontWeight: 700 }}>{item.name}</div>
                <span style={S.badge(conf.color, conf.bg)}>{conf.icon} {conf.label}</span>
              </div>
              <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 4 }}>{item.model} · {item.cat}</div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                <span style={{ color: C.textSub }}>유효기한: <strong style={{ color: conf.color }}>{item.expiry}</strong></span>
                <span style={{ color: C.textSub }}>재고 {item.stock}{item.unit}</span>
              </div>
              <div style={{ marginTop: 8, fontSize: 10, color: C.textMuted }}>
                {item.expiryStatus === "expired" ? "🔴 즉시 폐기 또는 반품 처리 필요" :
                 item.expiryStatus === "critical" ? "🟠 긴급 사용 또는 교체 계획 수립" :
                 "🟡 사용 계획 수립 및 재발주 검토"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── 대시보드 ──────────────────────────────────────────────────
function Dashboard({ items, logs, suppliers, onExport }) {
  const total = items.length;
  const lowItems = items.filter(i => stockStatus(i) === "low" || stockStatus(i) === "empty");
  const expItems = items.filter(i => { const s = expiryStatus(i.expiry); return s === "critical" || s === "expired"; });
  const totalValue = items.reduce((s, i) => s + i.stock * i.price, 0);
  const catStats = CATEGORIES.map(c => ({ cat: c, count: items.filter(i => i.cat === c).length, value: items.filter(i => i.cat === c).reduce((s, i) => s + i.stock * i.price, 0) })).filter(c => c.count > 0);
  const maxCatVal = Math.max(...catStats.map(c => c.value));

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 11, color: C.textMuted, letterSpacing: 2 }}>// INVENTORY DASHBOARD</div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={S.btn("success")} onClick={() => onExport("stock")}>↓ 재고 CSV</button>
          <button style={S.btn("default")} onClick={() => onExport("log")}>↓ 이력 CSV</button>
        </div>
      </div>

      {/* 유효기한 패널 */}
      <ExpiryPanel items={items} />

      {/* KPI */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { label: "전체 품목", value: total, unit: "종", col: C.accent },
          { label: "부족/품절", value: lowItems.length, unit: "건", col: C.red },
          { label: "유효기한 임박", value: expItems.length, unit: "건", col: C.orange },
          { label: "재고 총액", value: `${fmt(Math.round(totalValue / 10000))}만`, unit: "원", col: C.green },
        ].map(k => (
          <div key={k.label} style={S.card({ padding: "16px 18px" })}>
            <div style={{ fontSize: 10, color: C.textMuted, letterSpacing: 1, marginBottom: 8 }}>{k.label}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: k.col }}>{k.value}<span style={{ fontSize: 12, color: C.textSub, marginLeft: 4 }}>{k.unit}</span></div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        {/* 부족 알림 */}
        <div style={S.card({ padding: 18 })}>
          <div style={{ fontSize: 11, color: C.red, letterSpacing: 2, marginBottom: 12 }}>⚠ 재고 부족 알림</div>
          {lowItems.length === 0 ? <div style={{ color: C.textMuted, fontSize: 12 }}>모든 품목 정상</div> :
           lowItems.map(item => (
            <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: `1px solid ${C.border}` }}>
              <div><div style={{ fontSize: 12, fontWeight: 600 }}>{item.name}</div><div style={{ fontSize: 10, color: C.textMuted, marginTop: 2 }}>현재 {item.stock}{item.unit} / 최소 {item.min}{item.unit}</div></div>
              <StockBadge item={item} />
            </div>
          ))}
        </div>
        {/* 카테고리별 */}
        <div style={S.card({ padding: 18 })}>
          <div style={{ fontSize: 11, color: C.textMuted, letterSpacing: 2, marginBottom: 12 }}>// CATEGORY VALUE</div>
          {catStats.map(c => (
            <div key={c.cat} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 11 }}>{c.cat}</span>
                <span style={{ fontSize: 11, color: C.accent }}>{fmt(Math.round(c.value / 10000))}만원</span>
              </div>
              <div style={{ height: 3, background: C.border, borderRadius: 2 }}>
                <div style={{ height: "100%", width: `${Math.round((c.value / maxCatVal) * 100)}%`, background: C.accent, borderRadius: 2 }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 최근 이력 */}
      <div style={S.card({ padding: 18 })}>
        <div style={{ fontSize: 11, color: C.textMuted, letterSpacing: 2, marginBottom: 12 }}>// RECENT TRANSACTIONS</div>
        <div style={{ display: "grid", gridTemplateColumns: "100px 1fr 80px 70px 80px 90px", gap: 8, padding: "6px 0", borderBottom: `1px solid ${C.border}`, fontSize: 10, color: C.textMuted, letterSpacing: 1 }}>
          <span>날짜</span><span>품목</span><span>유형</span><span>수량</span><span>담당자</span><span>비고</span>
        </div>
        {[...logs].reverse().slice(0, 8).map(l => {
          const item = items.find(i => i.id === l.itemId);
          return (
            <div key={l.id} style={{ display: "grid", gridTemplateColumns: "100px 1fr 80px 70px 80px 90px", gap: 8, padding: "8px 0", borderBottom: `1px solid ${C.border}`, alignItems: "center" }}>
              <span style={{ color: C.textMuted, fontSize: 11 }}>{l.date}</span>
              <span style={{ fontSize: 12, fontWeight: 500 }}>{item?.name}</span>
              <span style={S.badge(l.type === "in" ? C.green : C.amber, l.type === "in" ? C.greenDim : C.amberDim)}>{l.type === "in" ? "▲ 입고" : "▼ 출고"}</span>
              <span style={{ fontWeight: 700, color: l.type === "in" ? C.green : C.amber }}>{l.type === "in" ? "+" : "-"}{l.qty}</span>
              <span style={{ color: C.textSub, fontSize: 11 }}>{l.user}</span>
              <span style={{ color: C.textMuted, fontSize: 11 }}>{l.note}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── 재고 목록 ─────────────────────────────────────────────────
function InventoryList({ items, setItems, logs, setLogs, suppliers, onExport }) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("전체");
  const [statusFilter, setStatusFilter] = useState("전체");
  const [sortBy, setSortBy] = useState("name");
  const [modal, setModal] = useState(null);
  const [txModal, setTxModal] = useState(null);
  const [barcodeInput, setBarcodeInput] = useState("");

  const filtered = useMemo(() => {
    let r = items.filter(i => {
      if (search && !i.name.toLowerCase().includes(search.toLowerCase()) && !i.barcode?.includes(search) && !i.model?.toLowerCase().includes(search.toLowerCase())) return false;
      if (catFilter !== "전체" && i.cat !== catFilter) return false;
      if (statusFilter !== "전체") {
        const s = stockStatus(i);
        if (statusFilter === "부족" && s !== "low" && s !== "empty") return false;
        if (statusFilter === "정상" && s !== "ok") return false;
        if (statusFilter === "과잉" && s !== "full") return false;
        if (statusFilter === "유효기한임박") { const es = expiryStatus(i.expiry); if (es !== "critical" && es !== "expired" && es !== "warning") return false; }
      }
      return true;
    });
    r.sort((a, b) => sortBy === "name" ? a.name.localeCompare(b.name) : sortBy === "stock" ? a.stock - b.stock : sortBy === "value" ? (b.stock * b.price) - (a.stock * a.price) : sortBy === "expiry" ? (a.expiry || "9999").localeCompare(b.expiry || "9999") : 0);
    return r;
  }, [items, search, catFilter, statusFilter, sortBy]);

  const handleBarcode = (e) => {
    if (e.key === "Enter") {
      const found = items.find(i => i.barcode === barcodeInput);
      if (found) { setTxModal({ item: found }); setBarcodeInput(""); }
      else alert("바코드를 찾을 수 없습니다: " + barcodeInput);
    }
  };

  const saveItem = (form) => {
    if (modal.item) setItems(p => p.map(i => i.id === modal.item.id ? { ...i, ...form } : i));
    else setItems(p => [...p, { id: "i" + uid(), ...form }]);
    setModal(null);
  };

  const doTransaction = (item, type, qty, note, user) => {
    const newQty = type === "in" ? item.stock + qty : Math.max(0, item.stock - qty);
    setItems(p => p.map(i => i.id === item.id ? { ...i, stock: newQty } : i));
    setLogs(p => [...p, { id: "l" + uid(), itemId: item.id, type, qty, note, date: TODAY, user }]);
    setTxModal(null);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 11, color: C.textMuted, letterSpacing: 2 }}>// INVENTORY LIST</div>
        <button style={S.btn("success")} onClick={() => onExport("stock")}>↓ CSV 내보내기</button>
      </div>

      {/* 유효기한 임박 배너 */}
      <ExpiryPanel items={items} />

      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        <input style={{ ...S.input, width: 200 }} placeholder="품목명 / 바코드 / 모델" value={search} onChange={e => setSearch(e.target.value)} />
        <input style={{ ...S.input, width: 160, borderColor: C.accent + "66" }} placeholder="바코드/QR 스캔 ↵" value={barcodeInput} onChange={e => setBarcodeInput(e.target.value)} onKeyDown={handleBarcode} />
        <select style={S.input} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
          <option>전체</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select style={S.input} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          {["전체","부족","정상","과잉","유효기한임박"].map(s => <option key={s}>{s}</option>)}
        </select>
        <select style={S.input} value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="name">이름순</option>
          <option value="stock">재고순</option>
          <option value="value">금액순</option>
          <option value="expiry">유효기한순</option>
        </select>
        <button style={S.btn("primary")} onClick={() => setModal({ item: null })}>+ 품목 추가</button>
        <span style={{ marginLeft: "auto", fontSize: 11, color: C.textMuted }}>{filtered.length}건</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 70px 80px 110px 75px 75px 90px 100px", gap: 8, padding: "8px 12px", fontSize: 10, color: C.textMuted, letterSpacing: 1, borderBottom: `1px solid ${C.border}` }}>
        <span>품목명</span><span>카테고리</span><span>재고</span><span>재고율</span><span>단가</span><span>재고액</span><span>유효기한</span><span>액션</span>
      </div>

      {filtered.map(item => {
        const es = expiryStatus(item.expiry);
        const expiryCol = es === "expired" || es === "critical" ? C.red : es === "warning" ? C.amber : C.textMuted;
        return (
          <div key={item.id} style={{ display: "grid", gridTemplateColumns: "2fr 70px 80px 110px 75px 75px 90px 100px", gap: 8, padding: "10px 12px", borderBottom: `1px solid ${C.border}`, alignItems: "center" }}
            onMouseEnter={e => e.currentTarget.style.background = C.surface2}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 12 }}>{item.name}</div>
              <div style={{ fontSize: 10, color: C.textMuted, marginTop: 2 }}>{item.model} · {suppliers.find(s => s.id === item.supplierId)?.name}</div>
            </div>
            <span style={S.badge(C.accent, C.accentDim)}>{item.cat}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{item.stock}<span style={{ fontSize: 10, color: C.textMuted, marginLeft: 3 }}>{item.unit}</span></div>
              <StockBadge item={item} />
            </div>
            <div style={{ paddingRight: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 10, color: C.textMuted }}>
                <span>{item.min}~{item.max}</span><span>{pct(item.stock, item.max)}%</span>
              </div>
              <StockBar item={item} />
            </div>
            <span style={{ color: C.textSub, fontSize: 12 }}>{fmt(item.price)}원</span>
            <span style={{ color: C.accent, fontSize: 12, fontWeight: 600 }}>{fmt(Math.round(item.stock * item.price / 1000))}천</span>
            <div style={{ fontSize: 11 }}>
              {item.expiry ? (
                <span style={{ color: expiryCol, fontWeight: es !== "ok" ? 700 : 400 }}>
                  {item.expiry}
                  {expiryLabel(item.expiry) && <span style={S.badge(expiryCol, expiryCol + "22")}>{expiryLabel(item.expiry)}</span>}
                </span>
              ) : <span style={{ color: C.textMuted }}>-</span>}
            </div>
            <div style={{ display: "flex", gap: 4 }}>
              <button style={{ ...S.btn("success"), padding: "4px 7px", fontSize: 10 }} onClick={() => setTxModal({ item })}>입출고</button>
              <button style={{ ...S.btn(), padding: "4px 7px", fontSize: 10 }} onClick={() => setModal({ item })}>수정</button>
              <button style={{ ...S.btn("danger"), padding: "4px 7px", fontSize: 10 }} onClick={() => { if (window.confirm("삭제하시겠습니까?")) setItems(p => p.filter(i => i.id !== item.id)); }}>삭제</button>
            </div>
          </div>
        );
      })}

      {modal && <ItemFormModal item={modal.item} suppliers={suppliers} onSave={saveItem} onClose={() => setModal(null)} />}
      {txModal && <TxModal item={txModal.item} onDone={doTransaction} onClose={() => setTxModal(null)} />}
    </div>
  );
}

function ItemFormModal({ item, suppliers, onSave, onClose }) {
  const [f, setF] = useState(item || { name: "", model: "", cat: CATEGORIES[0], stock: 0, min: 5, max: 50, unit: "ea", price: 0, supplierId: suppliers[0].id, barcode: "", location: "", expiry: "" });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  return (
    <Modal title={item ? "// EDIT ITEM" : "// ADD ITEM"} onClose={onClose} width={520}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <Field label="품목명"><input style={{ ...S.input, width: "100%" }} value={f.name} onChange={e => set("name", e.target.value)} /></Field>
        <Field label="모델명"><input style={{ ...S.input, width: "100%" }} value={f.model} onChange={e => set("model", e.target.value)} /></Field>
        <Field label="카테고리"><select style={{ ...S.input, width: "100%" }} value={f.cat} onChange={e => set("cat", e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></Field>
        <Field label="공급업체"><select style={{ ...S.input, width: "100%" }} value={f.supplierId} onChange={e => set("supplierId", e.target.value)}>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
        <Field label="현재 재고"><input style={{ ...S.input, width: "100%" }} type="number" value={f.stock} onChange={e => set("stock", +e.target.value)} /></Field>
        <Field label="단위"><input style={{ ...S.input, width: "100%" }} value={f.unit} onChange={e => set("unit", e.target.value)} /></Field>
        <Field label="최소 수량"><input style={{ ...S.input, width: "100%" }} type="number" value={f.min} onChange={e => set("min", +e.target.value)} /></Field>
        <Field label="최대 수량"><input style={{ ...S.input, width: "100%" }} type="number" value={f.max} onChange={e => set("max", +e.target.value)} /></Field>
        <Field label="단가(원)"><input style={{ ...S.input, width: "100%" }} type="number" value={f.price} onChange={e => set("price", +e.target.value)} /></Field>
        <Field label="보관 위치"><input style={{ ...S.input, width: "100%" }} value={f.location} onChange={e => set("location", e.target.value)} /></Field>
        <Field label="바코드/QR"><input style={{ ...S.input, width: "100%" }} value={f.barcode} onChange={e => set("barcode", e.target.value)} /></Field>
        <Field label="유효기한 (YYYY-MM)"><input style={{ ...S.input, width: "100%" }} value={f.expiry || ""} onChange={e => set("expiry", e.target.value)} /></Field>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
        <button style={S.btn()} onClick={onClose}>취소</button>
        <button style={S.btn("primary")} onClick={() => onSave(f)}>저장</button>
      </div>
    </Modal>
  );
}
function TxModal({ item, onDone, onClose }) {
  const [type, setType] = useState("in");
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [user, setUser] = useState("박지원");
  return (
    <Modal title={`// 입출고 · ${item.name}`} onClose={onClose} width={400}>
      <div style={{ marginBottom: 14, display: "flex", gap: 8 }}>
        {["in","out"].map(t => <button key={t} style={{ ...S.btn(t === "in" ? (type === "in" ? "success" : "default") : (type === "out" ? "warning" : "default")), flex: 1, padding: "10px 0" }} onClick={() => setType(t)}>{t === "in" ? "▲ 입고" : "▼ 출고"}</button>)}
      </div>
      <div style={{ ...S.card({ padding: "10px 14px", marginBottom: 14 }), display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, color: C.textMuted }}>현재 재고</span>
        <span style={{ fontWeight: 700, color: C.accent }}>{item.stock} {item.unit}</span>
      </div>
      <Field label="수량"><input style={{ ...S.input, width: "100%" }} type="number" min={1} value={qty} onChange={e => setQty(+e.target.value)} /></Field>
      <Field label="담당자"><input style={{ ...S.input, width: "100%" }} value={user} onChange={e => setUser(e.target.value)} /></Field>
      <Field label="비고"><input style={{ ...S.input, width: "100%" }} value={note} placeholder="사용 목적, 발주번호 등..." onChange={e => setNote(e.target.value)} /></Field>
      <div style={{ marginTop: 8, padding: "8px 12px", background: C.surface2, borderRadius: 6, fontSize: 12, color: C.textSub }}>
        처리 후: <strong style={{ color: type === "in" ? C.green : C.amber }}>{type === "in" ? item.stock + qty : Math.max(0, item.stock - qty)} {item.unit}</strong>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 14 }}>
        <button style={S.btn()} onClick={onClose}>취소</button>
        <button style={S.btn(type === "in" ? "success" : "warning")} onClick={() => onDone(item, type, qty, note, user)}>확인</button>
      </div>
    </Modal>
  );
}

// ── 발주 관리 ─────────────────────────────────────────────────
function OrderManagement({ items, logs, setLogs, setItems, suppliers }) {
  const [orders, setOrders] = useState([]);
  const [modal, setModal] = useState(null);
  const lowItems = items.filter(i => stockStatus(i) === "low" || stockStatus(i) === "empty");

  const createOrder = (item, qty, supplierId, note) => {
    setOrders(p => [...p, { id: "o" + uid(), itemId: item.id, qty, supplierId, note, status: "pending", date: TODAY }]);
    setModal(null);
  };
  const receiveOrder = (order) => {
    setItems(p => p.map(i => i.id === order.itemId ? { ...i, stock: i.stock + order.qty } : i));
    setLogs(p => [...p, { id: "l" + uid(), itemId: order.itemId, type: "in", qty: order.qty, note: "발주 입고 #" + order.id, date: TODAY, user: "시스템" }]);
    setOrders(p => p.map(o => o.id === order.id ? { ...o, status: "received" } : o));
  };

  return (
    <div>
      <div style={{ fontSize: 11, color: C.textMuted, letterSpacing: 2, marginBottom: 16 }}>// ORDER MANAGEMENT</div>
      {lowItems.length > 0 && (
        <div style={{ ...S.card({ padding: 16, marginBottom: 16, borderColor: C.red + "66" }) }}>
          <div style={{ fontSize: 11, color: C.red, letterSpacing: 2, marginBottom: 10 }}>⚠ 발주 필요 품목 ({lowItems.length}건)</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {lowItems.map(item => (
              <button key={item.id} style={{ ...S.btn("danger"), display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "8px 12px" }} onClick={() => setModal({ item, auto: true })}>
                <span style={{ fontWeight: 700 }}>{item.name}</span>
                <span style={{ fontSize: 10, marginTop: 2 }}>현재 {item.stock}{item.unit} → 클릭하여 발주</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <span style={{ fontSize: 12, color: C.textSub }}>발주 내역 ({orders.length}건)</span>
        <button style={S.btn("primary")} onClick={() => setModal({ item: null })}>+ 발주 등록</button>
      </div>
      {orders.length === 0 ? (
        <div style={{ ...S.card({ padding: 32, textAlign: "center" }), color: C.textMuted, fontSize: 12 }}>등록된 발주가 없습니다</div>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 80px 100px 80px 90px 100px", gap: 8, padding: "8px 12px", fontSize: 10, color: C.textMuted, letterSpacing: 1, borderBottom: `1px solid ${C.border}` }}>
            <span>품목</span><span>수량</span><span>공급업체</span><span>발주일</span><span>상태</span><span>비고</span><span>액션</span>
          </div>
          {orders.map(o => {
            const item = items.find(i => i.id === o.itemId);
            const sup = suppliers.find(s => s.id === o.supplierId);
            return (
              <div key={o.id} style={{ display: "grid", gridTemplateColumns: "1fr 80px 80px 100px 80px 90px 100px", gap: 8, padding: "10px 12px", borderBottom: `1px solid ${C.border}`, alignItems: "center" }}>
                <span style={{ fontWeight: 600 }}>{item?.name}</span>
                <span style={{ color: C.accent, fontWeight: 700 }}>{o.qty}{item?.unit}</span>
                <span style={{ fontSize: 11, color: C.textSub }}>{sup?.name}</span>
                <span style={{ fontSize: 11, color: C.textMuted }}>{o.date}</span>
                <span style={S.badge(o.status === "received" ? C.green : C.amber, o.status === "received" ? C.greenDim : C.amberDim)}>{o.status === "received" ? "입고완료" : "대기중"}</span>
                <span style={{ fontSize: 11, color: C.textMuted }}>{o.note}</span>
                <div>{o.status === "pending" && <button style={{ ...S.btn("success"), padding: "4px 10px" }} onClick={() => receiveOrder(o)}>입고처리</button>}</div>
              </div>
            );
          })}
        </>
      )}
      {modal && (
        <Modal title="// NEW ORDER" onClose={() => setModal(null)} width={420}>
          <OrderForm items={items} suppliers={suppliers} defaultItem={modal.item} onSave={createOrder} onClose={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}
function OrderForm({ items, suppliers, defaultItem, onSave, onClose }) {
  const [itemId, setItemId] = useState(defaultItem?.id || items[0]?.id);
  const [qty, setQty] = useState(defaultItem ? defaultItem.max - defaultItem.stock : 10);
  const [supplierId, setSupplierId] = useState(defaultItem?.supplierId || suppliers[0].id);
  const [note, setNote] = useState("");
  const item = items.find(i => i.id === itemId);
  return (
    <>
      <Field label="품목"><select style={{ ...S.input, width: "100%" }} value={itemId} onChange={e => setItemId(e.target.value)}>{items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}</select></Field>
      {item && <div style={{ ...S.card({ padding: "8px 12px", marginBottom: 12 }), fontSize: 11, color: C.textSub }}>현재 {item.stock}{item.unit} · 최소 {item.min} · 최대 {item.max}</div>}
      <Field label="발주 수량"><input style={{ ...S.input, width: "100%" }} type="number" min={1} value={qty} onChange={e => setQty(+e.target.value)} /></Field>
      <Field label="공급업체"><select style={{ ...S.input, width: "100%" }} value={supplierId} onChange={e => setSupplierId(e.target.value)}>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
      <Field label="비고"><input style={{ ...S.input, width: "100%" }} value={note} onChange={e => setNote(e.target.value)} /></Field>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
        <button style={S.btn()} onClick={onClose}>취소</button>
        <button style={S.btn("primary")} onClick={() => onSave(item, qty, supplierId, note)}>발주 등록</button>
      </div>
    </>
  );
}

// ── 공급업체 ──────────────────────────────────────────────────
function SupplierManagement({ suppliers, setSuppliers, items }) {
  const [modal, setModal] = useState(null);
  const [f, setF] = useState({});
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const save = () => {
    if (modal === "edit") setSuppliers(p => p.map(s => s.id === f.id ? f : s));
    else setSuppliers(p => [...p, { id: "s" + uid(), ...f }]);
    setModal(null);
  };
  return (
    <div>
      <div style={{ fontSize: 11, color: C.textMuted, letterSpacing: 2, marginBottom: 16 }}>// SUPPLIER MANAGEMENT</div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
        <button style={S.btn("primary")} onClick={() => { setF({ name: "", contact: "", email: "", lead: 7 }); setModal("add"); }}>+ 공급업체 추가</button>
      </div>
      <div style={{ display: "grid", gap: 12 }}>
        {suppliers.map(s => {
          const myItems = items.filter(i => i.supplierId === s.id);
          const totalVal = myItems.reduce((sum, i) => sum + i.stock * i.price, 0);
          return (
            <div key={s.id} style={S.card({ padding: 18 })}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: C.accent }}>{s.name}</div>
                  <div style={{ fontSize: 11, color: C.textMuted, marginTop: 3 }}>리드타임 {s.lead}일</div>
                </div>
                <button style={{ ...S.btn(), padding: "4px 10px" }} onClick={() => { setF(s); setModal("edit"); }}>수정</button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 12 }}>
                <div><div style={{ fontSize: 10, color: C.textMuted, marginBottom: 3 }}>연락처</div><div style={{ fontSize: 12 }}>{s.contact}</div></div>
                <div><div style={{ fontSize: 10, color: C.textMuted, marginBottom: 3 }}>이메일</div><div style={{ fontSize: 12 }}>{s.email}</div></div>
                <div><div style={{ fontSize: 10, color: C.textMuted, marginBottom: 3 }}>납품현황</div><div style={{ fontSize: 12, color: C.accent, fontWeight: 700 }}>{myItems.length}종 · {fmt(Math.round(totalVal / 10000))}만원</div></div>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {myItems.map(i => <span key={i.id} style={S.badge(C.textSub, C.surface2)}>{i.name}</span>)}
              </div>
            </div>
          );
        })}
      </div>
      {modal && (
        <Modal title={modal === "edit" ? "// EDIT SUPPLIER" : "// ADD SUPPLIER"} onClose={() => setModal(null)} width={400}>
          <Field label="업체명"><input style={{ ...S.input, width: "100%" }} value={f.name || ""} onChange={e => set("name", e.target.value)} /></Field>
          <Field label="연락처"><input style={{ ...S.input, width: "100%" }} value={f.contact || ""} onChange={e => set("contact", e.target.value)} /></Field>
          <Field label="이메일"><input style={{ ...S.input, width: "100%" }} value={f.email || ""} onChange={e => set("email", e.target.value)} /></Field>
          <Field label="리드타임(일)"><input style={{ ...S.input, width: "100%" }} type="number" value={f.lead || 7} onChange={e => set("lead", +e.target.value)} /></Field>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
            <button style={S.btn()} onClick={() => setModal(null)}>취소</button>
            <button style={S.btn("primary")} onClick={save}>저장</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── 입출고 이력 ───────────────────────────────────────────────
function LogHistory({ logs, items, onExport }) {
  const [filter, setFilter] = useState("전체");
  const [itemFilter, setItemFilter] = useState("전체");
  const filtered = logs.filter(l => {
    if (filter === "입고" && l.type !== "in") return false;
    if (filter === "출고" && l.type !== "out") return false;
    if (itemFilter !== "전체" && l.itemId !== itemFilter) return false;
    return true;
  }).reverse();
  const inQty = logs.filter(l => l.type === "in").reduce((s, l) => s + l.qty, 0);
  const outQty = logs.filter(l => l.type === "out").reduce((s, l) => s + l.qty, 0);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 11, color: C.textMuted, letterSpacing: 2 }}>// TRANSACTION LOG</div>
        <button style={S.btn("success")} onClick={() => onExport("log")}>↓ CSV 내보내기</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 16 }}>
        <div style={S.card({ padding: "14px 18px" })}><div style={{ fontSize: 10, color: C.textMuted, marginBottom: 6 }}>전체 이력</div><div style={{ fontSize: 22, fontWeight: 700, color: C.accent }}>{logs.length}건</div></div>
        <div style={S.card({ padding: "14px 18px" })}><div style={{ fontSize: 10, color: C.textMuted, marginBottom: 6 }}>총 입고량</div><div style={{ fontSize: 22, fontWeight: 700, color: C.green }}>+{inQty}</div></div>
        <div style={S.card({ padding: "14px 18px" })}><div style={{ fontSize: 10, color: C.textMuted, marginBottom: 6 }}>총 출고량</div><div style={{ fontSize: 22, fontWeight: 700, color: C.amber }}>-{outQty}</div></div>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        {["전체","입고","출고"].map(f2 => <button key={f2} style={S.btn(filter === f2 ? (f2 === "입고" ? "success" : f2 === "출고" ? "warning" : "primary") : "default")} onClick={() => setFilter(f2)}>{f2}</button>)}
        <select style={{ ...S.input, marginLeft: "auto" }} value={itemFilter} onChange={e => setItemFilter(e.target.value)}>
          <option value="전체">전체 품목</option>
          {items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "100px 1fr 70px 60px 80px 1fr", gap: 8, padding: "8px 12px", fontSize: 10, color: C.textMuted, letterSpacing: 1, borderBottom: `1px solid ${C.border}` }}>
        <span>날짜</span><span>품목</span><span>유형</span><span>수량</span><span>담당자</span><span>비고</span>
      </div>
      {filtered.map(l => {
        const item = items.find(i => i.id === l.itemId);
        return (
          <div key={l.id} style={{ display: "grid", gridTemplateColumns: "100px 1fr 70px 60px 80px 1fr", gap: 8, padding: "9px 12px", borderBottom: `1px solid ${C.border}`, alignItems: "center" }}>
            <span style={{ color: C.textMuted, fontSize: 11 }}>{l.date}</span>
            <span style={{ fontWeight: 600 }}>{item?.name}</span>
            <span style={S.badge(l.type === "in" ? C.green : C.amber, l.type === "in" ? C.greenDim : C.amberDim)}>{l.type === "in" ? "▲ 입고" : "▼ 출고"}</span>
            <span style={{ fontWeight: 700, color: l.type === "in" ? C.green : C.amber }}>{l.type === "in" ? "+" : "-"}{l.qty}</span>
            <span style={{ fontSize: 11, color: C.textSub }}>{l.user}</span>
            <span style={{ fontSize: 11, color: C.textMuted }}>{l.note}</span>
          </div>
        );
      })}
    </div>
  );
}

// ── 통계 ──────────────────────────────────────────────────────
function Statistics({ items, logs }) {
  const catStats = CATEGORIES.map(c => {
    const its = items.filter(i => i.cat === c);
    return { cat: c, count: its.length, value: its.reduce((s, i) => s + i.stock * i.price, 0), low: its.filter(i => stockStatus(i) === "low" || stockStatus(i) === "empty").length };
  }).filter(c => c.count > 0);
  const maxVal = Math.max(...catStats.map(c => c.value));
  const topValue = [...items].sort((a, b) => (b.stock * b.price) - (a.stock * a.price)).slice(0, 5);
  const topUsed = [...items].map(i => ({ ...i, used: logs.filter(l => l.itemId === i.id && l.type === "out").reduce((s, l) => s + l.qty, 0) })).sort((a, b) => b.used - a.used).slice(0, 5);
  const expiryAlerts = items.filter(i => { const s = expiryStatus(i.expiry); return s && s !== "ok"; });

  return (
    <div>
      <div style={{ fontSize: 11, color: C.textMuted, letterSpacing: 2, marginBottom: 16 }}>// STATISTICS</div>

      {/* 유효기한 요약 */}
      {expiryAlerts.length > 0 && (
        <div style={S.card({ padding: 18, marginBottom: 16, borderColor: C.orange + "66" })}>
          <div style={{ fontSize: 11, color: C.orange, letterSpacing: 2, marginBottom: 12 }}>⏰ 유효기한 현황</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
            {["expired","critical","warning"].map(st => {
              const its = expiryAlerts.filter(i => expiryStatus(i.expiry) === st);
              const conf = { expired: [C.red, "만료됨"], critical: [C.red, "1개월내"], warning: [C.amber, "3개월내"] }[st];
              return (
                <div key={st} style={S.card({ padding: "12px 14px", background: C.surface2 })}>
                  <div style={{ fontSize: 10, color: conf[0], marginBottom: 4 }}>{conf[1]}</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: conf[0] }}>{its.length}<span style={{ fontSize: 11, color: C.textMuted, marginLeft: 4 }}>건</span></div>
                  <div style={{ fontSize: 10, color: C.textMuted, marginTop: 4 }}>{its.map(i => i.name).join(", ") || "-"}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={S.card({ padding: 18 })}>
          <div style={{ fontSize: 11, color: C.textMuted, letterSpacing: 2, marginBottom: 14 }}>카테고리별 재고 현황</div>
          {catStats.map(c => (
            <div key={c.cat} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{c.cat}</span>
                  {c.low > 0 && <span style={S.badge(C.red, C.redDim)}>{c.low}건 부족</span>}
                </div>
                <span style={{ fontSize: 11, color: C.accent }}>{fmt(Math.round(c.value / 10000))}만원</span>
              </div>
              <div style={{ height: 6, background: C.border, borderRadius: 3 }}>
                <div style={{ height: "100%", width: `${Math.round((c.value / maxVal) * 100)}%`, background: C.accent, borderRadius: 3 }} />
              </div>
              <div style={{ fontSize: 10, color: C.textMuted, marginTop: 3 }}>{c.count}종</div>
            </div>
          ))}
        </div>
        <div style={S.card({ padding: 18 })}>
          <div style={{ fontSize: 11, color: C.textMuted, letterSpacing: 2, marginBottom: 14 }}>재고액 TOP 5</div>
          {topValue.map((item, idx) => (
            <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
              <span style={{ width: 20, height: 20, borderRadius: "50%", background: idx === 0 ? C.accent : C.surface2, color: idx === 0 ? C.bg : C.textSub, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{idx + 1}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{item.name}</div>
                <div style={{ fontSize: 10, color: C.textMuted }}>{item.stock}{item.unit} × {fmt(item.price)}원</div>
              </div>
              <span style={{ color: C.accent, fontWeight: 700 }}>{fmt(Math.round(item.stock * item.price / 10000))}만</span>
            </div>
          ))}
        </div>
      </div>
      <div style={S.card({ padding: 18 })}>
        <div style={{ fontSize: 11, color: C.textMuted, letterSpacing: 2, marginBottom: 14 }}>출고 많은 품목 TOP 5</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 12 }}>
          {topUsed.map((item, idx) => (
            <div key={item.id} style={S.card({ padding: "12px 14px", background: C.surface2 })}>
              <div style={{ fontSize: 10, color: C.textMuted, marginBottom: 4 }}>#{idx + 1}</div>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>{item.name}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: C.amber }}>{item.used}</div>
              <div style={{ fontSize: 10, color: C.textMuted }}>총 출고량</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── 메인 앱 ──────────────────────────────────────────────────
const PAGES = [
  { id: "dashboard", label: "DASHBOARD",  icon: "◈" },
  { id: "inventory", label: "재고 목록",   icon: "▦" },
  { id: "orders",    label: "발주 관리",   icon: "⊞" },
  { id: "suppliers", label: "공급업체",    icon: "◉" },
  { id: "logs",      label: "입출고 이력", icon: "≡" },
  { id: "stats",     label: "통계",        icon: "▣" },
];

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [items, setItems] = useState(INIT_ITEMS);
  const [logs, setLogs] = useState(INIT_LOGS);
  const [suppliers, setSuppliers] = useState(SUPPLIERS);
  const [aiOpen, setAiOpen] = useState(false);

  const lowCount = items.filter(i => stockStatus(i) === "low" || stockStatus(i) === "empty").length;
  const expiryCount = items.filter(i => { const s = expiryStatus(i.expiry); return s === "critical" || s === "expired"; }).length;

  const handleExport = useCallback((type) => {
    if (type === "stock") exportToCSV(items, logs, suppliers);
    else exportLogCSV(logs, items);
  }, [items, logs, suppliers]);

  return (
    <div style={{ ...S.app, marginRight: aiOpen ? 380 : 0 }}>
      {/* 상단바 */}
      <div style={S.topbar}>
        <span style={S.logo}>MediStock</span>
        <span style={{ fontSize: 11, color: C.textMuted }}>뉴민병원 재고관리 시스템</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 10, alignItems: "center" }}>
          {expiryCount > 0 && (
            <span style={{ ...S.badge(C.orange, C.orangeDim), cursor: "pointer" }} onClick={() => setPage("inventory")}>
              ⏰ 유효기한 {expiryCount}건
            </span>
          )}
          {lowCount > 0 && (
            <span style={{ ...S.badge(C.red, C.redDim), cursor: "pointer" }} onClick={() => setPage("orders")}>
              ⚠ 부족 {lowCount}건
            </span>
          )}
          <button style={{ ...S.btn(aiOpen ? "primary" : "purple"), padding: "5px 14px" }} onClick={() => setAiOpen(v => !v)}>
            {aiOpen ? "✕ AI 닫기" : "✦ AI 어시스턴트"}
          </button>
          <span style={{ fontSize: 11, color: C.textMuted }}>
            {new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" })}
          </span>
        </div>
      </div>

      <div style={S.layout}>
        {/* 사이드 네비 */}
        <nav style={S.nav}>
          {PAGES.map(p => (
            <div key={p.id} style={S.navItem(page === p.id)} onClick={() => setPage(p.id)}>
              <span style={{ fontSize: 16 }}>{p.icon}</span>
              <span>{p.label}</span>
              {p.id === "orders" && lowCount > 0 && <span style={{ marginLeft: "auto", ...S.badge(C.red, C.redDim), padding: "1px 5px" }}>{lowCount}</span>}
              {p.id === "inventory" && expiryCount > 0 && <span style={{ marginLeft: "auto", ...S.badge(C.orange, C.orangeDim), padding: "1px 5px" }}>⏰{expiryCount}</span>}
            </div>
          ))}
          <div style={{ margin: "16px 20px 8px", fontSize: 10, color: C.textMuted, letterSpacing: 1 }}>// 품목 현황</div>
          {CATEGORIES.map(c => {
            const count = items.filter(i => i.cat === c).length;
            if (!count) return null;
            return (
              <div key={c} style={{ padding: "5px 20px", display: "flex", justifyContent: "space-between", fontSize: 11, color: C.textMuted }}>
                <span>{c}</span><span style={{ color: C.accent }}>{count}</span>
              </div>
            );
          })}
        </nav>

        {/* 콘텐츠 */}
        <main style={S.content}>
          {page === "dashboard" && <Dashboard items={items} logs={logs} suppliers={suppliers} onExport={handleExport} />}
          {page === "inventory" && <InventoryList items={items} setItems={setItems} logs={logs} setLogs={setLogs} suppliers={suppliers} onExport={handleExport} />}
          {page === "orders"    && <OrderManagement items={items} logs={logs} setLogs={setLogs} setItems={setItems} suppliers={suppliers} />}
          {page === "suppliers" && <SupplierManagement suppliers={suppliers} setSuppliers={setSuppliers} items={items} />}
          {page === "logs"      && <LogHistory logs={logs} items={items} onExport={handleExport} />}
          {page === "stats"     && <Statistics items={items} logs={logs} />}
        </main>
      </div>

      {/* AI 패널 */}
      {aiOpen && <AIDraftPanel items={items} suppliers={suppliers} onClose={() => setAiOpen(false)} />}
    </div>
  );
}
