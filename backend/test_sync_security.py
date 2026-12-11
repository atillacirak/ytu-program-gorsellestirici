import secrets
import unittest

from cryptography.exceptions import InvalidTag

from sync_security import decrypt_backup, encrypt_backup, hash_sync_pin, legacy_pin_digest, matches_sync_pin


class SyncSecurityTest(unittest.TestCase):
    def setUp(self):
        self.key = secrets.token_bytes(32)
        self.student_id = '100000001'

    def test_backup_uses_unique_ciphertexts_bound_to_student_id(self):
        plaintext = '{"mark":"Örnek yedek"}'
        backup = encrypt_backup(self.key, self.student_id, plaintext)
        self.assertNotEqual(backup, encrypt_backup(self.key, self.student_id, plaintext))
        self.assertNotIn(plaintext, backup)
        self.assertEqual(decrypt_backup(self.key, self.student_id, backup), plaintext)
        with self.assertRaises(InvalidTag):
            decrypt_backup(self.key, '100000002', backup)

    def test_pin_verifiers_are_salted_and_use_the_server_key(self):
        digest = legacy_pin_digest(self.student_id, '4729')
        verifier = hash_sync_pin(self.key, digest)
        self.assertNotEqual(verifier, hash_sync_pin(self.key, digest))
        self.assertTrue(matches_sync_pin(self.key, digest, verifier))
        self.assertFalse(matches_sync_pin(self.key, legacy_pin_digest(self.student_id, '0000'), verifier))
        self.assertFalse(matches_sync_pin(secrets.token_bytes(32), digest, verifier))


if __name__ == '__main__':
    unittest.main()
