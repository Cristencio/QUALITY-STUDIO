from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form, Request, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import shutil
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'secret')
JWT_ALGORITHM = "HS256"

# Security
security = HTTPBearer()

# Create uploads directory
UPLOADS_DIR = ROOT_DIR / 'uploads'
BEATS_DIR = UPLOADS_DIR / 'beats'
PREVIEWS_DIR = UPLOADS_DIR / 'previews'
GALLERY_DIR = UPLOADS_DIR / 'gallery'

for directory in [BEATS_DIR, PREVIEWS_DIR, GALLERY_DIR]:
    directory.mkdir(parents=True, exist_ok=True)

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str = "cliente"  # cliente, produtor, admin

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str
    role: str
    created_at: str

class TokenResponse(BaseModel):
    token: str
    user: UserResponse

class BeatCreate(BaseModel):
    titulo: str
    genero: str
    bpm: int
    preco: float
    descricao: Optional[str] = None

class BeatResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    titulo: str
    genero: str
    bpm: int
    preco: float
    descricao: Optional[str] = None
    preview_url: Optional[str] = None
    beat_url: Optional[str] = None
    disponivel: bool
    created_at: str
    produtor_id: str

class CompraResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    usuario_id: str
    beat_id: str
    valor: float
    status: str
    created_at: str
    beat: Optional[dict] = None

class GaleriaCreate(BaseModel):
    titulo: str
    tipo: str = "imagem"

class GaleriaResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    titulo: str
    arquivo_url: str
    tipo: str
    created_at: str

class CheckoutRequest(BaseModel):
    beat_id: str
    origin_url: str

class PaymentStatusResponse(BaseModel):
    status: str
    payment_status: str
    compra_id: Optional[str] = None

class ContatoCreate(BaseModel):
    nome: str
    email: EmailStr
    mensagem: str

class RelatorioResponse(BaseModel):
    total_vendas: int
    receita_total: float
    total_usuarios: int
    beats_disponiveis: int

