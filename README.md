# AI Assistant for Educators: AI Grading & Portal

A premium, full-stack, AI-powered grading assistant built for educators to design rubrics, upload student essays/reports in bulk (PDF & TXT), auto-verify document relevance, generate structured inline AI feedback and criteria-based scores, and export/override final grades.

---

## Folder Structure

```
nextjs/ (Workspace Root)
├── frontend/             # Next.js 14 + Tailwind CSS v4 + Lucide Icons
├── backend/              # Bun + Express.js backend + Mongoose (MongoDB)
├── ai-service/           # Python FastAPI + Google Generative AI (Gemini) + PyPDF
├── schema-migration.js   # MongoDB logical schema & indexes validation script
└── README.md             # This document
```

---

## Prerequisites

Ensure you have the following installed on your system:
1.  **Node.js** (v18+)
2.  **Bun** (To install, run: `curl -fsSL https://bun.sh/install | bash`)
3.  **Python 3.10+** (with `venv` module)
4.  **MongoDB** (running locally on port 27017 or a remote URI)

---

## Setup & Running the Applications

### 1. Start MongoDB Community
Make sure MongoDB is running on port `27017` locally:
```bash
brew services start mongodb-community
```

### 2. Python AI Service (`ai-service`)
Responsible for PDF text parsing, the AI relevance filter, and agentic rubric-based inline comment generation using the Gemini API.

```bash
cd ai-service
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```
*   **Port:** Runs on `http://localhost:8000`
*   **Environment (.env):**
    ```env
    GEMINI_API_KEY=AIzaSyA8u5ES-vSVLxQ0misCe_kimHMdcPSh1zI
    PORT=8000
    ```

### 3. Bun Express Backend (`backend`)
Coordinates logins, assignment rubrics creation, file uploads, and acts as the secure interface to the Python AI microservice.

```bash
cd backend
bun install
bun run index.ts
```
*   **Port:** Runs on `http://localhost:5001`
*   **Local File Storage:** Uploaded student files are stored in `backend/uploads/`.
*   **Environment (.env):**
    ```env
    MONGODB_URI=mongodb://127.0.0.1:27017/m32-grader
    PORT=5001
    AI_SERVICE_URL=http://localhost:8000
    ```

### 4. Next.js Frontend (`frontend`)
An educator dashboard featuring a custom dynamic Rubric Designer and side-by-side split screen report views (student text with inline highlighted comments on the left, rubric score overriding on the right).

```bash
cd frontend
npm install
npm run dev
```
*   **Port:** Runs on `http://localhost:3000`

---

## How to Test and Stand Out Features

1.  **Create an Assignment & Rubric:** Sign in or register. Click **New Assignment** on the dashboard. Enter instructions (e.g. *"Write a 3-paragraph essay about the causes of the American Civil War."*). Add rubric criteria (e.g., *Clarity*, *Historical Accuracy*, *Syntax*) with max point thresholds.
2.  **Bulk File Upload:** Go into the assignment details. Drag and drop multiple `.txt` or `.pdf` files.
    *   *Tip:* Filenames are parsed to infer student names (e.g. `Sirisha_Sadhu_History_Essay.pdf` gets saved under the name `Sirisha Sadhu`).
3.  **Run AI Bulk Grader:** Click **Run Bulk AI Grader**. The backend will queue the documents, extract text, call the Python AI pipeline, and output inline reviews.
4.  **Verify AI Relevance Filter:** Upload an off-topic document (e.g. a cooking recipe or coding script). The Relevance Filter will catch it, reject the paper, set status to `Off-Topic`, set the score to `0`, and write a rejection explanation.
5.  **Review & Override:** Open the student's report. Scroll through their text on the left to see color-coded highlighted comments (errors, suggestions, praise). On the right, check the score breakdown. Turn on **Override Grade** to modify scores or comments manually and save.
