"""
Trip model — actual trip documents are stored in MongoDB via pymongo (see mongo_client.py).
Django's ORM is not used for trip data; this file satisfies Django's app structure.
"""
from django.db import models
