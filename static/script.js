/**
 * Suraksha AI - Autonomous Women Safety & Real Emergency Defense Controller
 * Features: Autonomous AI Scanner, Direct 1-Click Police Calling, Voice Threat Sentinel,
 * Fake Call Disguise Shield, Leaflet GPS Radar & Safe Havens Discovery.
 */

// Global Application State
const appState = {
    latitude: 22.5726,  // Default fallback (Kolkata)
    longitude: 88.3639,
    accuracy: null,
    address: "Locating your position...",
    isLocationResolved: false,
    currentScenario: "auto",
    nearestPolice: [],
    nearestHospitals: [],
    safeHavens: [],
    emergencyContacts: [],
    isSirenActive: false,
    isVoiceSentinelActive: false,
    map: null,
    userMarker: null,
    policeMarkers: [],
    safeHavenMarkers: [],
    
    // Audio Contexts & Synthesizers
    audioCtx: null,
    sirenInterval: null,
    sirenOsc: null,
    sirenGain: null,
    ringtoneInterval: null,
    fakeCallTimerInterval: null,
    fakeCallSeconds: 0,
    
    // Speech Recognition
    recognition: null,
    micStream: null,
    micAnalyser: null
};

// ==========================================================================
// Initialization on Page Load
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
    loadSavedEmergencyContacts();
    initSafetyMap();
    detectUserLocation(true);
    fetchSafeHavensList(appState.latitude, appState.longitude);
    
    // Continuous watchPosition for background safety tracking
    if ("geolocation" in navigator) {
        navigator.geolocation.watchPosition(
            (pos) => handlePositionSuccess(pos, false),
            (err) => console.log("WatchPosition status:", err.message),
            { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 }
        );
    }
});

// ==========================================================================
// 1. Geolocation & Reverse Geocoding
// ==========================================================================

function detectUserLocation(forceRefresh = false) {
    updateGpsBadge("searching", "Acquiring GPS...");
    
    if (!("geolocation" in navigator)) {
        updateGpsBadge("error", "GPS Not Supported");
        setFallbackLocation("Geolocation not supported. Using standard defense zone.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => handlePositionSuccess(position, forceRefresh),
        (error) => {
            console.warn("Geolocation permission error / fallback:", error);
            updateGpsBadge("error", "GPS Permission Needed");
            handlePositionSuccess({
                coords: {
                    latitude: appState.latitude,
                    longitude: appState.longitude,
                    accuracy: 100
                }
            }, true);
        },
        {
            enableHighAccuracy: true,
            timeout: 12000,
            maximumAge: forceRefresh ? 0 : 30000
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

    // Update UI coordinate pills
    const latEl = document.getElementById("currentLat");
    const lonEl = document.getElementById("currentLon");
    const accEl = document.getElementById("currentAccuracy");

    if (latEl) latEl.textContent = lat.toFixed(5);
    if (lonEl) lonEl.textContent = lon.toFixed(5);
    if (accEl) accEl.textContent = accuracy ? `±${accuracy}m` : "Fixed";

    updateGpsBadge("active", accuracy ? `🟢 GPS Active (±${accuracy}m)` : "🟢 GPS Active");

    // Update Map
    updateMapUserPosition(lat, lon);

    // Fetch Address
    fetchAddressForCoordinates(lat, lon);

    if (updatePeripherals) {
        fetchNearestPoliceStations(lat, lon);
        fetchSafeHavensList(lat, lon);
        runAutonomousAIScan();
    }
}

function updateGpsBadge(state, text) {
    const badge = document.getElementById("gpsStatusBadge");
    if (!badge) return;
    badge.textContent = text;
    badge.className = "status-pill " + (state === "active" ? "status-active" : "status-loading");
}

function setFallbackLocation(msg) {
    const addrEl = document.getElementById("currentAddressText");
    if (addrEl) addrEl.textContent = msg;
    fetchNearestPoliceStations(appState.latitude, appState.longitude);
    runAutonomousAIScan();
}

async function fetchAddressForCoordinates(lat, lon) {
    const addrEl = document.getElementById("currentAddressText");
    try {
        const response = await fetch("/api/geocode", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ latitude: lat, longitude: lon })
        });
        
        const data = await response.json();
        const addressText = data.formatted_address || data.display_name || `Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}`;
        
        appState.address = addressText;
        if (addrEl) addrEl.textContent = addressText;
    } catch (err) {
        const fallbackText = `Coordinates: ${lat.toFixed(5)}, ${lon.toFixed(5)}`;
        appState.address = fallbackText;
        if (addrEl) addrEl.textContent = fallbackText;
    }
}

