---
title: "Keeping indexing stable"
order: 3
period: "2025"
summary: "I tracked down a throughput bottleneck and changed how we scaled the clusters and limited writes. The recurring incidents stopped."
scope: "OpenSearch clusters backing high-throughput marketplace indexing workloads."
outcomes:
  - "Eliminated 12+ SEV2 incidents across a 6+ week window."
  - "Stabilized service behavior under sustained ingestion pressure."
methods:
  - "Root-cause analysis that isolated EBS throughput throttling."
  - "Node scaling and write-rate limiting strategy."
  - "Joint execution with AWS TAM and OpenSearch stakeholders."
visibility: "proprietary system"
proof:
  - label: "LinkedIn profile"
    url: "https://www.linkedin.com/in/cameron-durham/"
  - label: "Public OpenSearch contribution index"
    url: "https://github.com/camerondurham/open-source-contributions"
---

Details are intentionally generalized to protect internal operational data.
