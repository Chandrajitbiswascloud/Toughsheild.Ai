import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score


df=pd.read_csv(
"training/spam.csv",
encoding="latin-1"
)

# adjust based on dataset
df=df.iloc[:,0:2]
df.columns=[
"label",
"text"
]


df["label"]=df["label"].map({
"ham":0,
"spam":1
})


X_train,X_test,y_train,y_test=\
train_test_split(
df["text"],
df["label"],
test_size=0.2,
random_state=42
)



model=Pipeline([
(
"tfidf",
TfidfVectorizer()
),
(
"clf",
LogisticRegression()
)
])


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
"models/message_model.pkl"
)

print(
"Message model saved"
)