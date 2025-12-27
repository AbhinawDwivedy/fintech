// =========================================
// 1. CONFIGURATION
// =========================================
const TARGET_ID = "checkout-total";
const HIT_PADDING = 100;            // 100px Error Buffer
const DWELL_THRESHOLD = 5000;       // 5 Seconds triggers confusion
const REVISIT_WINDOW = 10000;       // 10 Seconds window for checks
const REVISIT_THRESHOLD = 3;        // 3 checks triggers confusion

// Saccade (Panic Scan) Config
const SACCADE_MIN_DIST = 300;       // Jump > 300px is a "Saccade"
const SACCADE_WINDOW = 3000;        // 3 Seconds window
const SACCADE_TRIGGER_COUNT = 5;    // 5 big jumps = Panic

// =========================================
// 2. STATE MANAGEMENT
// =========================================
let isCalibrated = false;
let isBot = false;
let mouseHistory = []; // For Bot Detection

// AI State
let confusionState = {
    isCurrentlyLooking: false,
    gazeEnterTime: 0,
    lastExitTime: 0,
    visits: [],        // Revisit timestamps
    jumps: [],         // Saccade timestamps
    lastGaze: { x: 0, y: 0 }
};

// =========================================
// 3. INITIALIZATION
// =========================================
window.onload = async function () {
    try {
        // Start WebGaze (Masked mode)
        await webgazer.setGazeListener(logicLoop).begin();
        webgazer.showPredictionPoints(true); // Red dot visible for demo accuracy
        console.log("WebGaze active in background...");

        // Track Mouse for Bot Detection
        document.addEventListener('mousemove', (e) => {
            if (!isCalibrated) {
                mouseHistory.push({ x: e.clientX, y: e.clientY, t: Date.now() });
            }
        });

    } catch (e) {
        console.error("WebGaze failed:", e);
        alert("Camera access required for verification.");
    }
};

function logicLoop(data, elapsedTime) {
    if (data == null || !isCalibrated || isBot) return;
    processGazeData(data.x, data.y);
}

// =========================================
// 4. BOT DETECTION & CALIBRATION
// =========================================
let totalClicks = 0;

function handleCalibrate(btn) {
    if (isBot) return;

    // A. Bot Check 1: Speed (Superhuman clicking)
    const now = Date.now();
    let count = parseInt(btn.getAttribute('data-clicks')) || 0;

    // B. Visuals
    count++;
    btn.setAttribute('data-clicks', count);

    // Turn green when done (5 clicks)
    if (count >= 5) {
        btn.style.backgroundColor = "#28a745"; // Success Green
        btn.style.borderColor = "#1e7e34";
        btn.style.pointerEvents = "none"; // Lock button
    } else {
        // Fade to show progress
        btn.style.backgroundColor = "#ffc107"; // Working Yellow
        btn.style.opacity = 1 - (count * 0.15);
    }

    totalClicks++;

    // C. Check Completion
    if (totalClicks >= 45) { // 9 dots * 5 clicks
        if (detectBotBehavior()) {
            flagBot("Unnatural Mouse Movement");
        } else {
            // Success
            document.getElementById("verify-btn").style.display = "inline-block";
            updateLog("Human Verified. Click button to enter.", "green");
        }
    }
}

function detectBotBehavior() {
    // Simple Heuristic: If mouse history is empty or straight lines
    if (mouseHistory.length < 20) return true; // Teleporting
    return false; // Assuming Human for this demo
}

function flagBot(reason) {
    isBot = true;
    alert("🤖 ACCESS DENIED: " + reason);
    document.body.innerHTML = "<h1 style='color:red;text-align:center;margin-top:100px;'>BOT DETECTED</h1>";
}

function finishCalibration() {
    // Reveal the App
    document.getElementById("security-modal").style.opacity = "0";
    setTimeout(() => {
        document.getElementById("security-modal").style.display = "none";
    }, 500);

    document.getElementById("main-app").style.filter = "none";
    isCalibrated = true;
    updateLog("Protection Active. Monitoring Gaze...", "#007bff");
}

// =========================================
// 5. CONFUSION DETECTION ENGINE
// =========================================
function processGazeData(eyeX, eyeY) {
    const now = Date.now();
    const element = document.getElementById(TARGET_ID);
    if (!element) return;

    const rect = element.getBoundingClientRect();

    // --- HIT DETECTION (With Padding) ---
    const isHit = (
        eyeX >= (rect.left - HIT_PADDING) &&
        eyeX <= (rect.right + HIT_PADDING) &&
        eyeY >= (rect.top - HIT_PADDING) &&
        eyeY <= (rect.bottom + HIT_PADDING)
    );

    // --- TRIGGER 1: ERRATIC SACCADES (Panic) ---
    const dist = Math.sqrt(
        Math.pow(eyeX - confusionState.lastGaze.x, 2) +
        Math.pow(eyeY - confusionState.lastGaze.y, 2)
    );
    confusionState.lastGaze = { x: eyeX, y: eyeY };

    if (dist > SACCADE_MIN_DIST) {
        confusionState.jumps.push(now);
    }
    // Filter old jumps
    confusionState.jumps = confusionState.jumps.filter(t => (now - t) < SACCADE_WINDOW);

    if (confusionState.jumps.length >= SACCADE_TRIGGER_COUNT) {
        triggerConfusion("Panic Scanning Detected");
        confusionState.jumps = []; // Reset
    }

    // --- TRIGGER 2 & 3: DWELL & REVISITS ---
    if (isHit) {
        if (!confusionState.isCurrentlyLooking) {
            // Debounce (Ignore 500ms jitter)
            if (now - confusionState.lastExitTime > 500) {
                confusionState.isCurrentlyLooking = true;
                confusionState.gazeEnterTime = now;
                confusionState.visits.push(now);
                console.log("👀 Looking at Price");
            }
        } else {
            // Still Looking -> Check Dwell Time
            if (now - confusionState.gazeEnterTime > DWELL_THRESHOLD) {
                triggerConfusion("Staring (>5s)");
            }
        }
    } else {
        if (confusionState.isCurrentlyLooking) {
            confusionState.isCurrentlyLooking = false;
            confusionState.lastExitTime = now;
        }
    }

    // Check Revisits
    confusionState.visits = confusionState.visits.filter(t => (now - t) < REVISIT_WINDOW);
    if (confusionState.visits.length >= REVISIT_THRESHOLD) {
        triggerConfusion("Repeated Checking (3x)");
        confusionState.visits = []; // Reset
    }
}

// =========================================
// 6. UI RESPONSE
// =========================================
function triggerConfusion(reason) {
    const log = document.getElementById("status-log");
    if (log.style.color === "red") return; // Don't spam

    // A. Update Logs
    updateLog("⚠️ CONFUSION: " + reason, "red");
    console.warn(reason);

    // B. Visual Feedback (Flash Background)
    document.body.style.backgroundColor = "#fff0f0";

    // C. Show Contextual Help (The "Solution")
    const helper = document.getElementById("ai-helper");
    helper.style.opacity = "1";
    helper.style.bottom = "110%"; // Slide up animation

    // D. Reset after 5 seconds
    setTimeout(() => {
        document.body.style.backgroundColor = "#f8f9fa";
        helper.style.opacity = "0";
        updateLog("Monitoring Gaze...", "#007bff");
    }, 5000);
}

function updateLog(msg, color) {
    const log = document.getElementById("status-log");
    log.innerText = msg;
    log.style.color = color;
}