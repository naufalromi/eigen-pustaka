import nltk
from nltk.tokenize import word_tokenize 
from nltk.stem import WordNetLemmatizer
from nltk.corpus import stopwords
import re
import string
import math
import numpy as np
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

def processing_document_text(text_array):
    lowercased_texts = lowercase_texts(text_array)
    lowercased_texts = [text.replace("-", " ") for text in lowercased_texts]
    lowercased_texts = [text.translate(str.maketrans('', '', string.punctuation)) for text in lowercased_texts]
    tokenized_texts = tokenize_array(lowercased_texts)
    normalized_texts = normalize_textarray(tokenized_texts)
    lemmatized_texts = lemmatize_textarray(normalized_texts)
    processed_texts = remove_stopwords(lemmatized_texts)
    return processed_texts

def matrix_document_term(processed_text_array, text_array):
    fixed_text = [lowercase_text(text) for text in text_array]
    fixed_text = [text.replace("-", " ") for text in fixed_text]
    fixed_text = [text.translate(str.maketrans('', '', string.punctuation)) for text in fixed_text]
    # processed_text_array = processing_document_text(text_array)
    # print(f"{fixed_text}\n")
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
    
def matrix_tf(text_array, term_document_matrix):
    # term_document_matrix = matrix_document_term(text_array)
    tf_matrix = []
    for baris in term_document_matrix:
        tf_baris = []
        for i in range(len(baris)):
            panjang_kata_dokumen = len(text_array[i].split())
            if panjang_kata_dokumen > 0:
                tf_baris.append(baris[i] / panjang_kata_dokumen)
            else:
                tf_baris.append(0)
        tf_matrix.append(tf_baris)
    return tf_matrix

def matrix_idf(text_array, term_document_matrix):
    idf = []
    # term_document_matrix = matrix_document_term(text_array)
    for baris in term_document_matrix:
        term_count = sum(baris)
        if term_count > 0:
            idf.append(math.log(len(text_array) / (1+term_count)))
        else:
            idf.append(0)
    return idf

def diag_idf(text_array, term_document_matrix):
    idf = matrix_idf(text_array, term_document_matrix)
    diag_idf_matrix = []
    for i in range(len(idf)):
        baris = []
        for j in range(len(idf)):
            if i == j:
                baris.append(idf[i])
            else:
                baris.append(0)
        diag_idf_matrix.append(baris)
    return diag_idf_matrix 

def matrix_tf_idf(text_array, term_document_matrix):
    tf_matrix = matrix_tf(text_array, term_document_matrix)
    idf_matrix = diag_idf(text_array, term_document_matrix)
    tf_idf_matrix = []
    for i in range(len(tf_matrix)):
        tf_idf_baris = []
        for j in range(len(tf_matrix[i])):
            tf_idf_baris.append(tf_matrix[i][j] * idf_matrix[j][j])
        tf_idf_matrix.append(tf_idf_baris)
    return tf_idf_matrix

def eigen_power_iteration(tf_idf, num_iterations):
    tfidf_array = np.array(tf_idf)
    b_k = np.random.rand(tfidf_array.shape[1])
    for _ in range(num_iterations):
        # calculate the matrix-by-vector product Ab
        b_k1 = np.dot(tfidf_array.T, np.dot(tfidf_array, b_k))
        # calculate the norm
        b_k1_norm = np.linalg.norm(b_k1)
        # re normalize the vector
        b_k = b_k1 / b_k1_norm

    eigenvector = b_k
    A_v = np.dot(tfidf_array.T, np.dot(tfidf_array, eigenvector))
    eigenvalue = np.dot(b_k.T, A_v)
    return eigenvalue, eigenvector

def truncated_svd(tf_idf, k):
    tf_idf_array = np.array(tf_idf)
    U = np.zeros((tf_idf_array.shape[0], k))
    S = np.zeros((k, k))
    V_T = np.zeros((k, tf_idf_array.shape[1]))

    for i in range(k):
        #Power iteration, cari eigenvalue dan eigenvector terbesar
        eigenvalue, eigenvector = eigen_power_iteration(tf_idf_array, 100)
        singular_value = np.sqrt(eigenvalue)
        U[:, i] = np.dot(tf_idf_array, eigenvector) / singular_value
        S[i, i] = singular_value
        V_T[i, :] = eigenvector

        # Deflation
        tf_idf_array = tf_idf_array - singular_value * np.outer(U[:, i], V_T[i, :])

    return U, S, V_T

def embedding(tf_idf):
    tf_idf_array = np.array(tf_idf)
    k = min(tf_idf_array.shape[0], tf_idf_array.shape[1], 100)
    U, S, V_T = truncated_svd(tf_idf, k)
    D = np.matmul(S, V_T)
    for i in range(len(D)):
        norm = np.linalg.norm(D[i])
        if norm != 0:
            D[i] = D[i] / norm
    return D

# def embed_query(tf_idf_query, U):

#     tf_idf_query = np.array(tf_idf_query)
    
#     # Project onto U basis: (k × n_terms) @ (n_terms × n_queries) = (k × n_queries)
#     query_coords = np.dot(U.T, tf_idf_query)
    
