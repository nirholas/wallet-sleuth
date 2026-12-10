# Security policy

## Reporting a vulnerability

Report security issues privately through GitHub's [private vulnerability
reporting](https://github.com/nirholas/wallet-sleuth/security/advisories/new). Please do not open a public
issue for anything exploitable.

Include what you did, what happened, and what you expected. A proof of concept is welcome. Expect an
acknowledgement within three working days and a fix or a plan within fourteen.

## What counts as a vulnerability here

The obvious ones: remote code execution, SSRF through a configurable provider URL, injection into an
export format, authentication bypass on `/v1`, denial of service that a single request can cause.

And one that is specific to this project: **a way to make Wallet Sleuth produce a confidently wrong result**.
False confidence is the harm this tool is capable of causing. If you can construct on-chain activity
that pushes an unrelated pair of addresses into the strong or confirmed band for less than it would
cost to do so honestly, that is a security issue, not a feature request. Address poisoning is the
known example and is already discounted; new ones are worth reporting.

## Out of scope

- Rate limits or availability of the third-party public endpoints Wallet Sleuth reads from.
- Results you disagree with that are supported by the evidence shown. Open an issue instead.
- Vulnerabilities in a deployment's own infrastructure. Wallet Sleuth is a program you run; securing the host,
  the TLS termination and the API keys is the operator's responsibility. See
  [docs/self-hosting.md](docs/self-hosting.md).

## Operating Wallet Sleuth safely

Wallet Sleuth stores nothing on disk and holds analyses in memory for one hour by default. The addresses
somebody asks about are themselves sensitive; if you run a public instance, set `SLEUTH_API_KEYS`,
keep the rate limits on, and decide deliberately what your logs retain.

<!-- pq-crypto:start -->
## Cryptography and post-quantum readiness

Reviewed 2026-12-10 against NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA), NIST IR 8547 and NSA CNSA 2.0.

| Area | What this repository uses | Quantum status |
|---|---|---|
| Transport (Node.js) | TLS comes from the OpenSSL bundled with Node. `engines.node` is `^22.20.0 \|\| >=24.5.0`. | Node 22.20+ and 24.5+ bundle OpenSSL 3.5, which offers the hybrid X25519MLKEM768 key exchange (X25519 plus ML-KEM-768, FIPS 203) by default. Node 18 and 20 are end of life and bundle OpenSSL 3.0, which cannot negotiate it. |
| Keys and signatures | A scan with three.ws `pq-scan` finds no key exchange, signature or wallet key code in this repository. | Nothing to migrate beyond the transport above. |

Dates that apply: NIST IR 8547 (final, October 2026) deprecates quantum-vulnerable signatures and key establishment (RSA, ECDSA, EdDSA, ECDH) after 2030 and disallows them after 2035, and disallows 112-bit symmetric ciphers in 2030. CNSA 2.0 requires quantum-resistant algorithms in new US National Security System acquisitions from 2027-01-01. AES-256 and SHA-256 or stronger keep their security margin against quantum search.

Report a weakness in this section the same way as any other vulnerability. To re-run the scan: `node scripts/pq-scan.mjs <path-to-this-repo>` from [nirholas/three.ws](https://github.com/nirholas/three.ws).
<!-- pq-crypto:end -->
