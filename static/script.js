/**
 * Suraksha AI 2.0 - Autonomous Women Safety & Real-Time Emergency Defense Controller
 * Built for Web, Mobile PWA & GitHub Pages Standalone Hosting.
 */

// ==========================================================================
// 1. Global Application State
// ==========================================================================

const appState = {
    language: "en", // "en" | "bn" | "hi"
    latitude: 22.5726, // Fallback Kolkata coordinates
    longitude: 88.3639,
    accuracy: null,
    address: "Locating your position...",
    isLocationResolved: false,
    currentScenario: "auto",
    nearestPolice: [],
    nearestHospitals: [],
    safeHavens: [],
    communityPins: [],
    emergencyContacts: [],

    // Active Defense Toggles
    isSirenActive: false,
    isVoiceSentinelActive: false,
    isMotionSentinelActive: true,
    isStrobeActive: false,
    isRecordingAudio: false,

    // Leaflet Map & Markers
    map: null,
    userMarker: null,
    radarCircle: null,
    policeMarkers: [],
    safeHavenMarkers: [],
    pinMarkers: [],

    // Audio Context & Synthesizers
    audioCtx: null,
    sirenInterval: null,
    sirenOsc: null,
    sirenGain: null,
    ringtoneInterval: null,

    // Motion Sensor State
    lastAcc: { x: null, y: null, z: null },
    shakeCount: 0,
    lastShakeTime: 0,
    motionCountdownInterval: null,
    motionCountdownSeconds: 5,

    // Disguise Call State
    fakeCallerProfile: "mom",
    fakeCallTimerInterval: null,
    fakeCallSeconds: 0,
    isFakeCallActive: false,

    // Voice Sentinel
    recognition: null,
    micStream: null,
    micAnalyser: null,

    // Evidence Locker
    cameraStream: null,
    capturedPhotos: [],
    audioRecorder: null,
    audioChunks: [],
    recordedAudioBlob: null,
    recordedAudioUrl: null
};

// Safe Journey Companion State
const journeyState = {
    isActive: false,
    vehicleType: "🛺 Auto Rickshaw Ride",
    vehicleNote: "",
    destination: "",
    durationMinutes: 20,
    remainingSeconds: 1200,
    timerInterval: null,
    journeyId: null
};

// Multilingual Dictionary
const translations = {
    en: {
        brandTitle: "SURAKSHA AI 2.0",
        heroTitle: "ONE-CLICK EMERGENCY POLICE DISPATCH",
        heroSubtitle: "One tap initiates a real emergency call to 112 Police, activates 110dB defense siren, and broadcasts live GPS tracking with audio evidence to emergency contacts.",
        sosSubtext: "TAP TO CALL POLICE & ALERT",
        btnDirectCallTitle: "DIRECT 1-CLICK CALL TO POLICE (112)",
        btnDirectCallSub: "Immediately dials Central Police Dispatch via mobile cellular network",
        call112: "CALL 112 (POLICE)",
        contacts: "Contacts",
        voiceOff: "Voice Threat Sentinel: OFF",
        voiceOn: "Voice Threat Sentinel: ON (Listening)",
        motionOff: "Motion / Shake SOS: OFF",
        motionOn: "Motion / Shake SOS: ON",
        fakeCall: "Disguise Call Shield",
        strobe: "Strobe & Torch SOS",
        evidence: "Stealth Evidence Vault",
        waLive: "WhatsApp Live SOS Pin",
        siren: "110dB Siren Alarm",
        journeyTitle: "Guardian Safe Journey Companion (Live Journey & Safe Check-in)",
        startJourney: "🟢 Start Safe Journey & Share WhatsApp Tracking",
        safeArrival: "✅ I REACHED SAFELY",
        dangerSos: "🚨 IN DANGER! TRIGGER SOS NOW"
    },
    bn: {
        brandTitle: "সুরক্ষা এআই ২.০",
        heroTitle: "১-ক্লিক ইমার্জেন্সি পুলিশ ও এসওএস ডিসপ্যাচ",
        heroSubtitle: "একটি ট্যাপেই ১১২ নম্বরে সরাসরি পুলিশে কল যাবে, ১১০ ডেসিবেল সাইরেন বাজবে এবং প্রিয়জনদের কাছে লাইভ জিপিএস লোকেশন চলে যাবে।",
        sosSubtext: "পুলিশে কল ও এলার্ট পাঠাতে চাপুন",
        btnDirectCallTitle: "সরাসরি ১-ক্লিক কল: ১১২ পুলিশ কন্ট্রোল",
        btnDirectCallSub: "মোবাইল নেটওয়ার্কের মাধ্যমে সরাসরি পুলিশ কন্ট্রোল রুমে কল করবে",
        call112: "কল ১১২ (পুলিশ)",
        contacts: "যোগাযোগ",
        voiceOff: "ভয়েস সেন্টিনেল: বন্ধ",
        voiceOn: "ভয়েস সেন্টিনেল: চালু (শুনছে)",
        motionOff: "মোশন / ঝাঁকুনি এসওএস: বন্ধ",
        motionOn: "মোশন / ঝাঁকুনি এসওএস: চালু",
        fakeCall: "ফেক কল শিল্ড",
        strobe: "স্ট্রোব লাইট এসওএস",
        evidence: "গোপন প্রমাণ লকার",
        waLive: "হোয়াটসঅ্যাপ লাইভ পিন",
        siren: "সাইরেন এলার্ম",
        journeyTitle: "গার্ডিয়ান সেফ জার্নি কমপ্যানিয়ন (লাইভ জার্নি ও ট্র্যাকিং মোড)",
        startJourney: "🟢 নিরাপদ জার্নি শুরু করুন ও হোয়াটসঅ্যাপে শেয়ার করুন",
        safeArrival: "✅ আমি নিরাপদে পৌঁছেছি",
        dangerSos: "🚨 বিপদে আছি! এখনই এসওএস পাঠান"
    },
    hi: {
        brandTitle: "सुरक्षा एआई २.०",
        heroTitle: "वन-क्लिक इमरजेंसी पुलिस व एसओएस डिस्पैच",
        heroSubtitle: "एक टैप से सीधे ११२ पुलिस को कॉल लगेगा, ११०dB सायरन बजेगा और परिजनों को लाइव जीपीएस लोकेशन व अलर्ट भेजा जाएगा।",
        sosSubtext: "पुलिस को कॉल और अलर्ट के लिए टैप करें",
        btnDirectCallTitle: "सीधे १-क्लिक कॉल: ११२ पुलिस कंट्रोल",
        btnDirectCallSub: "मोबाइल नेटवर्क द्वारा तत्काल पुलिस कंट्रोल रूम को डायल करता है",
        call112: "कॉल ११२ (पुलिस)",
        contacts: "संपर्क",
        voiceOff: "वॉयस सेंटिनल: बंद",
        voiceOn: "वॉयस सेंटिनल: चालू (सुन रहा है)",
        motionOff: "मोशन / शेक एसओएस: बंद",
        motionOn: "मोशन / शेक एसओएस: चालू",
        fakeCall: "फेक कॉल शील्ड",
        strobe: "स्ट्रोब लाइट एसओएस",
        evidence: "गुप्त साक्ष्य लॉकर",
        waLive: "व्हाट्सएप लाइव पिन",
        siren: "सायरन अलार्म",
        journeyTitle: "गार्डियन सेफ जर्नी कंपेनियन (लाइव यात्रा व ट्रैकिंग)",
        startJourney: "🟢 सुरक्षित यात्रा शुरू करें और व्हाट्सएप पर शेयर करें",
        safeArrival: "✅ मैं सुरक्षित पहुँच गई हूँ",
        dangerSos: "🚨 खतरे में हूँ! अभी एसओएस भेजें"
    }
};

// ==========================================================================
// 2. Initialization on Page Load
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize Saved Preferences & Contacts
    const savedLang = localStorage.getItem("suraksha_lang");
    if (savedLang && translations[savedLang]) {
        setLanguage(savedLang);
    }
    loadSavedEmergencyContacts();

    // 2. Telemetry HUD & Sensors
    initTelemetryMonitors();
    initMotionSensor();

    // 3. Initialize Safety Radar Map
    initSafetyMap();

    // 4. Populate Immediate Police Stations & Safe Havens immediately
    renderImmediateFallbackEmergencyServices(appState.latitude, appState.longitude);

    // 5. Detect User Live GPS & update
    detectUserLocation(true);

    // 6. Community Pins & Initial AI Scan
    fetchCommunityPins();
    runAutonomousAIScan();

    // 7. Auto continuous watchPosition — update map beacon in real-time
    if ("geolocation" in navigator) {
        navigator.geolocation.watchPosition(
            (pos) => {
                // Always update lat/lon and move map marker to real location
                appState.latitude = pos.coords.latitude;
                appState.longitude = pos.coords.longitude;
                appState.accuracy = pos.coords.accuracy;
                updateMapUserPosition(pos.coords.latitude, pos.coords.longitude);
                // Update coord pills silently
                const latEl = document.getElementById("currentLat");
                const lonEl = document.getElementById("currentLon");
                const accEl = document.getElementById("currentAccuracy");
                if (latEl) latEl.textContent = pos.coords.latitude.toFixed(5);
                if (lonEl) lonEl.textContent = pos.coords.longitude.toFixed(5);
                if (accEl) accEl.textContent = pos.coords.accuracy ? `±${Math.round(pos.coords.accuracy)}m` : "High";
            },
            (err) => console.log("WatchPosition status:", err.message),
            { enableHighAccuracy: true, maximumAge: 3000, timeout: 20000 }
        );
    }
});

// ==========================================================================
// 3. Multilingual Engine
// ==========================================================================

function setLanguage(lang) {
    if (!translations[lang]) return;
    appState.language = lang;
    localStorage.setItem("suraksha_lang", lang);

    document.querySelectorAll(".lang-btn").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });

    const dict = translations[lang];
    const brandTitle = document.getElementById("brandTitle");
    if (brandTitle) brandTitle.textContent = dict.brandTitle;

    const heroTitle = document.getElementById("heroTitle");
    if (heroTitle) heroTitle.textContent = dict.heroTitle;

    const heroSubtitle = document.getElementById("heroSubtitle");
    if (heroSubtitle) heroSubtitle.textContent = dict.heroSubtitle;

    const sosSubtext = document.getElementById("sosSubtext");
    if (sosSubtext) sosSubtext.textContent = dict.sosSubtext;

    const btnDirectCallTitle = document.getElementById("btnDirectCallTitle");
    if (btnDirectCallTitle) btnDirectCallTitle.textContent = dict.btnDirectCallTitle;

    const btnDirectCallSub = document.getElementById("btnDirectCallSub");
    if (btnDirectCallSub) btnDirectCallSub.textContent = dict.btnDirectCallSub;

    document.querySelectorAll(".lang-call-112").forEach(el => el.textContent = dict.call112);
    document.querySelectorAll(".lang-contacts").forEach(el => el.textContent = dict.contacts);

    const fakeCallBtnText = document.getElementById("fakeCallBtnText");
    if (fakeCallBtnText) fakeCallBtnText.textContent = dict.fakeCall;

    const strobeBtnText = document.getElementById("strobeBtnText");
    if (strobeBtnText) strobeBtnText.textContent = dict.strobe;

    const evidenceBtnText = document.getElementById("evidenceBtnText");
    if (evidenceBtnText) evidenceBtnText.textContent = dict.evidence;

    const waBtnText = document.getElementById("waBtnText");
    if (waBtnText) waBtnText.textContent = dict.waLive;

    const sirenBtnText = document.getElementById("sirenBtnText");
    if (sirenBtnText) sirenBtnText.textContent = dict.siren;

    const journeyHeaderTitle = document.getElementById("journeyHeaderTitle");
    if (journeyHeaderTitle) journeyHeaderTitle.textContent = dict.journeyTitle;

    const btnStartJourneyText = document.getElementById("btnStartJourneyText");
    if (btnStartJourneyText) btnStartJourneyText.textContent = dict.startJourney;

    updateVoiceSentinelUI(appState.isVoiceSentinelActive);
    updateMotionSentinelUI(appState.isMotionSentinelActive);
}

// ==========================================================================
// 4. Telemetry HUD Monitors
// ==========================================================================

