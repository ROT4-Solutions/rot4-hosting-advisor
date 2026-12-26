# ROT4 Hosting Advisor

A privacy-first browser-based hosting recommendation and planning tool from ROT4 Advanced Technology Solutions.

[Open the live tool](https://rot4-solutions.github.io/rot4-hosting-advisor/)

- Workload, traffic, availability, administration, website and mailbox requirements.
- Transparent rule-based selection between shared, managed CMS, VPS and scalable cloud hosting.
- Decimal GB live-data estimate with adjustable growth headroom; backups, overhead and resource benchmarking are separate.
- Provider checklist, PDF via browser printing, and structured JSON export.
- No external API, analytics, credentials, storage, or third-party client dependencies.

Recommendations are provisional and do not represent ROT4 package specifications, prices, or SLAs. Confirm capacity through monitoring and load testing, and obtain an actual quote.

## Development

Serve `docs/` with a local static HTTP server. Run `node --test` (Node.js 22 recommended). Deployment uses GitHub Pages from `main:/docs`.

## Security

See [SECURITY.md](SECURITY.md). MIT licensed.
