# EduBot — AI-Powered Student Help Chatbot

A web-based chatbot that uses the Claude API to answer student FAQs in real time.

## Tech Stack
- **Backend:** Python 3.10+, Flask
- **Frontend:** HTML5, CSS3 (custom, no frameworks), Vanilla JavaScript
- **AI:** Anthropic Claude API (`claude-sonnet-4-6`)

## Project Structure
```
student-chatbot/
├── app.py                  # Flask backend & API integration
├── requirements.txt
├── templates/
│   └── index.html          # Main chat UI
└── static/
    ├── css/style.css       # All styles
    └── js/chat.js          # Frontend chat logic
```

## Setup & Run

### 1. Install dependencies
```bash
pip install -r requirements.txt
```

### 2. Set your Anthropic API key
```bash
# Linux / macOS
export ANTHROPIC_API_KEY="sk-ant-..."

# Windows (PowerShell)
$env:ANTHROPIC_API_KEY = "sk-ant-..."
```

### 3. Run the app
```bash
python app.py
```

### 4. Open in browser
Visit `http://localhost:5000`

---

## Features
- **Real-time AI responses** via Claude API with full conversation memory
- **Session management** — each browser tab maintains its own chat history
- **Quick-topic sidebar** — one-click access to 8 common student questions
- **Responsive design** — works on desktop, tablet, and mobile
- **Markdown rendering** — bot responses with bold, lists, and code are formatted
- **Error handling** — auth errors, rate limits, and network failures are caught gracefully
- **New conversation** button to reset chat at any time

## Customisation
To tailor EduBot for your specific institution, edit the `SYSTEM_PROMPT` in `app.py`:
- Add your university's name, contact numbers, departments
- Include specific policies, deadlines, or fee structures
- Adjust the tone or scope of topics covered