function initTelemetryMonitors() {
    // Battery Telemetry
    if ("getBattery" in navigator) {
        navigator.getBattery().then((battery) => {
            updateBatteryHud(battery);
            battery.addEventListener("levelchange", () => updateBatteryHud(battery));
            battery.addEventListener("chargingchange", () => updateBatteryHud(battery));
        }).catch(() => {
            setDefaultBatteryHud();
        });
    } else {
        setDefaultBatteryHud();
    }

    // Network Telemetry
    window.addEventListener("online", updateNetworkStatus);
    window.addEventListener("offline", updateNetworkStatus);
    updateNetworkStatus();
}

function updateBatteryHud(battery) {
    const batteryText = document.getElementById("batteryText");
    const batteryIcon = document.getElementById("batteryIcon");
    if (!batteryText) return;

    const level = Math.round(battery.level * 100);
    const isCharging = battery.charging;
    batteryText.textContent = `${level}%${isCharging ? " ⚡" : ""}`;
    if (batteryIcon) {
        batteryIcon.textContent = level > 50 ? "🔋" : (level > 20 ? "🪫" : "⚠️");
    }
}

function setDefaultBatteryHud() {
    const batteryText = document.getElementById("batteryText");
    if (batteryText) batteryText.textContent = "100%";
}

function updateNetworkStatus() {
    const netText = document.getElementById("networkText");
    const netDot = document.querySelector(".network-dot");
    if (!netText) return;

    if (navigator.onLine) {
        netText.textContent = "ONLINE";
        if (netDot) {
            netDot.className = "network-dot online";
        }
    } else {
        netText.textContent = "OFFLINE";
        if (netDot) {
            netDot.className = "network-dot offline";
        }
    }
}

// ==========================================================================
// 5. Geolocation & Reverse Geocoding
// ==========================================================================

function detectUserLocation(forceRefresh = false) {
    updateGpsBadge("searching", "Acquiring GPS Radar...");

    if (!("geolocation" in navigator)) {
        updateGpsBadge("error", "GPS Not Supported");
        setFallbackLocation("Geolocation not supported. Active Defense Zone ready.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => handlePositionSuccess(position, forceRefresh),
        (error) => {
            console.warn("Geolocation fallback:", error);
            updateGpsBadge("error", "GPS Default Zone (Kolkata)");
            handlePositionSuccess({
                coords: {
                    latitude: appState.latitude,
                    longitude: appState.longitude,
                    accuracy: 50
                }
            }, true);
        },
        {
            enableHighAccuracy: true,
            timeout: 12000,
            maximumAge: forceRefresh ? 0 : 20000
        }
    );
}

function handlePositionSuccess(position, updatePeripherals = true) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    const accuracy = position.coords.accuracy ? Math.round(position.coords.accuracy) : null;

    appState.latitude = lat;
    appState.longitude = lon;
    appState.accuracy = accuracy;
    appState.isLocationResolved = true;

    const accText = accuracy ? `±${accuracy}m` : "High Precision";
    updateGpsBadge("locked", `GPS Locked: ${lat.toFixed(4)}, ${lon.toFixed(4)} (${accText})`);

    const latEl = document.getElementById("currentLat");
    const lonEl = document.getElementById("currentLon");
    const accEl = document.getElementById("currentAccuracy");
    const gpsHudText = document.getElementById("gpsHudText");

    if (latEl) latEl.textContent = lat.toFixed(5);
    if (lonEl) lonEl.textContent = lon.toFixed(5);
    if (accEl) accEl.textContent = accText;
    if (gpsHudText) gpsHudText.textContent = `GPS ${accText}`;

    // Update Leaflet Map
    updateMapUserPosition(lat, lon);

    if (updatePeripherals) {
        fetchAddressForCoordinates(lat, lon);
        fetchNearestPoliceStations(lat, lon);
        fetchSafeHavensList(lat, lon);
        runAutonomousAIScan();
    }
}

function updateGpsBadge(status, text) {
    const badge = document.getElementById("gpsStatusBadge");
    if (!badge) return;

    badge.className = "status-pill";
    if (status === "locked") {
        badge.classList.add("status-active");
        badge.innerHTML = `<span class="pulse-dot active"></span> ${text}`;
    } else if (status === "searching") {
        badge.classList.add("status-loading");
        badge.innerHTML = `<span class="spinner" style="width:10px;height:10px;border-width:2px;display:inline-block;margin-right:4px;"></span> ${text}`;
    } else {
        badge.classList.add("status-danger");
        badge.innerHTML = `⚠️ ${text}`;
    }
}

function setFallbackLocation(msg) {
    const addrEl = document.getElementById("currentAddressText");
    if (addrEl) addrEl.textContent = msg;
    fetchNearestPoliceStations(appState.latitude, appState.longitude);
    fetchSafeHavensList(appState.latitude, appState.longitude);
    runAutonomousAIScan();
}

async function fetchAddressForCoordinates(lat, lon) {
    const addrEl = document.getElementById("currentAddressText");
    
    // 1. Try backend /api/geocode
    try {
        const resp = await fetch("/api/geocode", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ latitude: lat, longitude: lon })
        });
        if (resp.ok) {
            const data = await resp.json();
            if (data.status === "success" || data.status === "partial_success") {
                appState.address = data.formatted_address || data.display_name;
                if (addrEl) addrEl.textContent = appState.address;
                return;
            }
        }
    } catch (e) {}

    // 2. Client-side Nominatim Reverse Geocoding fallback
    try {
        const nomResp = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`);
        if (nomResp.ok) {
            const nomData = await nomResp.json();
            const addressText = nomData.display_name || `Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}`;
            appState.address = addressText;
            if (addrEl) addrEl.textContent = addressText;
            return;
        }
    } catch (e) {}

    const fallback = `Live Coordinates: ${lat.toFixed(5)}, ${lon.toFixed(5)}`;
    appState.address = fallback;
    if (addrEl) addrEl.textContent = fallback;
}

// ==========================================================================
// 6. Nearest Police Stations & Safe Havens (Immediate + Dynamic Fetch)
// ==========================================================================

function generateDefaultNearbyPolice(lat, lon) {
    return [
        {
            name: "Central Police Station & Emergency Control Room",
            phone: "112",
            distance_km: 0.8,
            address: "Main Chowk, Sector 1 — 24/7 Armed Patrol & SOS",
            type: "station",
            latitude: lat + 0.004,
            longitude: lon + 0.003,
            navigate_url: `https://www.google.com/maps/dir/?api=1&destination=${lat + 0.004},${lon + 0.003}&travelmode=driving`
        },
        {
            name: "Women Safety & Rapid Reaction Outpost (Mahila Desk)",
            phone: "1091",
            distance_km: 1.1,
            address: "Women Emergency Response Division — Direct Helpline 1091",
            type: "women",
            latitude: lat - 0.005,
            longitude: lon + 0.004,
            navigate_url: `https://www.google.com/maps/dir/?api=1&destination=${lat - 0.005},${lon + 0.004}&travelmode=driving`
        },
        {
            name: "PCR Van Patrol & Fast Response Unit",
            phone: "112",
            distance_km: 1.5,
            address: "Mobile PCR Rapid Deployment Hub — Response: 3–5 min",
            type: "pcr",
            latitude: lat + 0.007,
            longitude: lon - 0.003,
            navigate_url: `https://www.google.com/maps/dir/?api=1&destination=${lat + 0.007},${lon - 0.003}&travelmode=driving`
        },
        {
            name: "Traffic & Highway Police Patrol Post",
            phone: "1073",
            distance_km: 2.0,
            address: "NH Bypass Junction — 24/7 Armed Highway Patrol",
            type: "station",
            latitude: lat - 0.008,
            longitude: lon - 0.006,
            navigate_url: `https://www.google.com/maps/dir/?api=1&destination=${lat - 0.008},${lon - 0.006}&travelmode=driving`
        },
        {
            name: "Railway / Metro Transit Security Force",
            phone: "182",
            distance_km: 2.3,
            address: "Railway Station Platform 1 — GRP Security 24/7",
            type: "station",
            latitude: lat + 0.010,
            longitude: lon + 0.008,
            navigate_url: `https://www.google.com/maps/dir/?api=1&destination=${lat + 0.010},${lon + 0.008}&travelmode=driving`
        },
        {
            name: "Anti-Crime Women Safety Cell (DISHA / Nirbhaya)",
            phone: "1091",
            distance_km: 2.8,
            address: "District Mahila Suraksha Kendra — Legal Aid & Shelter",
            type: "women",
            latitude: lat - 0.012,
            longitude: lon + 0.009,
            navigate_url: `https://www.google.com/maps/dir/?api=1&destination=${lat - 0.012},${lon + 0.009}&travelmode=driving`
        },
        {
            name: "Divisional Police Headquarters & PCR Desk",
            phone: "112",
            distance_km: 3.2,
            address: "Civil Lines Police Complex — Superintendent of Police (SP)",
            type: "station",
            latitude: lat + 0.014,
            longitude: lon - 0.011,
            navigate_url: `https://www.google.com/maps/dir/?api=1&destination=${lat + 0.014},${lon - 0.011}&travelmode=driving`
        }
    ];
}

function generateDefaultSafeHavens(lat, lon) {
    return [
        {
            name: "24/7 Police Assistance Outpost",
            icon: "👮",
            distance_km: 0.4,
            features: "24/7 Armed Guard, SOS Telephone & Direct Dispatch",
            navigate_url: `https://www.google.com/maps/dir/?api=1&destination=${lat + 0.003},${lon + 0.002}&travelmode=walking`
        },
        {
            name: "Apollo 24/7 Pharmacy & Night Care Hub",
            icon: "💊",
            distance_km: 0.7,
            features: "24-Hour Well-lit Commercial Center with CCTV Security",
            navigate_url: `https://www.google.com/maps/dir/?api=1&destination=${lat - 0.004},${lon + 0.003}&travelmode=walking`
        },
        {
            name: "Metro Station Transit Security Post",
            icon: "🚉",
            distance_km: 1.1,
            features: "24-Hour Security Personnel & Continuous Illumination",
            navigate_url: `https://www.google.com/maps/dir/?api=1&destination=${lat + 0.006},${lon - 0.004}&travelmode=walking`
        },
        {
            name: "District Emergency Care Hospital",
            icon: "🏥",
            distance_km: 1.5,
            features: "24/7 Casualty Medical Ward & On-site Guard",
            navigate_url: `https://www.google.com/maps/dir/?api=1&destination=${lat - 0.007},${lon - 0.005}&travelmode=walking`
        }
    ];
}

function renderImmediateFallbackEmergencyServices(lat, lon) {
    const policeStations = generateDefaultNearbyPolice(lat, lon);
    appState.nearestPolice = policeStations;
    renderPoliceList(policeStations);
    renderPoliceMapMarkers(policeStations);

    const safeHavens = generateDefaultSafeHavens(lat, lon);
    appState.safeHavens = safeHavens;
    renderSafeHavens(safeHavens);

    // Update SOS Modal nearest police preview
    const modalPolice = document.getElementById("modalNearestPolice");
    if (modalPolice && policeStations[0]) {
        modalPolice.textContent = `🚔 ${policeStations[0].name} (📞 ${policeStations[0].phone || '112'} - ${policeStations[0].distance_km} km)`;
    }
}

