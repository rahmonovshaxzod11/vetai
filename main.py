"""
VetAI — FastAPI Backend (PyTorch ResNet18)
==========================================
O'rnatish:
    pip install fastapi uvicorn[standard] torch torchvision pillow python-multipart youtubesearchpython

Ishga tushirish:
    uvicorn main:app --reload --port 8000

best_model.pth shu faylning yonida bo'lishi kerak!
"""

import io
import torch
import torch.nn as nn
from torchvision import transforms, models
from PIL import Image
from pathlib import Path
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

try:
    from youtubesearchpython import VideosSearch
    YT_AVAILABLE = True
except ImportError:
    YT_AVAILABLE = False
    print("pip install youtubesearchpython")

# ─────────────────────────────────────────────────────────────
# KASALLIK MA'LUMOTLAR BAZASI
# ─────────────────────────────────────────────────────────────
DISEASE_INFO = {
    "Worm Infection in Dog": {
        "uz": "Qurt kasalligi — It", "risk": "O'RTA", "emoji": "🟡",
        "action": "Darhol veterinarga murojaat qiling. Antiparazitar dori (Milbemax, Drontal) berish kerak. Ich kelishi, vazn yo'qotish belgilari bo'lsa — shoshiling.",
        "prevention": "Har 3 oyda bir marta gijja dori bering. Tashqi muhit bilan kontaktdan keyin qo'llarni yuvish muhim.",
        "yt_query": "dog worm infection treatment veterinary",
    },
    "Mange in Dog": {
        "uz": "Manj (Qo'tir) — It", "risk": "YUQORI", "emoji": "🔴",
        "action": "Izolyatsiya qiling! Teri biopsiyasi uchun veterinar ko'rigi zarur. Ivermectin yoki Amitraz bilan davolash kerak.",
        "prevention": "Kasal hayvonlar bilan kontaktni oldini oling. Uy va to'shakni dezinfektsiya qiling.",
        "yt_query": "mange in dogs treatment cure",
    },
    "Distemper in Dog": {
        "uz": "Chuma (Distemper) — It", "risk": "YUQORI", "emoji": "🔴",
        "action": "SHOSHILINCH veterinar ko'rigi! Hech qanday to'g'ri davo yo'q, faqat simptomatik davolash. Kasal itni zudlik bilan izolyatsiya qiling.",
        "prevention": "Har yili CDV emlash majburiy. Bolakay itlarga 6-8-12 haftalikda vaksinatsiya.",
        "yt_query": "distemper in dogs symptoms treatment",
    },
    "Parvovirus in Dog": {
        "uz": "Parvovirus — It", "risk": "YUQORI", "emoji": "🔴",
        "action": "HAYOT XAVFI bor! Darhol veterinarga olib boring. Stasionar davolash, IV suyuqlik, antibiotik kerak.",
        "prevention": "DHPP vaksinatsiyasi qat'iy saqlansin. 6 haftalikdan boshlab emlash.",
        "yt_query": "parvovirus in dogs treatment survival",
    },
    "Skin Allergy in Dog": {
        "uz": "Teri allergiyasi — It", "risk": "PAST", "emoji": "🟢",
        "action": "Allergeni aniqlash uchun veterinarga boring. Antihistamin, kortikosteroid yoki ozuqa o'zgartirish kerak bo'lishi mumkin.",
        "prevention": "Allergiya manbaidan (changpar, ba'zi ozuqalar) uzoq turing. Muntazam cho'miltirib turing.",
        "yt_query": "dog skin allergy treatment home remedy",
    },
    "Dental Disease in Dog": {
        "uz": "Tish kasalligi — It", "risk": "O'RTA", "emoji": "🟡",
        "action": "Professional tish tozalash uchun veterinarga boring. Anesteziya ostida tish tashlanishi kerak bo'lishi mumkin.",
        "prevention": "Kunlik tish yuvish, maxsus tish chaynagichlari va ozuqalar bering.",
        "yt_query": "dog dental disease treatment brushing teeth",
    },
    "Tick Infestation in Dog": {
        "uz": "Kana infestatsiyasi — It", "risk": "O'RTA", "emoji": "🟡",
        "action": "Kanani pinset bilan aylantirmasdan tekis tortib oling. Borrelia tekshiruvi uchun veterinarga boring.",
        "prevention": "Har oyda kana-burgadan himoya preparatlari (Frontline, NexGard). O't-o'lanlar orasida yurmasin.",
        "yt_query": "tick removal dog treatment",
    },
    "Hot Spots in Dog": {
        "uz": "Issiq dog'lar (Pyoderma) — It", "risk": "O'RTA", "emoji": "🟡",
        "action": "Soha atrofidagi junni qirqing, antiseptik bilan tozalang. Antibiotikli krem va e-yoqa kerak.",
        "prevention": "Terini quruq va toza ushlab turing. Tirnashni to'xtatish uchun asosiy sababni davolang.",
        "yt_query": "hot spots dog treatment home remedy",
    },
    "Fungal Infection in Dog": {
        "uz": "Zamburug' infeksiyasi — It", "risk": "O'RTA", "emoji": "🟡",
        "action": "Antifungal shampun (Ketoconazole) va og'iz antifungal dori kerak. Veterinar retsepti zarur.",
        "prevention": "Quruq, toza muhit saqlang. Namlik va sog'liqni pasaytiruvchi holatlardan saqlang.",
        "yt_query": "fungal infection dog skin treatment",
    },
    "Eye Infection in Dog": {
        "uz": "Ko'z infeksiyasi — It", "risk": "O'RTA", "emoji": "🟡",
        "action": "Steril ko'z yuvish eritmasi bilan yuving. Antibiotikli ko'z tomizg'isi uchun veterinarga boring.",
        "prevention": "Ko'zni begona jismlardan saqlang. Muntazam ko'z tekshiruvi.",
        "yt_query": "dog eye infection treatment conjunctivitis",
    },
    "Kennel Cough in Dog": {
        "uz": "Kennel yo'tali — It", "risk": "O'RTA", "emoji": "🟡",
        "action": "Dam oldiring, boshqa itlardan izolyatsiya qiling. Og'ir bo'lsa antibiotik va yo'tal suppressor buyuriladi.",
        "prevention": "Bordetella vaksinasi. Ko'p itlar bir joyda bo'lganda xavf yuqori.",
        "yt_query": "kennel cough dog treatment home remedy",
    },
    "Fungal Infection in Cat": {
        "uz": "Zamburug' infeksiyasi — Mushuk", "risk": "O'RTA", "emoji": "🟡",
        "action": "Antifungal dori (Itraconazole yoki Terbinafine) uchun veterinarga boring. Davolash 6-8 hafta davom etadi.",
        "prevention": "Namlik kichik bo'lsin, immunitetni kuchaytirib turing.",
        "yt_query": "cat fungal infection treatment",
    },
    "Urinary Tract Infection in Cat": {
        "uz": "Siydik yo'li infeksiyasi — Mushuk", "risk": "YUQORI", "emoji": "🔴",
        "action": "SHOSHILINCH! Peshob qila olmasa — hayot xavfi! Darhol veterinarga. Antibiotik va siydik yo'lini tekshirish kerak.",
        "prevention": "Ko'proq suv ichirish, nam ozuqa bering. Siydik qumiga e'tibor bering.",
        "yt_query": "cat urinary tract infection treatment UTI",
    },
    "Eye Infection in Cat": {
        "uz": "Ko'z infeksiyasi — Mushuk", "risk": "O'RTA", "emoji": "🟡",
        "action": "Antibiotikli ko'z tomizg'isi uchun veterinarga boring. Herpesvirus bo'lsa — antiviral dori ham kerak.",
        "prevention": "Yangi mushukni uyga kiritishdan oldin karantin. Barcha mushuklar vaksinatsiya qilinsin.",
        "yt_query": "cat eye infection conjunctivitis treatment",
    },
    "Skin Allergy in Cat": {
        "uz": "Teri allergiyasi — Mushuk", "risk": "PAST", "emoji": "🟢",
        "action": "Veterinar allergen testini o'tkazsin. Ozuqa allergiyasi bo'lsa — gidrolizat ozuqaga o'ting.",
        "prevention": "Yangi ozuqa, yostiq yoki detergentlardan so'ng kuzating.",
        "yt_query": "cat skin allergy treatment itching",
    },
    "Worm Infection in Cat": {
        "uz": "Qurt kasalligi — Mushuk", "risk": "O'RTA", "emoji": "🟡",
        "action": "Gijja dorisi (Milbemax, Profender) bering. 2 hafta o'tib takrorlash kerak.",
        "prevention": "Har 3 oyda profilaktik gijja dori. Xom go'sht bermang.",
        "yt_query": "cat worm infection deworming treatment",
    },
    "Feline Leukemia": {
        "uz": "Mushuk leykemiyasi (FeLV)", "risk": "YUQORI", "emoji": "🔴",
        "action": "DARHOL veterinarga! Davolash yo'q, faqat hayot sifatini oshirish. Kasal mushukni izolyatsiya qiling.",
        "prevention": "FeLV vaksinatsiyasi majburiy. Faqat ichkarida saqlang.",
        "yt_query": "feline leukemia FeLV treatment management",
    },
    "Dental Disease in Cat": {
        "uz": "Tish kasalligi — Mushuk", "risk": "O'RTA", "emoji": "🟡",
        "action": "Professional tish tozalash uchun veterinarga boring. Og'riqni kamaytirish uchun NSAIDlar zarur bo'lishi mumkin.",
        "prevention": "Kunlik tish yuvish, maxsus tish parvarish qo'shimchalari.",
        "yt_query": "cat dental disease teeth cleaning treatment",
    },
    "Ear Mites in Cat": {
        "uz": "Quloq kanasi — Mushuk", "risk": "PAST", "emoji": "🟢",
        "action": "Quloq tomizg'isi (Otodex, Milbemite) va quloqni tozalash kerak. Veterinar retsepti zarur.",
        "prevention": "Muntazam quloq tekshiruvi. Uydan chiqmaydigan mushuk uchun kam xavf.",
        "yt_query": "cat ear mites treatment home remedy",
    },
    "Feline Panleukopenia": {
        "uz": "Mushuk panleykopenyasi (FPV)", "risk": "YUQORI", "emoji": "🔴",
        "action": "HAYOT XAVFI! Darhol veterinarga. Stasionar davolash, IV suyuqlik, immunoglobulin kerak.",
        "prevention": "FVRCP vaksinatsiyasi qat'iy. Bolakay mushuklar uchun 8-16 haftalikda emlash.",
        "yt_query": "feline panleukopenia FPV treatment",
    },
    "Ringworm in Cat": {
        "uz": "Dermatofitoz (Ringworm) — Mushuk", "risk": "O'RTA", "emoji": "🟡",
        "action": "Antifungal shampun (Miconazole) va og'iz dori kerak. Uy va to'shaklarni dezinfektsiya qiling — ODAMLARGA YUQADI!",
        "prevention": "Yangi hayvonlarni karantin qiling. Immunitetni kuchaytirib turing.",
        "yt_query": "ringworm cat treatment antifungal",
    },
    "Scabies in Cat": {
        "uz": "Qo'tir (Scabies) — Mushuk", "risk": "YUQORI", "emoji": "🔴",
        "action": "Izolyatsiya zarur! Ivermectin yoki Selamectin bilan davolash. Uy buyumlarini tozalang — ODAMLARGA YUQADI!",
        "prevention": "Kasal hayvonlar bilan kontaktni to'xtatib, uy va to'shakni dezinfektsiya qiling.",
        "yt_query": "cat scabies notoedric mange treatment",
    },
}

