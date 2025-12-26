const hormonesData = [
    { id: 1, name: "Auxins", function: "Promotes root growth & cell elongation" },
    { id: 2, name: "Gibberellins", function: "Helps in seed germination & stem growth" },
    { id: 3, name: "Cytokinins", function: "Promotes rapid cell division" },
    { id: 4, name: "Ethylene", function: "Helps in fruit ripening" },
    { id: 5, name: "Abscisic Acid (ABA)", function: "Inhibits growth (Stress Hormone)" }
];

const mcqData = [
    {
        question: "1. Which hormone is known as the 'Stress Hormone'?",
        options: ["Auxins", "Gibberellins", "Abscisic Acid (ABA)", "Cytokinins"],
        answer: 2
    },
    {
        question: "2. If you want to ripen raw bananas quickly, which hormone is used?",
        options: ["Ethylene", "Cytokinins", "Auxins", "None of these"],
        answer: 0
    },
    {
        question: "3. Which hormone is primarily responsible for cell division?",
        options: ["Abscisic Acid", "Cytokinins", "Gibberellins", "Ethylene"],
        answer: 1
    },
    {
        question: "4. Which hormone helps in the elongation of stems?",
        options: ["Ethylene", "Abscisic Acid", "Gibberellins", "Cytokinins"],
        answer: 2
    }
];

let selectedHormone = null;
let selectedFunction = null;
let matches = []; // Array of { hormoneId: string, functionId: string }
let score = 0;
let timerInterval;
let seconds = 0;
let gameState = 'playing'; // 'playing', 'checked'

const NEUTRAL_COLOR = "#42a5f5";
const CORRECT_COLOR = "#66bb6a";
const WRONG_COLOR = "#e57373";

// Elements
const hormonesList = document.getElementById('hormones-list');
const functionsList = document.getElementById('functions-list');
const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const resetBtn = document.getElementById('reset-btn');
const checkBtn = document.getElementById('check-btn');
const keyBtn = document.getElementById('key-btn');
const exitBtn = document.getElementById('exit-btn');
const canvas = document.getElementById('connections-canvas');
const ctx = canvas.getContext('2d');
const mcqSection = document.getElementById('mcq-section');
const mcqContainer = document.getElementById('mcq-container');
const checkMcqBtn = document.getElementById('check-mcq-btn');
const mcqResult = document.getElementById('mcq-result');
const keyOverlay = document.getElementById('answer-key-overlay');
const keyList = document.getElementById('key-list');
const closeKeyBtn = document.getElementById('close-key-btn');

// Initialize
function initGame() {
    selectedHormone = null;
    selectedFunction = null;
    matches = [];
    score = 0;
    seconds = 0;
    gameState = 'playing';

    scoreEl.textContent = "Score: 0";
    timeEl.textContent = "Time: 00:00";
    mcqSection.classList.add('hidden');

    clearInterval(timerInterval);
    timerInterval = setInterval(updateTime, 1000);

    renderLists();
    resizeCanvas();
    drawLines();
}

function updateTime() {
    if (gameState !== 'playing') return;
    seconds++;
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    timeEl.textContent = `Time: ${mins}:${secs}`;
}

function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex != 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [
            array[randomIndex], array[currentIndex]];
    }
    return array;
}

function renderLists() {
    hormonesList.innerHTML = '';
    functionsList.innerHTML = '';

    hormonesData.forEach(item => {
        const div = document.createElement('div');
        div.className = 'item';
        div.textContent = item.name;
        div.dataset.id = item.id;
        div.dataset.type = 'hormone';
        div.addEventListener('click', handleItemClick);
        hormonesList.appendChild(div);
    });

    const shuffledFunctions = shuffle([...hormonesData]);
    shuffledFunctions.forEach(item => {
        const div = document.createElement('div');
        div.className = 'item';
        div.textContent = item.function;
        div.dataset.id = item.id;
        div.dataset.type = 'function';
        div.addEventListener('click', handleItemClick);
        functionsList.appendChild(div);
    });
}

function handleItemClick(e) {
    if (gameState !== 'playing') return;

    const clickedItem = e.target;
    const type = clickedItem.dataset.type;

    // Toggle Selection
    if (type === 'hormone') {
        if (selectedHormone === clickedItem) {
            selectedHormone.classList.remove('selected');
            selectedHormone = null;
        } else {
            if (selectedHormone) selectedHormone.classList.remove('selected');
            selectedHormone = clickedItem;
            selectedHormone.classList.add('selected');
        }
    } else {
        if (selectedFunction === clickedItem) {
            selectedFunction.classList.remove('selected');
            selectedFunction = null;
        } else {
            if (selectedFunction) selectedFunction.classList.remove('selected');
            selectedFunction = clickedItem;
            selectedFunction.classList.add('selected');
        }
    }

    // Try to Match
    if (selectedHormone && selectedFunction) {
        createMatch(selectedHormone, selectedFunction);
    }
}

