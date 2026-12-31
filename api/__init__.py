"""Proposed MVP FastAPI backend blueprint.

IMPORTANT: This API package is a proposed MVP architecture blueprint,
separate from the static Next.js frontend demo in ``web/``.
"""

from api.main import app, create_app

__all__ = ["app", "create_app"]