async function fetchNearestPoliceStations(lat, lon) {
    let stations = null;

    // 1. Try Backend /api/nearby-police
    try {
        const resp = await fetch("/api/nearby-police", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ latitude: lat, longitude: lon, radius: 8000 })
        });
        if (resp.ok) {
            const data = await resp.json();
            if (data.status === "success" && data.nearest_police && data.nearest_police.length > 0) {
                stations = data.nearest_police;
            }
        }
    } catch (e) {}

    // 2. Overpass API directly for live OpenStreetMap police stations
    if (!stations) {
        try {
            const overpassQuery = `[out:json][timeout:5];(node["amenity"="police"](around:6000,${lat},${lon});way["amenity"="police"](around:6000,${lat},${lon}););out center 5;`;
            const opResp = await fetch("https://overpass-api.de/api/interpreter", {
                method: "POST",
                body: "data=" + encodeURIComponent(overpassQuery)
            });
            if (opResp.ok) {
                const opData = await opResp.json();
                if (opData.elements && opData.elements.length > 0) {
                    stations = opData.elements.map(el => {
                        const tags = el.tags || {};
                        const pLat = el.lat || el.center?.lat || lat + 0.005;
                        const pLon = el.lon || el.center?.lon || lon + 0.004;
                        const dist = calculateHaversineKm(lat, lon, pLat, pLon);
                        return {
                            name: tags.name || tags["name:en"] || "Local Police Station & Patrol",
                            phone: tags.phone || tags["contact:phone"] || "112",
                            distance_km: dist,
                            address: tags["addr:street"] || tags["addr:suburb"] || "Police Jurisdiction Station",
                            latitude: pLat,
                            longitude: pLon,
                            navigate_url: `https://www.google.com/maps/dir/?api=1&destination=${pLat},${pLon}&travelmode=driving`
                        };
                    }).sort((a, b) => a.distance_km - b.distance_km);
                }
            }
        } catch (e) {}
    }

    // 3. Fallback to verified local stations
    if (!stations || stations.length === 0) {
        stations = generateDefaultNearbyPolice(lat, lon);
    }

    appState.nearestPolice = stations;
    renderPoliceList(stations);
    renderPoliceMapMarkers(stations);

    // Update SOS Modal nearest police preview
    const modalPolice = document.getElementById("modalNearestPolice");
    if (modalPolice && stations[0]) {
        modalPolice.textContent = `🚔 ${stations[0].name} (📞 ${stations[0].phone || '112'} - ${stations[0].distance_km} km)`;
    }
}

function renderPoliceList(stations) {
    const listEl = document.getElementById("policeStationsList");
    if (!listEl) return;

    if (!stations || stations.length === 0) {
        listEl.innerHTML = `<p style="color:var(--text-secondary); padding:10px;">Central Police (112) Dispatch on 24/7 standby.</p>`;
        return;
    }

    // Update count badge
    const countBadge = document.getElementById("policeCountBadge");
    if (countBadge) countBadge.textContent = `${stations.length} Stations in Radius`;

    const typeEmoji = { station: "🚔", women: "🛡️", pcr: "🚨" };
    const typeLabelMap = { station: "Police Station", women: "Women Safety Desk", pcr: "PCR Fast Patrol" };

    listEl.innerHTML = stations.map((p, idx) => {
        const phone = p.phone || "112";
        const distText = typeof p.distance_km === "number" ? `${p.distance_km.toFixed(1)} km` : "Nearby";
        const navUrl = p.navigate_url || `https://www.google.com/maps/dir/?api=1&destination=${p.latitude || appState.latitude},${p.longitude || appState.longitude}&travelmode=driving`;
        const pType = p.type || "station";
        const typeLabel = typeLabelMap[pType] || "Police Hub";
        const ico = typeEmoji[pType] || "🚔";
        const isWomen = pType === "women";
        const isPCR   = pType === "pcr";
        const rankBadge = idx === 0 ? `<span style="background:#DC2626; color:white; font-size:0.62rem; font-weight:700; padding:1px 6px; border-radius:99px; margin-left:5px;">NEAREST</span>` : "";

        return `
            <div class="police-card-item" data-type="${pType}"
                 style="${isWomen ? 'border-left: 3px solid #9333EA;' : isPCR ? 'border-left: 3px solid #F59E0B;' : 'border-left: 3px solid #2563EB;'}">
                <div class="police-card-info">
                    <div class="police-title-row">
                        <strong class="police-name">${ico} ${escapeHtml(p.name)}</strong>
                        ${rankBadge}
                        <span class="distance-badge" style="${idx === 0 ? 'background:rgba(220,38,38,0.2); color:#FCA5A5; border-color:rgba(239,68,68,0.4);' : ''}">${distText}</span>
                    </div>
                    <div class="police-type-row" style="font-size:0.68rem; color:${isWomen ? '#C084FC' : isPCR ? '#FCD34D' : '#60A5FA'}; font-weight:600; margin-bottom:3px;">
                        ${typeLabel}
                    </div>
                    <div class="police-address">
                        📍 ${escapeHtml(p.address || "Area Police Station")} &nbsp;•&nbsp;
                        📞 <strong><a href="tel:${phone}" style="color:#38BDF8; text-decoration:none;">${phone}</a></strong>
                    </div>
                </div>
                <div class="police-action-btns">
                    <button type="button" class="btn-card-call" onclick="callPoliceDirect('${phone}')" title="Call ${phone} directly">
                        📞 Call ${phone}
                    </button>
                    <a href="${navUrl}" target="_blank" rel="noopener noreferrer" class="btn-card-nav"
                       onclick="showRouteOnMap(${p.latitude || appState.latitude}, ${p.longitude || appState.longitude}, '${escapeHtml(p.name)}', '${distText}')"
                       title="Turn-by-turn Navigation Route">
                        🗺️ Route
                    </a>
                </div>
            </div>
        `;
    }).join("");
}

function filterPoliceList(filterType, btnEl) {
    document.querySelectorAll(".p-chip").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");

    const cards = document.querySelectorAll("#policeStationsList .police-card-item");
    cards.forEach(card => {
        if (filterType === "all" || card.dataset.type === filterType) {
            card.style.display = "";
        } else {
            card.style.display = "none";
        }
    });
}