CLASS_NAMES = sorted(DISEASE_INFO.keys())

# ─────────────────────────────────────────────────────────────
# MODEL
# ─────────────────────────────────────────────────────────────
MODEL_PATH = Path("best_model.pth")
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

def load_model():
    if not MODEL_PATH.exists():
        print(f"⚠️  {MODEL_PATH} topilmadi!")
        return None
    try:
        net = models.resnet18(weights=None)
        net.fc = nn.Linear(net.fc.in_features, len(CLASS_NAMES))
        net.load_state_dict(torch.load(MODEL_PATH, map_location=device))
        net = net.to(device).eval()
        print(f"✅ Model yuklandi [{device}] — {len(CLASS_NAMES)} klass")
        return net
    except Exception as e:
        print(f"❌ Model xatosi: {e}")
        return None

model = load_model()

TRANSFORM = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])

# ─────────────────────────────────────────────────────────────
# YOUTUBE
# ─────────────────────────────────────────────────────────────
def search_youtube(query: str, limit: int = 3) -> list:
    if not YT_AVAILABLE:
        return []
    try:
        results = VideosSearch(query, limit=limit).result().get("result", [])
        videos = []
        for v in results:
            thumbs = v.get("thumbnails", [])
            thumbnail = thumbs[-1]["url"] if thumbs else ""
            videos.append({
                "title": v.get("title", ""),
                "url": f"https://www.youtube.com/watch?v={v.get('id', '')}",
                "video_id": v.get("id", ""),
                "thumbnail": thumbnail,
                "channel": v.get("channel", {}).get("name", ""),
                "duration": v.get("duration", ""),
                "views": v.get("viewCount", {}).get("short", ""),
            })
        return videos
    except Exception as e:
        print(f"YouTube xatosi: {e}")
        return []