function createMatch(hEl, fEl) {
    const hId = hEl.dataset.id;
    const fId = fEl.dataset.id; // Note: In shuffled list, this is the CORRECT ID it matches to.

    // Remove existing matches involving these items
    matches = matches.filter(m => m.hormoneId !== hId && m.functionId !== fEl.dataset.uid);
    // Wait, fEl.dataset.id is the ID of the hormone it matches. But we need a unique ID for the DOM element if we want to support mismatches visually if we were tracking by DOM.
    // However, here we can track by ID. 
    // BUT: If the user matches Hormone 1 to Function 2. 
    // Function 2 element has dataset.id = 2.
    // So if matches stores {hormoneId: 1, functionMatchId: 2}, that's enough.

    // Only one line per hormone, only one line per function visual.
    // Search if hormoneId 1 is already matched. Yes, handled.
    // Search if an entry already has functionMatchId == 2.
    // We need to match based on the actual displayed function.

    // Let's refine: We need to identify specific elements.
    // But since we redraw lines based on Ids, let's stick to Ids IF we assume unique items.
    // Yes, 5 unique hormones.

    matches = matches.filter(m => m.hormoneId !== hId);
    // Find if any other hormone is matched to this specific function element?
    // We can just filter by functionId (which is the correct match ID hidden on the element).
    // Wait, if I match Hormone 1 to Function 2. I have {h:1, f:2}.
    // If I then match Hormone 3 to Function 2. I should remove {h:1, f:2}.
    matches = matches.filter(m => m.functionId !== fId);

    matches.push({ hormoneId: hId, functionId: fId });

    // Clear selection
    selectedHormone.classList.remove('selected');
    selectedFunction.classList.remove('selected');
    selectedHormone = null;
    selectedFunction = null;

    drawLines();
}

function checkAnswers() {
    if (matches.length === 0) {
        alert("Please make some matches first!");
        return;
    }

    gameState = 'checked';
    clearInterval(timerInterval);

    let correctCount = 0;
    matches.forEach(m => {
        if (m.hormoneId === m.functionId) {
            correctCount++;
        }
    });

    score = correctCount * 10;
    scoreEl.textContent = `Score: ${score} / ${hormonesData.length * 10}`;

    drawLines(); // Will re-draw with colors

    // Reveal MCQs
    mcqSection.classList.remove('hidden');
    renderMcqs();
    mcqSection.scrollIntoView({ behavior: 'smooth' });
}

