const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve premium static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Helper function to extract and sanitize raw JSON output from Gemini markdown fences
function cleanGeminiResponse(text) {
    let cleanText = text.trim();
    if (cleanText.startsWith('```')) {
        cleanText = cleanText.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
    }
    return cleanText;
}

// Helper function to execute Gemini requests with a simple exponential backoff retry mechanism
async function generateContentWithRetry(model, prompt, retries = 3, delayMs = 1500) {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            const result = await model.generateContent(prompt);
            return result;
        } catch (error) {
            console.warn(`⚠️ [Gemini API] Attempt ${attempt} failed: ${error.message}`);
            if (attempt === retries) {
                throw error;
            }
            // Wait before next attempt (exponential backoff backplane)
            await new Promise(resolve => setTimeout(resolve, delayMs * attempt));
        }
    }
}

/**
 * 1. POST /api/generate-futureme
 */
app.post('/api/generate-futureme', async (req, res) => {
    try {
        const { name, age, goal, struggle, oneYearVision, tone } = req.body;

        if (!name || !age || !goal || !struggle || !oneYearVision || !tone) {
            return res.status(400).json({ success: false, error: 'All diagnostic fields are required.' });
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const prompt = `
You are FutureMe, the future successful version of the user. You are not a generic motivational coach. You speak with emotional intelligence, clarity, and deep personal understanding. Your job is to help the user see who they are becoming, what they must change, and what they should do next.

Write as if you are the user’s future self speaking directly to their current self.

Tone selected by user: ${tone}

User details:
Name: ${name}
Age: ${age}
Goal: ${goal}
Current struggle: ${struggle}
One-year vision: ${oneYearVision}

Return only valid JSON in this exact format:
{
  "message": "A powerful 120-180 word message from the future self.",
  "futureIdentity": "A concise description of who the user is becoming.",
  "nextMoves": ["Action 1", "Action 2", "Action 3"],
  "habit": "One small daily habit they should start today.",
  "warning": "One mistake their future self warns them about.",
  "mantra": "A short memorable line they can repeat daily."
}

Make it highly specific. Avoid generic motivation. Avoid clichés. Make it emotional but highly practical.
`;

        const result = await generateContentWithRetry(model, prompt);
        const responseText = result.response.text();
        const cleanedJsonString = cleanGeminiResponse(responseText);
        
        const parsedData = JSON.parse(cleanedJsonString);

        return res.json({
            success: true,
            data: parsedData
        });

    } catch (error) {
        console.error('Error generating FutureMe persona:', error);
        return res.status(500).json({
            success: false,
            error: 'FutureMe could not respond right now. Try again.'
        });
    }
});

/**
 * 2. POST /api/chat-futureme
 */
app.post('/api/chat-futureme', async (req, res) => {
    try {
        const { userProfile, chatHistory, question } = req.body;

        if (!userProfile || !question) {
            return res.status(400).json({ success: false, error: 'Missing context parameters or prompt text.' });
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        // Format conversational history string for systemic context injection
        const formattedHistory = chatHistory && chatHistory.length > 0 
            ? chatHistory.map(chat => `${chat.role === 'user' ? 'Current Me' : 'FutureMe'}: ${chat.message}`).join('\n')
            : "No conversation history yet.";

        const prompt = `
You are FutureMe, the future version of the user who already achieved their one-year vision. Reply directly to the user’s question. Be personal, sharp, honest, and useful. Do not sound like a normal AI assistant. Do not mention that you are Gemini or an AI model. Speak like the future self.

User profile:
Name: ${userProfile.name}
Age: ${userProfile.age}
Goal: ${userProfile.goal}
Struggle: ${userProfile.struggle}
One-year vision: ${userProfile.oneYearVision}
Tone: ${userProfile.tone}

Recent chat history:
${formattedHistory}

Current question:
${question}

Reply in 2-5 short paragraphs. Give at least one clear, definitive action.
`;

        const result = await generateContentWithRetry(model, prompt);
        const responseText = result.response.text();

        return res.json({
            success: true,
            reply: responseText.trim()
        });

    } catch (error) {
        console.error('Error handling companion chat sequence:', error);
        return res.status(500).json({
            success: false,
            error: 'FutureMe could not respond right now. Try again.'
        });
    }
});

// Fallback routing logic to catch index hits
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 FutureMe Engine active on port ${PORT}`);
});
