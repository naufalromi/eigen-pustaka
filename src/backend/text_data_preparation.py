import nltk
from nltk.tokenize import word_tokenize 
from nltk.stem import WordNetLemmatizer
import re
import string
nltk.download('punkt')
nltk.download('wordnet')
nltk.download('omw-1.4')

def tokenize_text(text):
    tokenized_text = word_tokenize(text)
    return tokenized_text

def tokenize_array(text_array):
    tokens = []
    for text in text_array:
        text = text.translate(str.maketrans('', '', string.punctuation))
        tokens.extend(tokenize_text(text))
    return tokens

def normalize_textarray(text_array):
    tokenized_texts = tokenize_array(text_array)
    normalized_texts = []
    for text in tokenized_texts:
        text = text.lower()
        text = re.sub(r'[^a-zA-Z0-9\s]', '', text)
        normalized_texts.append(text) if text not in normalized_texts else None
    return normalized_texts

def lemmatize_textarray(text_array):
    wnl = WordNetLemmatizer()
    lemmatized_texts = []
    for text in text_array:
        text = wnl.lemmatize(text)
        lemmatized_texts.append(text)
    return lemmatized_texts




        
