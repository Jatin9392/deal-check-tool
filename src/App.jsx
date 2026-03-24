import { useState, useEffect, useRef } from "react";

const SCENARIOS = [
  {
    label: "Strategic — WA Mining Corp",
    customer: "WA Mining Corp",
    segment: "Strategic",
    product: "Heavy Equipment Consumables",
    term: "24-month Framework Agreement",
    listPrice: 480000,
    discount: 14,
    volume: 2200,
    freightRate: 0.022,
    volumeRebateRate: 0.045,
  },
  {
    label: "Transactional — Fulton Hogan",
    customer: "Fulton Hogan",
    segment: "Transactional",
    product: "Road Construction Supplies",
    term: "Spot Purchase",
    listPrice: 85000,
    discount: 8,
    volume: 600,
    freightRate: 0.035,
    volumeRebateRate: 0.015,
  },
  {
    label: "At-risk — Cleanaway Ltd",
    customer: "Cleanaway Ltd",
    segment: "Growth",
    product: "Waste Management Components",
    term: "12-month Supply Agreement",
    listPrice: 210000,
    discount: 26,
    volume: 900,
    freightRate: 0.028,
    volumeRebateRate: 0.025,
  },
];

const SEGMENT_STYLES = {
  Strategic: { bg: "#0f2744", color: "#60a5fa", border: "#1d4ed8" },
  Growth: { bg: "#14291a", color: "#4ade80", border: "#16a34a" },
  Transactional: { bg: "#1c1c1c", color: "#a3a3a3", border: "#404040" },
};

const COST_BASE_RATE = 0.62;

function calcWaterfall(listPrice, discountPct, volume, freightRate, volumeRebateRate) {
  const volumeRebate = listPrice * volumeRebateRate;
  const negotiatedDiscount = listPrice * (discountPct / 100);
  const freight = listPrice * freightRate;
  const netRealised = listPrice - volumeRebate - negotiatedDiscount - freight;
  const cogs = listPrice * COST_BASE_RATE;
  const grossMargin = netRealised - cogs;
  const marginPct = (grossMargin / netRealised) * 100;
  return { listPrice, volumeRebate, negotiatedDiscount, freight, netRealised, cogs, grossMargin, marginPct };
}

function getStatus(marginPct) {
  if (marginPct >= 22) return { label: "Approvable", color: "#22c55e", bg: "#052e16", border: "#166534" };
  if (marginPct >= 16) return { label: "Escalate", color: "#f59e0b", bg: "#1c1100", border: "#92400e" };
  return { label: "Reject / Renegotiate", color: "#f87171", bg: "#1c0a0a", border: "#991b1b" };
}

function getAssessment(marginPct, customer, discountPct, netRealised) {
  if (marginPct >= 22) {
    return `This deal with ${customer} is within approved parameters and clears the contribution margin floor. The negotiated discount of ${discountPct.toFixed(1)}% sits below the framework ceiling, and net realised of $${netRealised.toLocaleString(undefined, { maximumFractionDigits: 0 })} supports full cost recovery with adequate buffer. Recommend approving at current terms — no price escalation clause required.`;
  }
  if (marginPct >= 16) {
    return `The ${customer} deal is below the 22% approval threshold and requires commercial director escalation before execution. The negotiated discount has compressed contribution margin to a level that leaves limited buffer against freight volatility or volume shortfall. Recommend issuing a counter-offer targeting a ${Math.min(discountPct - 3, 20).toFixed(1)}% discount ceiling, or securing a volume commitment uplift to restore margin via rebate recovery.`;
  }
  return `This ${customer} deal does not meet the floor price requirement and cannot be approved at current terms. At ${discountPct.toFixed(1)}% discount, the contribution margin falls below the 16% minimum, creating negative risk-adjusted value when factoring in freight exposure and price escalation clauses. Reject current submission and renegotiate: reduce discount to ≤18%, introduce a volume commitment penalty clause, or reprice freight recovery as a line item.`;
}

