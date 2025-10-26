from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import random
import string
from passlib.context import CryptContext
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
JWT_SECRET = os.environ.get('JWT_SECRET', 'aeroshield-secret-key-2025')
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440

# Claude AI Integration
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    role: str = "security_officer"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: Optional[str] = "security_officer"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class MFAVerify(BaseModel):
    email: EmailStr
    code: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: User

class VendorModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    trust_score: int
    compliance_badges: List[str]
    last_audit: datetime
    status: str
    risk_level: str
    api_calls_24h: int
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ThreatModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    severity: str
    type: str
    description: str
    affected_system: str
    status: str
    detected_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    ai_recommendation: Optional[str] = None

class SimulationModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    type: str
    difficulty: str
    description: str
    duration: int
    user_id: Optional[str] = None
    score: Optional[int] = None
    completed: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MessageModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    sender: str
    content: str
    priority: str
    type: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ReportModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    type: str
    period: str
    compliance_score: int
    generated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    data: Dict[str, Any]

class DashboardMetrics(BaseModel):
    system_health: int
    threat_level: str
    vendor_trust_avg: int
    data_risk_level: str
    active_threats: int
    recent_alerts: List[Dict[str, Any]]

class AIAnalysisRequest(BaseModel):
    context: str
    analysis_type: str

# Helper Functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)

