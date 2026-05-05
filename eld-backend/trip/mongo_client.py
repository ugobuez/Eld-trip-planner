"""MongoDB client singleton for trip storage."""
import os
from datetime import datetime, timezone
from pymongo import MongoClient
from django.conf import settings


_client = None
_db = None


def get_db():
    global _client, _db
    if _db is None:
        uri = getattr(settings, 'MONGO_URI', 'mongodb+srv://ugolandoc_db_user:gOqvwqY7tOVILG0K@cluster0.18earp0.mongodb.net/')
        try:
            _client = MongoClient(uri, serverSelectionTimeoutMS=3000)
            _client.server_info()  # test connection
            _db = _client.get_default_database() if '/' in uri.split('@')[-1] else _client['eld_db']
        except Exception:
            _db = None
    return _db


def save_trip(inputs: dict, result: dict) -> str:
    """Persist a trip document; returns inserted id string or empty string on failure."""
    db = get_db()
    if db is None:
        return ''
    doc = {
        'created_at': datetime.now(tz=timezone.utc),
        'inputs': inputs,
        'result': result,
    }
    inserted = db.trips.insert_one(doc)
    return str(inserted.inserted_id)
