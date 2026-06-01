# Frontend Example

This is a static browser console for WTC Control Plane snapshots. It does not
make network calls and does not include business inventory data. Upload or paste
your own exported snapshot JSON, or use the synthetic demo snapshot to inspect
the interface.

Start it from the repository root:

```bash
python3 -m http.server 8091 --directory examples/frontend
```

Open:

```text
http://localhost:8091
```

The console supports:

- Snapshot validation and summary counts.
- Policy, audit, evidence, connector, risk, and scanner finding inspection.
- Risk severity distribution.
- Recent audit timeline.
- Dependency graph rendering from resource edges.
- Deterministic JSON preview for review and export workflows.

## Security Note

Snapshot content is treated as untrusted input. Rendered fields are inserted with
DOM text APIs, not HTML injection APIs, so markup-like values display as text
instead of executable DOM.
