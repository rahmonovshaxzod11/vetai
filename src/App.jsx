import { useState, useRef, useCallback } from "react";

const API_URL = "http://localhost:8000";

const ANIMALS = [
  { id: "dog",    label: "It",      emoji: "🐕" },
  { id: "cat",    label: "Mushuk",  emoji: "🐱" },
  { id: "cow",    label: "Sigir",   emoji: "🐄" },
  { id: "horse",  label: "Ot",      emoji: "🐴" },
  { id: "sheep",  label: "Qo'y",    emoji: "🐑" },
  { id: "bird",   label: "Qush",    emoji: "🐔" },
  { id: "rabbit", label: "Quyon",   emoji: "🐇" },
  { id: "other",  label: "Boshqa",  emoji: "🐾" },
];

/* ─────────────────────────────────────── */
export default function VetAI() {
  const [step, setStep]               = useState("home");
  const [selectedAnimal, setAnimal]   = useState(null);
  const [animalName, setAnimalName]   = useState("");
  const [image, setImage]             = useState(null);
  const [imageFile, setImageFile]     = useState(null);
  const [result, setResult]           = useState(null);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState(null);
  const [dragOver, setDragOver]       = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);
  const fileRef = useRef();

  const handleImageFile = (file) => {
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImage(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith("image/")) handleImageFile(file);
  }, []);

  const runDiagnosis = async () => {
    if (!imageFile) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setActiveVideo(null);
    setStep("result");
    const fd = new FormData();
    fd.append("file", imageFile);
    try {
      const res = await fetch(`${API_URL}/predict`, { method: "POST", body: fd });
      if (!res.ok) { const e = await res.json(); throw new Error(e.detail || "Server xatosi"); }
      setResult(await res.json());
    } catch (e) {
      setError(e.message || "API bilan aloqa yo'q. Backend ishga tushirilganligini tekshiring.");
    }
    setLoading(false);
  };

  const reset = () => {
    setStep("home"); setAnimal(null); setAnimalName("");
    setImage(null); setImageFile(null); setResult(null);
    setError(null); setActiveVideo(null);
  };

  const animal = ANIMALS.find((a) => a.id === selectedAnimal);

  return (
    <div style={s.root}>
      <div style={s.blob1}/><div style={s.blob2}/><div style={s.blob3}/>

      {/* ═══ HEADER ═══ */}
      <header style={s.header}>
        <div style={s.headerIn}>
          <div style={s.logo} onClick={reset}>
            <span style={{fontSize:26}}>🌿</span>
            <div>
              <div style={s.logoName}>VetAI</div>
              <div style={s.logoSub}>Hayvon Salomatligi</div>
            </div>
          </div>
          <nav style={s.nav}>
            <span style={s.navLink} onClick={reset}>Bosh sahifa</span>
            <span style={s.navLink} onClick={() => setStep("select")}>Tashxis</span>
            <button style={s.navBtn} onClick={() => setStep("select")}>✦ Boshlash</button>
          </nav>
        </div>
      </header>

      {/* ═══ HOME ═══ */}
      {step === "home" && (
        <main style={s.main}>
          {/* Hero */}
          <section style={s.hero}>
            <div style={s.badgeRow}>
              {["🤖 AI","📊 22 ta kasallik","🎬 YouTube videolar","⚡ Soniyada natija"].map(b=>(
                <span key={b} style={s.badge}>{b}</span>
              ))}
            </div>
            <h1 style={s.heroTitle}>
              Hayvonlaringiz<br/>
              <span style={s.accentGrad}>kasalligini</span><br/>
              daqiqada aniqlaymiz
            </h1>
            <p style={s.heroDesc}>
              Rasm yuklang — modelimiz kasallikni aniqlaydi, xavf darajasini baholaydi,
              nima qilish kerakligini va davolash videolarini taqdim etadi.
            </p>
            <div style={s.heroBtns}>
              <button style={s.primaryBtn} onClick={() => setStep("select")}>Tashxis Boshlash →</button>
              <button style={s.outlineBtn} onClick={() => setStep("select")}>Qanday ishlaydi?</button>
            </div>
            <div style={s.statsRow}>
              {[["22+","Kasallik turi"],["98%↑","Aniqlik"],["24/7","Mavjud"]].map(([n,l])=>(
                <div key={l} style={s.statBox}>
                  <div style={s.statN}>{n}</div>
                  <div style={s.statL}>{l}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Features */}
          <div style={s.featGrid}>
            {[
              {ic:"📸",t:"Vizual Tahlil",   d:"Ta'sirlangan joyning rasmini yuklang — AI vizual belgilarni aniqlaydi"},
              {ic:"🤖",t:"PyTorch Model",   d:"ResNet18 asosida maxsus o'qitilgan va fine-tune qilingan model"},
              {ic:"🎬",t:"YouTube Videolar",d:"Aniqlangan kasallik bo'yicha davolash videolarini darhol topadi"},
              {ic:"🚨",t:"Xavf Baholash",   d:"PAST / O'RTA / YUQORI darajada holat baholanadi"},
            ].map(({ic,t,d})=>(
              <div key={t} style={s.featCard}>
                <div style={s.featIcon}>{ic}</div>
                <h3 style={s.featT}>{t}</h3>
                <p style={s.featD}>{d}</p>
              </div>
            ))}
          </div>

          {/* Animals */}
          <div style={{marginTop:64}}>
            <h2 style={s.secTitle}>Qaysi hayvonlar uchun?</h2>
            <p style={{fontSize:15,color:"#7a9e87",margin:"0 0 24px"}}>Hayvonni bosing va tashxisni boshlang</p>
            <div style={s.animalRow}>
              {ANIMALS.map(a=>(
                <div key={a.id} style={s.animalCard}
                  onClick={()=>{ setAnimal(a.id); setStep("upload"); }}>
                  <span style={{fontSize:38}}>{a.emoji}</span>
                  <span style={s.animalCardL}>{a.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Steps */}
          <div style={{marginTop:80}}>
            <h2 style={s.secTitle}>Qanday ishlaydi?</h2>
            <div style={s.stepsRow}>
              {[
                {n:"01",ic:"🐾",t:"Hayvon tanlang",  d:"It yoki mushuk — kasallik turini aniqlaymiz"},
                {n:"02",ic:"📷",t:"Rasm yuklang",     d:"Ta'sirlangan joyning aniq rasmini yuklang"},
                {n:"03",ic:"🎬",t:"Natija + Video",   d:"Tashxis, maslahat va YouTube davolash videolari"},
              ].map(({n,ic,t,d})=>(
                <div key={n} style={s.stepCard}>
                  <div style={s.stepNum}>{n}</div>
                  <div style={{fontSize:34,margin:"12px 0"}}>{ic}</div>
                  <h3 style={s.stepT}>{t}</h3>
                  <p style={s.stepD}>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* ═══ SELECT ═══ */}
      {step === "select" && (
        <div style={s.center}>
          <div style={s.card}>
            <StepDots current={0}/>
            <h2 style={s.cardTitle}>Hayvon Turini Tanlang</h2>
            <p style={s.cardDesc}>Tashxis qo'yiladigan hayvon turini belgilang</p>
            <div style={s.animalGrid}>
              {ANIMALS.map(a=>(
                <button key={a.id}
                  style={{...s.animalBtn,...(selectedAnimal===a.id?s.animalBtnA:{})}}
                  onClick={()=>setAnimal(a.id)}>
                  <span style={{fontSize:32}}>{a.emoji}</span>
                  <span style={{fontSize:13,fontWeight:700}}>{a.label}</span>
                </button>
              ))}
            </div>
            <div style={s.row}>
              <button style={s.backBtn} onClick={()=>setStep("home")}>← Orqaga</button>
              <button style={{...s.primaryBtn,opacity:selectedAnimal?1:0.4}}
                disabled={!selectedAnimal} onClick={()=>setStep("upload")}>
                Davom Etish →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ UPLOAD ═══ */}
      {step === "upload" && (
        <div style={s.center}>
          <div style={s.card}>
            <StepDots current={1}/>
            {animal && <div style={s.animalBadge}>{animal.emoji} {animal.label}</div>}
            <h2 style={s.cardTitle}>Rasm Yuklang</h2>
            <p style={s.cardDesc}>Ta'sirlangan joyning aniq va yaqin rasmini yuklang</p>
            <div style={s.formGroup}>
              <label style={s.label}>Hayvon ismi (ixtiyoriy)</label>
              <input style={s.input} placeholder="Masalan: Sharik, Murzik..."
                value={animalName} onChange={e=>setAnimalName(e.target.value)}/>
            </div>
            <div
              style={{...s.dropZone,...(dragOver?s.dropActive:{}),...(image?s.dropHas:{})}}
              onDragOver={e=>{e.preventDefault();setDragOver(true);}}
              onDragLeave={()=>setDragOver(false)}
              onDrop={handleDrop}
              onClick={()=>!image&&fileRef.current?.click()}
            >
              {image ? (
                <div style={{position:"relative",display:"inline-block"}}>
                  <img src={image} alt="preview" style={s.preview}/>
                  <button style={s.removeBtn}
                    onClick={e=>{e.stopPropagation();setImage(null);setImageFile(null);}}>✕</button>
                </div>
              ) : (
                <div style={{textAlign:"center",pointerEvents:"none"}}>
                  <div style={{fontSize:54,marginBottom:14,opacity:0.45}}>📷</div>
                  <div style={{fontSize:16,fontWeight:700,color:"#3a5a44"}}>Rasm tashlang yoki bosing</div>
                  <div style={{fontSize:13,color:"#7a9e87",marginTop:6}}>JPG · PNG · HEIC · Max 10MB</div>
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*"
              style={{display:"none"}} onChange={e=>handleImageFile(e.target.files[0])}/>
            <div style={s.row}>
              <button style={s.backBtn} onClick={()=>setStep("select")}>← Orqaga</button>
              <button style={{...s.primaryBtn,opacity:imageFile?1:0.4}}
                disabled={!imageFile} onClick={runDiagnosis}>
                🔍 Tashxis Olish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ RESULT ═══ */}
      {step === "result" && (
        <div style={s.resultWrap}>
          <div style={{textAlign:"center",marginBottom:28}}>
            {animal && <div style={s.animalBadge}>{animal.emoji} {animalName||animal.label}</div>}
            <h2 style={s.cardTitle}>Tashxis Natijasi</h2>
          </div>

          {image && (
            <div style={{textAlign:"center",marginBottom:28}}>
              <img src={image} alt="uploaded" style={s.resultImg}/>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div style={s.loadWrap}>
              <div style={s.pulseRing}/>
              <div style={s.spinner}/>
              <div style={{fontSize:20,fontWeight:700,color:"#1a3325",marginBottom:8}}>Model tahlil qilmoqda...</div>
              <div style={{fontSize:14,color:"#7a9e87"}}>ResNet18 rasmni tahlil qilmoqda, bir oz kuting</div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={s.errorCard}>
              <div style={{fontSize:18,fontWeight:700,marginBottom:8}}>❌ Xatolik yuz berdi</div>
              <div style={{fontSize:14,lineHeight:1.7}}>{error}</div>
              <div style={{fontSize:13,marginTop:12,color:"#7a6040",background:"rgba(0,0,0,0.04)",padding:"10px 14px",borderRadius:8}}>
                Backend ishga tushirish:<br/>
                <code style={s.code}>uvicorn main:app --reload --port 8000</code>
              </div>
              <button style={{...s.primaryBtn,marginTop:16}} onClick={()=>setStep("upload")}>← Qayta urinish</button>
            </div>
          )}

          {result && !loading && (() => {
            const risk = result.prediction.risk_level;
            const riskColor = risk==="YUQORI"?"#c0392b":risk==="O'RTA"?"#e67e22":"#27ae60";
            const riskBg    = risk==="YUQORI"?"rgba(192,57,43,0.08)":risk==="O'RTA"?"rgba(230,126,34,0.08)":"rgba(39,174,96,0.08)";
            return (
              <>
                {/* Ana natija */}
                <div style={{...s.mainCard,borderLeftColor:riskColor}}>
                  <div style={s.mainCardTop}>
                    <div style={{flex:1}}>
                      <div style={s.resLabel}>Aniqlangan kasallik</div>
                      <div style={s.resDisease}>{result.prediction.disease_uz}</div>
                      <div style={s.resDiseaseEn}>{result.prediction.disease}</div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={s.resLabel}>Ishonch</div>
                      <div style={{...s.resConf,color:riskColor}}>{result.prediction.confidence_percent}</div>
                    </div>
                  </div>
                  <div style={{marginTop:16}}>
                    <span style={{...s.riskBadge,color:riskColor,background:riskBg,borderColor:riskColor}}>
                      {result.prediction.risk_emoji} Xavf darajasi: {risk}
                    </span>
                  </div>
                </div>

                {/* Maslahat */}
                <div style={s.infoCard}>
                  <div style={s.infoHead}><span>💊</span><h3 style={s.infoTitle}>Nima Qilish Kerak?</h3></div>
                  <p style={s.infoText}>{result.details.action}</p>
                  {result.details.prevention && <>
                    <div style={{...s.infoHead,marginTop:18}}><span>🛡️</span><h3 style={s.infoTitle}>Oldini Olish</h3></div>
                    <p style={s.infoText}>{result.details.prevention}</p>
                  </>}
                </div>

                {/* Top-5 */}
                {result.top5?.length>0 && (
                  <div style={s.infoCard}>
                    <div style={s.infoHead}><span>📊</span><h3 style={s.infoTitle}>Eng Ehtimoliy Natijalar (Top-5)</h3></div>
                    {result.top5.map((item,i)=>(
                      <div key={i} style={{marginBottom:14}}>
                        <div style={{display:"flex",justifyContent:"space-between",marginBottom:5,alignItems:"center"}}>
                          <span style={{fontSize:14,color:"#2c3e30",fontWeight:i===0?700:500}}>
                            {i===0?"✅ ":`${i+1}. `}{item.disease_uz||item.disease}
                          </span>
                          <span style={{fontSize:13,fontWeight:700,padding:"2px 10px",borderRadius:12,
                            background:i===0?"rgba(45,90,61,0.1)":"rgba(0,0,0,0.04)",
                            color:i===0?"#2d5a3d":"#5a7a65"}}>
                            {item.percent}
                          </span>
                        </div>
                        <div style={{height:7,background:"#e8f0eb",borderRadius:4,overflow:"hidden"}}>
                          <div style={{height:"100%",borderRadius:4,
                            background:i===0?"linear-gradient(90deg,#2d5a3d,#4a7c5e)":"linear-gradient(90deg,#a8c5b5,#c5d8cc)",
                            width:`${item.probability*100}%`,transition:"width 1.2s cubic-bezier(0.4,0,0.2,1)"}}/>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* YouTube videolar */}
                {result.youtube_videos?.length>0 ? (
                  <div style={s.ytSection}>
                    <div style={s.infoHead}><span>🎬</span><h3 style={s.infoTitle}>Davolash bo'yicha YouTube Videolar</h3></div>
                    <p style={{fontSize:13,color:"#7a9e87",margin:"0 0 18px"}}>
                      "{result.prediction.disease}" uchun mos davolash videolari
                    </p>

                    {/* Inline player */}
                    {activeVideo && (
                      <div style={s.playerWrap}>
                        <div style={s.playerHeader}>
                          <span style={{fontSize:13,fontWeight:600,color:"#f0f0f0",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                            ▶ {activeVideo.title}
                          </span>
                          <button style={s.playerClose} onClick={()=>setActiveVideo(null)}>✕ Yopish</button>
                        </div>
                        <div style={{position:"relative",paddingBottom:"56.25%",height:0,background:"#000"}}>
                          <iframe
                            src={`https://www.youtube.com/embed/${activeVideo.video_id}?autoplay=1&rel=0`}
                            style={{position:"absolute",top:0,left:0,width:"100%",height:"100%",border:"none",borderRadius:"0 0 12px 12px"}}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen title={activeVideo.title}/>
                        </div>
                      </div>
                    )}

                    <div style={s.ytGrid}>
                      {result.youtube_videos.map((v,i)=>(
                        <div key={i} style={{...s.ytCard,...(activeVideo?.video_id===v.video_id?s.ytCardActive:{})}}>
                          {/* Thumbnail */}
                          <div style={s.ytThumbBox} onClick={()=>setActiveVideo(v)}>
                            {v.thumbnail
                              ? <img src={v.thumbnail} alt={v.title} style={s.ytThumb}/>
                              : <div style={s.ytThumbFb}>🎬</div>}
                            <div style={s.ytOverlay}>
                              <div style={s.ytPlay}>▶</div>
                            </div>
                            {v.duration && <div style={s.ytDur}>{v.duration}</div>}
                          </div>
                          {/* Info */}
                          <div style={s.ytInfo}>
                            <div style={s.ytTitle} onClick={()=>setActiveVideo(v)} title={v.title}>{v.title}</div>
                            <div style={s.ytMeta}>
                              {v.channel && <span style={s.ytCh}>📺 {v.channel}</span>}
                              {v.views && <span style={s.ytViews}>👁 {v.views}</span>}
                            </div>
                            <div style={s.ytBtns}>
                              <button style={s.ytWatch} onClick={()=>setActiveVideo(v)}>▶ Ko'rish</button>
                              <a href={v.url} target="_blank" rel="noopener noreferrer" style={s.ytOpen}>↗ YouTube</a>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div style={{...s.infoCard,textAlign:"center"}}>
                    <div style={{fontSize:28,marginBottom:8}}>🎬</div>
                    <div style={{fontSize:14,color:"#7a9e87"}}>
                      YouTube videolari topilmadi.{" "}
                      <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(result.prediction.disease+" treatment")}`}
                        target="_blank" rel="noopener noreferrer" style={{color:"#4a7c5e",fontWeight:600}}>
                        Qo'lda qidirish →
                      </a>
                    </div>
                  </div>
                )}

                {/* Disclaimer */}
                <div style={s.disclaimer}>
                  ⚠️ Bu AI modeli tomonidan berilgan dastlabki tashxis.
                  Professional veterinar ko'rigini almashtira olmaydi.
                </div>

                <div style={{display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap",paddingBottom:20}}>
                  <button style={s.primaryBtn} onClick={reset}>🔄 Yangi Tashxis</button>
                  <button style={s.outlineBtn} onClick={()=>window.print()}>🖨️ Chop Etish</button>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* ═══ FOOTER ═══ */}
      <footer style={s.footer}>
        <div style={s.footerIn}>
          <span style={{fontWeight:700,color:"#2d5a3d"}}>🌿 VetAI</span>
          <span style={{fontSize:13,color:"#7a9e87"}}>© 2026 VETAI Hayvonlar salomatligi platformasi</span>
        </div>
      </footer>
    </div>
  );
}

/* ─── StepDots ─────────────────────────────────────────── */
function StepDots({ current }) {
  const steps = ["Hayvon","Rasm","Natija"];
  return (
    <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:28,justifyContent:"center"}}>
      {steps.map((label,i)=>(
        <div key={i} style={{display:"flex",alignItems:"center",gap:6}}>
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
            <div style={{
              width:i===current?36:10,height:10,borderRadius:5,
              background:i===current?"#4a7c5e":i<current?"#a8c5b5":"#e0e7e3",
              transition:"all 0.3s",
            }}/>
            <span style={{fontSize:10,color:i===current?"#4a7c5e":"#aaa",fontWeight:i===current?700:400}}>
              {label}
            </span>
          </div>
          {i<steps.length-1&&<div style={{width:22,height:2,background:i<current?"#a8c5b5":"#e0e7e3",marginBottom:14}}/>}
        </div>
      ))}
    </div>
  );
}

/* ─── STYLES ───────────────────────────────────────────── */
const s = {
  root:{minHeight:"100vh",background:"#f7f5f0",fontFamily:"'Georgia','Palatino','Times New Roman',serif",color:"#2c3e30",position:"relative",overflowX:"hidden"},
  blob1:{position:"fixed",top:-260,right:-200,width:700,height:700,borderRadius:"50%",background:"radial-gradient(circle,rgba(74,124,94,0.07) 0%,transparent 70%)",pointerEvents:"none",zIndex:0},
  blob2:{position:"fixed",bottom:-200,left:-200,width:600,height:600,borderRadius:"50%",background:"radial-gradient(circle,rgba(139,171,92,0.05) 0%,transparent 70%)",pointerEvents:"none",zIndex:0},
  blob3:{position:"fixed",top:"45%",left:"42%",width:400,height:400,borderRadius:"50%",background:"radial-gradient(circle,rgba(212,180,131,0.04) 0%,transparent 70%)",pointerEvents:"none",zIndex:0},

  header:{position:"sticky",top:0,zIndex:100,background:"rgba(247,245,240,0.92)",backdropFilter:"blur(16px)",borderBottom:"1px solid rgba(74,124,94,0.12)"},
  headerIn:{maxWidth:1160,margin:"0 auto",padding:"13px 28px",display:"flex",alignItems:"center",justifyContent:"space-between"},
  logo:{display:"flex",alignItems:"center",gap:10,cursor:"pointer"},
  logoName:{fontSize:21,fontWeight:700,color:"#2d5a3d",letterSpacing:"-0.5px"},
  logoSub:{fontSize:10,color:"#7a9e87",letterSpacing:"1.5px",textTransform:"uppercase"},
  nav:{display:"flex",alignItems:"center",gap:28},
  navLink:{color:"#5a7a65",fontSize:15,cursor:"pointer"},
  navBtn:{background:"#2d5a3d",color:"#fff",border:"none",borderRadius:9,padding:"10px 22px",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit"},

  main:{maxWidth:1160,margin:"0 auto",padding:"0 28px 100px",position:"relative",zIndex:1},
  hero:{padding:"88px 0 68px",maxWidth:700},
  badgeRow:{display:"flex",gap:10,flexWrap:"wrap",marginBottom:28},
  badge:{display:"inline-flex",alignItems:"center",gap:5,background:"rgba(74,124,94,0.08)",color:"#2d5a3d",padding:"5px 14px",borderRadius:20,fontSize:12,fontWeight:600,border:"1px solid rgba(74,124,94,0.18)"},
  heroTitle:{fontSize:58,fontWeight:700,lineHeight:1.1,margin:"0 0 24px",color:"#1a3325",letterSpacing:"-1.5px"},
  accentGrad:{background:"linear-gradient(135deg,#4a7c5e,#8bab5c)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"},
  heroDesc:{fontSize:18,color:"#5a7a65",lineHeight:1.75,maxWidth:540,margin:"0 0 38px"},
  heroBtns:{display:"flex",gap:14,flexWrap:"wrap",marginBottom:60},
  primaryBtn:{background:"linear-gradient(135deg,#2d5a3d,#3d7050)",color:"#fff",border:"none",borderRadius:11,padding:"14px 30px",fontSize:16,fontWeight:600,cursor:"pointer",boxShadow:"0 4px 18px rgba(45,90,61,0.25)",fontFamily:"inherit"},
  outlineBtn:{background:"transparent",color:"#2d5a3d",border:"2px solid rgba(74,124,94,0.3)",borderRadius:11,padding:"14px 28px",fontSize:16,fontWeight:600,cursor:"pointer",fontFamily:"inherit",textDecoration:"none",display:"inline-flex",alignItems:"center"},
  statsRow:{display:"flex",gap:36,flexWrap:"wrap"},
  statBox:{textAlign:"center"},
  statN:{fontSize:28,fontWeight:700,color:"#2d5a3d",letterSpacing:"-1px"},
  statL:{fontSize:12,color:"#7a9e87",marginTop:4},

  featGrid:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:18},
  featCard:{background:"#fff",borderRadius:18,padding:"28px 24px",border:"1px solid rgba(74,124,94,0.1)",boxShadow:"0 2px 24px rgba(45,90,61,0.05)"},
  featIcon:{fontSize:36,marginBottom:14,lineHeight:1},
  featT:{fontSize:16,fontWeight:700,color:"#1a3325",margin:"0 0 10px"},
  featD:{fontSize:14,color:"#6a8a75",lineHeight:1.65,margin:0},

  secTitle:{fontSize:30,fontWeight:700,color:"#1a3325",margin:"0 0 8px",letterSpacing:"-0.5px"},
  animalRow:{display:"flex",gap:12,flexWrap:"wrap"},
  animalCard:{display:"flex",flexDirection:"column",alignItems:"center",gap:8,background:"#fff",borderRadius:16,padding:"18px 16px",border:"1px solid rgba(74,124,94,0.1)",cursor:"pointer",minWidth:82},
  animalCardL:{fontSize:12,fontWeight:700,color:"#2d5a3d"},
  stepsRow:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:20},
  stepCard:{background:"#fff",borderRadius:18,padding:"28px 24px",border:"1px solid rgba(74,124,94,0.1)",textAlign:"center"},
  stepNum:{fontSize:13,fontWeight:700,color:"#a8c5b5",letterSpacing:"2px"},
  stepT:{fontSize:16,fontWeight:700,color:"#1a3325",margin:"0 0 8px"},
  stepD:{fontSize:14,color:"#6a8a75",lineHeight:1.6,margin:0},

  center:{display:"flex",justifyContent:"center",alignItems:"flex-start",minHeight:"80vh",padding:"48px 24px",position:"relative",zIndex:1},
  card:{background:"#fff",borderRadius:24,padding:"42px 40px",boxShadow:"0 8px 48px rgba(45,90,61,0.1)",maxWidth:580,width:"100%",border:"1px solid rgba(74,124,94,0.08)"},
  cardTitle:{fontSize:26,fontWeight:700,color:"#1a3325",margin:"0 0 8px",letterSpacing:"-0.5px"},
  cardDesc:{fontSize:15,color:"#6a8a75",margin:"0 0 28px",lineHeight:1.5},
  animalGrid:{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:28},
  animalBtn:{display:"flex",flexDirection:"column",alignItems:"center",gap:8,background:"#f7f5f0",border:"2px solid transparent",borderRadius:14,padding:"16px 8px",cursor:"pointer",transition:"all 0.2s",fontFamily:"inherit"},
  animalBtnA:{background:"rgba(74,124,94,0.08)",borderColor:"#4a7c5e"},
  animalBadge:{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(74,124,94,0.08)",color:"#2d5a3d",padding:"6px 16px",borderRadius:20,fontSize:14,fontWeight:600,marginBottom:20,border:"1px solid rgba(74,124,94,0.18)"},
  formGroup:{marginBottom:20},
  label:{display:"block",fontSize:13,fontWeight:700,color:"#3a5a44",marginBottom:8},
  input:{width:"100%",padding:"12px 16px",borderRadius:10,fontSize:15,border:"2px solid rgba(74,124,94,0.18)",background:"#f7f5f0",color:"#2c3e30",outline:"none",boxSizing:"border-box",fontFamily:"inherit"},
  dropZone:{border:"2px dashed rgba(74,124,94,0.28)",borderRadius:16,padding:"44px 20px",textAlign:"center",cursor:"pointer",background:"#fafaf8",minHeight:190,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:24,transition:"all 0.2s"},
  dropActive:{borderColor:"#4a7c5e",background:"rgba(74,124,94,0.04)"},
  dropHas:{border:"2px solid rgba(74,124,94,0.22)",padding:14,cursor:"default"},
  preview:{maxWidth:"100%",maxHeight:250,borderRadius:12,display:"block"},
  removeBtn:{position:"absolute",top:-10,right:-10,background:"#c0392b",color:"#fff",border:"none",borderRadius:"50%",width:28,height:28,fontSize:13,cursor:"pointer",fontWeight:700},
  row:{display:"flex",gap:12,justifyContent:"space-between",alignItems:"center",marginTop:28},
  backBtn:{background:"transparent",color:"#5a7a65",border:"2px solid rgba(74,124,94,0.2)",borderRadius:10,padding:"12px 22px",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit"},

  resultWrap:{maxWidth:800,margin:"0 auto",padding:"44px 24px 100px",position:"relative",zIndex:1},
  resultImg:{maxWidth:280,maxHeight:200,borderRadius:16,border:"3px solid rgba(74,124,94,0.18)",boxShadow:"0 6px 24px rgba(45,90,61,0.1)"},
  loadWrap:{textAlign:"center",padding:"70px 20px",position:"relative"},
  pulseRing:{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-80%)",width:100,height:100,borderRadius:"50%",background:"rgba(74,124,94,0.06)",animation:"pulse 2s ease-in-out infinite"},
  spinner:{width:52,height:52,border:"4px solid rgba(74,124,94,0.15)",borderTop:"4px solid #4a7c5e",borderRadius:"50%",animation:"spin 0.9s linear infinite",margin:"0 auto 24px",position:"relative",zIndex:1},
  errorCard:{background:"#fff5f5",border:"1.5px solid rgba(192,57,43,0.22)",borderRadius:16,padding:"26px 28px",marginBottom:24,color:"#c0392b"},
  code:{background:"rgba(0,0,0,0.07)",padding:"3px 10px",borderRadius:5,fontSize:13,fontFamily:"'Courier New',monospace",color:"#c0392b"},

  mainCard:{background:"#fff",borderRadius:18,padding:"28px",marginBottom:16,border:"1px solid rgba(74,124,94,0.08)",borderLeft:"5px solid #4a7c5e",boxShadow:"0 3px 20px rgba(45,90,61,0.07)"},
  mainCardTop:{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:16},
  resLabel:{fontSize:11,color:"#7a9e87",marginBottom:5,letterSpacing:"0.8px",textTransform:"uppercase",fontWeight:600},
  resDisease:{fontSize:24,fontWeight:700,color:"#1a3325",lineHeight:1.2},
  resDiseaseEn:{fontSize:13,color:"#9ab5a2",marginTop:5},
  resConf:{fontSize:34,fontWeight:700,letterSpacing:"-1px"},
  riskBadge:{display:"inline-flex",alignItems:"center",gap:6,padding:"7px 18px",borderRadius:20,fontWeight:700,fontSize:14,border:"1.5px solid"},

  infoCard:{background:"#fff",borderRadius:18,padding:"24px 28px",marginBottom:16,border:"1px solid rgba(74,124,94,0.1)",boxShadow:"0 2px 16px rgba(45,90,61,0.05)"},
  infoHead:{display:"flex",alignItems:"center",gap:10,marginBottom:12,fontSize:20},
  infoTitle:{fontSize:15,fontWeight:700,color:"#1a3325",margin:0},
  infoText:{fontSize:15,color:"#3a5a44",lineHeight:1.75,margin:0},

  ytSection:{background:"#fff",borderRadius:18,padding:"24px 28px",marginBottom:16,border:"1px solid rgba(74,124,94,0.1)",boxShadow:"0 2px 16px rgba(45,90,61,0.05)"},
  playerWrap:{borderRadius:12,overflow:"hidden",marginBottom:20,border:"2px solid rgba(74,124,94,0.18)",boxShadow:"0 6px 24px rgba(0,0,0,0.12)"},
  playerHeader:{display:"flex",justifyContent:"space-between",alignItems:"center",background:"#111",padding:"10px 16px",gap:12},
  playerClose:{background:"rgba(255,255,255,0.12)",color:"#fff",border:"none",borderRadius:7,padding:"5px 12px",fontSize:12,cursor:"pointer",fontWeight:600,fontFamily:"inherit",whiteSpace:"nowrap"},
  ytGrid:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:16},
  ytCard:{borderRadius:14,overflow:"hidden",border:"2px solid rgba(74,124,94,0.1)",background:"#f9f8f5",transition:"all 0.2s"},
  ytCardActive:{border:"2px solid #4a7c5e",boxShadow:"0 4px 18px rgba(74,124,94,0.18)"},
  ytThumbBox:{position:"relative",paddingBottom:"56.25%",background:"#1a1a1a",overflow:"hidden",cursor:"pointer"},
  ytThumb:{position:"absolute",top:0,left:0,width:"100%",height:"100%",objectFit:"cover"},
  ytThumbFb:{position:"absolute",top:0,left:0,width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:40,background:"#2d2d2d"},
  ytOverlay:{position:"absolute",top:0,left:0,width:"100%",height:"100%",background:"rgba(0,0,0,0)",display:"flex",alignItems:"center",justifyContent:"center",transition:"background 0.2s"},
  ytPlay:{width:46,height:46,background:"rgba(220,30,30,0.92)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:17,paddingLeft:3,opacity:0,transition:"opacity 0.2s"},
  ytDur:{position:"absolute",bottom:6,right:8,background:"rgba(0,0,0,0.82)",color:"#fff",fontSize:11,fontWeight:700,padding:"2px 7px",borderRadius:4},
  ytInfo:{padding:"12px 14px 14px"},
  ytTitle:{fontSize:13,fontWeight:700,color:"#1a3325",lineHeight:1.4,marginBottom:7,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden",cursor:"pointer"},
  ytMeta:{display:"flex",gap:10,flexWrap:"wrap",marginBottom:10},
  ytCh:{fontSize:11,color:"#7a9e87",fontWeight:500},
  ytViews:{fontSize:11,color:"#9ab5a2"},
  ytBtns:{display:"flex",gap:8},
  ytWatch:{flex:1,background:"#c0392b",color:"#fff",border:"none",borderRadius:8,padding:"8px 0",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"},
  ytOpen:{background:"rgba(74,124,94,0.1)",color:"#2d5a3d",border:"none",borderRadius:8,padding:"8px 12px",fontSize:12,fontWeight:700,cursor:"pointer",textDecoration:"none",display:"flex",alignItems:"center"},

  disclaimer:{background:"rgba(212,180,131,0.1)",border:"1px solid rgba(212,180,131,0.32)",borderRadius:12,padding:"14px 18px",fontSize:13,color:"#7a6040",lineHeight:1.65,marginTop:8,marginBottom:24},
  footer:{borderTop:"1px solid rgba(74,124,94,0.12)",background:"rgba(247,245,240,0.85)",padding:"20px 28px",position:"relative",zIndex:1},
  footerIn:{maxWidth:1160,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",gap:16,flexWrap:"wrap"},
};

// CSS animations + hover effects
const style = document.createElement("style");
style.textContent = `
  @keyframes spin  { to { transform: rotate(360deg); } }
  @keyframes pulse { 0%,100%{transform:translate(-50%,-80%) scale(1);opacity:.5} 50%{transform:translate(-50%,-80%) scale(1.35);opacity:.15} }
  div[style*="ytThumbBox"]:hover > div[style*="ytOverlay"]  { background: rgba(0,0,0,0.38) !important; }
  div[style*="ytThumbBox"]:hover > div[style*="ytOverlay"] > div { opacity: 1 !important; }
`;
document.head.appendChild(style);