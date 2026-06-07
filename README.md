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
*   **Port:** Runs on `port`
*   **Environment (.env):**
    ```env
    GEMINI_API_KEY=your_gemini_api_key
    PORT=port
    ```

### 3. Bun Express Backend (`backend`)
Coordinates logins, assignment rubrics creation, file uploads, and acts as the secure interface to the Python AI microservice.

```bash
cd backend
bun install
bun run index.ts
```
*   **Port:** Runs on `port`
*   **Local File Storage:** Uploaded student files are stored in `backend/uploads/`.
*   **Environment (.env):**
    ```env
    MONGODB_URI=mongo_db_url
    PORT=port
    AI_SERVICE_URL=ai_services_url
    ```

### 4. Next.js Frontend (`frontend`)
An educator dashboard featuring a custom dynamic Rubric Designer and side-by-side split screen report views (student text with inline highlighted comments on the left, rubric score overriding on the right).

```bash
cd frontend
npm install
npm run dev
```
*   **Port:** Runs on `backend_api_url`

---

## Core Enhancements & Standout Features

### 1. Course Creation & Syllabus Tabs Redesign
- **Course Details & Syllabus Steps**: Separated the flow into standard setup tabs.
- **AI Syllabus Generator**: Integrated prompts guided by your description. It connects to the FastAPI Python service to output structured learning objectives, required materials, grading policies, weekly schedule modules, and class rules.
- **Collapsible Edit Page**: Shows accordions inside a unified bordered card with dividers. Stacked course fields vertically and provided clean close/remove `X` buttons next to list inputs.
- **Syllabus Formatting**: Auto-formats details cleanly before committing to the MongoDB course database (saving directly inside the description field).

### 2. Submit Assignment webcam modal
- **Files & Photos staging**: Replaced simple upload fields with a dialog modal. Allows staging multiple text/PDF files alongside live snapshots captured directly via the device webcam in a single unified upload batch.
- **Full Viewport Overlay**: Solved stacking context constraints so overlays darken the entire browser window (including headers and sidebars).

### 3. Robust AI microservice fallbacks
- **Leaked API key protection**: Wrapped FastAPI routes in try-except blocks. If the configured Gemini API key fails/revokes, the microservice gracefully logs the error and returns high-quality mock rubrics, grades, and syllabi.
- **Immediate logs flush**: Configured prints with `flush=True` to immediately push diagnostic logging to standard out.

---

## How to Test

1.  **Create a Course & Generate Syllabus:** Go to **Courses** -> **Create New Course**. Fill in details and click **Continue to Syllabus**. Click **Generate Syllabus**. Review mock/AI syllabus topics in the Edit tab, expand accordions, add items, click **Continue**, and save.
2.  **Create an Assignment & Rubric:** Click **New Assignment**. Enter instructions and add criteria.
3.  **Submit Files & Take Photos:** Go to the assignment details page. Click **Submit Assignment**. In **Upload Files**, stage local documents. In **Take Photos**, grant camera access, click the capture button to snapshot paper copies, and click **Upload**.
4.  **Run AI Bulk Grader:** Click **Run Bulk AI Grader** to grade all submissions using the multi-agent relevance and evaluator agents pipeline.
5.  **Review & Override:** Check the split screen report to see marked inline commentary and override grading scores as needed.
