# Security

WTC Control Plane is maintained for Eksido.com / WeTakeControl.eu. It is
designed as a local-first SDK and does not make external network calls.

Report security issues privately to the project maintainers before disclosing
details publicly.

## Principles

- Default deny when no active policy matches.
- Append an audit event for every policy evaluation.
- Never log secrets or raw credentials.
- Validate all externally supplied JSON with zod schemas.
- Keep `tenantId` on every normalized object.
- Keep raw scanner findings separate from normalized resources, controls, and
  risk signals.
- Keep JSON exports deterministic and portable.
