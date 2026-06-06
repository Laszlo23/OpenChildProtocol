# Open Child Protection Protocol (OCPP)

Version 0.1.0 — Apache 2.0

OCPP is an open-source infrastructure standard for digital child protection proceedings.

## Core Schemas

- `schemas/case.json` — Family case metadata
- `schemas/document.json` — Encrypted document with trust score and anchor status

## Design Principles

1. **Zero-knowledge storage** — Plaintext never on server
2. **Verifiable timestamps** — Content hashes anchored on-chain
3. **Role-based access** — Per-case permissions for all stakeholders
4. **Child-centered** — Diary and positive events prioritized

## SDK Packages

- `@kinderstimme/ocpp-core` — Types and JSON schemas
- `@kinderstimme/crypto` — Client-side encryption utilities

## Conformance

Implementations must support:
- AES-256-GCM client encryption before IPFS upload
- SHA-256 content hashing for anchor proofs
- Trust score metadata on all documents
