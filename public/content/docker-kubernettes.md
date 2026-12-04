### Q1. What is Kubernetes, and why do we use it?

Kubernetes is a container orchestration platform used to automate the deployment, scaling, and management of containerized applications. It provides features such as self-healing, load balancing, service discovery, rolling updates, and automatic scaling. For example, if a Pod crashes, Kubernetes can automatically create another one to maintain the desired number of replicas.

### Q2. What is container ?

**container** is a lightweight, isolated environment used to run an application together with everything it needs.

For example, your Spring Boot app may need:

- Java 17
- your `.jar`
- libraries
- environment configuration

**Q3. Explain Kubernetes architecture :**

![](/img/5ab5dbd153.png)

![](/img/d1878a99a5.png)

The Control Plane manages the cluster.

- API Server: main entry point. `kubectl` communicates with it.
- etcd: stores the cluster state and configuration.
- Scheduler: decides which worker node should run a new Pod.
- Controller Manager: continuously checks whether the actual state matches the desired state.

The Worker Nodes are the machines where your applications actually run.

- kubelet: agent on each node; makes sure the required Pods are running.
- kube-proxy: helps manage networking and traffic to Services.
- Pods: run your application containers.

**Q4. What is a Pod, and why doesn’t Kubernetes deploy containers directly?**

A Pod is the smallest deployable unit in Kubernetes.

A Pod is the smallest deployable unit in Kubernetes. It acts as a wrapper around one or more containers. Containers inside the same Pod share networking and can share storage. Kubernetes schedules and manages Pods rather than individual containers.

### Q5. What is the difference between a Pod, ReplicaSet, and Deployment?

![](/img/4a49d50c7e.png)

A Pod is the smallest deployable unit and contains one or more containers. A ReplicaSet ensures that a desired number of Pod replicas are running. A Deployment manages ReplicaSets and provides features such as rolling updates, rollbacks, and declarative updates

### Q6. What is a Kubernetes Service?

A Kubernetes Service provides a stable network endpoint for a set of Pods. Since Pods are ephemeral and their IP addresses can change, a Service uses labels and selectors to route traffic to the appropriate Pods. Common types are ClusterIP, NodePort, and LoadBalancer.

### Q7. What are ConfigMaps and Secrets?

![](/img/859e58d168.png)

### Q8. How does Kubernetes do self-healing and scaling?

Kubernetes provides self-healing by continuously comparing the actual state of the cluster with the desired state and recreating failed or missing Pods when necessary. For scaling, we can manually change the replica count or use the Horizontal Pod Autoscaler to automatically scale Pods based on metrics such as CPU usage.

### Q9. What are liveness, readiness, and startup probes?

Liveness checks whether the application is still healthy enough to keep running, readiness checks whether it can receive traffic, and startup probes are used for applications that need more time to initialize. A failed liveness probe can trigger a restart, while a failed readiness probe removes the Pod from Service traffic.

![](/img/2cb41ff6ff.png)

### Q10. What are Volumes, PersistentVolumes, and PersistentVolumeClaims?

![](/img/1d75fd4214.png)

**DOCKER**

### Q1. What is Docker, and why do we use it?

Docker is a containerization platform that allows applications and their dependencies to be packaged into portable containers. It helps provide consistent environments, easier deployment, isolation, and efficient resource usage compared with traditional virtual machines.

### Q2. What is the difference between a Docker image and a container?

A Docker image is an immutable template containing the application, runtime, and dependencies. A container is a running instance of an image. Multiple containers can be created from the same image.

### Q3. What is a Dockerfile?

A **Dockerfile** is a text file containing instructions Docker uses to build an image.

### Q4. What is the difference between CMD and ENTRYPOINT?

`ENTRYPOINT` defines the main executable of the container, while `CMD` provides default commands or arguments. `CMD` is easier to override at runtime, while `ENTRYPOINT` is commonly used when the container should always run the same main executable.

### Q5. What is the difference between COPY and ADD in a Dockerfile?

**COPY = simple file copy**

**ADD = copy + extra features**

### Q6. What are Docker volumes, and why do we use them?

Docker volumes are used to persist data outside the container lifecycle. They are useful for databases, uploaded files, and other data that should survive container deletion or recreation.

### Q7. What is Docker networking?

Docker networking allows containers to communicate with each other and with external systems. The default bridge network provides isolated networking on a host, while host networking shares the host network stack, and none disables networking.

**bridge = normal container network  
host = use host network  
none = no network**

### Q8. What is the difference between EXPOSE and publishing a port with -p?

`EXPOSE` documents the port the containerized application uses, while `-p` actually publishes a container port to the host so it can be accessed externally.

### Q9. What is Docker Compose?

Docker Compose is a tool for defining and running multi-container applications. It lets us configure services, networks, volumes, ports, and environment variables in a YAML file and start the whole application with a single command.

### Q10. What happens when you run docker run?

![](/img/aeae620756.png)

**Q11. How does docker works internally  ?**

![](/img/5ae5e471b2.png)