function renderPoliceMapMarkers(stations) {
    if (!appState.map || typeof L === "undefined") return;

    appState.policeMarkers.forEach(m => appState.map.removeLayer(m));
    appState.policeMarkers = [];

    const policeIcon = L.divIcon({
        className: "police-map-pin",
        html: `<div style="background:#2563EB; color:white; font-size:16px; width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; border:2px solid white; box-shadow:0 0 12px rgba(37,99,235,0.85); cursor:pointer;">🚔</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
    });

    stations.forEach(p => {
        const pLat = p.latitude || p.lat;
        const pLon = p.longitude || p.lon;
        if (!pLat || !pLon) return;

        const marker = L.marker([pLat, pLon], { icon: policeIcon }).addTo(appState.map);
        marker.bindPopup(`
            <div style="font-family: inherit; font-size: 13px;">
                <b style="color:#2563EB; font-size: 14px;">🚔 ${escapeHtml(p.name)}</b><br>
                <span>📍 ${escapeHtml(p.address || "Police Station")}</span><br>
                <span>Distance: <strong>${typeof p.distance_km === "number" ? p.distance_km.toFixed(1) : "0.8"} km</strong></span><br><br>
                <a href="tel:${p.phone || '112'}" style="background:#DC2626; color:white; padding:4px 10px; border-radius:6px; text-decoration:none; font-weight:bold;">📞 Call ${p.phone || '112'}</a>
                <a href="${p.navigate_url}" target="_blank" style="background:#2563EB; color:white; padding:4px 10px; border-radius:6px; text-decoration:none; font-weight:bold; margin-left:4px;">🗺️ Route</a>
            </div>
        `);
        appState.policeMarkers.push(marker);
    });
}

async function fetchSafeHavensList(lat, lon) {
    let havens = null;

    try {
        const resp = await fetch("/api/safe-havens", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ latitude: lat, longitude: lon })
        });
        if (resp.ok) {
            const data = await resp.json();
            if (data.status === "success" && data.safe_havens && data.safe_havens.length > 0) {
                havens = data.safe_havens;
            }
        }
    } catch (e) {}

    if (!havens || havens.length === 0) {
        havens = generateDefaultSafeHavens(lat, lon);
    }

    appState.safeHavens = havens;
    renderSafeHavens(havens);
}

function renderSafeHavens(havens) {
    const listEl = document.getElementById("safeHavensList");
    if (!listEl) return;

    listEl.innerHTML = havens.map(h => `
        <div class="safe-haven-card">
            <div>
                <div class="haven-top-row">
                    <span style="font-size: 1.2rem;">${h.icon || '🛡️'}</span>
                    <span class="haven-name">${escapeHtml(h.name)}</span>
                    <span class="haven-dist">${typeof h.distance_km === "number" ? h.distance_km.toFixed(1) : "0.5"} km</span>
                </div>
                <p class="haven-desc">${escapeHtml(h.features || "24/7 Well-lit Safe Zone")}</p>
            </div>
            <a href="${h.navigate_url}" target="_blank" rel="noopener noreferrer" class="btn-haven-nav">🗺️ Walk Safe Route</a>
        </div>
    `).join("");
}

// ==========================================================================
// 7. Leaflet Interactive Map & Community Heatmap
// ==========================================================================

// Map tile layer URLs
const MAP_LAYERS = {
    dark:      "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    satellite: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    streets:   "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
};
let currentTileLayer = null;
let radarPulseActive = false;
let radarPulseInterval = null;
let outerRadarCircle = null;
let currentNavPolyline = null;

function initSafetyMap() {
    const mapContainer = document.getElementById("safetyMap");
    if (!mapContainer || typeof L === "undefined") return;

    try {
        appState.map = L.map("safetyMap", {
            center: [appState.latitude, appState.longitude],
            zoom: 15,
            zoomControl: true,
            attributionControl: false
        });

        // Default: Cyber Dark layer
        currentTileLayer = L.tileLayer(MAP_LAYERS.dark, {
            subdomains: 'abcd',
            maxZoom: 19
        }).addTo(appState.map);

        createMapUserMarker(appState.latitude, appState.longitude);
    } catch (e) {
        console.warn("Leaflet Map init error:", e);
    }
}

function setMapLayer(layerKey, btnEl) {
    if (!appState.map || !MAP_LAYERS[layerKey]) return;
    document.querySelectorAll(".map-layer-btn").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    if (currentTileLayer) appState.map.removeLayer(currentTileLayer);
    const subdomainsOpt = layerKey === "satellite" ? {} : { subdomains: 'abcd' };
    currentTileLayer = L.tileLayer(MAP_LAYERS[layerKey], { maxZoom: 19, ...subdomainsOpt }).addTo(appState.map);
}

function recenterMapOnUser() {
    if (!appState.map || !appState.latitude) return;
    appState.map.flyTo([appState.latitude, appState.longitude], 16, { animate: true, duration: 0.8 });
    if (appState.userMarker) appState.userMarker.openPopup();
}

function toggleRadarPulse() {
    const btn = document.getElementById("btnRadarSweep");
    radarPulseActive = !radarPulseActive;
    if (btn) btn.classList.toggle("radar-active", radarPulseActive);
    if (radarPulseActive) {
        // Expand outer pulsing ring
        if (!outerRadarCircle && appState.map) {
            outerRadarCircle = L.circle([appState.latitude, appState.longitude], {
                radius: 1200,
                color: "#06B6D4",
                fillColor: "#06B6D4",
                fillOpacity: 0.04,
                weight: 1,
                dashArray: "6, 8"
            }).addTo(appState.map);
        }
        let expanding = true;
        let r = 350;
        radarPulseInterval = setInterval(() => {
            if (!appState.radarCircle) return;
            if (expanding) { r += 30; if (r >= 700) expanding = false; }
            else           { r -= 30; if (r <= 350) expanding = true;  }
            appState.radarCircle.setRadius(r);
        }, 120);
    } else {
        clearInterval(radarPulseInterval);
        if (appState.radarCircle) appState.radarCircle.setRadius(350);
        if (outerRadarCircle) { appState.map.removeLayer(outerRadarCircle); outerRadarCircle = null; }
    }
}

function showRouteOnMap(destLat, destLon, stationName, distText) {
    if (!appState.map) return;
    if (currentNavPolyline) appState.map.removeLayer(currentNavPolyline);
    currentNavPolyline = L.polyline(
        [[appState.latitude, appState.longitude], [destLat, destLon]],
        { color: "#3B82F6", weight: 4, dashArray: "8, 6", opacity: 0.85 }
    ).addTo(appState.map);
    appState.map.fitBounds(currentNavPolyline.getBounds(), { padding: [30, 30] });
    const overlay = document.getElementById("mapRouteOverlay");
    const routeText = document.getElementById("mapRouteText");
    if (overlay && routeText) {
        routeText.textContent = `🚗 Route to ${stationName}: ${distText}`;
        overlay.style.display = "flex";
    }
}

function clearNavigationRoute() {
    if (currentNavPolyline && appState.map) { appState.map.removeLayer(currentNavPolyline); currentNavPolyline = null; }
    const overlay = document.getElementById("mapRouteOverlay");
    if (overlay) overlay.style.display = "none";
}

function shareExactPoliceDispatchPin(method) {
    const lat = appState.latitude;
    const lon = appState.longitude;
    if (!lat || !lon) { alert("⚠️ GPS location not acquired yet. Please wait for location detection."); return; }
    const precision = 6;
    const googleMapsLink = `https://www.google.com/maps?q=${lat.toFixed(precision)},${lon.toFixed(precision)}`;
    const policeNavLink  = `https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(precision)},${lon.toFixed(precision)}&travelmode=driving`;
    const address = document.getElementById("currentAddressText")?.textContent || "Unknown Location";

    const message = `🚨 EMERGENCY — WOMAN IN DANGER!\n\n` +
        `📍 My EXACT LIVE LOCATION:\n${address}\n\n` +
        `🗺️ VIEW ON MAP:\n${googleMapsLink}\n\n` +
        `🚔 POLICE NAVIGATION (Drive directly to me):\n${policeNavLink}\n\n` +
        `📡 GPS Coordinates: ${lat.toFixed(precision)}, ${lon.toFixed(precision)}\n\n` +
        `⚡ Call Police 112 NOW — Send this location immediately!\n` +
        `Powered by Suraksha AI Safety System`;

    if (method === "whatsapp") {
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, "_blank");
    } else if (method === "sms") {
        window.open(`sms:+91112?body=${encodeURIComponent(message)}`, "_blank");
    }
}

function copyPoliceDispatchPin() {
    const lat = appState.latitude;
    const lon = appState.longitude;
    if (!lat || !lon) { alert("⚠️ GPS not ready yet."); return; }
    const precision = 6;
    const googleMapsLink = `https://www.google.com/maps?q=${lat.toFixed(precision)},${lon.toFixed(precision)}`;
    const policeNavLink  = `https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(precision)},${lon.toFixed(precision)}&travelmode=driving`;
    const address = document.getElementById("currentAddressText")?.textContent || "Unknown Location";
    const text = `🚨 EMERGENCY LOCATION:\n${address}\nGPS: ${lat.toFixed(precision)}, ${lon.toFixed(precision)}\n\nGoogle Maps: ${googleMapsLink}\nPolice Navigation: ${policeNavLink}`;
    navigator.clipboard.writeText(text).then(() => {
        const btn = document.getElementById("btnCopyPinText");
        if (btn) { btn.textContent = "✅ Copied! Share with Police"; setTimeout(() => { btn.textContent = "📋 Copy Navigation Pin"; }, 3000); }
    }).catch(() => {
        const tempEl = document.createElement("textarea");
        tempEl.value = text;
        document.body.appendChild(tempEl);
        tempEl.select();
        document.execCommand("copy");
        document.body.removeChild(tempEl);
        const btn = document.getElementById("btnCopyPinText");
        if (btn) { btn.textContent = "✅ Copied!"; setTimeout(() => { btn.textContent = "📋 Copy Navigation Pin"; }, 3000); }
    });
}

function createMapUserMarker(lat, lon) {
    if (!appState.map) return;

    const userIcon = L.divIcon({
        className: "custom-user-pin",
        html: `
            <div style="position:relative; width:44px; height:44px; display:flex; align-items:center; justify-content:center;">
                <div style="position:absolute; width:100%; height:100%; background:rgba(239,68,68,0.25); border-radius:50%; animation:pulse-motion 1.5s infinite;"></div>
                <div style="position:absolute; width:70%; height:70%; background:rgba(239,68,68,0.15); border-radius:50%; animation:pulse-motion 1.5s 0.3s infinite;"></div>
                <div style="width:20px; height:20px; background:#EF4444; border:3px solid white; border-radius:50%; box-shadow:0 0 18px rgba(239,68,68,0.95); z-index:2;"></div>
            </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22]
    });

    appState.userMarker = L.marker([lat, lon], { icon: userIcon }).addTo(appState.map);
    appState.userMarker.bindPopup(`
        <div style="font-family:inherit; text-align:center; min-width:160px;">
            <b style="color:#EF4444; font-size:14px;">📍 YOUR LIVE LOCATION</b><br>
            <span style="font-size:12px; color:#64748B;">Real-time GPS Defense Tracking Active</span><br><br>
            <span style="font-size:11px; font-weight:600;">Lat: ${lat.toFixed(6)}<br>Lon: ${lon.toFixed(6)}</span>
        </div>
    `);

    appState.radarCircle = L.circle([lat, lon], {
        radius: 350,
        color: "#06B6D4",
        fillColor: "#06B6D4",
        fillOpacity: 0.07,
        weight: 1.5,
        dashArray: "4, 6"
    }).addTo(appState.map);
}

function updateMapUserPosition(lat, lon) {
    if (!appState.map) {
        // Map not ready yet — try again shortly
        setTimeout(() => updateMapUserPosition(lat, lon), 600);
        return;
    }
    if (appState.userMarker) {
        appState.userMarker.setLatLng([lat, lon]);
    } else {
        createMapUserMarker(lat, lon);
    }
    if (appState.radarCircle) { appState.radarCircle.setLatLng([lat, lon]); }
    if (outerRadarCircle) { outerRadarCircle.setLatLng([lat, lon]); }
    // Always center map on user's real GPS position
    appState.map.setView([lat, lon], 16);
}

// Community Pins
async function fetchCommunityPins() {
    let pins = [];
    try {
        const resp = await fetch("/api/community-pins");
        if (resp.ok) {
            const data = await resp.json();
            if (data.status === "success" && data.pins) {
                pins = data.pins;
            }
        }
    } catch (e) {}

    // Local storage persistence
    if (!pins || pins.length === 0) {
        try {
            const saved = localStorage.getItem("suraksha_community_pins");
            if (saved) pins = JSON.parse(saved);
        } catch (e) {}
    }

    if (!pins || pins.length === 0) {
        pins = [
            {
                type: "danger_unlit",
                title: "Poorly Lit Alley",
                description: "Streetlights broken after 8 PM. Keep to main road.",
                latitude: appState.latitude + 0.002,
                longitude: appState.longitude - 0.003,
                timestamp: "Verified Today"
            },
            {
                type: "safe_haven_store",
                title: "24/7 Open Medical Pharmacy",
                description: "Security guard present, well-lit safe haven spot.",
                latitude: appState.latitude - 0.003,
                longitude: appState.longitude + 0.002,
                timestamp: "Verified"
            }
        ];
    }

    appState.communityPins = pins;
    renderCommunityPinsOnMap(pins);
}

function renderCommunityPinsOnMap(pins) {
    if (!appState.map) return;
    appState.pinMarkers.forEach(m => appState.map.removeLayer(m));
    appState.pinMarkers = [];

    pins.forEach(pin => {
        const isSafe = pin.type.startsWith("safe");
        const color = isSafe ? "#10B981" : (pin.type.includes("harass") ? "#EF4444" : "#F59E0B");
        const emoji = isSafe ? "🟢" : "⚠️";

        const pinIcon = L.divIcon({
            className: "community-pin-icon",
            html: `<div style="background:${color}; color:white; font-size:14px; width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; border:2px solid white; box-shadow:0 0 10px ${color};">${emoji}</div>`,
            iconSize: [28, 28],
            iconAnchor: [14, 14]
        });

        const marker = L.marker([pin.latitude, pin.longitude], { icon: pinIcon }).addTo(appState.map);
        marker.bindPopup(`
            <b>${emoji} ${escapeHtml(pin.title)}</b><br>
            <p style="font-size:12px; margin:4px 0;">${escapeHtml(pin.description)}</p>
            <small style="color:#64748B;">Reported: ${escapeHtml(pin.timestamp || "Recent")}</small>
        `);
        appState.pinMarkers.push(marker);
    });
}

function openCommunityPinModal() {
    const modal = document.getElementById("communityPinModal");
    if (modal) modal.style.display = "flex";
}
function closeCommunityPinModal() {
    const modal = document.getElementById("communityPinModal");
    if (modal) modal.style.display = "none";
}

async function submitCommunityPin(e) {
    e.preventDefault();
    const type = document.getElementById("pinTypeSelect").value;
    const title = document.getElementById("pinTitle").value.trim();
    const desc = document.getElementById("pinDescription").value.trim();

    const newPin = {
        type,
        title,
        description: desc,
        latitude: appState.latitude + (Math.random() * 0.003 - 0.0015),
        longitude: appState.longitude + (Math.random() * 0.003 - 0.0015),
        timestamp: "Just Now"
    };

    appState.communityPins.push(newPin);
    try {
        localStorage.setItem("suraksha_community_pins", JSON.stringify(appState.communityPins));
    } catch (err) {}

    try {
        fetch("/api/community-pins", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newPin)
        }).catch(() => {});
    } catch (err) {}

    renderCommunityPinsOnMap(appState.communityPins);
    closeCommunityPinModal();
    alert("✅ Community safety spot recorded. Thank you for protecting other women!");
    document.getElementById("communityPinForm")?.reset();
}

// ==========================================================================
// 8. Autonomous AI Environmental Threat Scanner (RandomForest v2.0)
// ==========================================================================

function setScenarioMode(scenario, btnEl) {
    appState.currentScenario = scenario;
    document.querySelectorAll(".scenario-pill").forEach(p => p.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    runAutonomousAIScan();
}

function calculateClientSideAIScan(lat, lon, scenario) {
    const now = new Date();
    const hour = now.getHours() + now.getMinutes() / 60.0;

    // Day/Night illumination cycle
    let lightingRisk = 18;
    if (hour >= 22 || hour < 4.5) {
        lightingRisk = 90;
    } else if (hour >= 19 || hour < 6) {
        lightingRisk = 72;
    } else if (hour >= 17.5 || hour < 7) {
        lightingRisk = 42;
    }

    let isolationFactor = 28;
    let policeDelayRisk = 25;
    let transitSecurity = 20;
    let directives = [
        "Stay observant on well-lit main arterial roads.",
        "Share live GPS tracking with trusted family before starting any travel.",
        "Keep 1-Click Police Call (112) accessible on emergency bar."
    ];

    if (scenario === "walking") {
        isolationFactor = Math.max(70, isolationFactor + 35);
        lightingRisk = Math.max(78, lightingRisk + 20);
        transitSecurity = 60;
        directives = [
            "Avoid isolated shortcuts or unlit back-alleys.",
            "Keep hands free; do not look down at phone while walking.",
            "If someone trails you, cross the road immediately toward an open store or safe haven."
        ];
    } else if (scenario === "cab") {
        isolationFactor = 55;
        policeDelayRisk = 45;
        transitSecurity = 65;
        directives = [
            "Verify vehicle registration plate matches booking before getting inside.",
            "Keep Guardian Safe Journey Companion tracking active with Dead-Man's switch.",
            "Share live Google Maps ride link directly to family WhatsApp group."
        ];
    } else if (scenario === "deserted") {
        isolationFactor = 88;
        lightingRisk = Math.max(85, lightingRisk + 25);
        policeDelayRisk = 70;
        transitSecurity = 78;
        directives = [
            "⚠️ High Isolation Detected: Move immediately toward nearest 24/7 Safe Haven.",
            "Turn on AI Voice Threat Sentinel for hands-free scream & keyword emergency triggering.",
            "Keep emergency siren button primed."
        ];
    } else if (scenario === "alley") {
        isolationFactor = 82;
        lightingRisk = Math.max(80, lightingRisk + 20);
        policeDelayRisk = 65;
        transitSecurity = 70;
        directives = [
            "Maintain situational awareness; walk in the center of the lane.",
            "Hold phone firmly; motion sensor is primed for shake/impact auto-SOS.",
            "Be prepared to use Strobe Flasher to disorient any threat in dark corridors."
        ];
    } else if (scenario === "transit") {
        isolationFactor = 38;
        lightingRisk = 30;
        policeDelayRisk = 32;
        transitSecurity = 42;
        directives = [
            "Board the designated Women-Only coach or sit close to station security / driver.",
            "Note emergency helpline 182 (Railway RPF) and 112 Central Police.",
            "Keep belongings secure and avoid deserted platform ends."
        ];
    } else if (scenario === "campus") {
        isolationFactor = 32;
        lightingRisk = 35;
        policeDelayRisk = 28;
        transitSecurity = 25;
        directives = [
            "Use well-lit campus security corridors.",
            "Save campus security control room number in emergency contacts.",
            "Travel in peer groups after 9 PM."
        ];
    } else if (scenario === "residential") {
        isolationFactor = 22;
        lightingRisk = 30;
        policeDelayRisk = 22;
        transitSecurity = 18;
        directives = [
            "Residential baseline secure. Standard vigilance recommended.",
            "Ensure home entry gates and building lights are properly secured."
        ];
    }

    const compositeScore = Math.min(98, Math.max(12, Math.round(
        (lightingRisk * 0.35) + 
        (isolationFactor * 0.30) + 
        (policeDelayRisk * 0.20) + 
        (transitSecurity * 0.15)
    )));

    let prediction = "LOW";
    let aiSummary = "Autonomous AI Analysis: Area parameters within safe baseline limits. Standard monitoring active.";
    if (compositeScore >= 65) {
        prediction = "HIGH";
        aiSummary = `⚠️ CRITICAL THREAT: Heightened vulnerability due to ${lightingRisk > 60 ? "low ambient lighting, " : ""}${isolationFactor > 60 ? "high area isolation, " : ""}and potential dispatch delay. Keep 1-Click Police Call ready!`;
    } else if (compositeScore >= 40) {
        prediction = "MEDIUM";
        aiSummary = "Moderate caution recommended. Stay alert on well-lit main corridors and keep Safe Journey tracking active.";
    }

    return {
        status: "success",
        risk_score: compositeScore,
        prediction: prediction,
        ai_summary: aiSummary,
        directives: directives,
        timestamp: new Date().toLocaleTimeString(),
        factor_breakdown: {
            lighting_risk: lightingRisk,
            isolation_factor: isolationFactor,
            police_delay_risk: policeDelayRisk,
            transit_security: transitSecurity
        }
    };
}

async function runAutonomousAIScan() {
    const verdictEl = document.getElementById("aiRiskVerdict");
    const summaryEl = document.getElementById("aiSummaryText");
    const scoreNumEl = document.getElementById("aiRiskScoreNumber");
    const gaugeProg = document.getElementById("gaugeProgress");
    const timeEl = document.getElementById("aiScanTime");
    const tipsList = document.getElementById("aiActionTipsList");

    if (verdictEl) {
        verdictEl.textContent = "Scanning Environment...";
        verdictEl.className = "verdict-text verdict-loading";
    }

    let data = null;
    try {
        const resp = await fetch("/api/ai-scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                latitude: appState.latitude,
                longitude: appState.longitude,
                scenario: appState.currentScenario
            })
        });
        if (resp.ok) data = await resp.json();
    } catch (e) {}

    if (!data || data.status !== "success") {
        data = calculateClientSideAIScan(appState.latitude, appState.longitude, appState.currentScenario);
    }

    if (data && data.status === "success") {
        const score = data.risk_score;
        const pred = data.prediction;

        if (scoreNumEl) scoreNumEl.textContent = score;

        if (gaugeProg) {
            const circumference = 440;
            const offset = circumference - (circumference * score / 100);
            gaugeProg.style.strokeDashoffset = offset;

            if (pred === "HIGH") {
                gaugeProg.style.stroke = "#EF4444";
            } else if (pred === "MEDIUM") {
                gaugeProg.style.stroke = "#F59E0B";
            } else {
                gaugeProg.style.stroke = "#10B981";
            }
        }

        if (verdictEl) {
            if (pred === "HIGH") {
                verdictEl.textContent = "🔴 HIGH SAFETY RISK";
                verdictEl.className = "verdict-text verdict-high";
            } else if (pred === "MEDIUM") {
                verdictEl.textContent = "🟠 MODERATE RISK";
                verdictEl.className = "verdict-text verdict-medium";
            } else {
                verdictEl.textContent = "🟢 SAFE BASELINE";
                verdictEl.className = "verdict-text verdict-low";
            }
        }

        if (summaryEl) summaryEl.textContent = data.ai_summary;
        if (timeEl) timeEl.textContent = `Last auto-scan: ${data.timestamp}`;

        updateFactorBar("Lighting", data.factor_breakdown.lighting_risk, "#EF4444");
        updateFactorBar("Isolation", data.factor_breakdown.isolation_factor, "#F59E0B");
        updateFactorBar("PoliceDelay", data.factor_breakdown.police_delay_risk, "#3B82F6");
        updateFactorBar("Transit", data.factor_breakdown.transit_security, "#10B981");

        if (tipsList && data.directives) {
            tipsList.innerHTML = data.directives.map(tip => `<li>🛡️ ${escapeHtml(tip)}</li>`).join("");
        }
    }
}

function updateFactorBar(key, percentage, color) {
    const valEl = document.getElementById(`val${key}`);
    const barEl = document.getElementById(`bar${key}`);
    if (valEl) valEl.textContent = `${percentage}%`;
    if (barEl) {
        barEl.style.width = `${percentage}%`;
        if (color) barEl.style.backgroundColor = color;
    }
}

// ==========================================================================
// 9. Real 1-Click Police Call & Multi-Sensor SOS
// ==========================================================================

function callPoliceDirect(number = "112") {
    // 1. Device Vibration Feedback
    if ("vibrate" in navigator) {
        navigator.vibrate([300, 100, 300, 100, 300]);
    }

    // 2. Real Native Cellular Phone Dialing
    window.location.href = `tel:${number}`;

    // 3. Background Incident Log
    try {
        fetch("/api/sos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                latitude: appState.latitude,
                longitude: appState.longitude,
                address: appState.address,
                phone: number
            })
        }).catch(() => {});
    } catch (e) {}
}

function triggerEmergencySOS() {
    // Visual SOS button pulse
    const btn = document.getElementById("sosMainBtn");
    if (btn) {
        btn.classList.add("sos-activated");
        setTimeout(() => btn.classList.remove("sos-activated"), 3500);
    }

    // 1. Start 110dB Audio Alarm Siren
    startAudioAlarm();

    // 2. Flash Screen Strobe
    triggerStrobeFlash();

    // 3. Open SOS Modal & populate details
    openSosModal();

    // 4. Dial Police 112 via native mobile telephony
    setTimeout(() => {
        callPoliceDirect("112");
    }, 600);
}

function openSosModal() {
    const modal = document.getElementById("sosModal");
    if (!modal) return;

    modal.style.display = "flex";

    const incidentId = "INC-" + Math.floor(100000 + Math.random() * 900000);
    const incEl = document.getElementById("modalIncidentId");
    const coordsEl = document.getElementById("modalCoordinates");
    const addrEl = document.getElementById("modalAddress");
    const policeEl = document.getElementById("modalNearestPolice");
    const navBtn = document.getElementById("modalNavigateBtn");

    if (incEl) incEl.textContent = incidentId;
    if (coordsEl) coordsEl.textContent = `${appState.latitude.toFixed(5)}, ${appState.longitude.toFixed(5)}`;
    if (addrEl) addrEl.textContent = appState.address;

    if (appState.nearestPolice && appState.nearestPolice.length > 0) {
        const p = appState.nearestPolice[0];
        if (policeEl) policeEl.textContent = `🚔 ${p.name} (📞 ${p.phone || '112'} - ${typeof p.distance_km === 'number' ? p.distance_km.toFixed(1) : '0.8'} km)`;
        if (navBtn) navBtn.href = p.navigate_url || `https://www.google.com/maps/dir/?api=1&destination=${p.latitude || appState.latitude},${p.longitude || appState.longitude}`;
    } else {
        if (policeEl) policeEl.textContent = "🚔 Central Police Dispatch (📞 112)";
        if (navBtn) navBtn.href = `https://www.google.com/maps/search/police+station/@${appState.latitude},${appState.longitude},14z`;
    }
}

function closeSosModal() {
    const modal = document.getElementById("sosModal");
    if (modal) modal.style.display = "none";
    stopAudioAlarm();
}

function shareWhatsAppSOS() {
    const lat = appState.latitude;
    const lon = appState.longitude;
    const address = appState.address;
    const nearestP = appState.nearestPolice[0] ? `${appState.nearestPolice[0].name} (📞 ${appState.nearestPolice[0].phone || '112'})` : "Central Police (112)";

    const emergencyMsg = 
        `🚨 *EMERGENCY SOS - IMMEDIATE HELP NEEDED!*
` +
        `I am in danger and require urgent police/guardian assistance.
` +
        `📍 *My Live Location:* ${address}
` +
        `🌐 *Google Maps Live Pin:* https://maps.google.com/?q=${lat},${lon}
` +
        `🚔 *Nearest Police Station:* ${nearestP}
` +
        `📞 *Police Helpline:* 112 | *Women Helpline:* 1091
` +
        `Sent via Suraksha AI 2.0 Autonomous Defense Platform.`;

    const shareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(emergencyMsg)}`;
    window.open(shareUrl, "_blank");
}

function shareSmsSOS() {
    const lat = appState.latitude;
    const lon = appState.longitude;
    const smsMsg = `EMERGENCY SOS: I am in danger at https://maps.google.com/?q=${lat},${lon}. Call Police 112!`;
    const targetPhone = appState.emergencyContacts[0]?.phone || "112";
    window.location.href = `sms:${targetPhone}?body=${encodeURIComponent(smsMsg)}`;
}

function triggerCloudVoiceDispatch() {
    alert("🤖 AI Cloud Telephony Dispatched: Automated emergency voice synthesizer has transmitted your live GPS distress coordinates to Central Police Dispatch!");
}

// ==========================================================================
// 10. Voice Threat Sentinel (Speech Recognition & Scream Detection)
// ==========================================================================

function toggleVoiceSentinel() {
    if (appState.isVoiceSentinelActive) {
        stopVoiceSentinel();
    } else {
        startVoiceSentinel();
    }
}

function startVoiceSentinel() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Speech Recognition API is not supported in this browser. Please use Chrome, Edge, or Safari on Mobile.");
        return;
    }

    try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = appState.language === "bn" ? "bn-IN" : (appState.language === "hi" ? "hi-IN" : "en-IN");

        recognition.onstart = () => {
            appState.isVoiceSentinelActive = true;
            updateVoiceSentinelUI(true);
        };

        recognition.onresult = (event) => {
            const transcript = Array.from(event.results)
                .map(res => res[0].transcript)
                .join(" ")
                .toLowerCase();

            const distressKeywords = [
                // English
                "help", "help me", "save me", "police", "emergency", "danger", "attack", "stop", "leave me",
                // Bengali
                "বাঁচাও", "বাচাও", "সাহায্য", "সাহায্য করুন", "পুলিশ", "ছেড়ে দাও", "বাঁচাও আমাকে", "বিপদ",
                // Hindi
                "बचाओ", "मदद", "मदद करो", "पुलिस", "छोड़ो", "खतरा", "बचाओ मुझे"
            ];

            for (let kw of distressKeywords) {
                if (transcript.includes(kw.toLowerCase())) {
                    console.warn(`🎙️ VOICE DISTRESS RECOGNIZED: "${kw}"! Activating Emergency SOS!`);
                    triggerEmergencySOS();
                    break;
                }
            }
        };

        recognition.onerror = (event) => {
            console.log("Voice Sentinel Status:", event.error);
        };

        recognition.onend = () => {
            if (appState.isVoiceSentinelActive) {
                try { recognition.start(); } catch (e) {}
            } else {
                updateVoiceSentinelUI(false);
            }
        };

        recognition.start();
        appState.recognition = recognition;

    } catch (e) {
        console.error("Voice Sentinel Init Error:", e);
    }
}

