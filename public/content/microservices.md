### Q1. What are microservices, and why use them instead of a monolith?

Microservices is an architecture where an application is divided into small, independently deployable services, each responsible for a specific business capability. They are useful for independent deployment, scaling, team autonomy, and fault isolation, but they introduce distributed-system complexity such as networking, consistency, and observability.

### Q2. How do microservices communicate with each other?

Microservices can communicate synchronously using protocols such as REST or gRPC, where the caller waits for a response, or asynchronously through message brokers such as Kafka or RabbitMQ, where services exchange events or messages without waiting for an immediate response.

### Q3. What is an API Gateway, and why do we use it?

Service discovery is the mechanism that allows microservices to dynamically find the network location of other services. This avoids hardcoding IP addresses, which can change because of scaling or restarts. In Kubernetes, service discovery is typically handled through Services and DNS.

### Q4. What is service discovery?

Service discovery is the mechanism that allows microservices to dynamically find the network location of other services. This avoids hardcoding IP addresses, which can change because of scaling or restarts. In Kubernetes, service discovery is typically handled through Services and DNS.

### Q5. What is the difference between synchronous and asynchronous communication?

Synchronous communication means the caller waits for a response, as with REST or gRPC. Asynchronous communication means services exchange messages or events through a broker such as RabbitMQ or Kafka without requiring an immediate response.

### Q6. When should you use REST/gRPC vs RabbitMQ/Kafka?

I would use REST or gRPC when a service needs an immediate response from another service. I would use RabbitMQ or Kafka when communication can be asynchronous, especially for events, background processing, decoupling services, or handling spikes in workload.

### Q7. Why are timeouts important in microservices?

Timeouts are important because remote service calls can fail or become slow. A timeout limits how long the caller waits, helping prevent blocked threads, resource exhaustion, and cascading failures.

### Q8. How do retries work, and why can retries be dangerous?

![](/img/b371b38f7a.png)

### Q9. What is the Circuit Breaker pattern?

The Circuit Breaker pattern prevents repeated calls to a failing service. After a failure threshold is reached, the circuit opens and requests fail fast for some time. Later, it enters a half-open state to test whether the service has recovered.

**Circuit breaker = stop calling a broken service for a while.**

### Q10. What is idempotency, and why is it important in microservices?

**Idempotency = retry safely without creating duplicate effects.**