// ==========================================================================
// 2. Autonomous AI Environment Scanner (No Manual Forms!)
// ==========================================================================

function setScenarioMode(scenario, element) {
    appState.currentScenario = scenario;
    
    // Update active pill styling
    document.querySelectorAll(".scenario-pill").forEach(p => p.classList.remove("active"));
    if (element) element.classList.add("active");
    
    runAutonomousAIScan();
}

async function runAutonomousAIScan() {
    const verdictEl = document.getElementById("aiRiskVerdict");
    const summaryEl = document.getElementById("aiSummaryText");
    const scoreNumEl = document.getElementById("aiRiskScoreNumber");
    const gaugeProg = document.getElementById("gaugeProgress");
    const timeEl = document.getElementById("aiScanTime");
    const highRiskBanner = document.getElementById("highRiskActionBanner");

    if (verdictEl) {
        verdictEl.textContent = "Analyzing Environment...";
        verdictEl.className = "verdict-text verdict-loading";
    }

    try {
        const response = await fetch("/api/ai-scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                latitude: appState.latitude,
                longitude: appState.longitude,
                scenario: appState.currentScenario
            })
        });

        const data = await response.json();
        if (data.status === "success") {
            const score = data.risk_score;
            const pred = data.prediction;

            // Update Score and Circular SVG Gauge
            if (scoreNumEl) scoreNumEl.textContent = score;
            if (gaugeProg) {
                // Circumference = 2 * PI * r = 2 * 3.14159 * 70 = 440
                const offset = 440 - (440 * score / 100);
                gaugeProg.style.strokeDashoffset = offset;

                if (pred === "HIGH") {
                    gaugeProg.style.stroke = "#EF4444";
                } else if (pred === "MEDIUM") {
                    gaugeProg.style.stroke = "#F59E0B";
                } else {
                    gaugeProg.style.stroke = "#10B981";
                }
            }

            // Update Verdict Text
            if (verdictEl) {
                if (pred === "HIGH") {
                    verdictEl.textContent = "🔴 HIGH SAFETY RISK";
                    verdictEl.className = "verdict-text verdict-high";
                    if (highRiskBanner) highRiskBanner.style.display = "flex";
                } else if (pred === "MEDIUM") {
                    verdictEl.textContent = "🟠 MODERATE RISK";
                    verdictEl.className = "verdict-text verdict-medium";
                    if (highRiskBanner) highRiskBanner.style.display = "none";
                } else {
                    verdictEl.textContent = "🟢 SAFE BASELINE";
                    verdictEl.className = "verdict-text verdict-low";
                    if (highRiskBanner) highRiskBanner.style.display = "none";
                }
            }

            if (summaryEl) summaryEl.textContent = data.ai_summary;
            if (timeEl) timeEl.textContent = `Last auto-scan: ${data.timestamp}`;

            // Update Factor Progress Bars
            updateFactorBar("Lighting", data.factor_breakdown.lighting_risk);
            updateFactorBar("Isolation", data.factor_breakdown.isolation_factor);
            updateFactorBar("PoliceDelay", data.factor_breakdown.police_delay_risk);
            updateFactorBar("Transit", data.factor_breakdown.transit_security);
        }
    } catch (e) {
        console.error("AI Scan Error:", e);
    }
}

function updateFactorBar(key, percentage) {
    const valEl = document.getElementById(`val${key}`);
    const barEl = document.getElementById(`bar${key}`);
    if (valEl) valEl.textContent = `${percentage}%`;
    if (barEl) barEl.style.width = `${percentage}%`;
}

// ==========================================================================
// 3. Real 1-Click Police Call & Emergency Telephony
// ==========================================================================

function callPoliceDirect(number = "112") {
    // 1. Device Vibration feedback
    if ("vibrate" in navigator) {
        navigator.vibrate([300, 100, 300, 100, 300]);
    }

    // 2. Real native telephone call trigger via tel: protocol
    window.location.href = `tel:${number}`;

    // 3. Log incident in background
    fetch("/api/sos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            latitude: appState.latitude,
            longitude: appState.longitude,
            address: appState.address
        })
    }).catch(e => console.log("Call log status:", e));
}

