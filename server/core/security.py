import logging

import jwt
from jwt import PyJWKClient
from fastapi import HTTPException, status

from .config import settings

logger = logging.getLogger(__name__)

# Supabase signs each sign-in (access) token with the project's *current*
# signing key, which is one of two kinds:
#
#   HS256 — the legacy shared secret (SUPABASE_JWT_SECRET). Older projects,
#           and tokens issued before a project moved to signing keys.
#   ES256 / RS256 — an asymmetric key. Newer projects use one by default; this
#           project's key list holds an ES256 key. Only the public half is
#           published, at <project>/auth/v1/.well-known/jwks.json.
#
# Verifying with HS256 alone rejected every ES256 token, so every admin API
# call came back 401 and the site kept reopening the login modal.
#
# Each kind is checked only against its own kind of key: an HS256 token is
# never tried against the public key, and an ES256/RS256 token never against
# the secret. That rules out "algorithm confusion" forgeries.
_ASYMMETRIC_ALGORITHMS = ("ES256", "RS256")

_jwks_client = None
if settings.supabase_url:
    # Keys are fetched on first use and cached; an unknown key id (after a key
    # rotation) triggers one refetch.
    _jwks_client = PyJWKClient(
        f"{settings.supabase_url}/auth/v1/.well-known/jwks.json",
        cache_jwk_set=True,
        lifespan=600,
        timeout=5,
    )
else:
    logger.warning(
        "Could not work out the Supabase project URL (set SUPABASE_URL). "
        "Only HS256 tokens can be verified; ES256/RS256 sign-ins will be refused."
    )


def _unauthorized(detail: str) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def verify_supabase_jwt(token: str) -> dict:
    """
    Decodes and verifies a JWT issued by Supabase Auth.
    """
    try:
        algorithm = jwt.get_unverified_header(token).get("alg")
    except jwt.InvalidTokenError:
        raise _unauthorized("Invalid authentication token")

    try:
        if algorithm == "HS256":
            key, algorithms = settings.SUPABASE_JWT_SECRET, ["HS256"]
        elif algorithm in _ASYMMETRIC_ALGORITHMS and _jwks_client is not None:
            key, algorithms = _jwks_client.get_signing_key_from_jwt(token).key, [algorithm]
        else:
            # "none", an unexpected algorithm, or no way to fetch public keys.
            raise _unauthorized("Invalid authentication token")

        return jwt.decode(token, key, algorithms=algorithms, audience="authenticated")
    except jwt.ExpiredSignatureError:
        raise _unauthorized("Token has expired")
    except jwt.PyJWKClientConnectionError:
        # Supabase unreachable: not the user's fault, so don't send them to
        # the login screen.
        logger.exception("Could not fetch Supabase signing keys")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Could not verify your sign-in right now. Please try again shortly.",
        )
    except (jwt.InvalidTokenError, jwt.PyJWKClientError):
        raise _unauthorized("Invalid authentication token")
