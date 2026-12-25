## 1. What are the important features introduced in Java 17?

Java 17 is an LTS release. Some important features available by Java 17 include **Records, Sealed Classes, Pattern Matching for** `instanceof`**, Text Blocks, and Switch Expressions**.

Java 17 also brings significant JVM improvements, garbage-collector improvements, better performance, stronger security, and better container awareness compared with Java 8.

**2. Why upgrade from Java 8 to Java 17 even if we don't use Records or Sealed Classes?**

Even if we don't use the new language features, Java 17 gives us JVM performance improvements, better garbage collectors, improved security, better container support, and long-term support.

For backend applications, these improvements can reduce memory usage and improve performance without necessarily changing the application code.

![](/img/3067dd42d4.png)

**3. Advantages of Java 17 over Java 8**

Java 17 gives us a more modern language, improved JVM performance, newer garbage collectors, better container support, security improvements, and LTS support. For backend systems, those runtime improvements are valuable even if we don't immediately adopt all the newer language features

**4. What major features were introduced in Java 8?**

Java 8 was a major Java release because it introduced functional-programming concepts and several APIs that are still heavily used in backend development.

The most important features to know are:

- Lambda expressions
- Stream API
- Functional interfaces
- Method references
- Default and static methods in interfaces
- Optional
- New Date/Time API (`java.time`)

# 5. What is a default method in an interface? Why was it introduced?

A default method is a method in an interface that provides an implementation using the `default` keyword. It was introduced in Java 8 mainly for backward compatibility, allowing interfaces to evolve by adding new methods without forcing all existing implementing classes to implement those methods.

**6. What is a static method in Java, and why is it useful?**

A static method belongs to the class rather than to an instance, so it can be called without creating an object. It's useful for operations that don't depend on object state, such as utility or factory methods. Since Java 8, interfaces can also contain static methods, which allows related utility functionality to stay inside the interface.

# 7. What is the Stream API?

The Stream API was introduced in Java 8 to process collections in a declarative and functional way. A stream creates a pipeline of operations such as `filter`, `map`, `sorted`, and `reduce`. Intermediate operations return another stream and are generally evaluated lazily, while a terminal operation such as `collect`, `count`, or `forEach` triggers the processing and produces a result. A stream itself doesn't store the data; it processes data from a source.

# 8. What is a method reference?

A method reference is a concise alternative to a lambda expression when the lambda only calls an existing method. It uses the `::` operator. For example, `user -> user.getName()` can be written as `User::getName`. It improves readability when an existing method already matches the required functional interface.

**9. Given a list of** `Person` **objects containing name and age, sort by age in ascending order using Java 8**

In Java 8, I can use the `Comparator` API with a method reference. For ascending age, I would write `people.sort(Comparator.comparingInt(Person::getAge))`. If I don't want to modify the original list, I can use the Stream API with `sorted()` and collect the result into a new list.

# 10. What is the difference between map() and flatMap()?

`map()` transforms each element of a stream into another value. For example, I can map a `Person` to their name. `flatMap()` is useful when each element produces multiple or nested elements. It performs the mapping and then flattens the results into one stream. For example, if every person has a list of phone numbers, `map()` could give me a stream of lists, while `flatMap()` gives me one stream containing all the phone numbers.

**11. Why do we use Spring Boot?**

Before Spring Boot, creating a Spring application required a lot of manual configuration: dependencies, XML/Java configuration, application server setup, etc.

Spring Boot simplifies this by giving us sensible defaults and automatically configuring common infrastructure.

The main advantages are:

- Auto-configuration
- Starter dependencies
- Embedded servers like Tomcat
- Less boilerplate/configuration
- Production-ready features through Actuator
- Easy external configuration with `application.properties` / `application.yml`
- Very convenient for REST APIs and microservices

**12. What is auto-configuration in Spring Boot?**

Auto-configuration is a Spring Boot feature that automatically configures beans based on what's available on the classpath, existing beans, and application properties. For example, if Spring Data JPA and a database driver are present, Spring Boot can automatically configure the DataSource and JPA infrastructure. It uses conditional configuration, so if I define my own bean or configuration, Spring Boot can back off and use my custom configuration instead.

# 13. What is @SpringBootApplication?

@SpringBootApplication

│

├── @SpringBootConfiguration

│

├── @EnableAutoConfiguration

│

└── @ComponentScan

# 14. What is @ComponentScan?

Spring needs to know which classes should become **beans managed by the Spring IoC container**.

### Q15. What is Inversion of Control (IoC)?

Inversion of Control means that instead of application classes being responsible for creating and managing their dependencies, that responsibility is transferred to a framework or container. In Spring, the IoC container creates, configures, and manages the lifecycle of beans.