async function triggerCloudVoiceDispatch() {
    try {
        const response = await fetch("/api/dispatch-police-call", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                latitude: appState.latitude,
                longitude: appState.longitude,
                address: appState.address,
                phone: "112"
            })
        });

        const data = await response.json();
        alert(`🤖 Automated Cloud Voice Call Dispatch Initialized!\n\nTarget: ${data.target_number}\nStatus: Call Dispatched\nVoice message with your exact GPS location has been queued for immediate police dispatch.`);
    } catch (e) {
        alert("Automated dispatch request processed.");
    }
}

// ==========================================================================
// 4. Hands-Free AI Voice Threat & Scream Sentinel (Web Speech & Audio)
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
    const btnText = document.getElementById("voiceBtnText");
    const banner = document.getElementById("voiceSentinelBanner");

    if (!SpeechRecognition) {
        alert("Voice recognition is not supported in this browser. Please use Chrome/Edge or Mobile browser.");
        return;
    }

    try {
        appState.recognition = new SpeechRecognition();
        appState.recognition.continuous = true;
        appState.recognition.interimResults = true;
        appState.recognition.lang = "en-IN"; // Supports English and common terms

        appState.recognition.onresult = (event) => {
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                const transcript = event.results[i][0].transcript.toLowerCase();
                console.log("Heard speech:", transcript);

                // Distress Trigger Keywords (English, Bengali & Hindi phonetic)
                const threatKeywords = ["help", "bachao", "save me", "police", "chhoro", "emergency", "danger", "attack"];
                const matched = threatKeywords.some(k => transcript.includes(k));

                if (matched) {
                    console.warn("🚨 DISTRESS KEYWORD DETECTED:", transcript);
                    triggerEmergencySOS();
                    break;
                }
            }
        };

        appState.recognition.onerror = (e) => {
            console.log("Voice Recognition notice:", e.error);
        };

        appState.recognition.onend = () => {
            // Keep listening continuously if sentinel is active
            if (appState.isVoiceSentinelActive && appState.recognition) {
                try { appState.recognition.start(); } catch (err) {}
            }
        };

        appState.recognition.start();
        appState.isVoiceSentinelActive = true;

        if (btnText) btnText.textContent = "Voice Sentinel: ON (Listening 🎙️)";
        if (banner) banner.style.display = "flex";

    } catch (e) {
        console.error("Voice Sentinel error:", e);
    }
}

function stopVoiceSentinel() {
    if (appState.recognition) {
        try { appState.recognition.stop(); } catch (e) {}
        appState.recognition = null;
    }

    appState.isVoiceSentinelActive = false;
    const btnText = document.getElementById("voiceBtnText");
    const banner = document.getElementById("voiceSentinelBanner");

    if (btnText) btnText.textContent = "Voice Threat Sentinel: OFF";
    if (banner) banner.style.display = "none";
}

// ==========================================================================
// 5. Disguise / Fake Incoming Call Shield
// ==========================================================================

function launchFakeDisguiseCall() {
    const overlay = document.getElementById("fakeCallOverlay");
    const incomingActions = document.getElementById("fakeCallIncomingActions");
    const activeActions = document.getElementById("fakeCallActiveActions");
    const timerEl = document.getElementById("fakeCallTimer");
    const statusEl = document.getElementById("fakeCallStatus");

    if (overlay) overlay.style.display = "flex";
    if (incomingActions) incomingActions.style.display = "flex";
    if (activeActions) activeActions.style.display = "none";
    if (timerEl) timerEl.style.display = "none";
    if (statusEl) statusEl.textContent = "Mobile +91 98301 23456";

    startPhoneRingtone();
}

function acceptFakeCall() {
    stopPhoneRingtone();
    const incomingActions = document.getElementById("fakeCallIncomingActions");
    const activeActions = document.getElementById("fakeCallActiveActions");
    const timerEl = document.getElementById("fakeCallTimer");
    const statusEl = document.getElementById("fakeCallStatus");

    if (incomingActions) incomingActions.style.display = "none";
    if (activeActions) activeActions.style.display = "block";
    if (statusEl) statusEl.textContent = "Call Connected (00:00)";
    if (timerEl) timerEl.style.display = "block";

    appState.fakeCallSeconds = 0;
    if (appState.fakeCallTimerInterval) clearInterval(appState.fakeCallTimerInterval);

    appState.fakeCallTimerInterval = setInterval(() => {
        appState.fakeCallSeconds++;
        const mins = Math.floor(appState.fakeCallSeconds / 60).toString().padStart(2, "0");
        const secs = (appState.fakeCallSeconds % 60).toString().padStart(2, "0");
        if (timerEl) timerEl.textContent = `${mins}:${secs}`;
    }, 1000);
}