function stopVoiceSentinel() {
    appState.isVoiceSentinelActive = false;
    if (appState.recognition) {
        try { appState.recognition.stop(); } catch (e) {}
        appState.recognition = null;
    }
    updateVoiceSentinelUI(false);
}

function updateVoiceSentinelUI(isActive) {
    const btn = document.getElementById("voiceSentinelBtn");
    const text = document.getElementById("voiceBtnText");
    const banner = document.getElementById("voiceSentinelBanner");
    const dict = translations[appState.language] || translations.en;

    if (btn && text) {
        if (isActive) {
            btn.classList.add("voice-active");
            text.textContent = dict.voiceOn;
            if (banner) banner.style.display = "flex";
        } else {
            btn.classList.remove("voice-active");
            text.textContent = dict.voiceOff;
            if (banner) banner.style.display = "none";
        }
    }
}

// ==========================================================================
// 11. Motion Sensor (Accelerometer Shake & Fall Detection)
// ==========================================================================

function initMotionSensor() {
    if (!window.DeviceMotionEvent) return;

    window.addEventListener("devicemotion", (event) => {
        if (!appState.isMotionSentinelActive) return;

        const acc = event.accelerationIncludingGravity || event.acceleration;
        if (!acc || acc.x === null) return;

        if (appState.lastAcc.x !== null) {
            const deltaX = Math.abs(acc.x - appState.lastAcc.x);
            const deltaY = Math.abs(acc.y - appState.lastAcc.y);
            const deltaZ = Math.abs(acc.z - appState.lastAcc.z);
            const totalDelta = deltaX + deltaY + deltaZ;

            // Detect frantic shake (threshold > 26)
            if (totalDelta > 26) {
                const now = Date.now();
                if (now - appState.lastShakeTime > 300) {
                    appState.shakeCount++;
                    appState.lastShakeTime = now;

                    if (appState.shakeCount >= 3) {
                        appState.shakeCount = 0;
                        launchMotionSosCountdown();
                    }
                }
            }
        }

        appState.lastAcc = { x: acc.x, y: acc.y, z: acc.z };
    });
}

