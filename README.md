# TienAnh2011 HUB 2.0

AI workspace + browser toolbox, built with Node.js and a same-origin AI API proxy.

## Included

- AI Assistant: multi-turn Q&A for study, writing, ideas, planning and coding.
- Secure server-side integration with the OpenAI Responses API.
- Server-side API-key storage via `OPENAI_API_KEY` (never placed in browser JavaScript).
- Basic abuse protection: 20 requests / IP / 10 minutes, 100 AI requests / server / UTC day by default, input size limits, security headers and a no-store API response policy. The daily cap can be adjusted with `AI_DAILY_REQUEST_LIMIT`.
- Existing tools retained: JSON Studio, Base64, URL Encoder, Color Studio, Text Counter, Case Converter, Line Cleaner, Text Compare, Task Board, Quick Notes, Focus Timer and Calculator.
- Responsive layout for desktop and mobile.
- Task, note and favorite data remains local to the current browser. AI chat history stays in page memory only and clears on reload/new chat.

## Run locally

Requirements: Node.js 20 or later. The server uses Node.js built-in modules, so there are no runtime package dependencies.

Set the API key in your shell (never put a real key in source code):

**macOS / Linux**

```bash
export OPENAI_API_KEY="your_project_api_key"
export OPENAI_MODEL="gpt-6-luna"
npm start
```

**Windows PowerShell**

```powershell
$env:OPENAI_API_KEY="your_project_api_key"
$env:OPENAI_MODEL="gpt-6-luna"
npm start
```

Open http://localhost:3000. Without `OPENAI_API_KEY`, the toolbox still loads, but the AI chat returns a configuration notice.

## Deploy to Render

1. Push the complete project (including `server.js`, `package.json`, `render.yaml`, and the front-end files) to a Git repository.
2. In Render, create a Blueprint from the repository or create a Node Web Service.
3. Set `OPENAI_API_KEY` under **Environment**. Do not put the key in Git, HTML, JavaScript, or `render.yaml`.
4. Keep `OPENAI_MODEL` as `gpt-6-luna`, or set it to another model available to your API project.
5. Deploy. Check `/api/health` — it reports whether the backend is up and whether an API key is configured, without revealing the key.

## AI usage and privacy

AI requests are sent from this server to the OpenAI Responses API. The browser never receives the API key. The app does not save chat history to localStorage or log prompt text. Provider billing and usage limits still apply; configure spend limits in your API project. API usage may cost money, so have a parent or guardian handle billing and key setup if needed. Do not enter passwords, verification codes, API keys, addresses or other sensitive personal data.

The assistant is designed for broad, useful help while preserving age-appropriate and safety boundaries. It is not a tool for bypassing safety controls or legal restrictions.

## Verification

```bash
npm run check
```

Run `npm start`, visit `/api/health`, and send a test question from the AI Assistant page. A live model response requires a valid API key and an API project with access to the selected model.
