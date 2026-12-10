# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

We take security vulnerabilities seriously. If you discover a security issue, please report it responsibly.

### How to Report

1. **Do NOT open a public GitHub issue** for security vulnerabilities
2. Email security concerns to: [security@nirholas.dev](mailto:security@nirholas.dev)
3. Include as much detail as possible:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Any suggested fixes

### What to Expect

- **Acknowledgment**: We will acknowledge receipt within 48 hours
- **Assessment**: We will assess the vulnerability and determine severity within 1 week
- **Resolution**: We will work on a fix and coordinate disclosure timing with you
- **Credit**: We will credit you in the security advisory (unless you prefer to remain anonymous)

### Scope

This security policy applies to:

- The `lyra-tool-discovery` npm package
- The CLI tool (`lyra-discover`)
- The official documentation site

### Out of Scope

- Third-party dependencies (please report to the respective maintainers)
- Issues in forks or unofficial distributions
- Social engineering attacks

## Security Best Practices

When using Lyra Tool Discovery:

### API Keys

- **Never commit API keys** to version control
- Use environment variables or secure secret management
- Rotate keys regularly
- Use the minimum required permissions

```bash
# ✅ Good: Use environment variables
export OPENAI_API_KEY="sk-..."

# ❌ Bad: Never hardcode in scripts
const ai = new AIAnalyzer({ apiKey: "sk-..." });
```

### GitHub Tokens

- Use fine-grained personal access tokens when possible
- Grant only necessary permissions (public repo read access is sufficient)
- Set token expiration dates

### CI/CD

When using in GitHub Actions:

```yaml
# ✅ Good: Use GitHub Secrets
env:
  OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}

# ❌ Bad: Never expose in logs
run: echo $OPENAI_API_KEY
```

## Dependency Security

We regularly update dependencies to address security vulnerabilities. You can check for known vulnerabilities:

```bash
# Check for vulnerabilities
pnpm audit

# Update dependencies
pnpm update
```

## Changelog

Security-related changes will be noted in the [CHANGELOG.md](./CHANGELOG.md) with a 🔒 icon.

<!-- pq-crypto:start -->
## Cryptography and post-quantum readiness

Reviewed 2026-12-10 against NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA), NIST IR 8547 and NSA CNSA 2.0.

| Area | What this repository uses | Quantum status |
|---|---|---|
| Transport (Node.js) | TLS comes from the OpenSSL bundled with Node. `engines.node` is `^22.20.0 \|\| >=24.5.0`. | Node 22.20+ and 24.5+ bundle OpenSSL 3.5, which offers the hybrid X25519MLKEM768 key exchange (X25519 plus ML-KEM-768, FIPS 203) by default. Node 18 and 20 are end of life and bundle OpenSSL 3.0, which cannot negotiate it. |
| Transport (Python) | Python's `ssl` module uses the OpenSSL it was built against. | X25519MLKEM768 needs OpenSSL 3.5 or later: Debian trixie (the current `python:*-slim` base) or Alpine 3.22+. Bookworm-based images ship OpenSSL 3.0 and cannot negotiate it. |
| Keys and signatures | A scan with three.ws `pq-scan` finds no key exchange, signature or wallet key code in this repository. | Nothing to migrate beyond the transport above. |
| Randomness | `Math.random` appears only for retry jitter in `src/utils/retry.ts` and for the progress animation in the `llms-forge` demo component. No token, key, nonce or session id comes from it. | Not a security use. |
| Keys and signatures | The package signs, encrypts and hashes nothing itself and holds no wallet keys. | Not applicable. |

Dates that apply: NIST IR 8547 (final, October 2026) deprecates quantum-vulnerable signatures and key establishment (RSA, ECDSA, EdDSA, ECDH) after 2030 and disallows them after 2035, and disallows 112-bit symmetric ciphers in 2030. CNSA 2.0 requires quantum-resistant algorithms in new US National Security System acquisitions from 2027-01-01. AES-256 and SHA-256 or stronger keep their security margin against quantum search.

Report a weakness in this section the same way as any other vulnerability. To re-run the scan: `node scripts/pq-scan.mjs <path-to-this-repo>` from [nirholas/three.ws](https://github.com/nirholas/three.ws).
<!-- pq-crypto:end -->
