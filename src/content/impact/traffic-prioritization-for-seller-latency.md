---
title: "Faster listing updates"
order: 2
period: "2025"
summary: "I gave seller edits priority over bulk backfills. The 99th-percentile delay for listing updates fell by 80%."
scope: "Ingestion pipelines supporting seller contribution updates and backfill workloads."
outcomes:
  - "Reduced p99 seller-facing delay from 90 minutes to 18 minutes."
  - "Improved listing visibility timeliness during periods of high system load."
methods:
  - "Schema-based sidelining and prioritization controls."
  - "Explicit SLO-oriented queue and throughput policies."
  - "Operational metrics and alerting tied to customer-visible latency."
visibility: "proprietary system"
proof:
  - label: "LinkedIn profile"
    url: "https://www.linkedin.com/in/cameron-durham/"
---

Technical details are sanitized; focus is on reusable design and prioritization strategy.
