# 🛡️ Suraksha AI (সুরক্ষা AI) - Autonomous Women Safety, Telephony & Real Emergency Defense Platform

[![Python](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Framework-Flask-black.svg)](https://flask.palletsprojects.com/)
[![Scikit-Learn](https://img.shields.io/badge/AI%20Model-RandomForest-orange.svg)](https://scikit-learn.org/)
[![Leaflet](https://img.shields.io/badge/Maps-OpenStreetMap%20%2F%20Leaflet-green.svg)](https://leafletjs.com/)
[![License](https://img.shields.io/badge/License-MIT-purple.svg)](LICENSE)

An intelligent, next-generation **Autonomous AI Women Safety Platform** that combines **Autonomous AI Environmental Threat Prediction**, **1-Click Direct Real Police Calling (`tel:112`)**, **Guardian Safe Journey / Auto & Cab Ride Tracking with Dead-Man's Switch**, **WhatsApp Live Location & GPS Tracking Broadcast**, **🎙️ Hands-Free Voice Distress Threat Sentinel**, and **📱 Fake Incoming Call Shield**.

---

## 🌟 Key Features

### 1. 🤖 Autonomous AI Environment Scanner (No Manual Forms!)
- Completely eliminates manual dropdown forms.
- The AI autonomously calculates vulnerability based on:
  - **Solar Day/Night Illumination Cycle** (device time & solar clock).
  - **Police Response Latency** (spatial proximity to closest police station).
  - **Isolation vs Footfall Density** (live scenario and urban landmark mapping).
- **Live SVG Circular Risk Gauge** with animated stroke percentage and vulnerability breakdown bars (Lighting, Isolation, Police Delay, Transit).
- **1-Click Quick Scenario Modes**:
  - `⚡ Autonomous Auto-Detect`
  - `🚶‍♀️ Walking Alone at Night`
  - `🚕 Cab / Ride Tracker`
  - `🌌 Deserted / Dark Road`
  - `🚉 Public Transit / Bus Hub`
  - `🏡 Residential Area`

---

### 2. 🛺 Guardian Safe Journey Companion (Auto / Cab / Walk Protection Mode)
- Built for women traveling alone in Auto Rickshaws, Cabs (Uber/Ola/InDrive), Solo Night Walks, or Public Buses.
- **How it works:**
  1. Select Ride type (`🛺 Auto`, `🚕 Cab`, `🚶‍♀️ Walk Alone`), enter vehicle note (e.g. `WB-02-1234`), destination, and estimated duration.
  2. Click **"🟢 Start Safe Journey & Share WhatsApp Tracking"**.
  3. Automatically generates and opens a formatted WhatsApp message to family/friends with the live Google Maps link, vehicle note, and check-in deadline.
  4. Starts a real-time countdown timer on the user's screen.
  5. If the user reaches safely, they click **"✅ I Reached Safely"** to disarm tracking.
  6. **⚠️ Automatic Dead-Man's Switch**: If the countdown timer reaches `00:00` without safe check-in, the system **automatically sounds the 110dB emergency siren, triggers the full emergency SOS, alerts WhatsApp contacts with last known GPS, and initiates direct call to Police 112**!

---

### 3. 📞 Instant 1-Click Real Police Calling (112 / 100)
- **Direct Real Call**: Clicking the primary **"DIRECT 1-CLICK CALL TO POLICE (112)"** button natively launches the mobile dialer and immediately dials the National Police Emergency Helpline `112`.
- **AI Automated Cloud Voice Call Dispatch (`/api/dispatch-police-call`)**:
  - Integrated with Twilio Cloud Telephony to place automated voice calls with speech synthesis stating the victim's exact GPS coordinates and street address to emergency control dispatchers.

---

### 4. 💬 WhatsApp Live SOS & Continuous GPS Broadcast
- One-click instant WhatsApp distress sharing button.
- Generates a pre-formatted distress message containing:
  - Exact live street address and landmark.
  - GPS coordinates (latitude, longitude, accuracy).
  - Direct live Google Maps link (`https://maps.google.com/?q=lat,lon`).
  - Nearest police station name, distance, and direct phone number.

---

### 5. 🎙️ Hands-Free AI Voice Threat & Scream Sentinel
- Built with Web Speech API and Web Audio API.
- Continuously listens in the background for distress keywords:
  - English, Bengali & Hindi triggers: `"Help"`, `"বাঁচাও (Bachao)"`, `"Save me"`, `"Police"`, `"ছেড়ে দাও (Chhoro)"`, `"Emergency"`, `"Danger"`.
- When any keyword or high-decibel scream is detected, it **automatically triggers the full emergency SOS protocol hands-free** without needing to touch the phone.

---

### 6. 📱 Disguise / Fake Incoming Call Shield
- Realistic incoming call overlay ("Mom ❤️ Calling...").
- Synthesizes authentic mobile incoming ringtone cadence.
- Interactive **Accept** button that transitions into an in-call screen with live talk timer (`00:01`, `00:02`...) so the user can pretend they are in a real phone conversation with family to deter suspicious cab drivers or stalkers.

---

### 7. 📍 Safe Haven 24/7 Radar & Interactive Leaflet Map
- Discovers verified 24/7 safe zones near the user:
  - 24/7 Police Assistance Booths & Outposts
  - 24-Hour Pharmacies & Chemists
  - Metro Stations & Transit Hubs
  - Hospital Emergency Rooms
- Turn-by-turn walking navigation links on Google Maps.

---

## 🛠️ Tech Stack & Architecture

- **Backend**: Python 3.10+, Flask, Pandas, NumPy, Scikit-Learn, Joblib, Nominatim OpenStreetMap API, Overpass API.
- **Frontend**: Modern HTML5, Vanilla JavaScript (ES6+), Responsive CSS3 (Dark Mode Cyber-Defense Theme), Leaflet.js.
- **APIs & Web Capabilities**:
  - HTML5 Geolocation API (`watchPosition`)
  - Web Audio API (Siren synthesizer, Ringtone generator)
  - Web Speech API (`SpeechRecognition` hands-free trigger)
  - Twilio Voice API (Cloud Emergency Dispatch)
  - WhatsApp Click-to-Chat API

---

## 🚀 Quick Start Guide

### 1. Clone or Download Repository
```bash
git clone https://github.com/<your-username>/AI-Women-Safety.git
cd AI-Women-Safety
```

### 2. Create Virtual Environment & Install Dependencies
```bash
# Windows
python -m venv .venv
.\.venv\Scripts\activate

# Install requirements
pip install flask pandas numpy scikit-learn joblib
```

### 3. Run the Application
```bash
python app.py
```

### 4. Open in Browser
Visit **`http://127.0.0.1:5000`** on your browser or mobile phone on the same Wi-Fi network.

---

## 🔒 Privacy & Safety Note
This application runs client-side sensory and GPS monitoring directly in the user's browser. GPS coordinates are processed on-device and transmitted only during user-initiated SOS triggers or live WhatsApp sharing.

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