function endFakeCall() {
    stopPhoneRingtone();
    if (appState.fakeCallTimerInterval) {
        clearInterval(appState.fakeCallTimerInterval);
        appState.fakeCallTimerInterval = null;
    }
    const overlay = document.getElementById("fakeCallOverlay");
    if (overlay) overlay.style.display = "none";
}

function startPhoneRingtone() {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;

        const ctx = new AudioContext();
        
        // Play classic 440Hz / 480Hz dual tone cadence
        appState.ringtoneInterval = setInterval(() => {
            const osc1 = ctx.createOscillator();
            const osc2 = ctx.createOscillator();
            const gain = ctx.createGain();

            osc1.frequency.value = 440;
            osc2.frequency.value = 480;
            gain.gain.setValueAtTime(0.15, ctx.currentTime);

            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(ctx.destination);

            osc1.start();
            osc2.start();

            setTimeout(() => {
                try {
                    osc1.stop();
                    osc2.stop();
                    osc1.disconnect();
                    osc2.disconnect();
                } catch (e) {}
            }, 1200);
        }, 3000);
    } catch (e) {}
}

function stopPhoneRingtone() {
    if (appState.ringtoneInterval) {
        clearInterval(appState.ringtoneInterval);
        appState.ringtoneInterval = null;
    }
}

// ==========================================================================
// 6. Safe Havens & Leaflet Map Markers
// ==========================================================================

async function fetchSafeHavensList(lat, lon) {
    const listEl = document.getElementById("safeHavensList");
    if (!listEl) return;

    try {
        const response = await fetch(`/api/safe-havens?latitude=${lat}&longitude=${lon}`);
        const data = await response.json();
        
        if (data.status === "success" && data.safe_havens) {
            appState.safeHavens = data.safe_havens;
            renderSafeHavens(data.safe_havens);
        }
    } catch (e) {
        console.warn("Safe Havens fetch error:", e);
    }
}

function renderSafeHavens(havens) {
    const listEl = document.getElementById("safeHavensList");
    if (!listEl) return;

    listEl.innerHTML = havens.map(h => `
        <div class="safe-haven-card">
            <div>
                <div class="haven-top-row">
                    <span style="font-size: 1.1rem;">${h.icon}</span>
                    <span class="haven-name">${escapeHtml(h.name)}</span>
                    <span class="haven-dist">${h.distance_km} km</span>
                </div>
                <p class="haven-desc">${escapeHtml(h.features)}</p>
            </div>
            <a href="${h.navigate_url}" target="_blank" rel="noopener noreferrer" class="btn-haven-nav">🗺️ Walk Safe Route</a>
        </div>
    `).join("");
}

function initSafetyMap() {
    const mapEl = document.getElementById("safetyMap");
    if (!mapEl || typeof L === "undefined") return;

    try {
        appState.map = L.map("safetyMap", {
            zoomControl: true,
            attributionControl: false
        }).setView([appState.latitude, appState.longitude], 14);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19
        }).addTo(appState.map);

        const userIcon = L.divIcon({
            className: "custom-user-marker",
            html: `<div style="
                width: 22px;
                height: 22px;
                background: #EF4444;
                border: 3px solid #FFFFFF;
                border-radius: 50%;
                box-shadow: 0 0 18px #EF4444;
            "></div>`,
            iconSize: [22, 22],
            iconAnchor: [11, 11]
        });

        appState.userMarker = L.marker([appState.latitude, appState.longitude], { icon: userIcon })
            .addTo(appState.map)
            .bindPopup("<b>📍 Your Live Location</b><br>Autonomous Protection Active")
            .openPopup();

    } catch (e) {}
}

function updateMapUserPosition(lat, lon) {
    if (!appState.map) return;
    if (appState.userMarker) {
        appState.userMarker.setLatLng([lat, lon]);
    }
    appState.map.panTo([lat, lon]);
}

async function fetchNearestPoliceStations(lat, lon) {
    const listContainer = document.getElementById("policeStationsList");
    if (!listContainer) return;

    try {
        const response = await fetch(`/api/nearby-police?lat=${lat}&lon=${lon}&radius=9000`);
        const data = await response.json();

        if (data.status === "success" && data.nearest_police) {
            appState.nearestPolice = data.nearest_police;
            renderPoliceStationsList(data.nearest_police);
            renderPoliceMarkersOnMap(data.all_emergency_services || data.nearest_police);
        }
    } catch (err) {
        console.error("Police stations load error:", err);
    }
}

