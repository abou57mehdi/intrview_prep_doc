1. How does a request flow from a browser to a Kubernetes pod?

2. What happens internally when you run a Docker container?

3. How does Kubernetes decide which node should run a pod?

4. Difference between Readiness, Liveness, and Startup Probes.

5. Why would a pod be Running but the application still be unavailable?

6. Explain the complete lifecycle of a CI/CD pipeline from commit to production.

7. How does Terraform build and execute its dependency graph?

8. What is Terraform Drift, and how do you handle it?

9. How does Terraform state locking work with S3 and DynamoDB?

10. How do you design reusable Terraform modules for enterprise projects?

11. Explain the difference between Rolling, Blue-Green, and Canary deployments.

12. How would you implement a zero-downtime deployment?

13. How do you secure secrets across CI/CD, Kubernetes, and cloud services?

14. Explain IAM Roles vs IAM Policies with a real-world scenario.

15. How do you troubleshoot intermittent 503 errors in Kubernetes?

16. How do you identify the bottleneck when an application becomes slow in production?

17. Difference between logs, metrics, and traces. When do you use each?

18. How do you design monitoring and alerting to reduce alert fatigue?

19. Explain a production incident you resolved and your RCA approach.

20. If a deployment fails midway in production, how do you recover safely?

1. Explain how CI/CD works end-to-end in a production environment.

2. Difference between Blue-Green and Canary deployments - when do you use each?

3. How does Kubernetes schedule a Pod? Walk me through the control-plane process.

4. How do you debug a CrashLoopBackOff or pending pod in Kubernetes?

5. What happens when a Terraform apply fails halfway?

6. How do you handle secrets securely in Kubernetes or Terraform?

7. Explain state locking in Terraform - why is it important?

8. How would you design logging and monitoring for a microservices architecture?

9. How do you reduce AWS costs without compromising performance?

10. How do you secure a CI/CD pipeline?

11. What is GitOps and how is it different from traditional CI/CD?

12. How would you recover from a failed deployment in production?

13. Explain the difference between service mesh (Istio/Linkerd) and an ingress controller.

14. How do containers communicate inside Kubernetes?

15. What’s the difference between ReplicaSet, Deployment and StatefulSet?

16. When would you use SQS over Kafka or vice-versa?

17. Explain horizontal vs vertical scaling in real infra scenarios.

18. Describe how you’d set up observability (logs, metrics, traces).

19. What’s the difference between mutable and immutable infrastructure?

20. Your service goes down at 2 AM. How do you approach troubleshooting?

# Q1. Explain how CI/CD works end-to-end in a production environment

![](/img/005a4c5896.png)

# Q2. Blue-Green vs Canary Deployments — when do you use each?

Blue-Green uses two environments: the old and new versions. Once the new version is validated, we switch all traffic to it, which also makes rollback very fast.

Canary gradually sends traffic to the new version, for example 5%, 25%, then 100%, while monitoring errors and latency.

I use Blue-Green when I want a clean switch and fast rollback, and Canary when I want to test a release on real production traffic with limited risk.

![](/img/c4ab53e34b.png)

# Q3. How does Kubernetes schedule a Pod?

When a Pod is created, the request goes through the API server and the desired state is stored in etcd. The scheduler detects the unscheduled Pod, filters nodes based on requirements like CPU, memory, affinity and taints, then scores the valid nodes and selects one. The kubelet on that node sees the assignment and asks the container runtime to pull the image and start the containers.

![](/img/c4a8539fce.png)

# Q4. How do you debug a CrashLoopBackOff or Pending Pod?

![](/img/289962fc93.png)

CrashLoopBackOff → logs.      Pending → events/scheduling.

# Q5 — What happens when terraform apply fails halfway?

If Terraform apply fails halfway, Terraform doesn't automatically roll back all previous changes. Resources successfully created before the failure may remain, and Terraform records successful operations in its state. I would investigate and fix the error, run `terraform plan` again to understand the current state, and then rerun `terraform apply` to converge the infrastructure to the desired state.

**Q6 — How do you handle secrets securely in Kubernetes or Terraform?**

## 🎤 Interview Answer

I never hardcode secrets or commit them to Git. I store them in Kubernetes Secrets or preferably an external secret manager such as Vault or AWS Secrets Manager, restrict access using RBAC or IAM, and enable encryption at rest. For Terraform, I also secure the remote state because it can contain sensitive data. Finally, I use secret rotation and least-privilege access.

