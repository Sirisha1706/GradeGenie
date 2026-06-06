from fastapi import FastAPI, HTTPException, UploadFile, File
from pydantic import BaseModel, Field
from typing import List
import os
import uvicorn
import io
import pypdf
from grader_agent import grade_submission, GradingResult

app = FastAPI(title="M32 AI Grading Service")

# Request Model
class RubricItem(BaseModel):
    criteriaName: str
    maxPoints: float
    description: str

class GradingRequest(BaseModel):
    assignment_title: str
    assignment_description: str
    rubric: List[RubricItem]
    submission_content: str

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.post("/extract-text")
async def extract_text(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        pdf_file = io.BytesIO(contents)
        reader = pypdf.PdfReader(pdf_file)
        
        text = ""
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
                
        return {"text": text.strip()}
    except Exception as e:
        print(f"Error during PDF text extraction: {e}")
        raise HTTPException(status_code=500, detail=f"Text extraction failed: {str(e)}")

@app.post("/grade", response_model=GradingResult)

def grade(req: GradingRequest):
    try:
        # Convert Pydantic request rubric list into native dicts
        rubric_dicts = [item.model_dump() for item in req.rubric]
        
        result = grade_submission(
            assignment_title=req.assignment_title,
            assignment_description=req.assignment_description,
            rubric=rubric_dicts,
            submission_content=req.submission_content
        )
        return result
    except Exception as e:
        print(f"Error during grading process: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
