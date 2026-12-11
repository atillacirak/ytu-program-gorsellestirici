import base64
import binascii
import hashlib
import hmac
import os
import secrets

from cryptography.hazmat.primitives.ciphers.aead import AESGCM


BACKUP_PREFIX = 'aesgcm:v1:'
PIN_PREFIX = 'scrypt:v1:'


class SyncBackupUnavailable(RuntimeError):
    pass


class SyncPinThrottled(RuntimeError):
    pass


def get_backup_key() -> bytes:
    try:
        key = base64.b64decode(os.environ.get('SYNC_BACKUP_KEY', '').strip(), altchars=b'-_', validate=True)
        if len(key) == 32:
            return key
    except (ValueError, binascii.Error):
        pass
    raise SyncBackupUnavailable('Bulut yedekleme şu anda kullanılamıyor.')


def encrypt_backup(key: bytes, student_id: str, payload: str) -> str:
    nonce = secrets.token_bytes(12)
    aad = f'ytu-sync-backup:v1:{student_id}'.encode()
    ciphertext = AESGCM(key).encrypt(nonce, payload.encode(), aad)
    return BACKUP_PREFIX + base64.urlsafe_b64encode(nonce + ciphertext).decode('ascii')


def backup_key_check(key: bytes) -> str:
    return hmac.digest(key, b'ytu-sync-key-check:v1', 'sha256').hex()


def decrypt_backup(key: bytes, student_id: str, payload: str) -> str:
    if not payload.startswith(BACKUP_PREFIX):
        raise SyncBackupUnavailable('Bu yedek henüz şifreli depolamaya taşınmadı.')
    sealed = base64.urlsafe_b64decode(payload[len(BACKUP_PREFIX):])
    aad = f'ytu-sync-backup:v1:{student_id}'.encode()
    return AESGCM(key).decrypt(sealed[:12], sealed[12:], aad).decode()


def legacy_pin_digest(student_id: str, pin: str) -> str:
    # Keep the prehash format so existing PIN verifiers can be upgraded without the PIN.
    return hashlib.sha256(f'ytu_sync_salt_2026_{student_id}_{pin}'.encode()).hexdigest()


def hash_sync_pin(key: bytes, digest: str, salt: bytes | None = None) -> str:
    salt = secrets.token_bytes(16) if salt is None else salt
    pepper = hmac.digest(key, b'ytu-sync-pin-pepper:v1', 'sha256')
    password = hmac.digest(pepper, digest.encode('ascii'), 'sha256')
    verifier = hashlib.scrypt(password, salt=salt, n=2**15, r=8, p=3, maxmem=64 * 1024**2)
    return f'{PIN_PREFIX}{salt.hex()}:{verifier.hex()}'


def matches_sync_pin(key: bytes, digest: str, verifier: str) -> bool:
    if not verifier.startswith(PIN_PREFIX):
        raise SyncBackupUnavailable('Bu yedek henüz şifreli depolamaya taşınmadı.')
    salt_hex, _ = verifier[len(PIN_PREFIX):].split(':', 1)
    return secrets.compare_digest(verifier, hash_sync_pin(key, digest, bytes.fromhex(salt_hex)))
