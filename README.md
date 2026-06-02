# FutureMe — AI-Powered Personal Reflection Platform

An immersive, premium Apple-style AI reflection application developed for **Sai Tharun’s Founder Labs**. Users submit details about their current life status, grand goals, core bottlenecks, and preferred tone to receive a highly emotional, clear, and actionable transmission from their future self using the Gemini API.

---

## Features
1. **Interactive Diagnostic reflection form** (Name, Age, Goal, Struggle, One-Year Vision, Tone).
2. **Dynamic loading state sequencer** simulating parallel temporal timeline configurations.
3. **Structured transmission dashboard** displaying Future Identity, core message, 3 tactical actions, keystone habit, warnings, and daily mantra.
4. **Copy to clipboard capability** to export reflection results easily.
5. **Direct temporal chat uplink** supporting continuous context-aware follow-up conversations with the user's Future self.

---

## Project Structure
```
futureme/
├── backend/
│   ├── server.js          # Express API server with Gemini integration
│   ├── package.json       # Backend configuration and dependency manifest
│   ├── .env               # Local environment configuration file (ignored in git)
│   └── .env.example       # Example environment format
├── frontend/
│   ├── index.html         # Premium Apple-style UI layout
│   ├── style.css          # Glassmorphic responsive styling & animations
│   └── script.js          # DOM transitions & fetch API communications
└── README.md              # Installation and run instructions
```

---

## Installation & Setup

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 1. Install Backend Dependencies
Navigate to the `backend` directory and install the packages:
```bash
cd backend
npm install
```

### 2. Configure Gemini API Key
Create a `.env` file in the `backend` directory (we have already created one for you, prefilled with the Sunday demo key). 
To change it, replace the value in `.env`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=5000
```

### 3. Run the Server
Launch the server in development mode using:
```bash
npm run dev
```
Or start it normally with:
```bash
npm start
```
The console will display:
`🚀 FutureMe Engine active on port 5000`

---

## How to Access the App
Since the backend serves the frontend files statically, you can open your browser and navigate directly to:
**[http://localhost:5000](http://localhost:5000)**

---

## Backend API Documentation

### 1. POST `/api/generate-futureme`
Generates a structured FutureMe reflection payload.

- **Request Body:**
  ```json
  {
    "name": "Sai Tharun",
    "age": "23",
    "goal": "Build a successful AI startup",
    "struggle": "Lack of consistency",
    "oneYearVision": "Running a profitable AI company",
    "tone": "Brutally Honest"
  }
  ```

- **Response Body:**
  ```json
  {
    "success": true,
    "data": {
      "message": "...",
      "futureIdentity": "...",
      "nextMoves": ["Action 1", "Action 2", "Action 3"],
      "habit": "...",
      "warning": "...",
      "mantra": "..."
    }
  }
  ```

### 2. POST `/api/chat-futureme`
Sends follow-up questions to your FutureMe persona.

- **Request Body:**
  ```json
  {
    "userProfile": {
      "name": "Sai Tharun",
      "age": "23",
      "goal": "Build a successful AI startup",
      "struggle": "Lack of consistency",
      "oneYearVision": "Running a profitable AI company",
      "tone": "Brutally Honest"
    },
    "chatHistory": [
      {
        "role": "user",
        "message": "Will I actually make it?"
      },
      {
        "role": "futureme",
        "message": "Only if your daily actions stop negotiating with your dreams."
      }
    ],
    "question": "What should I focus on this week?"
  }
  ```

- **Response Body:**
  ```json
  {
    "success": true,
    "reply": "..."
  }
  ```
