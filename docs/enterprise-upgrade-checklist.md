# Enterprise upgrade implementation checklist

Baseline `9e3beb9`. Approved 17 December 2026. Work is isolated on `codex/enterprise-upgrade`. Production schema, configuration and deployment require explicit approval.

## Phase gates

- [ ] Critical privileges, recovery and environment isolation implemented and tested on disposable data.
- [ ] Before and after browser evidence for public and admin routes.
- [ ] Shared design system, public pages and admin centre redesigned.
- [ ] Business functionality, security and performance regression tests pass.
- [ ] Isolated database migration and recovery E2E, accessibility, responsive and code review completed.
- [ ] Final verification report with unresolved items and production approval requirements.

## Audit findings

Status is updated with concrete source/test evidence as work proceeds. Production-only and scope-limited items remain explicitly pending.

| ID | Finding | Status / evidence |
|---|---|---|
| B01 | Announcements disconnected | Pending |
| B02 | Featured services disconnected | Pending |
| B03 | Featured gallery selection | Pending |
| B04 | Map URL disconnected | Pending |
| B05 | Hardcoded opening hours | Pending |
| B06 | Public-service metric mismatch | Pending |
| B07 | Double WhatsApp navigation | Pending |
| B08 | Legal-size rate claim | Pending |
| B09 | Disconnected pricing/concept notices | Pending |
| M01 | Editable published prices | Pending |
| M02 | Announcement audit and snapshots | Pending |
| M03 | Announcement scheduling | Pending |
| M04 | Site section records | Pending |
| M05 | Owner administrator management | Pending |
| M06 | History pagination | Pending |
| M07 | Recovery scope | Pending |
| S01 | Production privilege drift | Pending production approval; existing `20261023130340_restrict_api_role_table_ddl.sql` is the remediation baseline |
| S02 | Leaked password protection | Pending hosted Auth setting approval |
| S03 | Owner-only action enforcement | Pending |
| S04 | Atomic safety snapshot | Pending |
| S05 | Distributed analytics abuse prevention | Pending |
| S06 | Service mutation validation | Pending |
| S07 | Analytics payload validation | Pending |
| S08 | Environment isolation | Pending |
| S09 | CSP and frame protection | Pending |
| S10 | Gallery file validation | Pending |
| S11 | SSR session refresh | Pending |
| S12 | Moderate semver advisory | Pending |
| P01 | Over-fetching public datasets | Pending |
| P02 | Admin catalogue pagination | Pending |
| P03 | Partial analytics report | Pending |
| P04 | Repeated analytics date scans | Pending |
| P05 | Catalogue grouping | Pending |
| P06 | Duplicate auth lookups | Pending |
| P07 | Offline export memory/network overhead | Pending |
| P08 | Legacy duplicate actions | Pending |
| P09 | CSS layering | Pending |
| P10 | Unused indexes | Pending representative workload assessment |
| U01 | Dialog text contrast | Pending |
| U02 | Warning contrast | Pending |
| U03 | Inconsistent design system | Pending |
| U04 | Field-level feedback | Pending |
| U05 | Current navigation state | Pending |
| U06 | Owner-only controls | Pending |
| U07 | Unsaved form changes | Pending |
| U08 | Broad transitions | Pending |
