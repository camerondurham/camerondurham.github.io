---
title: "Moving 60 OpenSearch clusters"
order: 1
period: "2025"
summary: "I led a migration of more than a petabyte of search data. The clusters stayed online throughout the move, and queries got faster."
scope: "56B seller listings, 8.7M partners, multi-region traffic; sustained approximately 5K read TPS and approximately 200K write TPS during a 2-day migration window."
outcomes:
  - "Completed migration with zero client downtime."
  - "Reduced p90 API latency by 15% through Graviton-based OpenSearch capacity optimization."
methods:
  - "Phased cutover with guardrails and rollback criteria."
  - "Capacity planning tied to read/write traffic envelopes."
  - "Real-time validation and operational runbooks."
visibility: "proprietary system"
proof:
  - label: "LinkedIn profile"
    url: "https://www.linkedin.com/in/cameron-durham/"
  - label: "Public OpenSearch contribution index"
    url: "https://github.com/camerondurham/open-source-contributions"
---

This writeup intentionally shares architecture and execution patterns, not internal implementation details.
