const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

async function generateContentWithRetry(model, prompt, retries = 3, delayMs = 1500) {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            const result = await model.generateContent(prompt);
            return result;
        } catch (error) {
            console.warn(`Attempt ${attempt} failed: ${error.message}`);
            if (attempt === retries) {
                throw error;
            }
            await new Promise(resolve => setTimeout(resolve, delayMs * attempt));
        }
    }
}

exports.handler = async (event, context) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            headers,
            body: JSON.stringify({ success: false, error: 'Method Not Allowed' })
        };
    }

    try {
        const { userProfile, chatHistory, question } = JSON.parse(event.body);

        if (!userProfile || !question) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ success: false, error: 'Missing context parameters or prompt text.' })
            };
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

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                reply: responseText.trim()
            })
        };

    } catch (error) {
        console.error('Error handling companion chat sequence:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                success: false,
                error: 'FutureMe could not respond right now. Try again.'
            })
        };
    }
};