function drawLines() {
    if (!ctx) return;
    resizeCanvas(); // Ensure size
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    matches.forEach(match => {
        // Find elements
        // Hormone element is easy: It's in the first list.
        const hEl = Array.from(hormonesList.children).find(el => el.dataset.id === match.hormoneId);

        // Function element: We matched it based on the ID it CARRIES.
        const fEl = Array.from(functionsList.children).find(el => el.dataset.id === match.functionId);

        if (hEl && fEl) {
            const startRect = hEl.getBoundingClientRect();
            const endRect = fEl.getBoundingClientRect();
            const containerRect = canvas.getBoundingClientRect();

            const startX = startRect.right - containerRect.left;
            const startY = startRect.top + startRect.height / 2 - containerRect.top;
            const endX = endRect.left - containerRect.left;
            const endY = endRect.top + endRect.height / 2 - containerRect.top;

            let color = NEUTRAL_COLOR;
            if (gameState === 'checked') {
                color = (match.hormoneId === match.functionId) ? CORRECT_COLOR : WRONG_COLOR;
            }

            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.bezierCurveTo(startX + 50, startY, endX - 50, endY, endX, endY);
            ctx.lineWidth = 4;
            ctx.strokeStyle = color;
            ctx.stroke();

            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(startX, startY, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(endX, endY, 5, 0, Math.PI * 2);
            ctx.fill();
        }
    });
}

// Answer Key Logic
keyBtn.addEventListener('click', () => {
    keyList.innerHTML = '';
    hormonesData.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${item.name}</strong> - ${item.function}`;
        keyList.appendChild(li);
    });
    keyOverlay.classList.remove('hidden');
});

closeKeyBtn.addEventListener('click', () => {
    keyOverlay.classList.add('hidden');
});

// Exit Logic
exitBtn.addEventListener('click', () => {
    if (confirm("Are you sure you want to exit?")) {
        // Try closing
        window.close();
        // Fallback if script can't close
        document.body.innerHTML = "<div style='display:flex;height:100vh;justify-content:center;align-items:center;flex-direction:column;'><h1>Goodbye!</h1><p>You can close this tab now.</p><button onclick='location.reload()' style='padding:10px;margin-top:10px;'>Restart</button></div>";
    }
});

// Resize handler
function resizeCanvas() {
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
}
window.addEventListener('resize', () => {
    resizeCanvas();
    drawLines();
});

// MCQ Logic (Same as before)
function renderMcqs() {
    mcqContainer.innerHTML = '';
    mcqData.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'mcq-item';
        const qText = document.createElement('div');
        qText.className = 'mcq-question';
        qText.textContent = item.question;
        div.appendChild(qText);
        const optionsDiv = document.createElement('div');
        optionsDiv.className = 'mcq-options';

        item.options.forEach((opt, optIndex) => {
            const btn = document.createElement('div');
            btn.className = 'mcq-option';
            btn.textContent = opt;
            btn.dataset.qIndex = index;
            btn.dataset.optIndex = optIndex;
            btn.addEventListener('click', handleMcqSelect);
            optionsDiv.appendChild(btn);
        });
        div.appendChild(optionsDiv);
        mcqContainer.appendChild(div);
    });
    mcqResult.textContent = '';
    checkMcqBtn.style.display = 'block';
}

function handleMcqSelect(e) {
    const clicked = e.target;
    const qIndex = clicked.dataset.qIndex;
    const allOptions = document.querySelectorAll(`.mcq-option[data-q-index="${qIndex}"]`);
    allOptions.forEach(opt => opt.classList.remove('selected'));
    clicked.classList.add('selected');
}

checkMcqBtn.addEventListener('click', () => {
    let correctCount = 0;
    let allAnswered = true;
    mcqData.forEach((item, index) => {
        const selected = document.querySelector(`.mcq-option[data-q-index="${index}"].selected`);
        if (!selected) { allAnswered = false; return; }
        const selectedOpt = parseInt(selected.dataset.optIndex);
        if (selectedOpt === item.answer) {
            correctCount++;
            selected.classList.add('correct');
        } else {
            selected.classList.add('incorrect');
            const correctEl = document.querySelector(`.mcq-option[data-q-index="${index}"][data-opt-index="${item.answer}"]`);
            if (correctEl) correctEl.classList.add('correct');
        }
    });

    if (!allAnswered) { alert("Please answer all questions before checking!"); return; }
    mcqResult.textContent = `You got ${correctCount} out of ${mcqData.length} correct!`;
    checkMcqBtn.style.display = 'none';
});

// Assign event listeners
resetBtn.addEventListener('click', initGame);
checkBtn.addEventListener('click', checkAnswers);

// Feedback Logic
const likeBtn = document.getElementById('like-btn');
const dislikeBtn = document.getElementById('dislike-btn');
const likeCountSpan = document.getElementById('like-count');

// Basic mock persistence
let feedbackState = localStorage.getItem('plantHormonesFeedback') || null; // 'like', 'dislike', or null
if (feedbackState) {
    if (feedbackState === 'like') {
        likeBtn.classList.add('active');
        likeCountSpan.textContent = parseInt(likeCountSpan.textContent) + 1;
    } else if (feedbackState === 'dislike') {
        dislikeBtn.classList.add('active');
    }
}

likeBtn.addEventListener('click', () => {
    if (feedbackState === 'like') {
        // Toggle off
        feedbackState = null;
        likeBtn.classList.remove('active');
        likeCountSpan.textContent = parseInt(likeCountSpan.textContent) - 1;
    } else {
        if (feedbackState === 'dislike') {
            dislikeBtn.classList.remove('active');
        }
        feedbackState = 'like';
        likeBtn.classList.add('active');
        likeCountSpan.textContent = parseInt(likeCountSpan.textContent) + 1;
    }
    localStorage.setItem('plantHormonesFeedback', feedbackState || '');
});

dislikeBtn.addEventListener('click', () => {
    if (feedbackState === 'dislike') {
        feedbackState = null;
        dislikeBtn.classList.remove('active');
    } else {
        if (feedbackState === 'like') {
            likeBtn.classList.remove('active');
            likeCountSpan.textContent = Math.max(0, parseInt(likeCountSpan.textContent) - 1);
        }
        feedbackState = 'dislike';
        dislikeBtn.classList.add('active');
    }
    localStorage.setItem('plantHormonesFeedback', feedbackState || '');
});

// Start
initGame();
