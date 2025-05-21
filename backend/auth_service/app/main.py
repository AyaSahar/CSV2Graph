from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from werkzeug.security import generate_password_hash, check_password_hash
import json, os
import uvicorn
app = FastAPI()
USERS_FILE = 'users.json'
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

# Simple user models
class UserCreate(BaseModel):
    username: str
    password: str

class LoginData(BaseModel):
    username: str
    password: str

class ChangePassword(BaseModel):
    current_password: str
    new_password: str

# File operations
def load_users():
    if not os.path.exists(USERS_FILE):
        return {}
    with open(USERS_FILE, 'r') as f:
        return json.load(f)

def save_users(users):
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f)

# Auth helpers
def get_current_user(token: str = Depends(oauth2_scheme)):
    users = load_users()
    if token not in users:
        raise HTTPException(status_code=401, detail="Invalid token")
    return token

# Routes
@app.post("/register")
def register(user: UserCreate):
    users = load_users()
    if user.username in users:
        raise HTTPException(status_code=400, detail="Username exists")
    
    users[user.username] = {"password": generate_password_hash(user.password)}
    save_users(users)
    return {"message": "Registered!"}

@app.post("/login")
def login(data: LoginData):
    users = load_users()
    user = users.get(data.username)
    
    if not user or not check_password_hash(user["password"], data.password):
        raise HTTPException(status_code=401, detail="Bad credentials")
    
    return {"access_token": data.username, "token_type": "bearer"}

@app.post("/change_password")
def change_password(data: ChangePassword, username: str = Depends(get_current_user)):
    users = load_users
if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8003)