### Q16. What is Dependency Injection (DI), and how is it related to IoC?

Dependency Injection is a design pattern where a class receives its dependencies from an external source instead of creating them itself. In Spring, the IoC container creates the required beans and injects them into dependent classes, preferably through constructor injection. IoC is the broader principle, while Dependency Injection is the mechanism Spring commonly uses to implement IoC.

# 17. What is a Circuit Breaker in Microservices?

A Circuit Breaker is a resilience pattern used in microservices to prevent repeated calls to a failing downstream service and avoid cascading failures. It typically has three states: closed, open, and half-open. In the closed state requests flow normally; when failures exceed a configured threshold, the circuit opens and calls fail fast or use a fallback. After a waiting period, it moves to half-open and allows some requests to check whether the service has recovered. In Spring Boot, Resilience4j is commonly used to implement this pattern.

# 18. What is Service Discovery, and why is it needed?

Service instances can be created, terminated, restarted, or scaled dynamically, so their network addresses may change. Service discovery allows other services to locate healthy instances without hardcoding their IP addresses and ports.

**19. Why is HashMap not thread-safe?**

HashMap is not designed for concurrent access by multiple threads. If multiple threads modify it simultaneously, race conditions can occur, potentially causing lost updates or inconsistent data. For concurrent access, ConcurrentHashMap is a better choice.

# 20. How does ConcurrentHashMap work internally?

ConcurrentHashMap allows multiple threads to access and update the map safely. It uses CAS (Compare-And-Swap) operations and synchronized blocks at the bucket level instead of locking the entire map, improving concurrency and performance.

# 21. Why doesn't volatile make i++ thread-safe?

Volatile guarantees visibility of changes between threads, but it doesn't guarantee atomicity. Since i++ involves reading, incrementing, and writing, multiple threads can interfere with each other. AtomicInteger or synchronization should be used instead.

# 22. What happens when two different keys have the same hashCode()?

This is called a hash collision. Both keys are assigned to the same bucket, and HashMap uses equals() to distinguish between them. In Java 8+, heavily populated buckets can be converted from linked lists into balanced trees to improve lookup performance.

# 23. When would you choose AtomicInteger over synchronized?

I would choose AtomicInteger for simple thread-safe operations, such as incrementing a counter, because it uses atomic operations without explicit locking. I would use synchronized when protecting more complex operations involving multiple shared variables.

# 24. How does the JVM decide that an object is eligible for Garbage Collection?

An object becomes eligible for garbage collection when it is no longer reachable from any GC root, such as active thread stacks, static references, or JNI references. The garbage collector identifies unreachable objects and can reclaim their memory.

# 25. Your application suddenly throws OutOfMemoryError. What would you check first?

I would first identify the type of OutOfMemoryError and inspect JVM memory usage. Then I would take a heap dump and analyze it using tools like VisualVM or Eclipse MAT to identify memory leaks, excessive object creation, or insufficient heap allocation.

# 26. How can ThreadLocal create a memory leak?

ThreadLocal stores data independently for each thread. In thread pools, threads are reused, so ThreadLocal values may remain attached to long-lived threads. If they are not cleaned up, they can cause memory leaks. I would use ThreadLocal.remove() in a finally block.

# 27. What is the difference between wait(), sleep(), and join()?

- **wait():** Makes a thread wait for notification and releases the object's monitor.
- **sleep():** Pauses the current thread for a specified time without releasing locks.
- **join():** Makes the current thread wait until another thread finishes.

notez bien :

**Exclusive lock:** Updating a bank balance or editing a document—only one writer at a time.

**Shared lock:** Reading a cached config or querying rows—many readers at once, blocked only when someone is writing.

![](/img/4e834001d1.png)

Most Java developers get the first 5 questions right.

But the last 5 usually expose the gaps.

Try these 15 Advanced Java interview questions without checking Google:

1. Why is HashMap not thread-safe?

2. How does ConcurrentHashMap work internally?

3. Why doesn't volatile make i++ thread-safe?

4. What happens when two different keys have the same hashCode()?

5. When would you choose AtomicInteger over synchronized?

6. How does the JVM decide that an object is eligible for Garbage Collection?

7. Your application suddenly throws OutOfMemoryError. What would you check first?

8. How can ThreadLocal create a memory leak?

9. What is the difference between wait(), sleep(), and join()?

10. How would you detect a deadlock in a production Java application?

11. How does CompletableFuture execute asynchronous tasks?

12. What happens internally when a Java class is loaded?

13. Why are immutable objects useful in multithreaded applications?

14. Your application has frequent long GC pauses. How would you troubleshoot them?

15. Your Java application suddenly has thousands of threads. What could be causing it?

.
