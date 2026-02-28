import sqlite3
import json
conn = sqlite3.connect('silent_spiral.db')
cursor = conn.cursor()
cursor.execute('PRAGMA table_info(journal_entries)')
cols = [col[1] for col in cursor.fetchall()]
print(json.dumps(cols))
