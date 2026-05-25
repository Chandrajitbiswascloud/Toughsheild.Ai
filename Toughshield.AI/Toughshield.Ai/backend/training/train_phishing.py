import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib

df=pd.read_csv(
"training/phishing.csv"
)

print(df.columns)

target=df.columns[-1]

y=df[target]
X=df.drop(
target,
axis=1
)

X_train,X_test,y_train,y_test=\
train_test_split(
X,y,
test_size=0.2,
random_state=42
)

model=RandomForestClassifier(
n_estimators=200
)

model.fit(
X_train,
y_train
)

pred=model.predict(
X_test
)

print(
"Accuracy:",
accuracy_score(
y_test,
pred
)
)

joblib.dump(
model,
"models/phishing_model.pkl"
)

print("Model saved")