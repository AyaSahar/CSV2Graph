from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from .models import User, Token
from .utils import verify_password

# Initialize FastAPI app
app = FastAPI()

# Simple in-memory storage
USERS = {}
SECRET_KEY = "your-secret-key"

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# Authentication functions
def get_user(username: str):
    return USERS.get(username)

def authenticate_user(username: str, password: str):
    user = get_user(username)
    if not user:
        return False
    if not verify_password(password, user["password"]):
        return False
    return user

# Routes
@app.post("/register")
async def register(user: User):
    if user.username in USERS:
        raise HTTPException(status_code=400, detail="Username already exists")
    USERS[user.username] = {"password": user.password}
    return {"message": "User registered successfully"}

@app.post("/token")
async def login(user: User):
    user = authenticate_user(user.username, user.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return {"access_token": user["username"], "token_type": "bearer"}

@app.get("/protected")
async def protected_route(token: str = Depends(oauth2_scheme)):
    if token not in USERS:
        raise HTTPException(status_code=401, detail="Invalid token")
    return {"message": f"Hello {token}, you are authenticated"}