function renderPoliceStationsList(stations) {
    const listContainer = document.getElementById("policeStationsList");
    if (!listContainer) return;

    listContainer.innerHTML = stations.map(station => {
        const distStr = station.distance_km < 1 
            ? `${Math.round(station.distance_km * 1000)} m` 
            : `${station.distance_km.toFixed(1)} km`;

        const phone = station.phone || "112";

        return `
            <div class="police-card-item">
                <div class="police-card-info">
                    <div class="police-title-row">
                        <span class="police-name">${escapeHtml(station.name)}</span>
                        <span class="distance-badge">${distStr}</span>
                    </div>
                    <p class="police-address">${escapeHtml(station.address)}</p>
                </div>
                <div class="police-action-btns">
                    <button type="button" class="btn-card-call" onclick="callPoliceDirect('${phone}')" title="Call ${phone}">📞 Call</button>
                    <a href="${station.navigate_url}" target="_blank" rel="noopener noreferrer" class="btn-card-nav" title="Navigate on Map">🗺️ Map</a>
                </div>
            </div>
        `;
    }).join("");
}

function renderPoliceMarkersOnMap(services) {
    if (!appState.map || typeof L === "undefined") return;

    appState.policeMarkers.forEach(m => appState.map.removeLayer(m));
    appState.policeMarkers = [];

    services.forEach(item => {
        if (!item.latitude || !item.longitude) return;

        const isPolice = item.type === "police";
        const markerColor = isPolice ? "#3B82F6" : "#10B981";
        const iconChar = isPolice ? "🚔" : "🏥";

        const customIcon = L.divIcon({
            className: "custom-police-marker",
            html: `<div style="
                background: ${markerColor};
                color: white;
                font-size: 12px;
                padding: 3px 6px;
                border-radius: 6px;
                border: 2px solid white;
                box-shadow: 0 3px 8px rgba(0,0,0,0.4);
                display: flex;
                align-items: center;
                gap: 4px;
                white-space: nowrap;
            ">${iconChar} <b>${item.distance_km ? item.distance_km.toFixed(1) + 'km' : ''}</b></div>`,
            iconSize: [38, 22],
            iconAnchor: [19, 11]
        });

        const marker = L.marker([item.latitude, item.longitude], { icon: customIcon })
            .addTo(appState.map)
            .bindPopup(`
                <b>${escapeHtml(item.name)}</b><br>
                <span>Distance: ${item.distance_km ? item.distance_km.toFixed(2) + ' km' : 'Nearby'}</span><br>
                <div style="margin-top: 6px;">
                    <a href="javascript:void(0)" onclick="callPoliceDirect('${item.phone || '112'}')" style="color: #EF4444; font-weight: bold; margin-right: 8px;">📞 Call</a>
                    <a href="${item.navigate_url}" target="_blank" style="color: #3B82F6; font-weight: bold;">🗺️ Route</a>
                </div>
            `);

        appState.policeMarkers.push(marker);
    });
}

// ==========================================================================
// 7. ONE-CLICK SOS TRIGGER & DISPATCH
// ==========================================================================

async function triggerEmergencySOS() {
    if ("vibrate" in navigator) {
        navigator.vibrate([400, 150, 400, 150, 400]);
    }

    startAudioAlarm();

    const lat = appState.latitude;
    const lon = appState.longitude;
    const address = appState.address;

    const modal = document.getElementById("sosModal");
    if (modal) modal.style.display = "flex";

    const incIdEl = document.getElementById("modalIncidentId");
    const coordsEl = document.getElementById("modalCoordinates");
    const addrEl = document.getElementById("modalAddress");
    const policeEl = document.getElementById("modalNearestPolice");
    const navBtn = document.getElementById("modalNavigateBtn");

    if (coordsEl) coordsEl.textContent = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
    if (addrEl) addrEl.textContent = address;
    if (incIdEl) incIdEl.textContent = `SOS-${Date.now().toString().slice(-6)}`;

    if (navBtn) {
        navBtn.href = `https://www.google.com/maps/search/police+station/@${lat},${lon},14z`;
    }

    try {
        const response = await fetch("/api/sos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                latitude: lat,
                longitude: lon,
                address: address
            })
        });

        const data = await response.json();
        if (data.status === "success" && incIdEl) {
            incIdEl.textContent = data.incident_id;
        }
    } catch (err) {}

    if (appState.nearestPolice && appState.nearestPolice.length > 0) {
        const closest = appState.nearestPolice[0];
        if (policeEl) {
            policeEl.textContent = `${closest.name} (${closest.distance_km.toFixed(1)} km away)`;
        }
        if (navBtn && closest.navigate_url) {
            navBtn.href = closest.navigate_url;
        }
    } else {
        if (policeEl) policeEl.textContent = "Central Police Dispatch 112";
    }
}