#     # Normalize each column (each query)
#     col_norms = np.linalg.norm(query_coords, axis=0)
#     nonzero = col_norms != 0
#     query_coords[:, nonzero] = query_coords[:, nonzero] / col_norms[nonzero]
    
#     # Return as rows: (n_queries × k)
#     return query_coords.T

def similarity(d_query, d_documents):
    list_similarity = []
    id = 0
    for document in d_documents:
        sim = np.dot(d_query, document)
        book_dict = {"id" : id, "sim" : sim}
        list_similarity.append(book_dict)
        id += 1
    sorted_list = sorted(list_similarity, key=lambda x: x["sim"], reverse=True)
    return sorted_list

def getRecommendation(sorted_similarity_list, text_array, book_amount):
    recommendations = []
    print(sorted_similarity_list)
    i = 0 
    while (book_amount > 0 and i < len(sorted_similarity_list)):
        book_dict = sorted_similarity_list[i]
        if book_dict["sim"] == 1: # Buku yang 
            i+=1
            continue
        else:
            isi_book = text_array[book_dict["id"]]
            recommendations.append(isi_book)
            i+=1
            book_amount -= 1
    return recommendations


def LSA(text_array, query_index, book_amount):
    processed_text_array = processing_document_text(text_array)
    term_document_matrix = matrix_document_term(processed_text_array, text_array)
    tf_idf_matrix = matrix_tf_idf(text_array, term_document_matrix)
    d_documents = embedding(tf_idf_matrix)
    d_query = d_documents[query_index]
    list_similarity = similarity(d_query, d_documents)
    recommendations = getRecommendation(list_similarity, text_array, book_amount)
    for rec in recommendations:
        print(rec)

def main():
    text_array = ["Ayam gepuk pak gembus", "Ayam fatmawati", "Ayam ayaman", "New Zealand is beautiful", "Belajar Machine Learning untuk Pemula", "State of the Art Deep Learning", "Pemrograman Python Dasar", "Data Driven Decision Making", "Introduction to Artificial Intelligence", "Pemrosesan Bahasa Alami Natural Language Processing", "Dasar dasar Ilmu Komputer"]
    query_index = 2
    book_amount = 5
    print(text_array[query_index])
    LSA(text_array, 3, book_amount)
    # assume udah ada text_array

main()

# def driver():
#     text_array = ["Ayam gepuk pak gembus", "Ayam fatmawati", "Ayam ayaman", "New Zealand is beautiful", "Belajar Machine Learning untuk Pemula", "State of the Art Deep Learning", "Pemrograman Python Dasar", "Data Driven Decision Making", "Introduction to Artificial Intelligence", "Pemrosesan Bahasa Alami Natural Language Processing", "Dasar dasar Ilmu Komputer"]
#     query = ["Ayam geprek"]
#     processed_text_array = processing_document_text(text_array)
#     term_document_matrix = matrix_document_term(processed_text_array, text_array)
#     term_document_matrix_query = matrix_document_term(processed_text_array, query)
#     tf_idf_matrix = matrix_tf_idf(text_array, term_document_matrix)
#     tf_idf_matrix_query = matrix_tf_idf(query, term_document_matrix_query)
#     U, S, V_T, d_documents = embedding(tf_idf_matrix)
#     # d_query = embed_query(tf_idf_matrix_query, S, V_T)
#     # list_similarity = similarity(d_query, d_documents)
#     # print(f"{list_similarity}\n")

# def main():
#     # Test case, tinggal tambah/ubah kalau mau ngetes yang lain
#     # tc1 = ["Among. Us", "Ayam gepuk pak gembus", "Ayam fatmawati", "Ayam ayaman", "New-Zealand", "state-of-the-art", "state of the art", "aku bukanlah superman tapi juga bisa nangis", "Dia adalah seseorang yang tinggal di bali", "Fisika Dasar"]
#     # tc2 = ["Ayam. geprek .gold ..';'' chick", "ayam geprek pak gembus", "New Zealand is beautiful", "Belajar Machine-Learning untuk Pemula", "State-of-the-Art Deep Learning", "Pemrograman Python Dasar", "Data-Driven Decision Making", "Introduction to Artificial Intelligence", "Pemrosesan Bahasa Alami (Natural Language Processing)", "Dasar-dasar Ilmu Komputer"]
#     # # Cek fungsi
#     # # token_array = tokenize_array(tc1)
#     # lowercase_text = lowercase_texts(tc2)
#     # print(f"{lowercase_text}\n")
#     # token_array = tokenize_array(tc2)
#     # print(f"{token_array}\n")
#     # normalized_array = normalize_textarray(token_array)
#     # print(f"{normalized_array}\n")
#     # lemmatized_array = lemmatize_textarray(normalized_array)
#     # print(f"{lemmatized_array}\n")
#     # stopwords_removed = remove_stopwords(lemmatized_array)
#     # print(f"{stopwords_removed}\n")
#     # # matrix_document_term(tc1, stopwords_removed)
#     # matrix_document_term(tc2)
#     # print(f"{matrix_term}\n")
#     driver()

# if __name__ == "__main__":
#     main()


        