### 🧠 Memory

Store → Access → Encrypt → Rotate

# Q7 — Explain Terraform State Locking

Lock → Apply → Unlock

Why? → Prevent concurrent state modification.

# Q8 — How would you design logging and monitoring for microservices?

“For microservices, I centralize observability around three pillars: logs, metrics and traces. I aggregate structured logs using something like ELK or Loki, collect metrics with Prometheus and visualize them in Grafana, and use OpenTelemetry for distributed tracing. I also configure alerts for important conditions like high error rates, latency or service unavailability.”

### 🧠 Memory

**Logs → What happened?  
Metrics → Is it healthy?  
Traces → Where did it happen?  
Alerts → Tell me when I need to act.**

# Q9 — How do you reduce AWS costs without compromising performance?

AWS Cost Optimization Checklist

- Right-sizing — avoid oversized resources.
- Auto Scaling — adapt capacity to demand.
- Pricing models — choose the appropriate purchasing option.
- Storage optimization — avoid expensive unnecessary storage.
- Cost monitoring — track spending and detect waste.

# Q10. How do you secure a CI/CD pipeline?

CI/CD Security Checklist

- Secrets management — protect credentials.
- Least privilege — restrict permissions.
- Code and dependency scanning — detect vulnerabilities.
- Container scanning — secure Docker images.
- Deployment protection — approvals and access controls.
- Monitoring and auditing — track pipeline activity.

# Q11. What is GitOps and how is it different from traditional CI/CD?

GitOps is an approach to managing infrastructure and deployments where Git acts as the single source of truth for the desired state.

Tools like Argo CD continuously monitor Git and synchronize the Kubernetes cluster with the configuration stored in the repository.

Unlike traditional CI/CD, where pipelines typically push deployments, GitOps uses a pull-based approach.

It improves consistency, traceability, and rollback through version control.

In practice, CI builds and tests the application, while GitOps handles deployment synchronization.

# Q12. How would you recover from a failed deployment in production?

First, I would assess the impact of the failure using monitoring, logs, and health checks. If the deployment affects production availability, I would prioritize restoring service by rolling back to the last stable version. In Kubernetes, I can use `kubectl rollout undo` to revert a Deployment. After recovery, I would verify application health and investigate the root cause before redeploying a fix. To minimize deployment risks, I would also use strategies like blue-green or canary deployments.

# Q13. Explain the difference between a Service Mesh (Istio/Linkerd) and an Ingress Controller.

Ingress Controller : Manages incoming traffic from outside the Kubernetes cluster to services inside the cluster.

![](/img/a031a1702b.png)

Service Mesh: Manages communication between services inside the cluster (service-to-service communication).

An Ingress Controller manages incoming external traffic into a Kubernetes cluster, typically using HTTP/HTTPS routing rules to direct requests to different services.

A Service Mesh, such as Istio or Linkerd, manages internal communication between microservices. It provides features like mutual TLS, traffic management, retries, and observability.

# Q15. What's the difference between ReplicaSet, Deployment, and StatefulSet?

A ReplicaSet ensures that a specified number of Pod replicas are always running.

A Deployment manages ReplicaSets and provides features like scaling, rolling updates, and rollbacks. It's commonly used for stateless applications.

A StatefulSet is designed for stateful applications that require stable Pod identities, predictable network names, and persistent storage.

For example, I would use Deployments for frontend and backend services, and a StatefulSet for a database running inside Kubernetes.![](/img/0635a2bf1a.png)

# Q16. When would you use Amazon SQS over Kafka, or vice versa?

Amazon SQS is a fully managed message queue used for asynchronous communication and background job processing. Kafka is a distributed event-streaming platform designed for high-throughput data processing and event replay.

I would choose SQS for tasks like background email processing or order processing, and Kafka for real-time analytics and event-driven architectures where multiple services consume the same events.

The choice depends on throughput, message retention, ordering, and replay requirements.

![](/img/0abdaa841f.png)

## Q17. Explain horizontal vs vertical scaling in real infrastructure scenarios.

Vertical scaling means increasing the resources of an existing server, such as CPU and RAM. Horizontal scaling means adding more servers or instances to distribute the workload. Vertical scaling is simpler but has hardware limitations, while horizontal scaling offers better availability and scalability. In cloud environments, I generally prefer horizontal scaling for applications that need to handle changing traffic .
