import sqlite3
import re
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "axiomcheck.db"

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS assignments (
            assignment_id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            type TEXT NOT NULL DEFAULT 'code',
            language TEXT DEFAULT 'any',
            rubric_json TEXT NOT NULL
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS submissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            assignment_id TEXT NOT NULL,
            submission_content TEXT NOT NULL,
            result_json TEXT,
            FOREIGN KEY (assignment_id) REFERENCES assignments(assignment_id)
        )
    """)
    conn.commit()
    conn.close()

def slugify(name: str) -> str:
    slug = name.lower()
    slug = re.sub(r'[^a-z0-9]+', '-', slug)
    slug = slug.strip('-')
    return slug

def generate_unique_id(name: str) -> str:
    base_slug = slugify(name)
    conn = get_connection()
    cursor = conn.cursor()
    slug = base_slug
    counter = 2
    while True:
        cursor.execute("SELECT assignment_id FROM assignments WHERE assignment_id = ?", (slug,))
        if cursor.fetchone() is None:
            break
        slug = f"{base_slug}-{counter}"
        counter += 1
    conn.close()
    return slug