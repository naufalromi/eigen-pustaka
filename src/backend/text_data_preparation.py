import nltk
from nltk.tokenize import word_tokenize 
from nltk.stem import WordNetLemmatizer
from nltk.corpus import stopwords
import re
import string
nltk.download('punkt')
nltk.download('punkt_tab')
nltk.download('wordnet')
nltk.download('omw-1.4')
nltk.download('stopwords')

def tokenize_text(text):
    tokenized_text = word_tokenize(text)
    return tokenized_text

def tokenize_array(text_array):
    tokens = []
    for text in text_array:
        text = text.replace("-", " ")
        text = text.translate(str.maketrans('', '', string.punctuation))
        tokens.extend(tokenize_text(text))
    return tokens

def lowercase_text(text):
    text = text.lower()
    return text

def lowercase_texts(text_array):
    lowercased_texts = []
    for text in text_array:
        lowercase = lowercase_text(text)
        lowercased_texts.append(lowercase)
    return lowercased_texts

def normalize_text(text):
    text = lowercase_text(text)
    text = re.sub(r'[^a-zA-Z0-9\s]', '', text)
    return text

def normalize_textarray(text_array):
    tokenized_texts = tokenize_array(text_array)
    normalized_texts = []
    for text in tokenized_texts:
        normalized_text = normalize_text(text)
        normalized_texts.append(normalized_text) if text not in normalized_texts else None
    return normalized_texts

def lemmatize_textarray(text_array):
    wnl = WordNetLemmatizer()
    lemmatized_texts = []
    for text in text_array:
        text = wnl.lemmatize(text)
        lemmatized_texts.append(text)
    return lemmatized_texts

def remove_stopwords(text_array):
    stop_words_english = set(stopwords.words('english'))
    stop_words_indonesian = set(stopwords.words('indonesian'))
    removed_stopwords = []
    for text in text_array:
        if text not in stop_words_english and text not in stop_words_indonesian:
            removed_stopwords.append(text)
    return removed_stopwords

def matrix_document_term(text_array, processed_text_array):
    fixed_text = [lowercase_text(text) for text in text_array]
    fixed_text = [text.replace("-", " ") for text in fixed_text]
    fixed_text = [text.translate(str.maketrans('', '', string.punctuation)) for text in fixed_text]
    print(f"{fixed_text}\n")
    list_processed_text = [] #Baris matrix, berisi list kata yang sudah diproses
    for term in processed_text_array:
        ada_atau_tidak = [] #Kolom matrix, berisi status ada atau tidak kata yang sudah diproses
        for text in fixed_text:
            if term in text:    
                ada_atau_tidak.append(1)
            else:
                ada_atau_tidak.append(0)
        print(ada_atau_tidak)
        list_processed_text.append(ada_atau_tidak)
    return list_processed_text


def main():
    # Test case, tinggal tambah/ubah kalau mau ngetes yang lain
    tc1 = ["Among Us", "Ayam gepuk pak gembus", "Ayam fatmawati", "Ayam ayaman", "New-Zealand", "state-of-the-art", "state of the art", "aku bukanlah superman tapi juga bisa nangis", "Dia adalah seseorang yang tinggal di bali", "Fisika Dasar"]
    tc2 = ["Ayam geprek gold chick", "ayam geprek pak gembus", "New Zealand is beautiful", "Belajar Machine-Learning untuk Pemula", "State-of-the-Art Deep Learning", "Pemrograman Python Dasar", "Data-Driven Decision Making", "Introduction to Artificial Intelligence", "Pemrosesan Bahasa Alami (Natural Language Processing)", "Dasar-dasar Ilmu Komputer"]
    # Cek fungsi
    # token_array = tokenize_array(tc1)
    lowercase_text = lowercase_texts(tc2)
    print(f"{lowercase_text}\n")
    token_array = tokenize_array(tc2)
    print(f"{token_array}\n")
    normalized_array = normalize_textarray(token_array)
    print(f"{normalized_array}\n")
    lemmatized_array = lemmatize_textarray(normalized_array)
    print(f"{lemmatized_array}\n")
    stopwords_removed = remove_stopwords(lemmatized_array)
    print(f"{stopwords_removed}\n")
    # matrix_document_term(tc1, stopwords_removed)
    matrix_document_term(tc2, stopwords_removed)
    # print(f"{matrix_term}\n")

if __name__ == "__main__":
    main()


        
