# Architecture notes

## Style

The first implementation is a modular monolith. It keeps the operational footprint smaller than microservices while separating business domains through route/controller/model boundaries. If measurements later show that a workload needs independent scaling, modules can be extracted behind stable interfaces.

## Performance baseline

- Bound list page sizes (maximum 50).
- Add indexes for common filtering and sorting.
- Avoid returning large embedded content in list endpoints.
- Use lean reads for list endpoints.
- Keep request body limits conservative.
- Use a MongoDB connection pool and monitor pool wait times.
- Keep expensive work (email, media processing, large exports) out of synchronous request paths when those integrations are introduced.
- Consider Redis caching only for data where invalidation and staleness are well understood.
- For 100k–200k concurrent users, use realistic workload models and load tests on production-like multi-instance infrastructure. This starter's smoke test is not evidence of that capacity.

## Privileged roles

Public registration never accepts a role. Initial privileged accounts must be provisioned through a controlled, audited administrative process. Add a dedicated bootstrap/provisioning command before production use; do not expose a public role-change endpoint.

## Sensitive content and payments

Media URLs in request bodies are references only; this API does not upload or scan media. Integrate approved object storage and validation before production. Payment schema is only a record structure: successful payment status must be set by a provider-verified webhook, never by the client.
