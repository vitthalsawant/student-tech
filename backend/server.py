from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage
from supabase import create_client, Client

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection (for topics and quizzes)
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Supabase connection (for blogs and events)
supabase_url = os.environ.get('SUPABASE_URL')
supabase_key = os.environ.get('SUPABASE_KEY')
supabase: Client = create_client(supabase_url, supabase_key)

# Gemini API setup
GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY')

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class TopicSearch(BaseModel):
    query: str

class TopicResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str
    subtopics: List[dict]
    completed: bool = False

class QuizResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    topic_id: str
    questions: List[dict]

class QuizSubmit(BaseModel):
    topic_id: str
    answers: List[int]

class BlogCreate(BaseModel):
    title: str
    content: str
    author_name: str
    tags: List[str]

class BlogResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    content: str
    author_name: str
    tags: List[str]
    likes: int = 0
    comments: List[dict] = []
    created_at: str

class CommentCreate(BaseModel):
    author_name: str
    content: str

class EventCreate(BaseModel):
    title: str
    date: str
    city: str
    venue: str
    description: str
    registration_link: Optional[str] = None

class EventResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    date: str
    city: str
    venue: str
    description: str
    registration_link: Optional[str] = None
    created_at: str

class ProjectCreate(BaseModel):
    title: str
    description: str
    github_link: str
    live_preview_link: Optional[str] = None
    tech_stack: List[str]
    author_name: str
    project_type: str = "web"

class ProjectResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str
    github_link: str
    live_preview_link: Optional[str] = None
    tech_stack: List[str]
    author_name: str
    project_type: str
    likes: int = 0
    views: int = 0
    created_at: str

# Helper function to generate AI content
async def generate_ai_content(prompt: str) -> str:
    try:
        chat = LlmChat(
            api_key=GEMINI_API_KEY,
            session_id=str(uuid.uuid4()),
            system_message="You are a helpful educational assistant. Always respond with valid JSON when JSON format is requested."
        ).with_model("gemini", "gemini-2.0-flash")
        
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        return response
    except Exception as e:
        logging.error(f"AI generation error: {e}")
        return "Content generation temporarily unavailable."

# Helper function to extract JSON from AI response
def extract_json_from_response(response: str):
    import json
    import re
    
    # Try direct JSON parse first
    try:
        return json.loads(response)
    except Exception:
        pass
    
    # Try to extract JSON from markdown code blocks
    json_match = re.search(r'```(?:json)?\s*(\{.*?\})\s*```', response, re.DOTALL)
    if json_match:
        try:
            return json.loads(json_match.group(1))
        except Exception:
            pass
    
    # Try to find JSON object in the text
    json_match = re.search(r'\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}', response, re.DOTALL)
    if json_match:
        try:
            return json.loads(json_match.group(0))
        except Exception:
            pass
    
    return None

# Routes
@api_router.get("/")
async def root():
    return {"message": "LearnSphere API"}