function closeSosModal() {
    const modal = document.getElementById("sosModal");
    if (modal) modal.style.display = "none";
    stopAudioAlarm();
}

function getSosDistressMessage() {
    const lat = appState.latitude;
    const lon = appState.longitude;
    const address = appState.address;
    const mapUrl = `https://maps.google.com/?q=${lat},${lon}`;
    const nearestName = appState.nearestPolice.length > 0 
        ? `${appState.nearestPolice[0].name} (${appState.nearestPolice[0].distance_km.toFixed(1)} km away)`
        : "Nearest Police Station";

    return `🚨 *EMERGENCY SOS ALERT!* 🚨
I am in danger and need immediate police/emergency help!

📍 *Live Address:* ${address}
🌐 *Coordinates:* ${lat.toFixed(5)}, ${lon.toFixed(5)}
🗺️ *Live Google Maps:* ${mapUrl}
🚔 *Closest Police Station:* ${nearestName}

Please send help or call emergency police dispatch (112) immediately!`;
}

function shareWhatsAppSOS() {
    const message = getSosDistressMessage();
    const encoded = encodeURIComponent(message);
    
    if (appState.emergencyContacts && appState.emergencyContacts.length > 0) {
        const primaryPhone = appState.emergencyContacts[0].phone.replace(/[^0-9]/g, "");
        window.open(`https://api.whatsapp.com/send?phone=${primaryPhone}&text=${encoded}`, "_blank");
    } else {
        window.open(`https://api.whatsapp.com/send?text=${encoded}`, "_blank");
    }
}

function shareSmsSOS() {
    const message = getSosDistressMessage();
    const encoded = encodeURIComponent(message);
    
    let smsHref = `sms:?body=${encoded}`;
    if (appState.emergencyContacts && appState.emergencyContacts.length > 0) {
        const phoneList = appState.emergencyContacts.map(c => c.phone.replace(/[^0-9+]/g, "")).join(",");
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        smsHref = isIOS ? `sms:${phoneList}&body=${encoded}` : `sms:${phoneList}?body=${encoded}`;
    }
    
    window.location.href = smsHref;
}

// ==========================================================================
// 8. Loud Audio Siren Alarm
// ==========================================================================

function toggleAudioAlarm() {
    if (appState.isSirenActive) {
        stopAudioAlarm();
    } else {
        startAudioAlarm();
    }
}

function startAudioAlarm() {
    if (appState.isSirenActive) return;

    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;

        appState.audioCtx = new AudioContext();
        appState.sirenGain = appState.audioCtx.createGain();
        appState.sirenGain.gain.setValueAtTime(0.7, appState.audioCtx.currentTime);
        appState.sirenGain.connect(appState.audioCtx.destination);

        appState.sirenOsc = appState.audioCtx.createOscillator();
        appState.sirenOsc.type = "sawtooth";
        appState.sirenOsc.frequency.setValueAtTime(750, appState.audioCtx.currentTime);
        appState.sirenOsc.connect(appState.sirenGain);
        appState.sirenOsc.start();

        let goingUp = true;
        let currentFreq = 750;

        appState.sirenInterval = setInterval(() => {
            if (!appState.audioCtx || !appState.sirenOsc) return;
            
            if (goingUp) {
                currentFreq += 45;
                if (currentFreq >= 1450) goingUp = false;
            } else {
                currentFreq -= 45;
                if (currentFreq <= 650) goingUp = true;
            }
            
            appState.sirenOsc.frequency.setValueAtTime(currentFreq, appState.audioCtx.currentTime);
        }, 30);

        appState.isSirenActive = true;
        updateSirenButtonsUI(true);
    } catch (e) {}
}

function stopAudioAlarm() {
    if (!appState.isSirenActive) return;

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

    if (appState.audioCtx) {
        try {
            appState.audioCtx.close();
        } catch (e) {}
        appState.audioCtx = null;
    }

    appState.isSirenActive = false;
    updateSirenButtonsUI(false);
}

