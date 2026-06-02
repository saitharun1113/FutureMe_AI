// Application Central Frontend State Machine
let userProfileState = null;
let chatHistoryState = [];

// DOM Element Targets
const formSection = document.getElementById('form-section');
const loadingSection = document.getElementById('loading-section');
const resultSection = document.getElementById('result-section');
const chatCard = document.getElementById('chat-card');

const reflectionForm = document.getElementById('reflection-form');
const generateBtn = document.getElementById('generate-btn');
const loadingText = document.getElementById('loading-text');

// Result Targets
const resIdentity = document.getElementById('res-identity');
const resMessage = document.getElementById('res-message');
const resMoves = document.getElementById('res-moves');
const resHabit = document.getElementById('res-habit');
const resWarning = document.getElementById('res-warning');
const resMantra = document.getElementById('res-mantra');

// Action Targets
const copyBtn = document.getElementById('copy-btn');
const regenBtn = document.getElementById('regen-btn');
const startChatBtn = document.getElementById('start-chat-btn');

// Chat Component Elements
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatTyping = document.getElementById('chat-typing');

// Context Loading Array to run dynamic phrases during execution processing
const loadingPhrases = [
    "Establishing high-fidelity timeline link...",
    "Decoding historical execution loops...",
    "Optimizing micro-habits and action parameters...",
    "Finalizing raw situational transmission..."
];

/**
 * Native Custom Micro-Toast Display Element Component
 */
function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    if (isError) {
        toast.classList.add('error');
    } else {
        toast.classList.remove('error');
    }
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 4000);
}

/**
 * Handle Primary Generation Form Request Submission
 */
reflectionForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Collect Input Attributes safely
    userProfileState = {
        name: document.getElementById('name').value.trim(),
        age: document.getElementById('age').value.trim(),
        goal: document.getElementById('goal').value.trim(),
        struggle: document.getElementById('struggle').value.trim(),
        oneYearVision: document.getElementById('oneYearVision').value.trim(),
        tone: document.getElementById('tone').value
    };

    // UI Configuration Mapping transitions
    formSection.classList.add('hidden');
    loadingSection.classList.remove('hidden');
    generateBtn.disabled = true;

    // Cycle through real-time loading text updates
    let phraseIndex = 0;
    loadingText.textContent = loadingPhrases[phraseIndex];
    const phraseInterval = setInterval(() => {
        phraseIndex = (phraseIndex + 1) % loadingPhrases.length;
        loadingText.textContent = loadingPhrases[phraseIndex];
    }, 2000);

    try {
        const response = await fetch('/api/generate-futureme', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userProfileState)
        });

        const result = await response.json();
        clearInterval(phraseInterval);

        if (!response.ok || !result.success) {
            throw new Error(result.error || "Internal Engine Fault Error State.");
        }

        renderResult(result.data);

    } catch (err) {
        clearInterval(phraseInterval);
        console.error(err);
        loadingSection.classList.add('hidden');
        formSection.classList.remove('hidden');
        generateBtn.disabled = false;
        showToast("FutureMe could not respond right now. Try again.", true);
    }
});

/**
 * Render generated backend payload structurally into interface canvas layers
 */
function renderResult(data) {
    resIdentity.textContent = data.futureIdentity || "Your Strategic Future Self";
    resMessage.textContent = data.message;
    
    // Clear out preexisting element sets inside action list wrapper
    resMoves.innerHTML = '';
    if (Array.isArray(data.nextMoves)) {
        data.nextMoves.forEach(move => {
            const li = document.createElement('li');
            li.textContent = move;
            resMoves.appendChild(li);
        });
    }

    resHabit.textContent = data.habit;
    resWarning.textContent = data.warning;
    resMantra.textContent = data.mantra;

    // Trigger visual component transitions
    loadingSection.classList.add('hidden');
    resultSection.classList.remove('hidden');
    startChatBtn.classList.remove('hidden');
    showToast("Temporal payload synchronization successful.");
}

/**
 * Copy to clipboard action layout configuration handler
 */
copyBtn.addEventListener('click', () => {
    const movesText = Array.from(resMoves.querySelectorAll('li')).map((li, idx) => `${idx + 1}. ${li.textContent}`).join('\n');
    const textToCopy = `
FUTUREME REFLECTION PROFILE
Identity: ${resIdentity.textContent}

Message: 
${resMessage.textContent}

Tactical Action Steps:
${movesText}

Keystone Habit: 
${resHabit.textContent}

Critical Warning: 
${resWarning.textContent}

Mantra: 
${resMantra.textContent}
    `.trim();

    navigator.clipboard.writeText(textToCopy).then(() => {
        showToast("Copied successfully to clipboard.");
    }).catch(() => {
        showToast("Unable to copy automatically.", true);
    });
});

/**
 * Reset application runtime structural loop parameters
 */
regenBtn.addEventListener('click', () => {
    resultSection.classList.add('hidden');
    chatCard.classList.add('hidden');
    formSection.classList.remove('hidden');
    generateBtn.disabled = false;
    reflectionForm.reset();
    chatHistoryState = [];
    chatMessages.innerHTML = '';
});

/**
 * Reveal the companion interactive conversational interface container safely
 */
startChatBtn.addEventListener('click', () => {
    chatCard.classList.remove('hidden');
    startChatBtn.classList.add('hidden'); // Minimize primary trigger option
    chatCard.scrollIntoView({ behavior: 'smooth' });
});

/**
 * Conversational messaging state array sequence execution handling form
 */
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const queryText = chatInput.value.trim();
    if (!queryText) return;

    // Render user's query into DOM chat list interface viewport layers instantly
    appendChatBubble('user', queryText);
    chatInput.value = '';

    // Update global context storage parameters tracking historical frames
    const currentQuestion = queryText;
    
    chatTyping.classList.remove('hidden');
    chatMessages.scrollTop = chatMessages.scrollHeight;

    try {
        const response = await fetch('/api/chat-futureme', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userProfile: userProfileState,
                chatHistory: chatHistoryState,
                question: currentQuestion
            })
        });

        const result = await response.json();
        chatTyping.classList.add('hidden');

        if (!response.ok || !result.success) {
            throw new Error(result.error || "Communication pipeline failure.");
        }

        // Render response received from Gemini engine
        appendChatBubble('futureme', result.reply);

        // Commit dialog interaction cycle into systemic local conversational state trace
        chatHistoryState.push({ role: 'user', message: currentQuestion });
        chatHistoryState.push({ role: 'futureme', message: result.reply });

    } catch (err) {
        chatTyping.classList.add('hidden');
        console.error(err);
        showToast("FutureMe connectivity issues. Re-attempt request.", true);
    }
});

/**
 * Append structural chat bubble templates natively into the active view container
 */
function appendChatBubble(role, text) {
    const bubble = document.createElement('div');
    bubble.classList.add('chat-bubble', role);
    
    // Parse newlines as paragraph/break tags for clean rendering
    bubble.innerHTML = text.replace(/\n/g, '<br>');
    
    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}
