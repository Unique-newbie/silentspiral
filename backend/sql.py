import sqlite3
import traceback
try:
    conn = sqlite3.connect('silent_spiral.db')
    cursor = conn.cursor()
    cursor.execute('ALTER TABLE journal_entries ADD COLUMN embedding JSON')
    conn.commit()
    print('Added embedding column successfully.')
except Exception as e:
    print('Failed to add column:')
    traceback.print_exc()