@api_router.post("/topics/search")
async def search_topics(search: TopicSearch):
    """Search and generate topic content using AI"""
    try:
        # Generate topic content using AI
        prompt = f"""Create a detailed learning topic about '{search.query}' for students and graduates.

Provide ONLY a valid JSON response with:
1. A brief introduction (2-3 sentences)
2. Exactly 5 key subtopics with short explanations (each 1-2 sentences)

Return ONLY this JSON structure with no additional text:
{{
  "title": "topic name",
  "description": "introduction text",
  "subtopics": [
    {{"name": "subtopic 1 name", "explanation": "subtopic 1 explanation"}},
    {{"name": "subtopic 2 name", "explanation": "subtopic 2 explanation"}},
    {{"name": "subtopic 3 name", "explanation": "subtopic 3 explanation"}},
    {{"name": "subtopic 4 name", "explanation": "subtopic 4 explanation"}},
    {{"name": "subtopic 5 name", "explanation": "subtopic 5 explanation"}}
  ]
}}"""
        
        ai_response = await generate_ai_content(prompt)
        
        # Parse AI response with improved extraction
        topic_data = extract_json_from_response(ai_response)
        
        if not topic_data:
            # Fallback if AI doesn't return proper JSON
            logging.warning(f"Failed to parse AI response as JSON: {ai_response[:100]}")
            topic_data = {
                "title": search.query,
                "description": f"An overview of {search.query} concepts and applications in modern technology.",
                "subtopics": [
                    {"name": "Fundamentals", "explanation": "Core concepts and basic principles"},
                    {"name": "Tools & Technologies", "explanation": "Common tools and frameworks used"},
                    {"name": "Best Practices", "explanation": "Industry standards and recommended approaches"},
                    {"name": "Real-world Applications", "explanation": "Practical use cases and implementations"},
                    {"name": "Advanced Topics", "explanation": "Complex concepts and emerging trends"}
                ]
            }
        
        topic_id = str(uuid.uuid4())
        topic_doc = {
            "id": topic_id,
            "title": topic_data.get("title", search.query),
            "description": topic_data.get("description", ""),
            "subtopics": topic_data.get("subtopics", [])[:5],  # Ensure max 5 subtopics
            "completed": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        await db.topics.insert_one(topic_doc)
        
        return TopicResponse(**topic_doc)
    except Exception as e:
        logging.error(f"Topic search error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/topics/{topic_id}")
async def get_topic(topic_id: str):
    """Get topic by ID"""
    topic = await db.topics.find_one({"id": topic_id}, {"_id": 0})
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    return TopicResponse(**topic)

@api_router.post("/topics/{topic_id}/complete")
async def mark_complete(topic_id: str):
    """Mark topic as completed"""
    result = await db.topics.update_one(
        {"id": topic_id},
        {"$set": {"completed": True}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Topic not found")
    return {"message": "Topic marked as completed"}

@api_router.get("/topics/{topic_id}/quiz")
async def generate_quiz(topic_id: str):
    """Generate quiz for a topic using AI"""
    try:
        topic = await db.topics.find_one({"id": topic_id}, {"_id": 0})
        if not topic:
            raise HTTPException(status_code=404, detail="Topic not found")
        
        # Check if quiz already exists
        existing_quiz = await db.quizzes.find_one({"topic_id": topic_id}, {"_id": 0})
        if existing_quiz:
            return QuizResponse(**existing_quiz)
        
        # Generate quiz using AI
        prompt = f"""Create EXACTLY 5 multiple choice questions about '{topic['title']}'.

Return ONLY a valid JSON response with no additional text:
{{
  "questions": [
    {{
      "question": "First question text",
      "options": ["option A", "option B", "option C", "option D"],
      "correct_answer": 0
    }},
    {{
      "question": "Second question text",
      "options": ["option A", "option B", "option C", "option D"],
      "correct_answer": 1
    }},
    {{
      "question": "Third question text",
      "options": ["option A", "option B", "option C", "option D"],
      "correct_answer": 2
    }},
    {{
      "question": "Fourth question text",
      "options": ["option A", "option B", "option C", "option D"],
      "correct_answer": 0
    }},
    {{
      "question": "Fifth question text",
      "options": ["option A", "option B", "option C", "option D"],
      "correct_answer": 3
    }}
  ]
}}

Each question must have:
- A clear, specific question about {topic['title']}
- Exactly 4 options
- The correct_answer as an index from 0-3"""
        
        ai_response = await generate_ai_content(prompt)
        
        # Parse AI response with improved extraction
        quiz_data = extract_json_from_response(ai_response)
        
        if quiz_data and "questions" in quiz_data:
            questions = quiz_data["questions"][:5]  # Ensure max 5 questions
        else:
            # Fallback questions if parsing fails
            logging.warning(f"Failed to parse quiz AI response: {ai_response[:100]}")
            questions = [
                {
                    "question": f"What is a key concept in {topic['title']}?",
                    "options": ["Concept A", "Concept B", "Concept C", "Concept D"],
                    "correct_answer": 0
                },
                {
                    "question": f"Which tool is commonly used with {topic['title']}?",
                    "options": ["Tool A", "Tool B", "Tool C", "Tool D"],
                    "correct_answer": 1
                },
                {
                    "question": f"What is a best practice in {topic['title']}?",
                    "options": ["Practice A", "Practice B", "Practice C", "Practice D"],
                    "correct_answer": 2
                },
                {
                    "question": f"How is {topic['title']} applied in real projects?",
                    "options": ["Application A", "Application B", "Application C", "Application D"],
                    "correct_answer": 0
                },
                {
                    "question": f"What is an advanced topic in {topic['title']}?",
                    "options": ["Advanced A", "Advanced B", "Advanced C", "Advanced D"],
                    "correct_answer": 3
                }
            ]
        
        # Ensure exactly 5 questions
        while len(questions) < 5:
            questions.append({
                "question": f"Additional question about {topic['title']}",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correct_answer": 0
            })
        
        quiz_doc = {
            "topic_id": topic_id,
            "questions": questions[:5],
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        await db.quizzes.insert_one(quiz_doc)
        
        return QuizResponse(**quiz_doc)
    except Exception as e:
        logging.error(f"Quiz generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/quiz/submit")
async def submit_quiz(submission: QuizSubmit):
    """Submit quiz answers and get score"""
    try:
        quiz = await db.quizzes.find_one({"topic_id": submission.topic_id}, {"_id": 0})
        if not quiz:
            raise HTTPException(status_code=404, detail="Quiz not found")
        
        correct = 0
        results = []
        for i, user_answer in enumerate(submission.answers):
            if i < len(quiz["questions"]):
                is_correct = user_answer == quiz["questions"][i]["correct_answer"]
                if is_correct:
                    correct += 1
                results.append({
                    "question": quiz["questions"][i]["question"],
                    "user_answer": user_answer,
                    "correct_answer": quiz["questions"][i]["correct_answer"],
                    "is_correct": is_correct
                })
        
        score = (correct / len(quiz["questions"])) * 100 if quiz["questions"] else 0
        
        # Save score
        score_doc = {
            "id": str(uuid.uuid4()),
            "topic_id": submission.topic_id,
            "score": score,
            "correct": correct,
            "total": len(quiz["questions"]),
            "results": results,
            "submitted_at": datetime.now(timezone.utc).isoformat()
        }
        await db.scores.insert_one(score_doc)
        
        return {"score": score, "correct": correct, "total": len(quiz["questions"]), "results": results}
    except Exception as e:
        logging.error(f"Quiz submission error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/blogs")
async def get_blogs(skip: int = 0, limit: int = 20, tag: Optional[str] = None):
    """Get all blogs with optional tag filter from Supabase"""
    try:
        query = supabase.table("blogs").select("*").order("created_at", desc=True).range(skip, skip + limit - 1)
        
        if tag:
            query = query.contains("tags", [tag])
        
        response = query.execute()
        return response.data
    except Exception as e:
        logging.error(f"Get blogs error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/blogs")
async def create_blog(blog: BlogCreate):
    """Create a new blog post in Supabase"""
    try:
        blog_data = {
            "title": blog.title,
            "content": blog.content,
            "author_name": blog.author_name,
            "tags": blog.tags
        }
        
        response = supabase.table("blogs").insert(blog_data).execute()
        return response.data[0]
    except Exception as e:
        logging.error(f"Create blog error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/blogs/{blog_id}/like")
async def like_blog(blog_id: str):
    """Like a blog post in Supabase"""
    try:
        # Get current blog
        blog_response = supabase.table("blogs").select("likes").eq("id", blog_id).execute()
        
        if not blog_response.data:
            raise HTTPException(status_code=404, detail="Blog not found")
        
        current_likes = blog_response.data[0].get("likes", 0)
        new_likes = current_likes + 1
        
        # Update likes
        response = supabase.table("blogs").update({"likes": new_likes}).eq("id", blog_id).execute()
        
        return {"likes": new_likes}
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Like blog error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/blogs/{blog_id}/comment")
async def add_comment(blog_id: str, comment: CommentCreate):
    """Add comment to a blog post in Supabase"""
    try:
        comment_data = {
            "blog_id": blog_id,
            "author_name": comment.author_name,
            "content": comment.content
        }
        
        response = supabase.table("blog_comments").insert(comment_data).execute()
        return response.data[0]
    except Exception as e:
        logging.error(f"Add comment error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/events")
async def get_events(city: Optional[str] = None):
    """Get all events with optional city filter from Supabase"""
    try:
        query = supabase.table("events").select("*").order("date", desc=False)
        
        if city:
            query = query.ilike("city", f"%{city}%")
        
        response = query.execute()
        return response.data
    except Exception as e:
        logging.error(f"Get events error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/events")
async def create_event(event: EventCreate):
    """Create a new event in Supabase"""
    try:
        event_data = {
            "title": event.title,
            "date": event.date,
            "city": event.city,
            "venue": event.venue,
            "description": event.description,
            "registration_link": event.registration_link
        }
        
        response = supabase.table("events").insert(event_data).execute()
        return response.data[0]
    except Exception as e:
        logging.error(f"Create event error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/projects")
async def get_projects(skip: int = 0, limit: int = 20, tech: Optional[str] = None):
    """Get all projects with optional tech stack filter from Supabase"""
    try:
        query = supabase.table("projects").select("*").order("created_at", desc=True).range(skip, skip + limit - 1)
        
        if tech:
            query = query.contains("tech_stack", [tech])
        
        response = query.execute()
        return response.data
    except Exception as e:
        logging.error(f"Get projects error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/projects/{project_id}")
async def get_project(project_id: str):
    """Get project by ID and increment views"""
    try:
        # Get project
        project_response = supabase.table("projects").select("*").eq("id", project_id).execute()
        
        if not project_response.data:
            raise HTTPException(status_code=404, detail="Project not found")
        
        project = project_response.data[0]
        
        # Increment views
        current_views = project.get("views", 0)
        supabase.table("projects").update({"views": current_views + 1}).eq("id", project_id).execute()
        
        project["views"] = current_views + 1
        return project
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Get project error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/projects")
async def create_project(project: ProjectCreate):
    """Create a new project in Supabase"""
    try:
        project_data = {
            "title": project.title,
            "description": project.description,
            "github_link": project.github_link,
            "live_preview_link": project.live_preview_link,
            "tech_stack": project.tech_stack,
            "author_name": project.author_name,
            "project_type": project.project_type
        }
        
        response = supabase.table("projects").insert(project_data).execute()
        return response.data[0]
    except Exception as e:
        logging.error(f"Create project error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/projects/{project_id}/like")
async def like_project(project_id: str):
    """Like a project in Supabase"""
    try:
        # Get current project
        project_response = supabase.table("projects").select("likes").eq("id", project_id).execute()
        
        if not project_response.data:
            raise HTTPException(status_code=404, detail="Project not found")
        
        current_likes = project_response.data[0].get("likes", 0)
        new_likes = current_likes + 1
        
        # Update likes
        response = supabase.table("projects").update({"likes": new_likes}).eq("id", project_id).execute()
        
        return {"likes": new_likes}
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Like project error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/projects/{project_id}/comment")
async def add_project_comment(project_id: str, comment: CommentCreate):
    """Add comment to a project in Supabase"""
    try:
        comment_data = {
            "project_id": project_id,
            "author_name": comment.author_name,
            "content": comment.content
        }
        
        response = supabase.table("project_comments").insert(comment_data).execute()
        return response.data[0]
    except Exception as e:
        logging.error(f"Add project comment error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()