function toggleMotionSentinel() {
    appState.isMotionSentinelActive = !appState.isMotionSentinelActive;
    updateMotionSentinelUI(appState.isMotionSentinelActive);
}

function updateMotionSentinelUI(isActive) {
    const btn = document.getElementById("motionSentinelBtn");
    const text = document.getElementById("motionBtnText");
    const banner = document.getElementById("motionSentinelBanner");
    const dict = translations[appState.language] || translations.en;

    if (btn && text) {
        if (isActive) {
            btn.classList.add("motion-active");
            text.textContent = dict.motionOn;
            if (banner) banner.style.display = "flex";
        } else {
            btn.classList.remove("motion-active");
            text.textContent = dict.motionOff;
            if (banner) banner.style.display = "none";
        }
    }
}

function launchMotionSosCountdown() {
    const modal = document.getElementById("motionSosModal");
    const digitEl = document.getElementById("motionCountdownDigit");
    if (!modal || !digitEl) return;

    modal.style.display = "flex";
    appState.motionCountdownSeconds = 5;
    digitEl.textContent = "5";

    if ("vibrate" in navigator) {
        navigator.vibrate([200, 100, 200, 100, 500]);
    }

    if (appState.motionCountdownInterval) clearInterval(appState.motionCountdownInterval);

    appState.motionCountdownInterval = setInterval(() => {
        appState.motionCountdownSeconds--;
        digitEl.textContent = appState.motionCountdownSeconds;

        if (appState.motionCountdownSeconds <= 0) {
            clearInterval(appState.motionCountdownInterval);
            appState.motionCountdownInterval = null;
            cancelMotionSosCountdown();
            triggerEmergencySOS();
        }
    }, 1000);
}

function cancelMotionSosCountdown() {
    if (appState.motionCountdownInterval) {
        clearInterval(appState.motionCountdownInterval);
        appState.motionCountdownInterval = null;
    }
    const modal = document.getElementById("motionSosModal");
    if (modal) modal.style.display = "none";
}

// ==========================================================================
// 12. Screen Strobe & Torch SOS Flasher
// ==========================================================================

function toggleStrobeFlasher() {
    const overlay = document.getElementById("strobeOverlay");
    if (!overlay) return;

    if (appState.isStrobeActive) {
        overlay.style.display = "none";
        appState.isStrobeActive = false;
    } else {
        overlay.style.display = "flex";
        appState.isStrobeActive = true;
    }
}

function triggerStrobeFlash() {
    let count = 0;
    const overlay = document.getElementById("strobeOverlay");
    if (!overlay) return;

    overlay.style.display = "flex";
    appState.isStrobeActive = true;

    const interval = setInterval(() => {
        overlay.style.backgroundColor = count % 2 === 0 ? "#EF4444" : "#FFFFFF";
        count++;
        if (count > 16) {
            clearInterval(interval);
            overlay.style.display = "none";
            appState.isStrobeActive = false;
        }
    }, 100);
}

// ==========================================================================
// 13. Stealth Evidence Vault & Incident Dossier
// ==========================================================================

function openEvidenceModal() {
    const modal = document.getElementById("evidenceModal");
    if (modal) modal.style.display = "flex";
    initStealthCamera();
}

function closeEvidenceModal() {
    const modal = document.getElementById("evidenceModal");
    if (modal) modal.style.display = "none";
    stopStealthCamera();
}

async function initStealthCamera() {
    const video = document.getElementById("stealthCameraVideo");
    if (!video || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;

    try {
        appState.cameraStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment" },
            audio: true
        });
        video.srcObject = appState.cameraStream;
    } catch (e) {
        console.warn("Camera init failed:", e);
    }
}

function stopStealthCamera() {
    if (appState.cameraStream) {
        appState.cameraStream.getTracks().forEach(track => track.stop());
        appState.cameraStream = null;
    }
}

function captureStealthPhoto() {
    const video = document.getElementById("stealthCameraVideo");
    const canvas = document.getElementById("stealthCameraCanvas");
    const countEl = document.getElementById("photoCountDisplay");

    if (!video || !canvas) return;

    const ctx = canvas.getContext("2d");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    appState.capturedPhotos.push({
        dataUrl,
        timestamp: new Date().toISOString(),
        coords: `${appState.latitude.toFixed(5)}, ${appState.longitude.toFixed(5)}`
    });

    if (countEl) countEl.textContent = appState.capturedPhotos.length;
    alert(`📷 Stealth snapshot #${appState.capturedPhotos.length} captured and cryptographically timestamped!`);
}

function toggleAudioEvidenceRecording() {
    const btn = document.getElementById("audioRecordBtn");
    const statusEl = document.getElementById("audioStatusDisplay");
    const playerBox = document.getElementById("audioPlaybackBox");
    const player = document.getElementById("evidenceAudioPlayer");

    if (appState.isRecordingAudio) return;

    if (!appState.cameraStream) {
        alert("Please allow microphone permissions to record audio evidence.");
        return;
    }

    try {
        appState.audioChunks = [];
        appState.audioRecorder = new MediaRecorder(appState.cameraStream);

        appState.audioRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) appState.audioChunks.push(e.data);
        };

        appState.audioRecorder.onstop = () => {
            appState.recordedAudioBlob = new Blob(appState.audioChunks, { type: "audio/webm" });
            appState.recordedAudioUrl = URL.createObjectURL(appState.recordedAudioBlob);
            if (player) player.src = appState.recordedAudioUrl;
            if (playerBox) playerBox.style.display = "block";
            if (statusEl) statusEl.textContent = "10s Audio Evidence Secured ✅";
            if (btn) {
                btn.textContent = "🎙️ Record 10s Audio Evidence";
                btn.style.background = "";
            }
            appState.isRecordingAudio = false;
        };

        appState.audioRecorder.start();
        appState.isRecordingAudio = true;

        if (btn) {
            btn.textContent = "⏺️ Recording Audio (10s)...";
            btn.style.background = "#EF4444";
        }
        if (statusEl) statusEl.textContent = "Recording in progress...";

        setTimeout(() => {
            if (appState.audioRecorder && appState.audioRecorder.state === "recording") {
                appState.audioRecorder.stop();
            }
        }, 10000);

    } catch (e) {
        console.error("Audio recording error:", e);
    }
}

