from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr
from typing import Optional, List
import joblib
import pandas as pd
import json
import os
from datetime import datetime, timedelta
from jose import JWTError, jwt
import bcrypt

# Auth Configuration
SECRET_KEY = "your-secret-key-for-jwt" # In production, use env variable
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

app = FastAPI()

# Allow both localhost and 127.0.0.1
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Load model and unique values
MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "model.joblib")
UNIQUE_VALUES_PATH = os.path.join(os.path.dirname(__file__), "..", "unique_values.json")
USERS_PATH = os.path.join(os.path.dirname(__file__), "..", "users.json")

try:
    model = joblib.load(MODEL_PATH)
    with open(UNIQUE_VALUES_PATH, "r") as f:
        unique_values = json.load(f)
except Exception as e:
    print(f"Error loading model or unique values: {e}")
    model = None
    unique_values = {}

# User Models
class User(BaseModel):
    username: str
    email: EmailStr
    disabled: Optional[bool] = None

class UserInDB(User):
    hashed_password: str

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# Prediction Model
class PredictionInput(BaseModel):
    Make: str
    VehicleCategory: str
    VehiclePrice: str
    AgeOfVehicle: str
    BasePolicy: str
    PolicyType: str
    Deductible: int
    Age: int
    Sex: str
    MaritalStatus: str
    AgeOfPolicyHolder: str
    DriverRating: int
    AccidentArea: str
    Fault: str
    DayOfWeek: str
    Month: str
    DayOfWeekClaimed: str
    MonthClaimed: str
    WeekOfMonth: int
    WeekOfMonthClaimed: int
    PoliceReportFiled: str
    WitnessPresent: str
    AgentType: str
    PastNumberOfClaims: str
    NumberOfSuppliments: str
    AddressChange_Claim: str
    Days_Policy_Accident: str
    Days_Policy_Claim: str

# Helper Functions
def load_users():
    if os.path.exists(USERS_PATH):
        with open(USERS_PATH, "r") as f:
            return json.load(f)
    return {}

def save_users(users):
    with open(USERS_PATH, "w") as f:
        json.dump(users, f)

def verify_password(plain_password: str, hashed_password: str):
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

def get_password_hash(password: str):
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

def get_user(users_db, username: str):
    if username in users_db:
        return UserInDB(**users_db[username])
    return None

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = TokenData(username=username)
    except JWTError:
        raise credentials_exception
    users_db = load_users()
    user = get_user(users_db, username=token_data.username)
    if user is None:
        raise credentials_exception
    return user

# Routes
@app.get("/")
async def root():
    return {"message": "Vehicle Fraud Detection API"}

@app.get("/unique-values")
async def get_unique_values():
    return unique_values

@app.post("/signup", response_model=User)
async def signup(user: UserCreate):
    users_db = load_users()
    if user.username in users_db:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    hashed_password = get_password_hash(user.password)
    user_in_db = UserInDB(
        username=user.username,
        email=user.email,
        hashed_password=hashed_password
    )
    users_db[user.username] = user_in_db.dict()
    save_users(users_db)
    return user

@app.post("/token", response_model=Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    users_db = load_users()
    user = get_user(users_db, form_data.username)
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me", response_model=User)
async def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user

@app.post("/predict")
async def predict(input_data: PredictionInput, current_user: User = Depends(get_current_user)):
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    try:
        # Convert input to DataFrame
        data_dict = input_data.dict()
        df = pd.DataFrame([data_dict])
        
        # Ensure column order matches training
        feature_order = [
            'Make','VehicleCategory','VehiclePrice','AgeOfVehicle','BasePolicy',
            'PolicyType','Deductible','Age','Sex','MaritalStatus','AgeOfPolicyHolder',
            'DriverRating','AccidentArea','Fault','DayOfWeek','Month','DayOfWeekClaimed',
            'MonthClaimed','WeekOfMonth','WeekOfMonthClaimed','PoliceReportFiled',
            'WitnessPresent','AgentType','PastNumberOfClaims','NumberOfSuppliments',
            'AddressChange_Claim','Days_Policy_Accident','Days_Policy_Claim'
        ]
        df = df[feature_order]
        
        # Predict
        prediction = model.predict(df)
        probability = model.predict_proba(df)[:, 1].tolist()[0]
        
        return {
            "fraud_found": int(prediction[0]),
            "probability": probability
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
