# bias_detection.py

from fairlearn.metrics import MetricFrame, selection_rate
import numpy as np

def check_bias(scores, sensitive_attrs):
    # scores: list of resume scores
    # sensitive_attrs: list of demographic attribute labels

    mf = MetricFrame(
        metrics=selection_rate,
        y_true=np.ones(len(scores)),
        y_pred=scores > np.mean(scores),
        sensitive_features=sensitive_attrs
    )

    return {
        "overall_selection_rate": mf.overall,
        "group_rates": mf.by_group.to_dict(),
        "disparity": mf.difference()
    }
