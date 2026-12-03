import { createHash } from 'node:crypto';
import { createServer, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { SignJWT, exportJWK, generateKeyPair } from 'jose';

export const SUB = '0193aaaa-0000-7000-8000-000000000001';
export const SID = 'sid-e2e';

/** VLIVE IAM giả cho test: discovery, JWKS, token (kiểm PKCE), /v1/authz/*, /v1/sessions. Quyền do test điều khiển. */
export async function startFakeIam(clientId = 'website-platform') {
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const jwk = { ...(await exportJWK(publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
  const state = { base: '', nonce: '', challenge: '', sessionActive: true, allowed: new Set<string>(), down: false };

  const sign = (claims: Record<string, unknown>) =>
    new SignJWT(claims).setProtectedHeader({ alg: 'RS256', kid: 'k1', typ: 'JWT' }).setIssuer(state.base).setAudience(clientId).setIssuedAt().setExpirationTime('5m').sign(privateKey);

  const json = (res: ServerResponse, status: number, body: unknown) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body));
  };

  const server: Server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      void (async () => {
        if (state.down) return json(res, 503, {});
        const body = Buffer.concat(chunks).toString();
        const url = new URL(req.url ?? '/', state.base);
        if (url.pathname === '/.well-known/openid-configuration') {
          return json(res, 200, { issuer: state.base, authorization_endpoint: `${state.base}/oauth/authorize`, token_endpoint: `${state.base}/oauth/token`, jwks_uri: `${state.base}/oauth/jwks`, end_session_endpoint: `${state.base}/oauth/logout` });
        }
        if (url.pathname === '/oauth/jwks') return json(res, 200, { keys: [jwk] });
        if (url.pathname === '/oauth/token') {
          const form = new URLSearchParams(body);
          if (form.get('grant_type') === 'client_credentials') return json(res, 200, { access_token: 'app-token', expires_in: 600 });
          const ok = form.get('code') === 'good-code' && createHash('sha256').update(form.get('code_verifier') ?? '').digest('base64url') === state.challenge;
          if (!ok) return json(res, 400, { error: 'invalid_grant' });
          return json(res, 200, { id_token: await sign({ sub: SUB, sid: SID, email: 'an@vlive.test', name: 'An', nonce: state.nonce }) });
        }
        if (url.pathname.startsWith('/v1/')) {
          if (req.headers.authorization !== 'Bearer app-token') return json(res, 401, {});
          if (url.pathname === '/v1/authz/check') {
            const { action } = JSON.parse(body) as { action: string };
            const allowed = state.allowed.has(action);
            return json(res, 200, { allowed, reason: allowed ? 'GRANTED' : 'NO_GRANT' });
          }
          if (url.pathname === '/v1/authz/access') return json(res, 200, { reason: 'OK', permissions: [...state.allowed] });
          if (url.pathname.startsWith('/v1/sessions/')) return json(res, 200, { active: state.sessionActive });
        }
        json(res, 404, {});
      })();
    });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  state.base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { state, close: () => new Promise<void>((r) => server.close(() => r())) };
}
