# Observability Lab — E-commerce

Supervision & alerting for an e-commerce stack: **Prometheus, Grafana, Terraform, Docker**. Ordered from "definitions you must not fumble" to "walk me through an incident" scenarios.

**How to use this tab:** these are the simple questions that expose shallow understanding. Answer out loud in Recall mode; if you hesitate on a definition, that's a ✗ — fundamentals first, tools second.

---

## Q1. What is observability, and how is it different from monitoring?

Monitoring answers questions you **predicted** ("is CPU above 80%?") with predefined dashboards and alerts. Observability is the property of a system that lets you answer questions you **didn't predict** ("why is checkout slow only for mobile users in Morocco?") from its telemetry. Monitoring is a subset of observability — you monitor with metrics, you investigate with observability.

## Q2. What are the three pillars of observability, and when do you use each?

- **Metrics** — numbers over time (request rate, latency, error count). Cheap to store, perfect for dashboards and alerts. Answer: *is something wrong?*
- **Logs** — timestamped event records with context. Answer: *what exactly happened?*
- **Traces** — one request's path across services with timings. Answer: *where* in the chain is the time going?

Typical flow: a metric alert fires → a trace shows which service → logs show why.

## Q3. What are SLI, SLO, and SLA?

- **SLI** (indicator): the measured number — e.g. "fraction of checkout requests under 300ms".
- **SLO** (objective): the target for the SLI — e.g. "99.9% of requests under 300ms over 30 days".
- **SLA** (agreement): the contract with users/customers, with consequences (refunds, penalties) when broken.

The gap between 100% and the SLO is the **error budget** — it tells you how much failure you can "spend" before slowing down releases.

## Q4. What are the RED and USE methods?

Two checklists so you never stare at a blank dashboard:

- **RED** (per service): **R**ate (requests/sec), **E**rrors (failed requests/sec), **D**uration (latency distribution). My Grafana service dashboards are built on RED.
- **USE** (per resource): **U**tilization, **S**aturation, **E**rrors — for CPU, memory, disks, connection pools.

RED for services, USE for infrastructure. Together they cover most "where do I even look" moments.

## Q5. How does Prometheus collect metrics?

**Pull model**: Prometheus scrapes HTTP `/metrics` endpoints on a configured interval (`scrape_interval`, typically 15s). Targets are declared in `prometheus.yml` (or discovered via service discovery). Pull gives free health-checking (a failed scrape = target down, the `up` metric) and central control of load. Short-lived jobs that can't be scraped push to a **Pushgateway** instead.

## Q6. What are the four Prometheus metric types?

- **Counter** — only goes up; rate of events. `orders_total`, `http_requests_total{status="500"}`.
- **Gauge** — goes up and down; current value. `queue_depth`, `memory_bytes`, `active_carts`.
- **Histogram** — samples in configurable buckets; for latencies/sizes. Enables `histogram_quantile()`.
- **Summary** — like a histogram but computes quantiles client-side; not aggregatable across instances.

Rule of thumb: latency → histogram; anything you alert on with `rate()` → counter; instantaneous state → gauge.

## Q7. What is an exporter?

A small process that exposes metrics in Prometheus format for things that can't expose them themselves. In my lab: **node_exporter** for host CPU/memory/disk, **cAdvisor** for container metrics, plus the e-commerce services exposing their own `/metrics`. There are exporters for almost everything (postgres_exporter, blackbox_exporter for HTTP probes).

## Q8. What is a time series in Prometheus, and what is cardinality?

A time series = **metric name + a set of labels**, e.g. `http_requests_total{service="cart", status="200"}`. Each unique label combination is a separate series stored in the TSDB.

**Cardinality explosion** is when a label has unbounded values — `user_id`, `order_id`, full URLs with IDs. One label can create millions of series and kill Prometheus (memory, disk, slow queries). Labels must come from small, bounded sets: service name, status code, endpoint template — never raw IDs.

## Q9. PromQL basics: how do you compute a request rate and a p95 latency?

```promql
# requests/sec per service, over 5-minute windows
sum by (service) (rate(http_requests_total[5m]))

# error ratio per service
sum by (service) (rate(http_requests_total{status=~"5.."}[5m]))
  / sum by (service) (rate(http_requests_total[5m]))

# 95th percentile latency from a histogram
histogram_quantile(0.95,
  sum by (le, service) (rate(http_request_duration_seconds_bucket[5m])))
```

`rate()` turns a counter into per-second change over a window; `sum by` aggregates across instances while keeping the label you care about; `histogram_quantile` interpolates the percentile from buckets.

## Q10. Why is average latency misleading, and why percentiles?

An average hides the tail: 99 fast requests and 1 request taking 10s average to something that looks fine — but that one user had a terrible experience. Percentiles expose the tail: **p50** = typical, **p95/p99** = what your unlucky users get. SLOs are written on percentiles ("99% under 300ms"), never on averages.

## Q11. How does alerting work in the Prometheus ecosystem?

1. **Alerting rules** in Prometheus evaluate PromQL expressions on an interval, e.g. `error_ratio > 0.05 for: 5m`.
2. A rule that stays true through its `for:` window fires and is sent to **Alertmanager**.
3. Alertmanager handles **grouping** (100 pod alerts → 1 notification), **routing** (severity=critical → PagerDuty, warning → email), **silences** (mute during maintenance), and **inhibitions** (a firing "node down" alert suppresses its child alerts).

Prometheus decides *what* is wrong; Alertmanager decides *who hears about it and how*.

## Q12. What makes a good alert?

