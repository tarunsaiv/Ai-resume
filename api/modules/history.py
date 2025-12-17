import psycopg2
import os
import json
from datetime import datetime

def get_db():
    return psycopg2.connect(os.getenv("DATABASE_URL"))

def save_history(user_id, resume, jd, result):
    conn = get_db()
    cur = conn.cursor()

    cur.execute(
        """
        INSERT INTO history (user_id, resume, job_description, result, timestamp)
        VALUES (%s, %s, %s, %s, %s);
        """,
        (user_id, resume, jd, json.dumps(result), datetime.utcnow())
    )

    conn.commit()
    cur.close()
    conn.close()


def get_history(user_id):
    conn = get_db()
    cur = conn.cursor()

    cur.execute(
        "SELECT resume, job_description, result, timestamp FROM history WHERE user_id=%s ORDER BY timestamp DESC;",
        (user_id,)
    )
    rows = cur.fetchall()

    cur.close()
    conn.close()

    items = []
    for r in rows:
        result_value = r[2]

        # Convert memoryview → bytes → str
        if isinstance(result_value, memoryview):
            result_value = result_value.tobytes().decode("utf-8")

        # Parse JSON string
        if isinstance(result_value, str):
            try:
                parsed = json.loads(result_value)
            except Exception:
                parsed = result_value  # fallback
        else:
            parsed = result_value  # already dict

        items.append({
            "resume": r[0],
            "job_description": r[1],
            "result": parsed,
            "timestamp": r[3].isoformat()
        })

    return items
