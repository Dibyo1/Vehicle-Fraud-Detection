import pandas as pd
import joblib
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

# Load data
data = pd.read_csv("fraud_oracle.csv", usecols=[
    'Make','VehicleCategory','VehiclePrice','AgeOfVehicle','BasePolicy',
    'PolicyType','Deductible','Age','Sex','MaritalStatus','AgeOfPolicyHolder',
    'DriverRating','AccidentArea','Fault','DayOfWeek','Month','DayOfWeekClaimed',
    'MonthClaimed','WeekOfMonth','WeekOfMonthClaimed','PoliceReportFiled',
    'WitnessPresent','AgentType','PastNumberOfClaims','NumberOfSuppliments',
    'AddressChange_Claim','Days_Policy_Accident','Days_Policy_Claim','FraudFound_P'
])

x = data.drop(columns='FraudFound_P')
y = data["FraudFound_P"]

# Preprocessing
preprocessing = ColumnTransformer([
    ("One-Hot", OneHotEncoder(sparse_output=False, drop="first", handle_unknown="ignore"), 
     ["Month","DayOfWeek","Make","AccidentArea","DayOfWeekClaimed","MonthClaimed","Sex","MaritalStatus","Fault","PolicyType","VehicleCategory","PoliceReportFiled","WitnessPresent","AgentType","BasePolicy"]),
    ("Ordinal_VehiclePrice", OrdinalEncoder(categories=[['less than 20000','20000 to 29000', '30000 to 39000','40000 to 59000', '60000 to 69000','more than 69000']]), ['VehiclePrice']),
    ("Ordinal_Days_Policy_Accident", OrdinalEncoder(categories=[["none",'1 to 7', '8 to 15','15 to 30','more than 30']]), ['Days_Policy_Accident']),
    ("Ordinal_Days_Policy_Claim", OrdinalEncoder(categories=[['none', '8 to 15','15 to 30','more than 30']]), ['Days_Policy_Claim']),
    ("Ordinal_PastNumberOfClaims", OrdinalEncoder(categories=[['none', '1', '2 to 4', 'more than 4']]), ['PastNumberOfClaims']),
    ("Ordinal_AgeOfVehicle", OrdinalEncoder(categories=[['new','2 years','3 years','4 years','5 years','6 years','7 years','more than 7']]), ['AgeOfVehicle']),
    ("Ordinal_AgeOfPolicyHolder", OrdinalEncoder(categories=[['16 to 17','18 to 20','21 to 25','26 to 30','31 to 35','36 to 40','41 to 50', '51 to 65','over 65']]), ['AgeOfPolicyHolder']),
    ("Ordinal_NumberOfSuppliments", OrdinalEncoder(categories=[['none','1 to 2','3 to 5','more than 5']]), ["NumberOfSuppliments"]),
    ("Ordinal_AddressChange_Claim", OrdinalEncoder(categories=[['no change','under 6 months','1 year','2 to 3 years','4 to 8 years']]), ['AddressChange_Claim'])
], remainder="passthrough")

# Model
model = RandomForestClassifier(
    n_estimators=400,
    max_depth=20,
    min_samples_split=5,
    min_samples_leaf=2,
    max_features="sqrt",
    class_weight="balanced",
    bootstrap=True,
    random_state=42,
    n_jobs=-1
)

# Pipeline
pipe = Pipeline([
    ("Preprocessing", preprocessing),
    ("Model", model)
])

# Train
pipe.fit(x, y)

# Save model
joblib.dump(pipe, "model.joblib")

# Save unique values for frontend
unique_values = {}
for col in x.columns:
    if x[col].dtype == 'object' or col in ["WeekOfMonth", "WeekOfMonthClaimed", "Deductible", "DriverRating"]:
        unique_values[col] = x[col].unique().tolist()

import json
with open("unique_values.json", "w") as f:
    json.dump(unique_values, f)

print("Model and unique values saved successfully.")