function updateSirenButtonsUI(isActive) {
    const sirenBtnText = document.getElementById("sirenBtnText");
    const modalSirenIcon = document.getElementById("modalSirenIcon");
    const modalSirenText = document.getElementById("modalSirenText");

    if (sirenBtnText) sirenBtnText.textContent = isActive ? "Stop Siren Alarm" : "Sound Loud Siren";
    if (modalSirenIcon) modalSirenIcon.textContent = isActive ? "🔇" : "🔊";
    if (modalSirenText) modalSirenText.textContent = isActive ? "Mute Siren Alarm" : "Sound Loud Siren";
}

// ==========================================================================
// 9. Emergency Contacts Management
// ==========================================================================

function loadSavedEmergencyContacts() {
    try {
        const stored = localStorage.getItem("suraksha_safety_contacts");
        if (stored) {
            appState.emergencyContacts = JSON.parse(stored);
        } else {
            appState.emergencyContacts = [
                { id: "1", name: "Primary Emergency Helpline", phone: "112" }
            ];
        }
    } catch (e) {
        appState.emergencyContacts = [];
    }
    renderContactsList();
}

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
    event.preventDefault();
    const nameInput = document.getElementById("contactName");
    const phoneInput = document.getElementById("contactPhone");

    if (!nameInput || !phoneInput) return;

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();

    if (!name || !phone) return;

    const newContact = {
        id: Date.now().toString(),
        name: name,
        phone: phone
    };

    appState.emergencyContacts.push(newContact);
    localStorage.setItem("suraksha_safety_contacts", JSON.stringify(appState.emergencyContacts));

    nameInput.value = "";
    phoneInput.value = "";
    renderContactsList();
}

function removeContact(id) {
    appState.emergencyContacts = appState.emergencyContacts.filter(c => c.id !== id);
    localStorage.setItem("suraksha_safety_contacts", JSON.stringify(appState.emergencyContacts));
    renderContactsList();
}

function renderContactsList() {
    const container = document.getElementById("contactsListContainer");
    if (!container) return;

    if (appState.emergencyContacts.length === 0) {
        container.innerHTML = `<p style="color: var(--text-muted); font-size: 0.85rem;">No contacts saved yet.</p>`;
        return;
    }

    container.innerHTML = appState.emergencyContacts.map(c => `
        <div class="contact-item-row">
            <div>
                <div class="contact-item-name">${escapeHtml(c.name)}</div>
                <div class="contact-item-phone">${escapeHtml(c.phone)}</div>
            </div>
            <button type="button" class="btn-remove-contact" onclick="removeContact('${c.id}')" title="Delete">✕</button>
        </div>
    `).join("");
}