# ─────────────────────────────────────────────────────────────
# FASTAPI
# ─────────────────────────────────────────────────────────────
app = FastAPI(title="VetAI API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

RISK_COLORS = {"YUQORI": "#c0392b", "O'RTA": "#e67e22", "PAST": "#27ae60"}

def build_response(probs_tensor):
    probs = probs_tensor[0]
    pred_idx = int(probs.argmax())
    pred_class = CLASS_NAMES[pred_idx]
    confidence = float(probs[pred_idx])
    info = DISEASE_INFO.get(pred_class, {
        "uz": pred_class, "risk": "O'RTA", "emoji": "🟡",
        "action": "Veterinarga murojaat qiling.", "prevention": "",
        "yt_query": pred_class,
    })

    top5_idx = probs.argsort(descending=True)[:5]
    top5 = []
    for idx in top5_idx:
        cls = CLASS_NAMES[int(idx)]
        prob = float(probs[idx])
        d = DISEASE_INFO.get(cls, {"uz": cls})
        top5.append({
            "disease": cls,
            "disease_uz": d.get("uz", cls),
            "probability": round(prob, 4),
            "percent": f"{prob:.1%}",
        })

    videos = search_youtube(info.get("yt_query", pred_class), limit=3)

    return {
        "prediction": {
            "disease": pred_class,
            "disease_uz": info["uz"],
            "confidence": round(confidence, 4),
            "confidence_percent": f"{confidence:.1%}",
            "risk_level": info["risk"],
            "risk_emoji": info["emoji"],
            "risk_color": RISK_COLORS.get(info["risk"], "#7a9e87"),
        },
        "details": {
            "action": info.get("action", ""),
            "prevention": info.get("prevention", ""),
        },
        "top5": top5,
        "youtube_videos": videos,
    }


@app.get("/")
def root():
    return {
        "status": "ok",
        "model_loaded": model is not None,
        "device": str(device),
        "classes": len(CLASS_NAMES),
        "youtube": YT_AVAILABLE,
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if model is None:
        raise HTTPException(503, "Model yuklanmagan. best_model.pth faylini tekshiring.")
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(400, "Faqat rasm fayllari qabul qilinadi.")
    try:
        img = Image.open(io.BytesIO(await file.read())).convert("RGB")
        tensor = TRANSFORM(img).unsqueeze(0).to(device)
        with torch.no_grad():
            probs = torch.softmax(model(tensor), dim=1)
        return build_response(probs)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Xatolik: {str(e)}")


@app.get("/health")
def health():
    return {"status": "healthy", "model": model is not None, "device": str(device)}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)