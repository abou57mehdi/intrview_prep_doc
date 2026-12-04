### Q1. What is system design, and what is the interviewer actually testing?

**System design** is the process of deciding how the major parts of a software system should work together so the system meets its requirements.

System design is the process of defining the architecture, components, data flow, storage, scalability, and reliability of a software system. In an interview, the goal is not to find one perfect architecture, but to show a structured way of thinking and justify design decisions and trade-offs.

### Q2. What are functional and non-functional requirements?

Functional requirements describe the system’s features and behaviors, while non-functional requirements describe qualities such as scalability, latency, availability, durability, and security.

![](/img/3093c657aa.png)

### Q3. What is vertical scaling vs horizontal scaling?

![](/img/c6788131e2.png)

### Q4. What is a Load Balancer?

A load balancer distributes incoming traffic across multiple backend servers to improve scalability and availability. It can also perform health checks and stop routing requests to unhealthy instances.

![](/img/2dc7afd0ea.png)

### Q5. What is the difference between stateless and stateful servers?

A stateless server does not depend on local session state between requests, which makes horizontal scaling easier. A stateful server keeps client-specific state locally, so requests may need to return to the same instance or use shared session storage.

### Q6. What is caching, and why do we use it?

Caching stores frequently accessed data in a faster storage layer, such as Redis, to reduce latency and database load. The main challenge is keeping cached data consistent with the source of truth when data changes.

### Q7. SQL vs NoSQL — when would you choose each?

I would choose SQL when I need strong consistency, transactions, and relational queries. I would choose NoSQL when I need flexible schemas, horizontal scalability, or very high throughput for specific access patterns. The choice depends on the system requirements rather than one being universally better.

![](/img/84bbd824b8.png)

### Q8. What is database replication?

Database replication means maintaining copies of the same data across multiple database servers. A common primary-replica setup sends writes to the primary and distributes reads across replicas, improving read scalability and availability.

### Q9. What is database sharding?

Sharding is a horizontal database partitioning technique where data is split across multiple database servers. Each shard stores only part of the total dataset, which helps scale storage and throughput. The main challenges are choosing a good shard key and handling cross-shard operations.

![](/img/585dfe2677.png)

### Q10. What is a message queue, and why do we use it?

A message queue allows services to communicate asynchronously by sending messages through a broker. It helps decouple components, process background jobs, handle traffic spikes, and improve reliability when downstream services are temporarily unavailable.

### Q11. What is a CDN, and why do we use it?

A CDN is a distributed network of servers that caches and serves content from locations closer to users. It reduces latency, decreases load on the origin server, and improves availability for static content.

![](/img/3514b36836.png)

### Q12. What is the CAP theorem?

The CAP theorem states that during a network partition, a distributed system must trade off between consistency and availability. Partition tolerance is generally required in distributed systems, so the practical choice is often whether to favor consistency or availability during failures.

![](/img/143a1b897a.png)![](/img/68dc2f4485.png)

### Q13. What is consistency vs eventual consistency?

**Strong consistency** means that after a successful write, every read should see the latest value.

**Eventual consistency** means different replicas may temporarily return older data, but they will converge to the same value after some time.

### Q15. What is idempotency in system design?

An operation is **idempotent** if repeating the same request produces the **same final effect** as executing it once.

**Idempotency = safe retries without duplicate effects.**

### Q16. What is observability in system design?

**Observability means being able to understand what is happening inside a system by looking at its outputs and telemetry.**

**The three main pillars are:**

- **Logs → detailed event records**
- **Metrics → numbers over time, like CPU, latency, error rate**
- **Traces → follow one request across multiple services**

**Telemetry = data emitted by the system for monitoring and understanding it.**

### Q17. How do you estimate scale in a system design interview?

Capacity estimation helps determine the expected traffic, storage, and throughput of the system. I usually estimate active users, requests per second, read/write ratio, data size, and peak traffic before choosing the architecture.

### Q19. What is fault tolerance and high availability?

Fault tolerance is the ability of a system to continue operating when one or more components fail. High availability focuses on minimizing downtime and keeping the service accessible, often through redundancy, replication, health checks, and failover mechanisms.

btww :  you can have redundancy without scaling , they are not the same concept .

### Q20. What is a single point of failure?

SPOF = one component fails → whole system suffers.

### Q21. How do you start a system design interview question?

![](/img/a0c8ca502c.png)

### HLD Practice 1 — Design a URL Shortener