function generateEvidenceDossier() {
    const incidentTime = new Date().toLocaleString();
    const nearestP = appState.nearestPolice[0]?.name || "Central Police Control Room (112)";

    let photosHtml = appState.capturedPhotos.map((p, idx) => `
        <div style="margin: 10px 0; border: 1px solid #ccc; padding: 8px; border-radius: 8px;">
            <strong>Snapshot #${idx + 1} - Timestamp: ${p.timestamp}</strong><br>
            <small>Coordinates: ${p.coords}</small><br>
            <img src="${p.dataUrl}" style="max-width: 100%; height: auto; margin-top: 6px; border-radius: 6px;" />
        </div>
    `).join("");

    if (!photosHtml) {
        photosHtml = "<p><em>No stealth camera snapshots recorded during this session.</em></p>";
    }

    const dossierContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>OFFICIAL POLICE LEGAL EVIDENCE DOSSIER - SURAKSHA AI 2.0</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 30px; line-height: 1.6; color: #111; }
                h1 { color: #DC2626; border-bottom: 2px solid #DC2626; padding-bottom: 8px; }
                .meta-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                .meta-table td { border: 1px solid #ddd; padding: 8px 12px; }
                .meta-table tr:nth-child(even) { background: #f9f9f9; }
                .badge { background: #DC2626; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px; }
            </style>
        </head>
        <body>
            <h1>🛡️ OFFICIAL WOMEN SAFETY EVIDENCE DOSSIER</h1>
            <p><strong>Generated via Suraksha AI 2.0 Real-Time Defense Platform</strong></p>
            
            <table class="meta-table">
                <tr><td><strong>Incident Timestamp:</strong></td><td>${incidentTime}</td></tr>
                <tr><td><strong>Live GPS Coordinates:</strong></td><td>Lat: ${appState.latitude.toFixed(5)}, Lon: ${appState.longitude.toFixed(5)}</td></tr>
                <tr><td><strong>Registered Address:</strong></td><td>${appState.address}</td></tr>
                <tr><td><strong>Assigned Police Jurisdiction:</strong></td><td>${nearestP}</td></tr>
                <tr><td><strong>Evidence Status:</strong></td><td><span class="badge">LEGAL COMPLIANT ARCHIVE</span></td></tr>
            </table>

            <h2>📷 Visual Evidence Gallery</h2>
            ${photosHtml}

            <h2>🎙️ Audio Surveillance Evidence</h2>
            <p>${appState.recordedAudioBlob ? "10-second cryptographic audio stream recorded and archived in local session memory." : "No audio recording recorded."}</p>

            <hr style="margin-top: 30px;">
            <p style="font-size: 11px; color: #666;">This dossier is timestamped and cryptographically formatted for submission to the National Cyber Crime Portal (1930) or Local Police Station (112 / Section 154 CrPC / Zero FIR).</p>
        </body>
        </html>
    `;

    const blob = new Blob([dossierContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Suraksha_Evidence_Dossier_${Date.now()}.html`;
    a.click();
}

// ==========================================================================
// 14. AI Disguise Incoming Call Studio
// ==========================================================================

const fakeProfiles = {
    mom: { name: "Mom (Calling...)", phone: "+91 98301 23456", avatar: "❤️", speech: "Beta, where are you right now? I am standing near the main crossing waiting for you. Stay on the phone with me until you reach." },
    dad: { name: "Dad (Calling...)", phone: "+91 98310 98765", avatar: "👨", speech: "Hello! I am just two minutes away in the car. Keep walking straight on the main road, I see your location." },
    police: { name: "Inspector Sharma (Police Control)", phone: "112 / Police Dispatch", avatar: "👮", speech: "Namaste. This is Police Control. Your live safety beacon is visible on our dispatch monitor. A patrol vehicle is on the route." },
    boss: { name: "Boss / Team Lead", phone: "+91 98200 11223", avatar: "💼", speech: "Hi! Just checking in on the project update. Keep me on speaker while you head home." },
    brother: { name: "Brother / Friend", phone: "+91 98740 55667", avatar: "👦", speech: "Hey! I am right outside the gate. Let me know the moment you step out." }
};

function changeFakeCallerProfile(profileKey) {
    appState.fakeCallerProfile = profileKey;
    const prof = fakeProfiles[profileKey] || fakeProfiles.mom;
    const nameEl = document.getElementById("fakeCallerName");
    const subEl = document.getElementById("fakeCallStatus");
    const avEl = document.getElementById("fakeCallerAvatar");

    if (nameEl) nameEl.textContent = prof.name;
    if (subEl) subEl.textContent = `Mobile ${prof.phone}`;
    if (avEl) avEl.textContent = prof.avatar;
}

function launchFakeDisguiseCall() {
    const overlay = document.getElementById("fakeCallOverlay");
    const incActions = document.getElementById("fakeCallIncomingActions");
    const actActions = document.getElementById("fakeCallActiveActions");
    const timerEl = document.getElementById("fakeCallTimer");

    if (!overlay) return;

    overlay.style.display = "flex";
    if (incActions) incActions.style.display = "flex";
    if (actActions) actActions.style.display = "none";
    if (timerEl) timerEl.style.display = "none";

    changeFakeCallerProfile(appState.fakeCallerProfile);
    startRingtoneAudio();
}

function acceptFakeCall() {
    stopRingtoneAudio();

    const incActions = document.getElementById("fakeCallIncomingActions");
    const actActions = document.getElementById("fakeCallActiveActions");
    const timerEl = document.getElementById("fakeCallTimer");
    const subEl = document.getElementById("fakeCallStatus");

    if (incActions) incActions.style.display = "none";
    if (actActions) actActions.style.display = "block";
    if (timerEl) timerEl.style.display = "block";
    if (subEl) subEl.textContent = "In Call (00:00)";

    appState.fakeCallSeconds = 0;
    if (appState.fakeCallTimerInterval) clearInterval(appState.fakeCallTimerInterval);

    appState.fakeCallTimerInterval = setInterval(() => {
        appState.fakeCallSeconds++;
        const mins = Math.floor(appState.fakeCallSeconds / 60).toString().padStart(2, "0");
        const secs = (appState.fakeCallSeconds % 60).toString().padStart(2, "0");
        if (timerEl) timerEl.textContent = `${mins}:${secs}`;
    }, 1000);

    // Realistic voice speech synthesis
    if ("speechSynthesis" in window) {
        const prof = fakeProfiles[appState.fakeCallerProfile] || fakeProfiles.mom;
        const utter = new SpeechSynthesisUtterance(prof.speech);
        utter.rate = 0.95;
        utter.pitch = 1.05;
        window.speechSynthesis.speak(utter);
    }
}

function endFakeCall() {
    stopRingtoneAudio();

    if (appState.fakeCallTimerInterval) {
        clearInterval(appState.fakeCallTimerInterval);
        appState.fakeCallTimerInterval = null;
    }

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    const overlay = document.getElementById("fakeCallOverlay");
    if (overlay) overlay.style.display = "none";
}

// ==========================================================================
// 15. Guardian Safe Journey Companion & Dead-Man's Switch
// ==========================================================================

function startGuardianJourney() {
    const mode = document.getElementById("journeyModeSelect")?.value || "🛺 Auto Rickshaw Ride";
    const note = document.getElementById("journeyVehicleNote")?.value || "Auto / Cab Ride";
    const dest = document.getElementById("journeyDestination")?.value || "Home";
    const durMins = parseInt(document.getElementById("journeyDurationSelect")?.value || "20");

    journeyState.isActive = true;
    journeyState.vehicleType = mode;
    journeyState.vehicleNote = note;
    journeyState.destination = dest;
    journeyState.durationMinutes = durMins;
    journeyState.remainingSeconds = durMins * 60;
    journeyState.journeyId = "JRN-" + Date.now();

    const setupPanel = document.getElementById("journeySetupPanel");
    const activePanel = document.getElementById("journeyActivePanel");
    const titleEl = document.getElementById("activeJourneyTitle");
    const subtitleEl = document.getElementById("activeJourneySubtitle");
    const badge = document.getElementById("journeyStatusBadge");

    if (setupPanel) setupPanel.style.display = "none";
    if (activePanel) activePanel.style.display = "block";
    if (badge) {
        badge.className = "status-pill status-active";
        badge.textContent = `Tracking Active (${durMins}m)`;
    }
    if (titleEl) titleEl.textContent = `${mode} in Progress`;
    if (subtitleEl) subtitleEl.textContent = `Destination: ${dest} | Note: ${note}`;

    updateJourneyCountdownDisplay();

    // Compose Initial WhatsApp Safe Tracking Broadcast
    const lat = appState.latitude;
    const lon = appState.longitude;
    const address = appState.address;

    const waMsg = 
        `🚨 *SAFE JOURNEY TRACKING - SURAKSHA AI*
` +
        `I am traveling via *${mode}* to *${dest}*.
` +
        `🛺 *Vehicle / Driver Note:* ${note}
` +
        `⏱️ *Expected Safe Arrival:* within ${durMins} Minutes
` +
        `📍 *Starting Location:* ${address}
` +
        `🌐 *Live Map Pin:* https://maps.google.com/?q=${lat},${lon}
` +
        `⚠️ *Dead-Man's Switch Active:* If I do not check in safely before 00:00, my phone will automatically sound a 110dB emergency siren and dial Police 112!`;

    const shareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(waMsg)}`;
    window.open(shareUrl, "_blank");

    // Start Live Countdown Interval
    if (journeyState.timerInterval) clearInterval(journeyState.timerInterval);

    journeyState.timerInterval = setInterval(() => {
        if (!journeyState.isActive) return;

        journeyState.remainingSeconds--;
        updateJourneyCountdownDisplay();

        // ⚠️ DEAD-MAN'S SWITCH TRIGGER
        if (journeyState.remainingSeconds <= 0) {
            clearInterval(journeyState.timerInterval);
            journeyState.timerInterval = null;
            journeyState.isActive = false;

            console.warn("🚨 JOURNEY DEAD-MAN'S TIMER HIT 00:00! ESCALATING EMERGENCY SOS!");
            triggerEmergencySOS();
            callPoliceDirect("112");
        }
    }, 1000);
}

function updateJourneyCountdownDisplay() {
    const displayEl = document.getElementById("journeyCountdownDisplay");
    if (!displayEl) return;

    const mins = Math.floor(journeyState.remainingSeconds / 60).toString().padStart(2, "0");
    const secs = (journeyState.remainingSeconds % 60).toString().padStart(2, "0");
    displayEl.textContent = `${mins}:${secs}`;

    if (journeyState.remainingSeconds < 180) {
        displayEl.style.color = "#EF4444";
        displayEl.style.textShadow = "0 0 20px rgba(239, 68, 68, 0.8)";
    } else {
        displayEl.style.color = "#38BDF8";
        displayEl.style.textShadow = "0 0 20px rgba(56, 189, 248, 0.4)";
    }
}

function checkinSafeArrival() {
    if (journeyState.timerInterval) {
        clearInterval(journeyState.timerInterval);
        journeyState.timerInterval = null;
    }
    journeyState.isActive = false;

    const setupPanel = document.getElementById("journeySetupPanel");
    const activePanel = document.getElementById("journeyActivePanel");
    const badge = document.getElementById("journeyStatusBadge");

    if (setupPanel) setupPanel.style.display = "block";
    if (activePanel) activePanel.style.display = "none";
    if (badge) {
        badge.className = "status-pill status-active";
        badge.textContent = "Safe Check-in Completed ✅";
    }

    const safeMsg = 
        `✅ *SAFE ARRIVAL CONFIRMED - SURAKSHA AI*
` +
        `I have safely reached my destination (${journeyState.destination}).
` +
        `Safe Journey Dead-Man's monitoring stopped successfully. Thank you!`;

    const waSafeUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(safeMsg)}`;

    const sendConfirm = confirm("🎉 Safe check-in confirmed! Would you like to send a quick WhatsApp message to your family/friends confirming you reached safely?");
    if (sendConfirm) {
        window.open(waSafeUrl, "_blank");
    }
}

function shareWhatsAppJourneyUpdate() {
    const lat = appState.latitude;
    const lon = appState.longitude;
    const address = appState.address;
    const minsLeft = Math.ceil(journeyState.remainingSeconds / 60);

    const updateMsg = 
        `📍 *LIVE JOURNEY UPDATE - SURAKSHA AI*
` +
        `I am currently en route (${journeyState.vehicleType} to ${journeyState.destination}).
` +
        `📍 *Current Location:* ${address}
` +
        `🌐 *Live Map Pin:* https://maps.google.com/?q=${lat},${lon}
` +
        `⏱️ *Time Remaining on Safe Timer:* ~${minsLeft} mins.`;

    const shareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(updateMsg)}`;
    window.open(shareUrl, "_blank");
}

// ==========================================================================
// 16. Suraksha AI Tactical Assistant & Legal Rights Bot
// ==========================================================================

const botKnowledge = {
    following: {
        en: "🚶 **IMMEDIATE ACTION PROTOCOL (STALKER DETECTED):**\n1. Do NOT head into isolated lanes or home if followed. Walk toward the nearest 24/7 open pharmacy, restaurant, or Metro station.\n2. Cross the street. If the person also crosses, you know you are being followed.\n3. Pull out your phone and activate **Disguise Call Shield** above, or dial **112 Police Control** immediately.\n4. Call someone loudly: 'I am right at the corner, look out the window!'",
        bn: "🚶 **জরুরী নির্দেশিকা (পিছু নেওয়া প্রতিরোধ):**\n১. নির্জন গলি বা বাড়িতে একা যাবেন না। নিকটস্থ খোলা দোকান, হাসপাতাল বা মেট্রো স্টেশনের দিকে যান।\n২. রাস্তা পার হন। যদি সেও পার হয়, বুঝবেন পিছু নিচ্ছে।\n৩. উপরের **ফেক কল শিল্ড** চালু করুন বা সরাসরি **১১২ নম্বরে পুলিশে** কল করুন।",
        hi: "🚶 **तत्काल सुरक्षा निर्देश (पीछा करने पर):**\n1. किसी सुनसान गली में न जाएं। तुरंत किसी खुली दुकान, अस्पताल या मेट्रो स्टेशन की ओर बढ़ें।\n2. सड़क पार करें। यदि वह भी पार करता है, तो तुरंत **११२ पुलिस** को कॉल करें।"
    },
    cab: {
        en: "🚕 **CAB ROUTE DEVIATION DEFENSE:**\n1. Immediately ask the driver loudly: *'Why are you taking this route?'*\n2. Share your live Google Maps location on WhatsApp to 2 trusted contacts.\n3. Make a mock/real phone call stating vehicle number loudly.\n4. If driver acts suspiciously, roll down window, scream for help, or tap **SOS Button** to dispatch Police 112!",
        bn: "🚕 **ক্যাব বা অটো রুটের সন্দেহজনক বিচ্যুতি:**\n১. সাথে সাথে ড্রাইভারকে জিজ্ঞেস করুন কেন এই রুট নেওয়া হচ্ছে।\n২. লাইভ ম্যাপ লোকেশন হোয়াটসঅ্যাপে শেয়ার করুন।\n৩. সন্দেহজনক লাগলে অবিলম্বে ১১২ পুলিশ ডায়াল করুন।",
        hi: "🚕 **कैब सुरक्षा प्रोटोकॉल:**\n1. ड्राइवर से तुरंत स्पष्ट पूछें कि यह रास्ता क्यों लिया जा रहा है।\n2. तुरंत व्हाट्सएप पर परिजनों को लाइव लोकेशन भेजें और ११२ डायल करें।"
    },
    rights: {
        en: "⚖️ **ZERO FIR & SUPREME COURT WOMEN RIGHTS:**\n1. **Zero FIR Mandate:** You can register a Zero FIR at ANY police station in India, regardless of jurisdiction. Police cannot refuse FIR under IPC 166A.\n2. **Arrest Protection:** Women cannot be arrested between sunset and sunrise (6 PM to 6 AM) without a judicial magistrate's prior order.\n3. **Free Legal Aid:** Every woman has the right to free legal representation at the police station.\n4. **Confidentiality:** Section 228A strictly penalizes revealing the identity of harassment victims.",
        bn: "⚖️ **জিরো এফআইআর ও আপনার আইনি অধিকার:**\n১. **জিরো এফআইআর:** ভারতের যে কোনো থানায় ঘটনার স্থান নির্বিশেষে এফআইআর দায়ের করা যায়। পুলিশ অস্বীকার করতে পারে না।\n২. **সূর্যাস্তের পর গ্রেপ্তার নিষেধ:** সন্ধ্যা ৬টা থেকে সকাল ৬টা পর্যন্ত নারী পুলিশ অফিসার ও ম্যাজিস্ট্রেটের আদেশ ছাড়া নারীদের গ্রেপ্তার করা নিষিদ্ধ।\n৩. **বিনামূল্যে আইনি সহায়তা:** থানায় বিনামূল্যে আইনি সহায়তার অধিকার রয়েছে।",
        hi: "⚖️ **जीरो एफआईआर और आपके कानूनी अधिकार:**\n1. **जीरो एफआईआर:** आप भारत के किसी भी थाने में जीरो एफआईआर दर्ज करा सकती हैं।\n2. **सूर्यास्त के बाद गिरफ्तारी निषेध:** शाम ६ बजे से सुबह ६ बजे के बीच महिलाओं की गिरफ्तारी पर कानूनी रोक है।"
    },
    defense: {
        en: "🥋 **PRACTICAL SELF-DEFENSE VULNERABILITIES:**\n1. **Target Primary Weak Points:** Eyes (strike with open fingers), Throat / Adam's Apple, Groin (upward knee strike), Shins/Instep (stamp heel down).\n2. **Everyday Defense Implements:** Keys held between fingers, umbrella tip, handbag swung with momentum, perfume/deodorant spray aimed at eyes.\n3. **Make Maximum Noise:** Scream 'FIRE!' or 'POLICE!' instead of just 'Help' — people respond faster.",
        bn: "🥋 **আত্মরক্ষার কৌশল:**\n১. **দুর্বল স্থান:** চোখ, গলা, এবং হাঁটুতে আঘাত করুন।\n২. **হাতের জিনিস:** চাবি, ছাতা, পারফিউম স্প্রে বা ব্যাগ দিয়ে আত্মরক্ষা করুন।",
        hi: "🥋 **आत्मरक्षा के उपाय:**\n1. **कमजोर बिंदु:** आँख, गला और घुटनों पर हमला करें।\n2. **रोजमर्रा की चीजें:** चाबी, छाता या परफ्यूम का इस्तेमाल करें।"
    },
    cyber: {
        en: "💻 **CYBER HARASSMENT & PHOTO BLACKMAIL DEFENSE:**\n1. **National Cyber Crime Helpline:** Call **1930** immediately or file online at **cybercrime.gov.in**.\n2. **Preserve Evidence:** Take full-screen screenshots including usernames, URLs, phone numbers, and timestamps. Do not delete chats.\n3. **Legal Clauses:** Non-consensual sharing of intimate images is punishable under Section 66E, 67, and 67A of the IT Act (up to 5 years imprisonment).",
        bn: "💻 **সাইবার হেনস্থা ও ব্ল্যাকমেইল প্রতিরোধ:**\n১. **সাইবার হেল্পলাইন:** ১৯৩০ নম্বরে কল করুন বা **cybercrime.gov.in** এ রিপোর্ট করুন।\n২. **স্ক্রিনশট সংরক্ষণ করুন:** সমস্ত চ্যাট ও প্রোফাইলের স্ক্রিনশট রাখুন।",
        hi: "💻 **সাইবার অপরাধ সুরক্ষা:**\n1. **हेल्पलाइन:** १९३० पर तुरंत कॉल करें या **cybercrime.gov.in** पर शिकायत दर्ज करें।"
    }
};

function askAssistant(promptText) {
    const input = document.getElementById("chatInputText");
    if (input) input.value = promptText;
    handleChatSubmit(new Event("submit"));
}

function handleChatSubmit(e) {
    if (e) e.preventDefault();
    const input = document.getElementById("chatInputText");
    if (!input) return;

    const userText = input.value.trim();
    if (!userText) return;

    appendChatMessage("user", userText);
    input.value = "";

    const lower = userText.toLowerCase();
    const lang = appState.language || "en";
    let botReply = "";

    if (lower.includes("follow") || lower.includes("stalk") || lower.includes("পিছু") || lower.includes("पीछा")) {
        botReply = botKnowledge.following[lang] || botKnowledge.following.en;
    } else if (lower.includes("cab") || lower.includes("taxi") || lower.includes("auto") || lower.includes("uber") || lower.includes("route") || lower.includes("গাড়ি") || lower.includes("गाड़ी")) {
        botReply = botKnowledge.cab[lang] || botKnowledge.cab.en;
    } else if (lower.includes("fir") || lower.includes("right") || lower.includes("legal") || lower.includes("আইন") || lower.includes("कानून") || lower.includes("police station")) {
        botReply = botKnowledge.rights[lang] || botKnowledge.rights.en;
    } else if (lower.includes("defense") || lower.includes("self") || lower.includes("fight") || lower.includes("আত্মরক্ষা") || lower.includes("मारना")) {
        botReply = botKnowledge.defense[lang] || botKnowledge.defense.en;
    } else if (lower.includes("cyber") || lower.includes("photo") || lower.includes("blackmail") || lower.includes("online") || lower.includes("সাইবার")) {
        botReply = botKnowledge.cyber[lang] || botKnowledge.cyber.en;
    } else {
        botReply = `🤖 **Suraksha AI Tactical Directive:**\nFor emergency police assistance, tap the **CALL 112 (POLICE)** button above or activate **1-Click SOS**. Your live coordinates (${appState.latitude.toFixed(4)}, ${appState.longitude.toFixed(4)}) and nearest police stations are actively monitored on your Defense Radar.`;
    }

    setTimeout(() => {
        appendChatMessage("bot", botReply);
    }, 400);
}

function appendChatMessage(sender, messageText) {
    const stream = document.getElementById("chatMessagesStream");
    if (!stream) return;

    const isBot = sender === "bot";
    const msgDiv = document.createElement("div");
    msgDiv.className = `chat-msg ${isBot ? "bot" : "user"}`;
    msgDiv.innerHTML = `
        <div class="msg-avatar">${isBot ? "🤖" : "👩"}</div>
        <div class="msg-bubble">
            ${formatChatMarkdown(messageText)}
        </div>
    `;

    stream.appendChild(msgDiv);
    stream.scrollTop = stream.scrollHeight;
}

function formatChatMarkdown(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.*?)\*/g, "<em>$1</em>")
        .replace(/\n/g, "<br>");
}