function WaterfallBar({ label, value, total, color, dimColor, isDeduction }) {
  const width = Math.max(2, (Math.abs(value) / total) * 100);
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", color: "#71717a" }}>
        <span>{label}</span>
        <span style={{ color: isDeduction ? "#f87171" : "#e4e4e7", fontVariantNumeric: "tabular-nums" }}>
          {isDeduction ? "−" : ""}${Math.abs(value).toLocaleString(undefined, { maximumFractionDigits: 0 })}
        </span>
      </div>
      <div style={{ height: 10, background: "#18181b", borderRadius: 2, overflow: "hidden" }}>
        <div style={{
          height: "100%",
          width: `${width}%`,
          background: isDeduction ? dimColor : color,
          borderRadius: 2,
          transition: "width 0.35s cubic-bezier(0.4,0,0.2,1)",
        }} />
      </div>
    </div>
  );
}

export default function DealDeskCopilot() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [discount, setDiscount] = useState(SCENARIOS[0].discount);
  const [volume, setVolume] = useState(SCENARIOS[0].volume);
  const [copied, setCopied] = useState(false);
  const prevScenario = useRef(0);

  const scenario = SCENARIOS[scenarioIdx];

  useEffect(() => {
    if (scenarioIdx !== prevScenario.current) {
      setDiscount(SCENARIOS[scenarioIdx].discount);
      setVolume(SCENARIOS[scenarioIdx].volume);
      prevScenario.current = scenarioIdx;
    }
  }, [scenarioIdx]);

  const wf = calcWaterfall(scenario.listPrice, discount, volume, scenario.freightRate, scenario.volumeRebateRate);
  const status = getStatus(wf.marginPct);
  const assessment = getAssessment(wf.marginPct, scenario.customer, discount, wf.netRealised);
  const annualValue = wf.netRealised * (volume / 1000);
  const approvedCeiling = 18;
  const distanceToFloor = (wf.marginPct - 16).toFixed(1);
  const counterOfferDiscount = Math.max(discount - 4, 0).toFixed(1);

  const copyEmail = () => {
    const email = `Subject: Deal Assessment — ${scenario.customer}\n\n` +
      `Hi [Commercial Director],\n\n` +
      `Please find below the pricing assessment for the ${scenario.customer} deal.\n\n` +
      `Deal Summary:\n` +
      `• Customer: ${scenario.customer} (${scenario.segment})\n` +
      `• List Price: $${scenario.listPrice.toLocaleString()}\n` +
      `• Negotiated Discount: ${discount.toFixed(1)}%\n` +
      `• Volume Commitment: ${volume.toLocaleString()} units/yr\n` +
      `• Net Realised: $${wf.netRealised.toLocaleString(undefined, { maximumFractionDigits: 0 })}\n` +
      `• Net Margin: ${wf.marginPct.toFixed(1)}% — ${status.label}\n\n` +
      `Assessment: ${assessment}\n\n` +
      `Regards,\nDeal Desk`;
    navigator.clipboard.writeText(email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  const segStyle = SEGMENT_STYLES[scenario.segment] || SEGMENT_STYLES.Transactional;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#09090b",
      color: "#e4e4e7",
      fontFamily: "'DM Mono', 'Fira Code', monospace",
      padding: "0",
    }}>
      {/* Header */}
      <div style={{
        borderBottom: "1px solid #27272a",
        padding: "16px 28px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#0c0c0e",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: "#3b82f6",
            boxShadow: "0 0 8px #3b82f6",
          }} />
          <span style={{ fontSize: 13, letterSpacing: "0.12em", textTransform: "uppercase", color: "#a1a1aa", fontWeight: 600 }}>
            Deal Desk Copilot
          </span>
          <span style={{ fontSize: 11, color: "#3f3f46", letterSpacing: "0.08em" }}>/ B2B Industrial</span>
        </div>
        <select
          value={scenarioIdx}
          onChange={e => setScenarioIdx(Number(e.target.value))}
          style={{
            background: "#18181b",
            border: "1px solid #3f3f46",
            color: "#a1a1aa",
            padding: "6px 12px",
            borderRadius: 4,
            fontSize: 11,
            letterSpacing: "0.06em",
            cursor: "pointer",
            outline: "none",
          }}
        >
          {SCENARIOS.map((s, i) => (
            <option key={i} value={i}>{s.label}</option>
          ))}
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 0, minHeight: "calc(100vh - 57px)" }}>
        {/* LEFT PANEL */}
        <div style={{ borderRight: "1px solid #27272a", padding: "24px 24px", display: "flex", flexDirection: "column", gap: 24 }}>
          {/* Customer */}
          <div>
            <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "#52525b", marginBottom: 6 }}>Customer</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#fafafa", letterSpacing: "-0.01em" }}>{scenario.customer}</div>
            <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span style={{
                fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase",
                padding: "3px 10px", borderRadius: 3,
                background: segStyle.bg, color: segStyle.color, border: `1px solid ${segStyle.border}`,
              }}>{scenario.segment}</span>
              <span style={{
                fontSize: 10, letterSpacing: "0.08em",
                padding: "3px 10px", borderRadius: 3,
                background: "#18181b", color: "#71717a", border: "1px solid #27272a",
              }}>{scenario.product}</span>
            </div>
          </div>

          {/* Contract */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ background: "#18181b", border: "1px solid #27272a", borderRadius: 4, padding: "12px 14px" }}>
              <div style={{ fontSize: 10, color: "#52525b", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Term</div>
              <div style={{ fontSize: 11, color: "#a1a1aa" }}>{scenario.term}</div>
            </div>
            <div style={{ background: "#18181b", border: "1px solid #27272a", borderRadius: 4, padding: "12px 14px" }}>
              <div style={{ fontSize: 10, color: "#52525b", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Deal Value</div>
              <div style={{ fontSize: 14, color: "#fafafa", fontWeight: 600 }}>${(annualValue / 1000).toFixed(0)}k</div>
            </div>
          </div>

          {/* Sliders */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "#52525b" }}>Discount %</span>
              <span style={{ fontSize: 14, color: "#fafafa", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{discount.toFixed(1)}%</span>
            </div>
            <input type="range" min={0} max={30} step={0.5} value={discount}
              onChange={e => setDiscount(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#3b82f6", cursor: "pointer" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "#3f3f46", marginTop: 2 }}>
              <span>0%</span><span>30%</span>
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "#52525b" }}>Volume Commitment</span>
              <span style={{ fontSize: 14, color: "#fafafa", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{volume.toLocaleString()} u/yr</span>
            </div>
            <input type="range" min={500} max={5000} step={100} value={volume}
              onChange={e => setVolume(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#3b82f6", cursor: "pointer" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "#3f3f46", marginTop: 2 }}>
              <span>500</span><span>5,000</span>
            </div>
          </div>

          {/* Margin Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{
              background: "#111113", border: `1px solid ${status.border}`,
              borderRadius: 4, padding: "14px",
              boxShadow: `0 0 20px ${status.color}18`,
            }}>
              <div style={{ fontSize: 10, color: "#52525b", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Net Margin</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: status.color, fontVariantNumeric: "tabular-nums" }}>
                {wf.marginPct.toFixed(1)}%
              </div>
            </div>
            <div style={{
              background: status.bg, border: `1px solid ${status.border}`,
              borderRadius: 4, padding: "14px",
              boxShadow: `0 0 20px ${status.color}12`,
            }}>
              <div style={{ fontSize: 10, color: "#52525b", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Status</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: status.color, letterSpacing: "0.04em" }}>{status.label}</div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: 24 }}>
          {/* Waterfall */}
          <div>
            <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "#52525b", marginBottom: 16 }}>
              Price Waterfall
            </div>
            <WaterfallBar label="List Price" value={wf.listPrice} total={wf.listPrice} color="#3b82f6" />
            <WaterfallBar label="− Volume Rebate" value={wf.volumeRebate} total={wf.listPrice} color="#f87171" dimColor="#7f1d1d" isDeduction />
            <WaterfallBar label="− Negotiated Discount" value={wf.negotiatedDiscount} total={wf.listPrice} color="#f87171" dimColor="#7c2d12" isDeduction />
            <WaterfallBar label="− Freight Recovery" value={wf.freight} total={wf.listPrice} color="#f87171" dimColor="#44403c" isDeduction />
            <div style={{ borderTop: "1px solid #27272a", marginTop: 12, paddingTop: 12 }}>
              <WaterfallBar label="Net Realised" value={wf.netRealised} total={wf.listPrice} color={status.color} />
            </div>
          </div>

          {/* Floor metrics */}
          <div style={{
            background: "#111113", border: "1px solid #27272a", borderRadius: 4,
            padding: "14px 18px", display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16,
          }}>
            <div>
              <div style={{ fontSize: 10, color: "#52525b", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Approved Ceiling</div>
              <div style={{ fontSize: 15, color: "#a1a1aa", fontWeight: 600 }}>{approvedCeiling}%</div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: "#52525b", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Distance to Floor</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: Number(distanceToFloor) > 0 ? "#4ade80" : "#f87171" }}>
                {Number(distanceToFloor) > 0 ? "+" : ""}{distanceToFloor}pp
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: "#52525b", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Counter-offer</div>
              <div style={{ fontSize: 15, color: "#f59e0b", fontWeight: 600 }}>
                {wf.marginPct >= 16 && wf.marginPct < 22 ? `${counterOfferDiscount}% disc.` : "—"}
              </div>
            </div>
          </div>

          {/* AI Assessment */}
          <div style={{
            background: "#0d1117",
            border: `1px solid ${status.border}`,
            borderRadius: 4,
            padding: "18px 20px",
            flex: 1,
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: status.color, boxShadow: `0 0 6px ${status.color}` }} />
                <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "#52525b" }}>
                  AI Deal Assessment
                </span>
              </div>
              <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 2, background: status.bg, color: status.color, border: `1px solid ${status.border}` }}>
                {status.label}
              </span>
            </div>
            <p style={{
              fontSize: 12.5, lineHeight: 1.75, color: "#a1a1aa",
              margin: 0, fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
            }}>
              {assessment}
            </p>
            <div style={{ marginTop: 18 }}>
              <button
                onClick={copyEmail}
                style={{
                  background: copied ? "#052e16" : "#18181b",
                  border: `1px solid ${copied ? "#166534" : "#3f3f46"}`,
                  color: copied ? "#4ade80" : "#71717a",
                  padding: "7px 16px",
                  borderRadius: 4,
                  fontSize: 10,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  fontFamily: "inherit",
                }}
              >
                {copied ? "✓ Copied to clipboard" : "Copy Approval Summary"}
              </button>
            </div>
          </div>

          {/* Net realised figure */}
          <div style={{
            display: "flex", justifyContent: "flex-end", alignItems: "baseline", gap: 8,
            borderTop: "1px solid #18181b", paddingTop: 12,
          }}>
            <span style={{ fontSize: 10, color: "#3f3f46", letterSpacing: "0.1em", textTransform: "uppercase" }}>Net Realised</span>
            <span style={{ fontSize: 24, fontWeight: 700, color: "#fafafa", fontVariantNumeric: "tabular-nums" }}>
              ${wf.netRealised.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
            <span style={{ fontSize: 11, color: "#52525b" }}>/ unit batch</span>
          </div>
        </div>
      </div>
    </div>
  );
}