import { useState, useEffect, useRef } from "react";

const LANGUAGES = ["java", "python", "javascript", "c++", "c#", "go", "rust", "typescript"];

const PLACEHOLDERS = {
  java: `public int sumArray(int[] arr) {\n    int sum = 0;\n    for (int x : arr) sum += x;\n    return sum;\n}`,
  python: `def sum_array(arr):\n    total = 0\n    for x in arr:\n        total += x\n    return total`,
  javascript: `function sumArray(arr) {\n    let sum = 0;\n    for (let x of arr) sum += x;\n    return sum;\n}`,
  "c++": `int sumArray(vector<int>& arr) {\n    int sum = 0;\n    for (int x : arr) sum += x;\n    return sum;\n}`,
};

function ComplexityBadge({ label, value, color }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      gap: "6px", padding: "20px 28px",
      background: "rgba(255,255,255,0.03)",
      border: `1px solid ${color}33`,
      borderRadius: "12px",
      position: "relative", overflow: "hidden",
      transition: "transform 0.2s",
    }}
      onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
      onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
    >
      <div style={{
        position: "absolute", inset: 0,
        background: `radial-gradient(ellipse at top, ${color}11 0%, transparent 70%)`,
        pointerEvents: "none"
      }} />
      <span style={{ fontSize: "11px", letterSpacing: "0.15em", color: "#666", textTransform: "uppercase", fontFamily: "'DM Mono', monospace" }}>{label}</span>
      <span style={{ fontSize: "28px", fontWeight: "700", color, fontFamily: "'DM Mono', monospace", letterSpacing: "-0.02em" }}>{value}</span>
    </div>
  );
}

function GlowCursor() {
  const [pos, setPos] = useState({ x: -200, y: -200 });
  useEffect(() => {
    const move = e => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);
  return (
    <div style={{
      position: "fixed", pointerEvents: "none", zIndex: 0,
      left: pos.x - 200, top: pos.y - 200,
      width: 400, height: 400,
      background: "radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)",
      transition: "left 0.15s ease, top 0.15s ease",
      borderRadius: "50%",
    }} />
  );
}

function Scanline() {
  return (
    <div style={{
      position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999,
      backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)",
    }} />
  );
}