# ============ AUTH HELPERS ============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except:
        raise HTTPException(status_code=401, detail="Token inválido ou expirado")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = decode_token(credentials.credentials)
        user = await db.usuarios.find_one({"id": payload["user_id"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="Usuário não encontrado")
        return user
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Token inválido")

async def get_produtor(user: dict = Depends(get_current_user)):
    if user["role"] not in ["produtor", "admin"]:
        raise HTTPException(status_code=403, detail="Acesso negado")
    return user

async def get_admin(user: dict = Depends(get_current_user)):
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Acesso negado")
    return user

# ============ AUTH ROUTES ============

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    # Check if user exists
    existing = await db.usuarios.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email já cadastrado")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "password": hash_password(user_data.password),
        "name": user_data.name,
        "role": user_data.role,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.usuarios.insert_one(user_doc)
    token = create_token(user_id, user_data.email, user_data.role)
    
    user_response = UserResponse(
        id=user_id,
        email=user_data.email,
        name=user_data.name,
        role=user_data.role,
        created_at=user_doc["created_at"]
    )
    
    return TokenResponse(token=token, user=user_response)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.usuarios.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Credenciais inválidas")
    
    token = create_token(user["id"], user["email"], user["role"])
    
    user_response = UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        role=user["role"],
        created_at=user["created_at"]
    )
    
    return TokenResponse(token=token, user=user_response)

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(user: dict = Depends(get_current_user)):
    return UserResponse(**user)

# ============ BEATS ROUTES ============

@api_router.get("/beats", response_model=List[BeatResponse])
async def get_beats(genero: Optional[str] = None, disponivel: bool = True):
    query = {"disponivel": disponivel}
    if genero:
        query["genero"] = genero
    
    beats = await db.beats.find(query, {"_id": 0}).to_list(1000)
    return beats

@api_router.get("/beats/{beat_id}", response_model=BeatResponse)
async def get_beat(beat_id: str):
    beat = await db.beats.find_one({"id": beat_id}, {"_id": 0})
    if not beat:
        raise HTTPException(status_code=404, detail="Beat não encontrado")
    return beat

@api_router.post("/beats", response_model=BeatResponse)
async def create_beat(
    titulo: str = Form(...),
    genero: str = Form(...),
    bpm: int = Form(...),
    preco: float = Form(...),
    descricao: Optional[str] = Form(None),
    preview: UploadFile = File(...),
    beat_file: UploadFile = File(...),
    user: dict = Depends(get_produtor)
):
    beat_id = str(uuid.uuid4())
    
    # Save preview
    preview_filename = f"{beat_id}_preview{Path(preview.filename).suffix}"
    preview_path = PREVIEWS_DIR / preview_filename
    with open(preview_path, "wb") as buffer:
        shutil.copyfileobj(preview.file, buffer)
    
    # Save beat file
    beat_filename = f"{beat_id}_full{Path(beat_file.filename).suffix}"
    beat_path = BEATS_DIR / beat_filename
    with open(beat_path, "wb") as buffer:
        shutil.copyfileobj(beat_file.file, buffer)
    
    beat_doc = {
        "id": beat_id,
        "titulo": titulo,
        "genero": genero,
        "bpm": bpm,
        "preco": preco,
        "descricao": descricao,
        "preview_url": f"/api/files/previews/{preview_filename}",
        "beat_url": f"/api/files/beats/{beat_filename}",
        "disponivel": True,
        "produtor_id": user["id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.beats.insert_one(beat_doc)
    return BeatResponse(**beat_doc)

@api_router.put("/beats/{beat_id}", response_model=BeatResponse)
async def update_beat(
    beat_id: str,
    titulo: Optional[str] = Form(None),
    genero: Optional[str] = Form(None),
    bpm: Optional[int] = Form(None),
    preco: Optional[float] = Form(None),
    descricao: Optional[str] = Form(None),
    disponivel: Optional[bool] = Form(None),
    user: dict = Depends(get_produtor)
):
    beat = await db.beats.find_one({"id": beat_id}, {"_id": 0})
    if not beat:
        raise HTTPException(status_code=404, detail="Beat não encontrado")
    
    update_data = {}
    if titulo: update_data["titulo"] = titulo
    if genero: update_data["genero"] = genero
    if bpm: update_data["bpm"] = bpm
    if preco: update_data["preco"] = preco
    if descricao: update_data["descricao"] = descricao
    if disponivel is not None: update_data["disponivel"] = disponivel
    
    await db.beats.update_one({"id": beat_id}, {"$set": update_data})
    
    updated_beat = await db.beats.find_one({"id": beat_id}, {"_id": 0})
    return BeatResponse(**updated_beat)

@api_router.delete("/beats/{beat_id}")
async def delete_beat(beat_id: str, user: dict = Depends(get_produtor)):
    # Soft delete - just mark as unavailable
    await db.beats.update_one({"id": beat_id}, {"$set": {"disponivel": False}})
    return {"message": "Beat desativado com sucesso"}

# ============ FILE SERVING ============

@api_router.get("/files/previews/{filename}")
async def get_preview(filename: str):
    file_path = PREVIEWS_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Arquivo não encontrado")
    return FileResponse(file_path)

@api_router.get("/files/beats/{filename}")
async def get_beat_file(filename: str, user: dict = Depends(get_current_user)):
    # Extract beat_id from filename
    beat_id = filename.split("_")[0]
    
    # Check if user purchased this beat
    compra = await db.compras.find_one({
        "usuario_id": user["id"],
        "beat_id": beat_id,
        "status": "completed"
    }, {"_id": 0})
    
    if not compra:
        raise HTTPException(status_code=403, detail="Você precisa comprar este beat para fazer download")
    
    file_path = BEATS_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Arquivo não encontrado")
    
    return FileResponse(file_path, filename=filename)

@api_router.get("/files/gallery/{filename}")
async def get_gallery_file(filename: str):
    file_path = GALLERY_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Arquivo não encontrado")
    return FileResponse(file_path)

# ============ PAYMENT ROUTES ============

@api_router.post("/checkout/session", response_model=CheckoutSessionResponse)
async def create_checkout_session(
    request: CheckoutRequest,
    user: dict = Depends(get_current_user)
):
    # Get beat
    beat = await db.beats.find_one({"id": request.beat_id}, {"_id": 0})
    if not beat or not beat.get("disponivel"):
        raise HTTPException(status_code=404, detail="Beat não disponível")
    
    # Initialize Stripe
    stripe_api_key = os.environ.get('STRIPE_API_KEY')
    webhook_url = f"{request.origin_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url=webhook_url)
    
    # Create checkout session
    success_url = f"{request.origin_url}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{request.origin_url}/catalog"
    
    checkout_request = CheckoutSessionRequest(
        amount=beat["preco"],
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "beat_id": beat["id"],
            "usuario_id": user["id"],
            "beat_titulo": beat["titulo"]
        }
    )
    
    session = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Create payment transaction
    transaction_id = str(uuid.uuid4())
    transaction_doc = {
        "id": transaction_id,
        "session_id": session.session_id,
        "usuario_id": user["id"],
        "beat_id": beat["id"],
        "amount": beat["preco"],
        "currency": "usd",
        "payment_status": "pending",
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.payment_transactions.insert_one(transaction_doc)
    
    return session

@api_router.get("/checkout/status/{session_id}", response_model=PaymentStatusResponse)
async def check_payment_status(
    session_id: str,
    user: dict = Depends(get_current_user)
):
    # Check if already processed
    transaction = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transação não encontrada")
    
    # If already completed, return status
    if transaction["payment_status"] == "paid":
        compra = await db.compras.find_one({"session_id": session_id}, {"_id": 0})
        return PaymentStatusResponse(
            status="completed",
            payment_status="paid",
            compra_id=compra["id"] if compra else None
        )
    
    # Check with Stripe
    stripe_api_key = os.environ.get('STRIPE_API_KEY')
    webhook_url = f"{os.environ.get('REACT_APP_BACKEND_URL', 'http://localhost:8001')}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url=webhook_url)
    
    try:
        checkout_status = await stripe_checkout.get_checkout_status(session_id)
        
        # Update transaction
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {
                "payment_status": checkout_status.payment_status,
                "status": checkout_status.status
            }}
        )
        
        # If paid and not yet created compra, create it
        if checkout_status.payment_status == "paid":
            existing_compra = await db.compras.find_one({"session_id": session_id}, {"_id": 0})
            
            if not existing_compra:
                compra_id = str(uuid.uuid4())
                compra_doc = {
                    "id": compra_id,
                    "session_id": session_id,
                    "usuario_id": transaction["usuario_id"],
                    "beat_id": transaction["beat_id"],
                    "valor": checkout_status.amount_total / 100,  # Convert cents to dollars
                    "status": "completed",
                    "created_at": datetime.now(timezone.utc).isoformat()
                }
                
                await db.compras.insert_one(compra_doc)
                
                return PaymentStatusResponse(
                    status="completed",
                    payment_status="paid",
                    compra_id=compra_id
                )
        
        return PaymentStatusResponse(
            status=checkout_status.status,
            payment_status=checkout_status.payment_status,
            compra_id=None
        )
    except Exception as e:
        logging.error(f"Error checking payment status: {e}")
        raise HTTPException(status_code=500, detail="Erro ao verificar status do pagamento")

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request, stripe_signature: str = Header(None, alias="Stripe-Signature")):
    body = await request.body()
    
    stripe_api_key = os.environ.get('STRIPE_API_KEY')
    webhook_url = str(request.base_url) + "api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url=webhook_url)
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, stripe_signature)
        
        if webhook_response.payment_status == "paid":
            # Update transaction
            await db.payment_transactions.update_one(
                {"session_id": webhook_response.session_id},
                {"$set": {
                    "payment_status": "paid",
                    "status": "completed"
                }}
            )
            
            # Create compra if not exists
            transaction = await db.payment_transactions.find_one(
                {"session_id": webhook_response.session_id},
                {"_id": 0}
            )
            
            if transaction:
                existing_compra = await db.compras.find_one(
                    {"session_id": webhook_response.session_id},
                    {"_id": 0}
                )
                
                if not existing_compra:
                    compra_id = str(uuid.uuid4())
                    compra_doc = {
                        "id": compra_id,
                        "session_id": webhook_response.session_id,
                        "usuario_id": transaction["usuario_id"],
                        "beat_id": transaction["beat_id"],
                        "valor": transaction["amount"],
                        "status": "completed",
                        "created_at": datetime.now(timezone.utc).isoformat()
                    }
                    
                    await db.compras.insert_one(compra_doc)
        
        return {"status": "success"}
    except Exception as e:
        logging.error(f"Webhook error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

# ============ COMPRAS ROUTES ============

@api_router.get("/compras", response_model=List[CompraResponse])
async def get_compras(user: dict = Depends(get_current_user)):
    compras = await db.compras.find({"usuario_id": user["id"]}, {"_id": 0}).to_list(1000)
    
    # Enrich with beat data
    for compra in compras:
        beat = await db.beats.find_one({"id": compra["beat_id"]}, {"_id": 0})
        if beat:
            compra["beat"] = beat
    
    return compras

# ============ GALLERY ROUTES ============

@api_router.get("/gallery", response_model=List[GaleriaResponse])
async def get_gallery():
    items = await db.galeria.find({}, {"_id": 0}).to_list(1000)
    return items

@api_router.post("/gallery", response_model=GaleriaResponse)
async def create_gallery_item(
    titulo: str = Form(...),
    tipo: str = Form("imagem"),
    arquivo: UploadFile = File(...),
    user: dict = Depends(get_produtor)
):
    item_id = str(uuid.uuid4())
    
    # Save file
    filename = f"{item_id}{Path(arquivo.filename).suffix}"
    file_path = GALLERY_DIR / filename
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(arquivo.file, buffer)
    
    item_doc = {
        "id": item_id,
        "titulo": titulo,
        "arquivo_url": f"/api/files/gallery/{filename}",
        "tipo": tipo,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.galeria.insert_one(item_doc)
    return GaleriaResponse(**item_doc)

@api_router.delete("/gallery/{item_id}")
async def delete_gallery_item(item_id: str, user: dict = Depends(get_produtor)):
    item = await db.galeria.find_one({"id": item_id}, {"_id": 0})
    if not item:
        raise HTTPException(status_code=404, detail="Item não encontrado")
    
    # Delete file
    filename = item["arquivo_url"].split("/")[-1]
    file_path = GALLERY_DIR / filename
    if file_path.exists():
        file_path.unlink()
    
    await db.galeria.delete_one({"id": item_id})
    return {"message": "Item removido com sucesso"}

# ============ ADMIN ROUTES ============

@api_router.get("/admin/users", response_model=List[UserResponse])
async def get_users(user: dict = Depends(get_admin)):
    users = await db.usuarios.find({}, {"_id": 0, "password": 0}).to_list(1000)
    return users

@api_router.delete("/admin/users/{user_id}")
async def delete_user(user_id: str, user: dict = Depends(get_admin)):
    await db.usuarios.delete_one({"id": user_id})
    return {"message": "Usuário removido com sucesso"}

@api_router.get("/admin/relatorio", response_model=RelatorioResponse)
async def get_relatorio(user: dict = Depends(get_admin)):
    total_vendas = await db.compras.count_documents({"status": "completed"})
    
    pipeline = [
        {"$match": {"status": "completed"}},
        {"$group": {"_id": None, "total": {"$sum": "$valor"}}}
    ]
    receita_result = await db.compras.aggregate(pipeline).to_list(1)
    receita_total = receita_result[0]["total"] if receita_result else 0.0
    
    total_usuarios = await db.usuarios.count_documents({})
    beats_disponiveis = await db.beats.count_documents({"disponivel": True})
    
    return RelatorioResponse(
        total_vendas=total_vendas,
        receita_total=receita_total,
        total_usuarios=total_usuarios,
        beats_disponiveis=beats_disponiveis
    )

# ============ CONTACT ROUTE ============

@api_router.post("/contato")
async def create_contato(contato: ContatoCreate):
    contato_id = str(uuid.uuid4())
    contato_doc = {
        "id": contato_id,
        "nome": contato.nome,
        "email": contato.email,
        "mensagem": contato.mensagem,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.mensagens.insert_one(contato_doc)
    return {"message": "Mensagem enviada com sucesso"}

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