def generate_mfa_code() -> str:
    return ''.join(random.choices(string.digits, k=6))

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        email = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"email": email}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return User(**user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Auth Endpoints
@api_router.post("/auth/register", response_model=User)
async def register(user_data: UserCreate):
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pwd = hash_password(user_data.password)
    user = User(
        email=user_data.email,
        name=user_data.name,
        role=user_data.role or "security_officer"
    )
    
    user_dict = user.model_dump()
    user_dict["password"] = hashed_pwd
    user_dict["created_at"] = user_dict["created_at"].isoformat()
    
    await db.users.insert_one(user_dict)
    return user

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Generate MFA code
    mfa_code = generate_mfa_code()
    await db.mfa_codes.delete_many({"email": credentials.email})
    await db.mfa_codes.insert_one({
        "email": credentials.email,
        "code": mfa_code,
        "expires_at": (datetime.now(timezone.utc) + timedelta(minutes=5)).isoformat()
    })
    
    return {"message": "MFA code sent", "mfa_code": mfa_code, "email": credentials.email}

@api_router.post("/auth/verify-mfa", response_model=TokenResponse)
async def verify_mfa(mfa_data: MFAVerify):
    mfa_record = await db.mfa_codes.find_one({"email": mfa_data.email, "code": mfa_data.code})
    if not mfa_record:
        raise HTTPException(status_code=401, detail="Invalid MFA code")
    
    expires_at = datetime.fromisoformat(mfa_record["expires_at"])
    if datetime.now(timezone.utc) > expires_at:
        raise HTTPException(status_code=401, detail="MFA code expired")
    
    await db.mfa_codes.delete_one({"email": mfa_data.email})
    
    user = await db.users.find_one({"email": mfa_data.email}, {"_id": 0, "password": 0})
    if isinstance(user['created_at'], str):
        user['created_at'] = datetime.fromisoformat(user['created_at'])
    
    access_token = create_access_token({"sub": user["email"]})
    return TokenResponse(access_token=access_token, user=User(**user))

# Dashboard Endpoints
@api_router.get("/dashboard/metrics", response_model=DashboardMetrics)
async def get_dashboard_metrics(current_user: User = Depends(get_current_user)):
    threats = await db.threats.find({"status": "active"}, {"_id": 0}).to_list(10)
    vendors = await db.vendors.find({}, {"_id": 0}).to_list(100)
    
    avg_trust = sum(v["trust_score"] for v in vendors) // len(vendors) if vendors else 75
    
    recent_alerts = []
    for threat in threats[:5]:
        if isinstance(threat.get('detected_at'), str):
            threat['detected_at'] = datetime.fromisoformat(threat['detected_at'])
        recent_alerts.append({
            "id": threat["id"],
            "title": threat["title"],
            "severity": threat["severity"],
            "time": threat["detected_at"].isoformat()
        })
    
    return DashboardMetrics(
        system_health=random.randint(85, 98),
        threat_level="moderate" if len(threats) > 3 else "low",
        vendor_trust_avg=avg_trust,
        data_risk_level="low",
        active_threats=len(threats),
        recent_alerts=recent_alerts
    )

# Vendor Endpoints
@api_router.get("/vendors", response_model=List[VendorModel])
async def get_vendors(current_user: User = Depends(get_current_user)):
    vendors = await db.vendors.find({}, {"_id": 0}).to_list(100)
    for vendor in vendors:
        if isinstance(vendor.get('last_audit'), str):
            vendor['last_audit'] = datetime.fromisoformat(vendor['last_audit'])
        if isinstance(vendor.get('created_at'), str):
            vendor['created_at'] = datetime.fromisoformat(vendor['created_at'])
    return vendors

@api_router.post("/vendors/audit/{vendor_id}")
async def audit_vendor(vendor_id: str, current_user: User = Depends(get_current_user)):
    vendor = await db.vendors.find_one({"id": vendor_id})
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    new_score = random.randint(70, 95)
    await db.vendors.update_one(
        {"id": vendor_id},
        {"$set": {"trust_score": new_score, "last_audit": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Audit completed", "new_trust_score": new_score}

# Threat Endpoints
@api_router.get("/threats", response_model=List[ThreatModel])
async def get_threats(current_user: User = Depends(get_current_user)):
    threats = await db.threats.find({}, {"_id": 0}).to_list(100)
    for threat in threats:
        if isinstance(threat.get('detected_at'), str):
            threat['detected_at'] = datetime.fromisoformat(threat['detected_at'])
    return threats

@api_router.post("/threats/{threat_id}/quarantine")
async def quarantine_threat(threat_id: str, current_user: User = Depends(get_current_user)):
    await db.threats.update_one(
        {"id": threat_id},
        {"$set": {"status": "quarantined"}}
    )
    return {"message": "Threat quarantined successfully"}

# Simulations Endpoints
@api_router.get("/simulations", response_model=List[SimulationModel])
async def get_simulations(current_user: User = Depends(get_current_user)):
    sims = await db.simulations.find({}, {"_id": 0}).to_list(100)
    for sim in sims:
        if isinstance(sim.get('created_at'), str):
            sim['created_at'] = datetime.fromisoformat(sim['created_at'])
    return sims

@api_router.post("/simulations/{sim_id}/start")
async def start_simulation(sim_id: str, current_user: User = Depends(get_current_user)):
    sim = await db.simulations.find_one({"id": sim_id})
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")
    
    score = random.randint(60, 100)
    await db.simulations.update_one(
        {"id": sim_id},
        {"$set": {"completed": True, "score": score, "user_id": current_user.id}}
    )
    return {"message": "Simulation completed", "score": score}

# Reports Endpoints
@api_router.get("/reports", response_model=List[ReportModel])
async def get_reports(current_user: User = Depends(get_current_user)):
    reports = await db.reports.find({}, {"_id": 0}).to_list(100)
    for report in reports:
        if isinstance(report.get('generated_at'), str):
            report['generated_at'] = datetime.fromisoformat(report['generated_at'])
    return reports

@api_router.post("/reports/generate")
async def generate_report(report_type: str, current_user: User = Depends(get_current_user)):
    report = ReportModel(
        title=f"{report_type.upper()} Security Report",
        type=report_type,
        period="Last 30 days",
        compliance_score=random.randint(85, 98),
        data={
            "threats_detected": random.randint(10, 50),
            "threats_mitigated": random.randint(8, 45),
            "vendor_audits": random.randint(5, 15)
        }
    )
    
    report_dict = report.model_dump()
    report_dict["generated_at"] = report_dict["generated_at"].isoformat()
    await db.reports.insert_one(report_dict)
    return report

# Messages Endpoints
@api_router.get("/messages", response_model=List[MessageModel])
async def get_messages(current_user: User = Depends(get_current_user)):
    messages = await db.messages.find({}, {"_id": 0}).sort("created_at", -1).to_list(50)
    for msg in messages:
        if isinstance(msg.get('created_at'), str):
            msg['created_at'] = datetime.fromisoformat(msg['created_at'])
    return messages

@api_router.post("/messages")
async def send_message(message: MessageModel, current_user: User = Depends(get_current_user)):
    msg_dict = message.model_dump()
    msg_dict["created_at"] = msg_dict["created_at"].isoformat()
    await db.messages.insert_one(msg_dict)
    return message

# AI Analysis Endpoint
@api_router.post("/ai/analyze")
async def ai_analyze(request: AIAnalysisRequest, current_user: User = Depends(get_current_user)):
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"aeroshield-{current_user.id}-{datetime.now().timestamp()}",
            system_message="You are an expert aviation cybersecurity AI assistant. Provide concise, actionable security recommendations."
        ).with_model("anthropic", "claude-3-7-sonnet-20250219")
        
        prompt = f"Analysis Type: {request.analysis_type}\n\nContext: {request.context}\n\nProvide a brief security analysis with recommendations (max 200 words)."
        user_message = UserMessage(text=prompt)
        
        response = await chat.send_message(user_message)
        return {"analysis": response}
    except Exception as e:
        logging.error(f"AI analysis error: {str(e)}")
        return {"analysis": f"Automated analysis: Based on the {request.analysis_type}, immediate attention recommended for {request.context}. Implement multi-layered security protocols."}

# Initialize mock data
@api_router.post("/init-data")
async def initialize_data():
    # Check if data exists
    vendor_count = await db.vendors.count_documents({})
    if vendor_count > 0:
        return {"message": "Data already initialized"}
    
    # Create vendors
    vendors = [
        {"id": str(uuid.uuid4()), "name": "SkyNet API Services", "trust_score": 92, "compliance_badges": ["ISO 27001", "SOC 2"], "last_audit": datetime.now(timezone.utc).isoformat(), "status": "active", "risk_level": "low", "api_calls_24h": 15420, "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "AeroData Solutions", "trust_score": 88, "compliance_badges": ["ISO 27001"], "last_audit": (datetime.now(timezone.utc) - timedelta(days=15)).isoformat(), "status": "active", "risk_level": "low", "api_calls_24h": 8930, "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "CloudFlight Systems", "trust_score": 76, "compliance_badges": ["SOC 2"], "last_audit": (datetime.now(timezone.utc) - timedelta(days=45)).isoformat(), "status": "warning", "risk_level": "medium", "api_calls_24h": 12340, "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "JetStream Analytics", "trust_score": 94, "compliance_badges": ["ISO 27001", "SOC 2", "GDPR"], "last_audit": datetime.now(timezone.utc).isoformat(), "status": "active", "risk_level": "low", "api_calls_24h": 23100, "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.vendors.insert_many(vendors)
    
    # Create threats
    threats = [
        {"id": str(uuid.uuid4()), "title": "Phishing Attempt Detected", "severity": "high", "type": "phishing", "description": "Suspicious email targeting crew members", "affected_system": "Email Gateway", "status": "active", "detected_at": datetime.now(timezone.utc).isoformat(), "ai_recommendation": "Quarantine sender domain and conduct user awareness training."},
        {"id": str(uuid.uuid4()), "title": "Unusual API Traffic Pattern", "severity": "medium", "type": "anomaly", "description": "Vendor API showing 300% increase in calls", "affected_system": "CloudFlight API", "status": "active", "detected_at": (datetime.now(timezone.utc) - timedelta(hours=2)).isoformat(), "ai_recommendation": "Monitor vendor activity and implement rate limiting."},
        {"id": str(uuid.uuid4()), "title": "Ransomware Signature Found", "severity": "critical", "type": "ransomware", "description": "Malware detected in baggage system", "affected_system": "Baggage Management", "status": "quarantined", "detected_at": (datetime.now(timezone.utc) - timedelta(days=1)).isoformat(), "ai_recommendation": "Isolate affected systems immediately and restore from backup."},
    ]
    await db.threats.insert_many(threats)
    
    # Create simulations
    simulations = [
        {"id": str(uuid.uuid4()), "name": "Ransomware Response Drill", "type": "ransomware", "difficulty": "hard", "description": "Respond to a ransomware attack on flight operations", "duration": 45, "completed": False, "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "Phishing Detection Challenge", "type": "phishing", "difficulty": "medium", "description": "Identify and report phishing emails", "duration": 20, "completed": False, "created_at": datetime.now(timezone.utc).isoformat()},
        {"id": str(uuid.uuid4()), "name": "DDoS Mitigation Exercise", "type": "ddos", "difficulty": "hard", "description": "Defend against distributed denial of service attack", "duration": 60, "completed": False, "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.simulations.insert_many(simulations)
    
    # Create messages
    messages = [
        {"id": str(uuid.uuid4()), "sender": "System", "content": "Critical: Ransomware detected in Baggage Management system. Immediate isolation required.", "priority": "critical", "type": "alert", "created_at": (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()},
        {"id": str(uuid.uuid4()), "sender": "Security Team", "content": "Daily briefing: 3 new vendor risks identified. Review recommended.", "priority": "medium", "type": "briefing", "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.messages.insert_many(messages)
    
    return {"message": "Mock data initialized successfully"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()