export default function App() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("java");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [charCount, setCharCount] = useState(0);
  const [animateResult, setAnimateResult] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    setCharCount(code.length);
  }, [code]);

  const handleAnalyze = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setAnimateResult(false);
    try {
      const res = await fetch("http://localhost:8080/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language }),
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setResult(data);
      setTimeout(() => setAnimateResult(true), 50);
    } catch (e) {
      setError(e.message || "Failed to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setCode("");
    setResult(null);
    setError(null);
    textareaRef.current?.focus();
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&family=Syne:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080a0f; color: #e2e8f0; font-family: 'Syne', sans-serif; min-height: 100vh; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0d0f14; }
        ::-webkit-scrollbar-thumb { background: #2d3148; border-radius: 2px; }
        textarea { resize: none; outline: none; }
        textarea::placeholder { color: #2a2d3d; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; } 50% { opacity: 0.4; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); } to { transform: rotate(360deg); }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        .analyze-btn:hover { background: linear-gradient(135deg, #818cf8, #6366f1) !important; transform: translateY(-1px) !important; box-shadow: 0 8px 32px rgba(99,102,241,0.4) !important; }
        .analyze-btn:active { transform: translateY(0) !important; }
        .lang-btn:hover { border-color: #6366f1 !important; color: #a5b4fc !important; background: rgba(99,102,241,0.08) !important; }
      `}</style>

      <GlowCursor />
      <Scanline />

      {/* Grid background */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none",
        backgroundImage: `linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)`,
        backgroundSize: "48px 48px",
      }} />

      <div style={{ position: "relative", zIndex: 1, minHeight: "100vh", padding: "48px 24px" }}>
        <div style={{ maxWidth: "860px", margin: "0 auto" }}>

          {/* Header */}
          <div style={{ marginBottom: "52px", animation: "fadeUp 0.6s ease both" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
              <div style={{
                width: "8px", height: "8px", borderRadius: "50%",
                background: "#6366f1",
                boxShadow: "0 0 12px #6366f1",
                animation: "pulse 2s infinite"
              }} />
              <span style={{ fontSize: "11px", letterSpacing: "0.2em", color: "#4f5470", textTransform: "uppercase", fontFamily: "'DM Mono', monospace" }}>
                Powered by Ollama · llama3.2
              </span>
            </div>
            <h1 style={{
              fontSize: "clamp(32px, 5vw, 52px)",
              fontWeight: "800",
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
              background: "linear-gradient(135deg, #e2e8f0 30%, #6366f1 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}>
              Code Complexity<br />Analyzer
            </h1>
            <p style={{ marginTop: "14px", color: "#4f5470", fontSize: "15px", fontFamily: "'DM Mono', monospace", fontWeight: "300" }}>
              Paste your code. Get instant Big-O analysis.
            </p>
          </div>

          {/* Language selector */}
          <div style={{ marginBottom: "20px", animation: "fadeUp 0.6s 0.1s ease both", opacity: 0, animationFillMode: "forwards" }}>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {LANGUAGES.map(lang => (
                <button key={lang} className="lang-btn" onClick={() => setLanguage(lang)} style={{
                  padding: "6px 14px",
                  borderRadius: "6px",
                  border: `1px solid ${language === lang ? "#6366f1" : "#1e2030"}`,
                  background: language === lang ? "rgba(99,102,241,0.15)" : "transparent",
                  color: language === lang ? "#a5b4fc" : "#4f5470",
                  fontSize: "12px", fontFamily: "'DM Mono', monospace",
                  cursor: "pointer", transition: "all 0.15s",
                  letterSpacing: "0.05em",
                }}>
                  {lang}
                </button>
              ))}
            </div>
          </div>

          {/* Editor area */}
          <div style={{
            animation: "fadeUp 0.6s 0.2s ease both", opacity: 0, animationFillMode: "forwards",
            border: "1px solid #1e2030",
            borderRadius: "16px", overflow: "hidden",
            background: "#0d0f14",
            boxShadow: "0 0 0 1px rgba(99,102,241,0.05), 0 24px 64px rgba(0,0,0,0.4)",
          }}>
            {/* Editor topbar */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "12px 16px",
              borderBottom: "1px solid #1e2030",
              background: "#0a0c10",
            }}>
              <div style={{ display: "flex", gap: "7px" }}>
                {["#ff5f57", "#febc2e", "#28c840"].map((c, i) => (
                  <div key={i} style={{ width: 11, height: 11, borderRadius: "50%", background: c, opacity: 0.7 }} />
                ))}
              </div>
              <span style={{ fontSize: "11px", color: "#2a2d3d", fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em" }}>
                {language} · {charCount} chars
              </span>
              <button onClick={handleClear} style={{
                background: "none", border: "none", color: "#2a2d3d",
                fontSize: "11px", cursor: "pointer", fontFamily: "'DM Mono', monospace",
                letterSpacing: "0.08em", transition: "color 0.15s",
                padding: "2px 6px",
              }}
                onMouseEnter={e => e.target.style.color = "#6366f1"}
                onMouseLeave={e => e.target.style.color = "#2a2d3d"}
              >
                clear
              </button>
            </div>

            {/* Line numbers + textarea */}
            <div style={{ display: "flex", minHeight: "280px" }}>
              <div style={{
                padding: "16px 12px",
                borderRight: "1px solid #1e2030",
                background: "#0a0c10",
                minWidth: "44px",
                textAlign: "right",
                userSelect: "none",
              }}>
                {(code || PLACEHOLDERS[language] || "").split("\n").map((_, i) => (
                  <div key={i} style={{
                    fontSize: "13px", lineHeight: "1.7",
                    color: "#2a2d3d", fontFamily: "'DM Mono', monospace",
                  }}>{i + 1}</div>
                ))}
              </div>
              <textarea
                ref={textareaRef}
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder={PLACEHOLDERS[language] || "// paste your code here..."}
                spellCheck={false}
                style={{
                  flex: 1, padding: "16px",
                  background: "transparent",
                  border: "none", color: "#c8d3f5",
                  fontSize: "13px", lineHeight: "1.7",
                  fontFamily: "'DM Mono', monospace",
                  minHeight: "280px",
                  letterSpacing: "0.01em",
                }}
              />
            </div>
          </div>

          {/* Analyze button */}
          <div style={{ marginTop: "16px", animation: "fadeUp 0.6s 0.3s ease both", opacity: 0, animationFillMode: "forwards" }}>
            <button
              className="analyze-btn"
              onClick={handleAnalyze}
              disabled={loading || !code.trim()}
              style={{
                width: "100%", padding: "16px",
                background: loading ? "#1e2030" : "linear-gradient(135deg, #6366f1, #4f46e5)",
                border: "none", borderRadius: "12px",
                color: loading ? "#4f5470" : "#fff",
                fontSize: "14px", fontWeight: "600",
                fontFamily: "'Syne', sans-serif",
                letterSpacing: "0.05em",
                cursor: loading || !code.trim() ? "not-allowed" : "pointer",
                transition: "all 0.2s",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                boxShadow: loading ? "none" : "0 4px 20px rgba(99,102,241,0.25)",
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: 16, height: 16, borderRadius: "50%",
                    border: "2px solid #4f5470", borderTopColor: "#6366f1",
                    animation: "spin 0.8s linear infinite",
                  }} />
                  Analyzing with llama3.2...
                </>
              ) : (
                <>
                  <span style={{ fontSize: "16px" }}>⚡</span>
                  Analyze Complexity
                </>
              )}
            </button>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              marginTop: "20px", padding: "16px 20px",
              background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
              borderRadius: "12px", color: "#f87171",
              fontSize: "13px", fontFamily: "'DM Mono', monospace",
              animation: "fadeUp 0.3s ease both",
            }}>
              ⚠ {error}
            </div>
          )}

          {/* Result */}
          {result && (
            <div style={{
              marginTop: "24px",
              animation: animateResult ? "fadeUp 0.5s ease both" : "none",
            }}>
              {/* Complexity badges */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                <ComplexityBadge label="Time Complexity" value={result.timeComplexity} color="#6366f1" />
                <ComplexityBadge label="Space Complexity" value={result.spaceComplexity} color="#06b6d4" />
              </div>

              {/* Explanation */}
              <div style={{
                padding: "20px 24px",
                background: "rgba(255,255,255,0.02)",
                border: "1px solid #1e2030",
                borderRadius: "12px",
              }}>
                <div style={{
                  fontSize: "10px", letterSpacing: "0.18em", color: "#4f5470",
                  textTransform: "uppercase", fontFamily: "'DM Mono', monospace",
                  marginBottom: "10px",
                }}>
                  Analysis
                </div>
                <p style={{
                  color: "#94a3b8", fontSize: "14px", lineHeight: "1.7",
                  fontFamily: "'DM Mono', monospace", fontWeight: "300",
                }}>
                  {result.explanation}
                </p>
              </div>
            </div>
          )}

          {/* Footer */}
          <div style={{
            marginTop: "52px", textAlign: "center",
            fontSize: "11px", color: "#2a2d3d",
            fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em",
            animation: "fadeUp 0.6s 0.4s ease both", opacity: 0, animationFillMode: "forwards",
          }}>
            Spring Boot · Ollama · React — running locally
          </div>
        </div>
      </div>
    </>
  );
}
