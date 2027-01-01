# Midas Mesh deployment plan

Do not deploy until Dakota Van Alstyne gives explicit permission.

Use the existing D1 database midas-mesh-db and R2 bucket midas-mesh-torrents configured in worker/wrangler.toml. Do not modify existing unrelated projects or secrets.

After approval:

1. From worker/: npx wrangler d1 migrations apply midas-mesh-db --local to verify, then npx wrangler d1 migrations apply midas-mesh-db --remote.
2. From worker/: npx wrangler deploy. This publishes to the workers.dev address; do not attach a custom domain.
3. Add the new secret only: from worker/, run npx wrangler secret put ADMIN_PASSWORD_HASH and provide the encoded hash, never the plaintext password. From the repository root, node scripts/admin-secret.mjs deploy generates the hash from /home/box/secrets/midas-mesh-admin.txt and pipes it directly to that command without displaying it.
4. Seed the catalog if desired with MIDAS_URL set to the deployed address.
5. Point the Android app default API at the deployed address and rebuild.

CF/Workers WebCrypto can reject PBKDF2 iterations above 100,000. The Worker falls back to an equivalent standard PBKDF2-SHA256 implementation, preserving 210,000 iterations.

## Local admin testing

- node scripts/admin-secret.mjs local writes only the hash to worker/.dev.vars, which is gitignored.
- Start wrangler dev --local in worker/.
- MIDAS_URL=http://127.0.0.1:8790 node scripts/admin-test.mjs
- The final lockout test locks admin login for 15 minutes.
