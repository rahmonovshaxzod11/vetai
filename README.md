# 🌿 VetAI — Hayvon Kasalliklarini Aniqlash Platformasi

<div align="center">

![VetAI Banner](https://img.shields.io/badge/VetAI-Hayvon%20Salomatligi-4ade80?style=for-the-badge&logo=leaf&logoColor=black)

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.0+-EE4C2C?style=flat-square&logo=pytorch&logoColor=white)](https://pytorch.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18+-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Streamlit](https://img.shields.io/badge/Streamlit-1.35-FF4B4B?style=flat-square&logo=streamlit&logoColor=white)](https://streamlit.io)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

**Rasm yuklang → AI kasallikni aniqlaydi → Davolash maslahatini olasiz**

[Demo](#demo) · [O'rnatish](#ornatish) · [API Hujjatlari](#api) · [Model](#model)

</div>

---

## 📋 Mundarija

- [Loyiha Haqida](#loyiha-haqida)
- [Xususiyatlar](#xususiyatlar)
- [Arxitektura](#arxitektura)
- [O'rnatish](#ornatish)
  - [Backend — FastAPI](#backend--fastapi)
  - [Frontend — React](#frontend--react)
  - [Streamlit Versiya](#streamlit-versiya)
- [Model Trening](#model-trening)
- [API Hujjatlari](#api-hujjatlari)
- [Deploy](#deploy)
- [Dataset](#dataset)
- [Kasalliklar Ro'yxati](#kasalliklar-royxati)

---

## 🎯 Loyiha Haqida

**VetAI** — hayvon kasalliklarini rasm orqali aniqlash uchun yaratilgan AI platformasi. PyTorch ResNet18 modeli 22 ta kasallikni 98%+ aniqlik bilan taniydi.

| Komponent | Texnologiya | Vazifasi |
|-----------|-------------|----------|
| 🤖 Model | PyTorch + ResNet18 | Kasallikni aniqlash |
| ⚡ Backend | FastAPI + Uvicorn | REST API |
| 🎨 Frontend | React + Vite | Foydalanuvchi interfeysi |
| 📊 Alt. UI | Streamlit | API siz to'g'ridan-to'g'ri |
| 📺 Video | YouTube Search | Davolash videolari |

---

## ✨ Xususiyatlar

- 🔍 **22 ta kasallikni aniqlash** — it va mushuk kasalliklari
- 📊 **Top-5 natija** — ehtimollik foizi bilan
- 🚨 **Xavf darajasi** — PAST / O'RTA / YUQORI baholash
- 💊 **Davolash maslahat** — har bir kasallik uchun batafsil
- 🛡️ **Oldini olish** — profilaktika bo'yicha ko'rsatmalar
- 📺 **YouTube videolar** — kasallikka oid real videolar
- ⚡ **Real-vaqt** — soniyalar ichida natija
- 🌐 **Ikki interfeys** — React (API bilan) + Streamlit (API siz)

---

## 🏗️ Arxitektura

```
VetAIproject/
├── 📁 src/                    # React frontend
│   ├── App.jsx                # Asosiy komponent
│   ├── main.jsx               # Entry point
│   ├── App.css                # Global stillar
│   └── assets/                # Rasmlar, ikonkalar
│
├── 🐍 main.py                 # FastAPI backend
├── 🤖 app.py                  # Streamlit versiya
├── 📓 train_model.py          # Model trening skripti
├── 🧠 best_model.pth          # Trening qilingan model
│
├── 📄 classes.json            # Klass nomlari
├── 📄 vocab.json              # Lug'at fayli
├── 📄 requirements.txt        # Python paketlar
├── 📄 package.json            # Node paketlar
├── 📄 vite.config.js          # Vite konfiguratsiya
└── 📄 index.html              # HTML entry
```

---

## 🚀 O'rnatish

### Talablar

- Python 3.10+
- Node.js 18+
- CUDA (ixtiyoriy, GPU uchun)

---

### Backend — FastAPI

```bash
# 1. Virtual muhit yarating
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate

# 2. Paketlarni o'rnating
pip install -r requirements.txt

# 3. Serverni ishga tushiring
uvicorn main:app --reload --port 8000
```

API manzili: `http://localhost:8000`
Swagger hujjat: `http://localhost:8000/docs`

---

### Frontend — React

```bash
# 1. Paketlarni o'rnating
npm install

# 2. Development server
npm run dev
```

Sayt manzili: `http://localhost:5173`

> ⚠️ `src/App.jsx` da API URL ni tekshiring:
> ```js
> const API_URL = "http://localhost:8000";
> ```

---

### Streamlit Versiya

API kerak emas — model to'g'ridan-to'g'ri ishlaydi:

```bash
# Paketlarni o'rnating
pip install streamlit torch torchvision pillow youtubesearchpython

# Ishga tushiring
streamlit run app.py
```

Sayt manzili: `http://localhost:8501`

---

## 🧠 Model Trening

### Dataset

**Kaggle:** [smadive/pet-disease-images](https://www.kaggle.com/datasets/smadive/pet-disease-images)

- 22 ta kasallik kategoriyasi
- Har bir kategoriyada ~100 ta rasm
- Jami: ~2200 ta rasm

### Trening

```bash
# Kaggle notebook da ishga tushiring
python train_model.py
```

### Model Arxitekturasi

```
ResNet18 (pretrained ImageNet)
    ↓
Global Average Pooling
    ↓
FC Layer (512 → 22)
    ↓
Softmax
```

| Parametr | Qiymat |
|----------|--------|
| Arxitektura | ResNet18 |
| Input hajmi | 224 × 224 |
| Batch size | 32 |
| Optimizer | Adam |
| Loss | CrossEntropyLoss |
| Aniqlik | ~98% |

---

## 📡 API Hujjatlari

### `GET /`
Server holati va model ma'lumoti.

```json
{
  "status": "ok",
  "model_loaded": true,
  "classes": 22,
  "device": "cpu"
}
```

---

### `POST /predict`
Rasm yuklash va kasallikni aniqlash.

**So'rov:**
```bash
curl -X POST "http://localhost:8000/predict" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@your_image.jpg"
```

**Javob:**
```json
{
  "prediction": {
    "disease": "Parvovirus in Dog",
    "disease_uz": "Parvovirus — It",
    "animal": "dog",
    "confidence": 0.9871,
    "confidence_percent": "98.71%",
    "risk_level": "HIGH",
    "risk_label": "YUQORI",
    "risk_emoji": "🔴",
    "risk_color": "#dc2626"
  },
  "details": {
    "symptoms": ["Qon aralash ich ketish", "Qusish", "Letargiya", "Ishtaha yo'qligi"],
    "action": "HAYOT XAVFI! Darhol veterinarga...",
    "prevention": "DHPP vaksinatsiyasi qat'iy..."
  },
  "top5": [
    {
      "disease": "Parvovirus in Dog",
      "disease_uz": "Parvovirus — It",
      "probability": 0.9871,
      "percent": "98.71%",
      "risk_label": "YUQORI",
      "risk_color": "#dc2626"
    }
  ],
  "youtube": [
    {
      "id": "xxxxx",
      "title": "Parvovirus in Dogs - Treatment Guide",
      "channel": "VetChannel",
      "duration": "8:32",
      "thumbnail": "https://...",
      "views": "1.2M",
      "url": "https://youtube.com/watch?v=xxxxx"
    }
  ]
}
```

---

### `GET /health`
```json
{
  "status": "healthy",
  "model": "best_model.pth",
  "loaded": true
}
```

### `GET /classes`
Barcha klass nomlari ro'yxati.

---

## 🌐 Deploy

### Frontend → Vercel

```bash
npm install -g vercel
vercel
```

### Backend → Hugging Face Spaces

```dockerfile
# Dockerfile
FROM python:3.10-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
```

```bash
# HF Spaces ga push
git clone https://huggingface.co/spaces/USERNAME/vetai-api
cp main.py best_model.pth requirements.txt Dockerfile vetai-api/
cd vetai-api
git add . && git commit -m "deploy" && git push
```

### Streamlit → Hugging Face Spaces

```
New Space → SDK: Streamlit
Fayllar: app.py, best_model.pth, requirements.txt
```

---

## 🦠 Kasalliklar Ro'yxati

### 🐕 Itlar (11 ta)

| Kasallik | O'zbekcha | Xavf |
|----------|-----------|------|
| Dental Disease in Dog | Tish kasalligi | 🟡 O'RTA |
| Distemper in Dog | Çuma | 🔴 YUQORI |
| Eye Infection in Dog | Ko'z infeksiyasi | 🟡 O'RTA |
| Fungal Infection in Dog | Qo'ziqorin infeksiyasi | 🟡 O'RTA |
| Hot Spots in Dog | Issiq dog'lar | 🟡 O'RTA |
| Kennel Cough in Dog | Kennel yo'tali | 🟡 O'RTA |
| Mange in Dog | Manj (Qo'tir) | 🔴 YUQORI |
| Parvovirus in Dog | Parvovirus | 🔴 YUQORI |
| Skin Allergy in Dog | Teri allergiyasi | 🟢 PAST |
| Tick Infestation in Dog | Kana infestatsiyasi | 🟡 O'RTA |
| Worm Infection in Dog | Qurt kasalligi | 🟡 O'RTA |

### 🐱 Mushuklar (11 ta)

| Kasallik | O'zbekcha | Xavf |
|----------|-----------|------|
| Dental Disease in Cat | Tish kasalligi | 🟡 O'RTA |
| Ear Mites in Cat | Quloq kanasi | 🟢 PAST |
| Eye Infection in Cat | Ko'z infeksiyasi | 🟡 O'RTA |
| Feline Leukemia | Mushuk leykemiyasi | 🔴 YUQORI |
| Feline Panleukopenia | Mushuk panleykopenyasi | 🔴 YUQORI |
| Fungal Infection in Cat | Qo'ziqorin infeksiyasi | 🟡 O'RTA |
| Ringworm in Cat | Qo'ng'iroq qurt | 🟡 O'RTA |
| Scabies in Cat | Qo'tir | 🔴 YUQORI |
| Skin Allergy in Cat | Teri allergiyasi | 🟢 PAST |
| Urinary Tract Infection in Cat | Siydik yo'li infeksiyasi | 🔴 YUQORI |
| Worm Infection in Cat | Qurt kasalligi | 🟡 O'RTA |

---

## ⚠️ Muhim Eslatma

> Bu AI modeli tomonidan berilgan **dastlabki tashxis**. Professional veterinar ko'rigini **almashtira olmaydi**. Har qanday holatda malakali veterinarga murojaat qiling.

---

## 📄 Litsenziya

MIT License — batafsil [LICENSE](LICENSE) faylini ko'ring.

---

<div align="center">

**🌿 VetAI** · ResNet18 · PyTorch · FastAPI · React · Streamlit

*Hayvonlaringiz salomatligi bizga muhim*

</div>