- **Symptom-based, not cause-based**: alert on "checkout error ratio > 5%", not "CPU > 80%" — high CPU with healthy checkouts is not a page-worthy event.
- **Actionable**: every alert must have something a human can do. If the answer is "huh, weird", it shouldn't page anyone.
- **Severity-tiered**: critical = wake someone, warning = look during work hours.
- Linked to a **runbook**, and reviewed regularly — an alert that fires weekly and gets ignored is worse than no alert.

## Q13. What is alert fatigue and how do you fight it?

Alert fatigue = so many noisy/low-value alerts that humans start ignoring all of them — including the real one. It is the main way alerting systems fail in practice. Fight it by: alerting on symptoms/SLO burn rather than every threshold, tuning `for:` windows to skip blips, grouping related alerts, deleting alerts nobody ever acts on, and reviewing alert history monthly. In the lab, fewer than a dozen well-chosen alerts beat a hundred thresholds.

## Q14. What is Grafana's role, and does it store data?

Grafana is the **visualization and exploration layer** — it stores nothing itself. It connects to **datasources** (Prometheus for metrics, Loki for logs, Tempo/Jaeger for traces), and you build dashboards with panels querying them. Dashboards can be defined as code (JSON/provisioning), which fits the IaC approach of the lab: the whole observability stack is reproducible from files.

## Q15. What makes a good dashboard?

- **Top-down structure**: one overview row with golden signals (traffic, errors, latency, saturation), then drill-down rows per service.
- **Few, purposeful panels** — a dashboard with 40 panels answers nothing.
- **Variables** (templating) for service/instance/environment so one dashboard serves everything.
- Consistent units and thresholds (green/red zones), and time ranges that match the question ("last 6h" for incident review, "last 30d" for SLO).

## Q16. How is the lab wired with Docker Compose?

Each component is a service in one Compose file: the e-commerce app services, `prometheus` (config mounted from a file, TSDB in a named **volume** so data survives restarts), `grafana` (provisioned datasources + dashboards as code), `node_exporter`, `alertmanager`. Key details: a shared Docker **network** so Prometheus resolves services by container name; `depends_on` + **healthchecks** for startup order; volumes for anything stateful.

## Q17. How do you monitor the containers themselves?

With **cAdvisor** (per-container CPU/memory/network/filesystem metrics, scraped by Prometheus) plus **node_exporter** for the host. That covers the USE method for infrastructure: utilization (CPU/memory vs limits), saturation (throttling, swap), errors (OOM kills, restarts — `container_oom_events_total`, restart counts).

## Q18. What is IaC, and why Terraform in this lab?

Infrastructure as Code = infrastructure defined in versioned, reviewable files instead of manual clicks. Terraform specifically: **declarative** (you describe the desired end state, not the steps), **provider-based** (one tool for cloud VMs, DNS, Grafana dashboards, …), with a **plan** step that shows exactly what will change before it happens. In the lab it makes the whole environment reproducible: destroy it, `terraform apply`, it's back.

## Q19. What is the Terraform state?

The state file is Terraform's memory: a mapping between your configuration and the real resources it created (IDs, attributes). Terraform compares config ↔ state ↔ reality to compute the plan. Consequences: never edit resources by hand (creates **drift**), never edit the state by hand, and in teams use **remote state** (S3/GCS backend) with **locking** so two applies can't corrupt it.

## Q20. What do plan, apply and destroy do? What is drift?

- `terraform plan` — dry run: shows the diff between config + state + real world.
- `terraform apply` — executes the plan (creates/updates/destroys).
- `terraform destroy` — tears down everything in the state.

**Drift** = reality diverging from config (someone changed a resource manually). `plan` detects it; the fix is to apply (re-impose the config) or codify the change.

## Q21. Walk me through it: checkout latency suddenly spikes in the shop.

1. **Confirm the symptom**: checkout dashboard — p95/p99 latency (not average), error ratio, request rate. Is it latency only, or errors too?
2. **Localize with RED per service**: which service's duration jumped — frontend, cart, payment, DB?
3. **Correlate**: what changed at that timestamp — deploy, traffic spike, a dependency? (Annotations on the dashboard.)
4. **Drill into the culprit**: its USE metrics (CPU saturation? connection pool exhausted? GC pauses?), then its logs/traces for the specific slow operation.
5. **Mitigate first, fix second**: scale/restart/rollback to stop user pain, then root-cause calmly.

The answer they want to hear: *metrics → which service → why*, not "I'd SSH into the server and look around".

## Q22. Payments fail silently — orders are placed but payments don't go through. Which alert catches it?

Infrastructure metrics stay green (no 500s, no CPU spike) — that's the trap. You need a **business-level metric**: the app counts `payments_attempted_total` and `payments_succeeded_total`, and the alert is on the ratio:

```promql
sum(rate(payments_succeeded_total[10m]))
  / sum(rate(payments_attempted_total[10m])) < 0.95
```

Lesson: technical metrics tell you the system is *up*; business metrics tell you it's *working*. Critical user journeys deserve their own success-rate SLIs.

## Q23. Prometheus itself dies. What happens, and how do you protect against it?

Everything goes blind: scrapes stop, alerts stop firing — and the dangerous part is **silence looks like health**. Defenses: run two identical Prometheus instances (HA pairs) scraping the same targets with Alertmanager deduplicating notifications; a **dead man's switch** — a tiny always-firing alert whose *absence* (delivered via an external watchdog like healthchecks.io) pages you; and for long-term storage/scale, **remote write** to Thanos/Mimir/VictoriaMetrics. Monitor the monitoring.
