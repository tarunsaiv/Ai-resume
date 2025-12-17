# explain.py

import shap

# Dummy explainer until your actual ML model is built
def explain_similarity(model, resume_vec, jd_vec):
    explainer = shap.Explainer(model)
    values = explainer([resume_vec, jd_vec])
    return shap.models.linear.LinearEffects(values)