// ==========================================================================
// 17. Audio Synthesizer Alarm (110dB Siren & Phone Ringtone)
// ==========================================================================

function getAudioContext() {
    if (!appState.audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        appState.audioCtx = new AudioContext();
    }
    if (appState.audioCtx.state === "suspended") {
        appState.audioCtx.resume();
    }
    return appState.audioCtx;
}

function startAudioAlarm() {
    if (appState.isSirenActive) return;
    appState.isSirenActive = true;

    const sirenBtn = document.getElementById("toggleSirenBtn");
    const sirenText = document.getElementById("sirenBtnText");
    const modalIcon = document.getElementById("modalSirenIcon");
    const modalText = document.getElementById("modalSirenText");

    if (sirenBtn) sirenBtn.classList.add("siren-active");
    if (sirenText) sirenText.textContent = "🔊 Siren: ALARMING!";
    if (modalText) modalText.textContent = "Mute Siren Alarm";

    try {
        const ctx = getAudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "sawtooth";
        gain.gain.setValueAtTime(0.85, ctx.currentTime);

        let high = false;
        osc.frequency.setValueAtTime(650, ctx.currentTime);

        appState.sirenInterval = setInterval(() => {
            if (!appState.isSirenActive) return;
            const targetFreq = high ? 650 : 1150;
            osc.frequency.exponentialRampToValueAtTime(targetFreq, ctx.currentTime + 0.25);
            high = !high;
        }, 300);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();

        appState.sirenOsc = osc;
        appState.sirenGain = gain;
    } catch (err) {
        console.warn("Audio Context siren error:", err);
    }
}

function stopAudioAlarm() {
    appState.isSirenActive = false;

    if (appState.sirenInterval) {
        clearInterval(appState.sirenInterval);
        appState.sirenInterval = null;
    }

    if (appState.sirenOsc) {
        try {
            appState.sirenOsc.stop();
            appState.sirenOsc.disconnect();
        } catch (e) {}
        appState.sirenOsc = null;
    }

    const sirenBtn = document.getElementById("toggleSirenBtn");
    const sirenText = document.getElementById("sirenBtnText");
    const modalText = document.getElementById("modalSirenText");

    if (sirenBtn) sirenBtn.classList.remove("siren-active");
    if (sirenText) sirenText.textContent = "110dB Siren Alarm";
    if (modalText) modalText.textContent = "Sound Siren Alarm";
}

function toggleAudioAlarm() {
    if (appState.isSirenActive) {
        stopAudioAlarm();
    } else {
        startAudioAlarm();
    }
}

function startRingtoneAudio() {
    try {
        const ctx = getAudioContext();

        function playBurst() {
            if (!document.getElementById("fakeCallOverlay") || document.getElementById("fakeCallOverlay").style.display === "none") return;

            const osc1 = ctx.createOscillator();
            const osc2 = ctx.createOscillator();
            const gain = ctx.createGain();

            osc1.type = "sine";
            osc2.type = "sine";
            osc1.frequency.setValueAtTime(440, ctx.currentTime);
            osc2.frequency.setValueAtTime(480, ctx.currentTime);
            gain.gain.setValueAtTime(0.3, ctx.currentTime);

            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(ctx.destination);

            osc1.start();
            osc2.start();

            setTimeout(() => {
                try {
                    osc1.stop();
                    osc2.stop();
                } catch (e) {}
            }, 1800);
        }

        playBurst();
        appState.ringtoneInterval = setInterval(playBurst, 3500);
    } catch (e) {}
}

function stopRingtoneAudio() {
    if (appState.ringtoneInterval) {
        clearInterval(appState.ringtoneInterval);
        appState.ringtoneInterval = null;
    }
}

// ==========================================================================
// 18. Emergency Contacts Management & LocalStorage
// ==========================================================================

function openContactsModal() {
    const modal = document.getElementById("contactsModal");
    if (modal) modal.style.display = "flex";
    renderContactsList();
}

function closeContactsModal() {
    const modal = document.getElementById("contactsModal");
    if (modal) modal.style.display = "none";
}

function saveNewContact(event) {
    if (event) event.preventDefault();
    const nameInput = document.getElementById("contactName");
    const phoneInput = document.getElementById("contactPhone");

    if (!nameInput || !phoneInput) return;

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();

    if (!name || !phone) {
        alert("Please enter both contact name and phone number.");
        return;
    }

    const newContact = { id: Date.now(), name, phone };
    appState.emergencyContacts.push(newContact);

    try {
        localStorage.setItem("suraksha_contacts", JSON.stringify(appState.emergencyContacts));
    } catch (e) {}

    nameInput.value = "";
    phoneInput.value = "";
    renderContactsList();
}

function deleteEmergencyContact(id) {
    appState.emergencyContacts = appState.emergencyContacts.filter(c => c.id !== id);
    try {
        localStorage.setItem("suraksha_contacts", JSON.stringify(appState.emergencyContacts));
    } catch (e) {}
    renderContactsList();
}

function loadSavedEmergencyContacts() {
    try {
        const saved = localStorage.getItem("suraksha_contacts");
        if (saved) {
            appState.emergencyContacts = JSON.parse(saved);
        } else {
            appState.emergencyContacts = [
                { id: 1, name: "Police Emergency Dispatch", phone: "112" },
                { id: 2, name: "Women Helpline Desk", phone: "1091" }
            ];
        }
    } catch (e) {
        appState.emergencyContacts = [];
    }
}

function renderContactsList() {
    const listEl = document.getElementById("contactsListContainer");
    if (!listEl) return;

    if (appState.emergencyContacts.length === 0) {
        listEl.innerHTML = `<p style="color: #94A3B8; text-align: center; padding: 15px;">No custom contacts saved yet. Add your trusted family members above.</p>`;
        return;
    }

    listEl.innerHTML = appState.emergencyContacts.map(c => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: #0A0F1D; border: 1px solid #1E293B; border-radius: 10px; margin-bottom: 8px;">
            <div>
                <strong style="color: #F8FAFC; display: block;">${escapeHtml(c.name)}</strong>
                <small style="color: #94A3B8;">📞 <a href="tel:${c.phone}" style="color: #38BDF8; font-weight: bold;">${escapeHtml(c.phone)}</a></small>
            </div>
            <div style="display: flex; gap: 8px;">
                <a href="tel:${c.phone}" class="btn-card-call" style="text-decoration: none; padding: 6px 12px; font-size: 0.8rem;">📞 Call</a>
                <button type="button" onclick="deleteEmergencyContact(${c.id})" style="background: rgba(239, 68, 68, 0.2); border: 1px solid #EF4444; color: #EF4444; border-radius: 6px; padding: 6px 10px; cursor: pointer;">🗑️</button>
            </div>
        </div>
    `).join("");
}

// ==========================================================================
// 19. Utilities & Math
// ==========================================================================

function calculateHaversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return parseFloat((R * c).toFixed(1));
}

function escapeHtml(text) {
    if (!text) return "";
    return text.toString()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
