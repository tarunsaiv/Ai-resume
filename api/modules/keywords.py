from sklearn.feature_extraction.text import TfidfVectorizer

# This is the function your backend expects
def keyword_gap(resume, jd, top_n=15):
    docs = [resume, jd]
    vectorizer = TfidfVectorizer(stop_words='english')
    tfidf = vectorizer.fit_transform(docs)

    feature_names = vectorizer.get_feature_names_out()
    jd_scores = tfidf.toarray()[1]  # JD scores

    top_idx = jd_scores.argsort()[-top_n:][::-1]
    return [feature_names[i] for i in top_idx]

# Optional: keep old name so nothing breaks later
def extract_keywords(resume, jd, top_n=15):
    return keyword_gap(resume, jd, top_n)
