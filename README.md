# Product Requirements Document (PRD) & Backend Documentation

## InterviewByte.AI — Backend API Server

### 1. Product Overview

**Product Name:** InterviewByte.AI (Backend API Server)  
**Version:** 1.0.0  
**Product Type:** RESTful AI & Payment Processing API  

The robust Node.js and Express backend powering the InterviewByte.AI platform. It acts as an orchestration layer connecting client applications with LLM-based question generation, natural language processing (NLP) for resume parsing, neural text-to-speech (TTS) synthesis, secure JWT cookie session management, and Razorpay payment verification.

- **AI & NLP Orchestration:**
    - PDF resume parsing to extract candidate background, project architectures, and core competencies
    - Prompt-engineered LLM generation creating tailored technical and behavioral questions
    - Automated real-time answer evaluation scoring communication, accuracy, and confidence

- **Secure Session & Credit Engine:**
    - Firebase OAuth verification combined with secure HTTP-only JWT cookies
    - Transactional credit deduction system preventing unauthorized API consumption
    - Automated history tracking and analytical aggregation in MongoDB

- **Payment Gateway Integration:**
    - Secure Razorpay order generation and cryptographic signature verification
    - Automated user credit balance crediting upon successful transaction webhook/callback

### 2. Target Users

- **Frontend Client Application:** Consumes REST APIs for user authentication, audio streaming, and data persistence.
- **Authenticated Candidates:** Utilize API endpoints to generate interview simulations and store performance analytics.
- **System Administrators:** Monitor credit economy, payment verification logs, and user generation metrics.

### 3. Core Features

#### 3.1 Authentication & Security
- **OAuth Token Verification:** Validates Google OAuth user identities communicated from the client via Firebase Admin/Auth.
- **JWT Cookie Sessions:** Issues signed JSON Web Tokens stored in secure, `HttpOnly`, `SameSite` cookies for seamless cross-origin requests (`withCredentials: true`).
- **Protected Routing:** Middleware interceptors validating user authorization and sufficient credit balance before triggering AI workloads.

#### 3.2 AI Interview & Audio Engine
- **Resume NLP Extraction:** Processes multipart form data (`/api/interview/resume`) to read PDF documents, identifying key technical skills and project summaries.
- **Dynamic Question Generator:** Constructs custom prompts based on Target Role, Experience Level, Interview Mode (`Technical`/`HR`), and extracted resume text.
- **Answer Evaluation:** Evaluates user speech transcripts against optimal industry answers, generating a question score (0–10) and actionable constructive feedback.
- **Neural TTS Synthesis:** Streams synthesized speech audio blobs back to the client (`/api/interview/tts`) supporting customizable voice genders (`male` / `female`).

#### 3.3 Payment & Credit Management
- **Order Generation:** Communicates with Razorpay API to generate secure transaction order IDs bound to specific credit packages.
- **Cryptographic Verification:** Validates Razorpay payment signatures using HMAC-SHA256 server-side secrets to prevent tampering before crediting user accounts.

### 4. Technical Specifications

#### 4.1 API Endpoints Structure

*Note: All protected routes require a valid JWT cookie sent via HTTP headers (`withCredentials: true`).*

**Authentication Routes** (`/api/auth`)
- `POST /google` — Verify Google OAuth profile, create/fetch user record, and set JWT cookie
- `GET /logout` — Clear JWT authentication cookie and terminate session

**Interview & AI Routes** (`/api/interview`)
- `POST /resume` — Upload and parse PDF resume (returns extracted role, experience, skills, projects)
- `POST /generate-questions` — Deduct credits and generate tailored AI questions based on setup parameters
- `POST /tts` — Synthesize text to neural audio stream (Accepts `text`, `gender`; returns `blob`)
- `POST /submit-answer` — Evaluate candidate transcript, calculate question score, and return AI feedback
- `POST /finish` — Aggregate session data, calculate final percentage/skill breakdowns, and mark interview complete
- `GET /get-interview` — Fetch chronological list of all past interview sessions for the authenticated user
- `GET /report/:id` — Fetch complete analytical evaluation report for a specific interview ID

**Payment Routes** (`/api/payment`)
- `POST /order` — Create Razorpay payment order for selected credit tier (`basic`: ₹100/150c, `pro`: ₹500/650c)
- `POST /verify` — Verify Razorpay payment signature and credit tokens to user account

#### 4.2 Permission & Credit Matrix

| Feature / Endpoint | Public | Authenticated User | Credit Cost |
| :--- | :--- | :--- | :--- |
| Google OAuth Login / Logout | ✓ | ✓ | 0 Credits |
| Upload & Analyze Resume PDF | ✗ | ✓ | 0 Credits |
| Generate Interview Questions | ✗ | ✓ | Variable (e.g., 50 Credits) |
| Audio TTS Stream Synthesis | ✗ | ✓ | Included in Interview |
| Submit Answer Evaluation | ✗ | ✓ | Included in Interview |
| View Past History & Reports | ✗ | ✓ | 0 Credits |
| Purchase Credit Packages | ✗ | ✓ | Paid via Razorpay |

#### 4.3 Data Models

**User Schema (`users`)**
- `name`: String (Candidate display name)
- `email`: String (Unique OAuth email address)
- `credits`: Number (Available balance for generating AI interviews, default: 100)
- `createdAt` / `updatedAt`: Timestamps

**Interview Report Schema (`interviews`)**
- `userId`: ObjectId (Reference to User)
- `role`: String (Target job role, e.g., "Frontend Developer")
- `experience`: String (Years of experience)
- `mode`: String (`Technical` | `HR`)
- `status`: String (`in-progress` | `completed`)
- `finalScore`: Number (Aggregate score out of 10)
- `confidence` / `communication` / `correctness`: Numbers (Individual skill metrics out of 10)
- `questionWiseScore`: Array of Objects containing:
    - `question`: String
    - `answer`: String (User speech transcript)
    - `score`: Number (0–10)
    - `feedback`: String (AI constructive evaluation)
    - `timeTaken`: Number (Seconds spent answering)

#### 4.4 Backend Processing Flow
```text
[Client Request] ──► Auth Middleware (Verify JWT Cookie) ──► Check Credit Balance
                                                                    │
                                                                    ▼
[AI Evaluation] ◄── Save Evaluation to MongoDB ◄── LLM Prompt Execution (OpenAI/Gemini)
       │
       ▼
Deduct User Credits ──► Return JSON Response / Audio Stream Blob to Client
```