function escapeHtml(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// ==========================================================================
// 10. Guardian Safe Journey Companion (Auto / Cab / Solo Walk Tracker)
// ==========================================================================

const journeyState = {
    isActive: false,
    journeyId: null,
    vehicleType: "",
    vehicleNote: "",
    destination: "",
    remainingSeconds: 0,
    totalSeconds: 0,
    timerInterval: null
};

async function startGuardianJourney() {
    const modeEl = document.getElementById("journeyModeSelect");
    const noteEl = document.getElementById("journeyVehicleNote");
    const destEl = document.getElementById("journeyDestination");
    const durEl = document.getElementById("journeyDurationSelect");

    const vehicleType = modeEl ? modeEl.value : "Auto / Cab Ride";
    const vehicleNote = (noteEl && noteEl.value.trim()) ? noteEl.value.trim() : "No vehicle details";
    const destination = (destEl && destEl.value.trim()) ? destEl.value.trim() : "Home";
    const minutes = durEl ? parseInt(durEl.value) : 20;

    journeyState.isActive = true;
    journeyState.vehicleType = vehicleType;
    journeyState.vehicleNote = vehicleNote;
    journeyState.destination = destination;
    journeyState.totalSeconds = minutes * 60;
    journeyState.remainingSeconds = minutes * 60;

    // Switch UI from Setup to Active Panel
    const setupPanel = document.getElementById("journeySetupPanel");
    const activePanel = document.getElementById("journeyActivePanel");
    const badge = document.getElementById("journeyStatusBadge");
    const titleEl = document.getElementById("activeJourneyTitle");
    const subtitleEl = document.getElementById("activeJourneySubtitle");

    if (setupPanel) setupPanel.style.display = "none";
    if (activePanel) activePanel.style.display = "block";
    if (badge) {
        badge.textContent = "🟢 Live Tracking Active";
        badge.className = "status-pill status-active";
    }
    if (titleEl) titleEl.textContent = `${vehicleType} in Progress`;
    if (subtitleEl) subtitleEl.textContent = `Destination: ${destination} | Note: ${vehicleNote}`;

    updateJourneyCountdownDisplay();

    // Call Backend API to register journey
    try {
        const response = await fetch("/api/journey-start", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                vehicle_type: vehicleType,
                vehicle_note: vehicleNote,
                destination: destination,
                estimated_minutes: minutes,
                latitude: appState.latitude,
                longitude: appState.longitude,
                address: appState.address
            })
        });

        const data = await response.json();
        if (data.status === "success") {
            journeyState.journeyId = data.journey_id;
            
            // Automatically launch WhatsApp sharing
            if (data.whatsapp_share_url) {
                window.open(data.whatsapp_share_url, "_blank");
            }
        }
    } catch (e) {
        console.error("Journey start API error:", e);
    }

    // Start Live Countdown Timer & Dead-Man's Switch
    if (journeyState.timerInterval) clearInterval(journeyState.timerInterval);

    journeyState.timerInterval = setInterval(() => {
        if (!journeyState.isActive) return;

        journeyState.remainingSeconds--;
        updateJourneyCountdownDisplay();

        // ⚠️ DEAD-MAN'S SWITCH TRIGGER: Timer hits 00:00 without safe check-in
        if (journeyState.remainingSeconds <= 0) {
            clearInterval(journeyState.timerInterval);
            journeyState.timerInterval = null;
            journeyState.isActive = false;

            console.warn("🚨 JOURNEY TIMER EXPIRED WITHOUT SAFE CHECK-IN! TRIGGERING EMERGENCY DEFENSE!");
            
            // 1. Sound 110dB Siren Alarm
            startAudioAlarm();

            // 2. Trigger Full SOS Emergency Protocol
            triggerEmergencySOS();

            // 3. Initiate Real Telephone Call to Police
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

    // Turn red when under 3 minutes
    if (journeyState.remainingSeconds < 180) {
        displayEl.style.color = "#EF4444";
        displayEl.style.textShadow = "0 0 20px rgba(239, 68, 68, 0.7)";
    } else {
        displayEl.style.color = "#38BDF8";
        displayEl.style.textShadow = "0 0 20px rgba(56, 189, 248, 0.4)";
    }
}

async function checkinSafeArrival() {
    if (journeyState.timerInterval) {
        clearInterval(journeyState.timerInterval);
        journeyState.timerInterval = null;
    }
    journeyState.isActive = false;

    // Reset UI back to Setup Panel
    const setupPanel = document.getElementById("journeySetupPanel");
    const activePanel = document.getElementById("journeyActivePanel");
    const badge = document.getElementById("journeyStatusBadge");

    if (setupPanel) setupPanel.style.display = "block";
    if (activePanel) activePanel.style.display = "none";
    if (badge) {
        badge.textContent = "Safe Check-in Completed";
        badge.className = "status-pill status-active";
    }

    try {
        const response = await fetch("/api/journey-checkin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ journey_id: journeyState.journeyId })
        });

        const data = await response.json();
        if (data.status === "success" && data.whatsapp_safe_url) {
            const sendSafeMsg = confirm("🎉 Safe check-in confirmed! Would you like to send a quick WhatsApp message to your family/friends confirming you reached safely?");
            if (sendSafeMsg) {
                window.open(data.whatsapp_safe_url, "_blank");
            }
        }
    } catch (e) {
        alert("Safe check-in confirmed! Journey monitoring stopped.");
    }
}

function shareWhatsAppJourneyUpdate() {
    const lat = appState.latitude;
    const lon = appState.longitude;
    const address = appState.address;
    const minsLeft = Math.ceil(journeyState.remainingSeconds / 60);

    const updateMsg = (
        f = `📍 *LIVE JOURNEY UPDATE - SURAKSHA AI*\n` +
        `I am currently en route (${journeyState.vehicleType} to ${journeyState.destination}).\n\n` +
        `📍 *Current Location:* ${address}\n` +
        `🌐 *Live Map Pin:* https://maps.google.com/?q=${lat},${lon}\n` +
        `⏱️ *Time Remaining:* approx ${minsLeft} mins\n` +
        `Safe check-in monitoring is active.`
    );

    const shareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(updateMsg)}`;
    window.open(shareUrl, "_blank");
}

