# Java Deep Dive

The hard half of Java/Spring interviews — the questions that separate "used it" from "understands it". Complements the `java_backend` tab (quick revision notes); this one goes deep. Includes the answers to the 5 advanced questions listed but never answered there.

---

# Spring Internals

## Q1. How does `@Transactional` actually work?

Spring wraps your bean in a **proxy**. Callers never touch your object directly — they call the proxy, which begins a transaction, invokes your method, then commits (or rolls back on a runtime exception):

![Proxy flow: caller → proxy (begin tx, invoke, commit/rollback) → real bean](/img/diagrams/java-transactional-proxy.svg)

Consequences worth saying: rollback happens **only on unchecked exceptions by default** (`rollbackFor` to change); the annotation does nothing without the proxy in the call path; `readOnly = true` is a hint that lets Hibernate skip dirty checking.

## Q2. Why does calling a `@Transactional` method from the same class do nothing?

**Self-invocation bypasses the proxy.** `this.methodB()` inside `methodA()` is a plain Java method call — it never goes through the proxy, so no transaction is started (see the dashed line in the Q1 diagram). This is the most common `@Transactional` bug in real codebases.

Fixes: move `methodB` to another bean (cleanest), inject the proxy into itself (`@Lazy` self-injection), or use `TransactionTemplate` for programmatic control.

## Q3. What are the `@Transactional` propagation levels?

| Level | Behavior | Use case |
|---|---|---|
| `REQUIRED` (default) | Join existing tx, or create one | Almost everything |
| `REQUIRES_NEW` | Suspend current, start fresh tx | Audit logs that must persist even if the main tx rolls back |
| `NESTED` | Savepoint inside the current tx | Partial rollback of a sub-operation |
| `SUPPORTS` | Join if present, else non-transactional | Read utilities |
| `MANDATORY` | Must have an existing tx, else exception | Enforcing a contract |

Know `REQUIRED` vs `REQUIRES_NEW` cold — it's the follow-up 90% of the time.

## Q4. What are Spring bean scopes?

- **singleton** (default) — one instance per container; must be **stateless** to be thread-safe
- **prototype** — new instance per injection/lookup
- **request / session** (web apps) — one per HTTP request / session

**Trap:** injecting a prototype bean into a singleton gives you *one* prototype instance forever (injected once at creation). Fix: `ObjectProvider<PrototypeBean>` or a lookup method.

## Q5. Constructor injection vs field injection?

**Constructor, always**, and the reasons are a great answer: dependencies are explicit and **required** (the object can't exist half-wired), fields can be `final`, tests just call `new Service(mock)` without Spring, and circular dependencies fail **at startup** instead of hiding. Field `@Autowired` hides all three problems — and with a single constructor, you don't even need the annotation.

## Q6. How do you handle exceptions globally in Spring?

`@RestControllerAdvice` + `@ExceptionHandler` — one place mapping exceptions to HTTP responses:

```java
@RestControllerAdvice
public class ApiErrors {
  @ExceptionHandler(OrderNotFoundException.class)
  ResponseEntity<ProblemDetail> notFound(OrderNotFoundException e) {
    return ResponseEntity.status(404).body(ProblemDetail.forStatusAndDetail(NOT_FOUND, e.getMessage()));
  }
}
```

Bonus points: mention Spring's **exception translation** (persistence exceptions become `DataAccessException` — unchecked, so no try/catch boilerplate leaks into controllers) and consistent error bodies (`ProblemDetail`, RFC 7807).

## Q7. What happens when a request hits a Spring MVC application?

1. `DispatcherServlet` receives the request (the front controller)
2. **HandlerMapping** finds the controller method for the URL
3. Registered **interceptors** run preHandle
4. Argument resolvers bind params/body (`@PathVariable`, `@RequestBody` + validation)
5. Your **controller → service → repository** chain runs
6. Return value goes through `HttpMessageConverter` (object → JSON) and back

Knowing this chain is what makes filters vs interceptors vs AOP a non-trick question.

---

# JPA / Hibernate

## Q8. What is the N+1 problem?

Loading a list fires 1 query, then **lazy-loading a relation inside a loop fires 1 query per row** — 100 orders = 101 queries. The most-asked Spring/JPA question:

![N+1: one query for orders plus one per order for items, versus a single join fetch](/img/diagrams/java-n1.svg)

Fixes: `JOIN FETCH` in JPQL, `@EntityGraph`, batch fetching, or DTO projections for read-only lists. Detect it in dev with `spring.jpa.show-sql` or a datasource proxy counting queries per request.

## Q9. Lazy vs eager loading?

**Lazy** (default for `@OneToMany`): the relation is a proxy, loaded on first access — efficient but throws `LazyInitializationException` if touched outside a session (e.g. in the view). **Eager**: loaded immediately with the parent — simple but silently fetches graphs you don't need.

The trap: `spring.jpa.open-in-view=true` (the default!) keeps the session open during view rendering, hiding lazy exceptions *and* letting queries fire during rendering — N+1 in your HTTP response time. Serious apps disable it and fetch explicitly.

## Q10. What is the persistence context, and what is the entity lifecycle?

The persistence context (first-level cache, per transaction) tracks entities the `EntityManager` knows about:

- **transient** — `new Order()`, unknown to JPA
- **persistent** — attached; **dirty checking** compares snapshots at flush, so you never call `update()` — change the field, commit, done
- **detached** — session closed; changes are NOT tracked (merge re-attaches)
- **removed** — scheduled for deletion

**flush vs commit:** flush syncs the context to the DB (SQL executes), commit ends the transaction (flush happens as part of it). Understanding this explains "why didn't my UPDATE run yet".

## Q11. Optimistic vs pessimistic locking?

| | Optimistic | Pessimistic |
|---|---|---|
| Mechanism | `@Version` column checked at commit | `SELECT ... FOR UPDATE` DB lock |
| On conflict | `OptimisticLockException` → retry | Second tx waits |
| Best when | Conflicts rare (most web apps) | Conflicts frequent / critical (inventory decrement) |
| Risk | Wasted work on retry | Deadlocks, lock contention |

**Say this out loud:** "Optimistic assumes no one else touches the row and detects it if they do; pessimistic prevents anyone from touching it. Web apps default to optimistic + retry."

---

# Java Core

## Q12. What is the equals/hashCode contract?

- `equals`: reflexive, symmetric, transitive, consistent, non-null
- If `a.equals(b)` then `a.hashCode() == b.hashCode()` — **equal objects MUST share a hash code**
- The reverse isn't required (collisions are legal)

Break the hashCode half and `HashMap`/`HashSet` silently misbehave: the object lands in a different bucket than its "equal" twin, so `contains()` returns false and you get "duplicates" in a Set. Use `Objects.equals/hash`, or records which generate both correctly.

## Q13. Why are Strings immutable in Java?

Four concrete reasons, not just "it's safer": **security** (a path/URL/SQL string can't be altered after a check), **thread safety** for free (no synchronization needed), **string pool** interning saves memory (only possible because shared strings can't change), and **cached hashCode** (computed once — that's why Strings are ideal map keys). Mutable alternative: `StringBuilder` (fast, not thread-safe) vs `StringBuffer` (synchronized, rarely needed).

## Q14. Checked vs unchecked exceptions?

**Checked** (`IOException`) — compiler forces catch/declare; for recoverable, expected external failures. **Unchecked** (`NullPointerException`, `IllegalArgumentException`) — programming errors or unrecoverable states; no forced handling.

Modern practice: prefer unchecked — checked exceptions leak through layers and force try/catch noise (Spring converts all persistence checked exceptions to unchecked for exactly this reason). Never swallow either: an empty catch block is a bug you chose to hide.

## Q15. How should Optional be used — and misused?

**For:** return types of methods that may have no result — it makes "maybe absent" part of the signature. Compose with `map`/`filter`/`orElseThrow`.

**Not for:** entity fields, method parameters, or JPA mappings.

```java
return repo.findById(id)
    .map(Order::getTotal)                    // transform if present
    .orElseThrow(() -> new OrderNotFound(id));
```

**Trap:** `orElse(expensiveDefault())` computes the default **always** — use `orElseGet(() -> expensiveDefault())`. And `optional.get()` without `isPresent` defeats the entire point.

## Q16. Comparable vs Comparator?

`Comparable<T>` — the class's **natural** ordering, one per class, implemented inside it (`compareTo`). `Comparator<T>` — an **external** strategy; many per class, passed to sort calls:

```java
people.sort(Comparator.comparing(Person::getAge)
                      .thenComparing(Person::getName)
                      .reversed());
```

**Trap:** a `compareTo` inconsistent with `equals` breaks sorted collections (`TreeSet` treats "compare == 0" as duplicate even when `equals` says different).

---

# Concurrency Deep

## Q17. How do you detect a deadlock in a production Java application?

*(One of the 5 unanswered in my notes.)*

1. **Take thread dumps**: `jstack <pid>` (or `kill -3`), several seconds apart — a deadlock shows the same threads `BLOCKED` on each other's locks every time, with `Found one Java-level deadlock` reported by jstack itself
2. **Programmatic**: `ThreadMXBean.findDeadlockedThreads()` — some teams run this on a schedule and alert
3. **Symptoms first**: throughput drops to zero on specific endpoints while CPU idles — threads parked, not busy

**Prevention is the real answer:** consistent lock ordering everywhere, tryLock with timeout, or lock-free structures.

## Q18. How does CompletableFuture execute asynchronous tasks?

*(Unanswered #11 in my notes.)*

`supplyAsync(() -> ...)` submits to an executor (**the common ForkJoinPool by default — pass your own** for IO work). The point isn't just async — it's **composition without blocking**:

```java
CompletableFuture.supplyAsync(this::fetchUser, executor)
    .thenCompose(user -> fetchOrders(user))     // flatMap for futures
    .thenCombine(fetchPromo(), (o, p) -> merge(o, p))
    .orTimeout(2, SECONDS)
    .exceptionally(ex -> fallback())
    .thenAccept(this::respond);
```

Chain stages run on whichever thread completes the previous one (or the pool). `thenApply` = map, `thenCompose` = flatMap, `thenCombine` = zip two independent futures.

## Q19. What happens when you submit a task to a thread pool?

The order surprises people — **queue before extra threads**:

![Thread pool flow: submit → core threads → queue → extra threads up to max → rejected](/img/diagrams/java-threadpool.svg)

So with an **unbounded queue, maxPoolSize is never reached** — tasks pile up until OOM. Production pools: bounded queue + explicit rejection policy = backpressure instead of a slow death. Sizing: CPU-bound ≈ cores; IO-bound ≈ cores × (1 + wait/compute).

## Q20. synchronized vs ReentrantLock?

| | synchronized | ReentrantLock |
|---|---|---|
| Release | Automatic (block exit) | Manual — `unlock()` in finally |
| Try/timeout | No | `tryLock(100, MS)` — deadlock escape hatch |
| Interruptible wait | No | `lockInterruptibly()` |
| Fairness | No | Optional fair mode (slower) |
| Multiple conditions | One wait-set | Several `Condition`s per lock |

Default to `synchronized` (simpler, JVM-optimized); reach for `ReentrantLock` when you need timeout, interruptibility, or fairness — the features ARE the answer to "when would you choose it".

## Q21. Why are immutable objects useful in multithreaded applications?

*(Unanswered #13 in my notes.)* An immutable object (all fields `final`, no setters, no leaking `this` during construction) is **thread-safe by construction**: nothing to synchronize because nothing can change. Reads never see a half-built state (the JMM guarantees final-field visibility). That's why `String`, records, and `List.copyOf` results fly around threads safely — immutability removes the problem instead of managing it.

---

# JVM

## Q22. Heap vs stack?

![JVM memory: shared heap (young/old gen) vs per-thread stacks and metaspace](/img/diagrams/java-jvm-memory.svg)

- **Heap** — all objects, shared by every thread, GC-managed. Full → `OutOfMemoryError: Java heap space`
- **Stack** — one **per thread**: method frames with local variables and return addresses. Deep/unbounded recursion → `StackOverflowError`
- **Metaspace** — class metadata (native memory, replaced PermGen)

This diagram is the map for every GC/OOM question — Q24 and Q25 in the other tab both start here.

## Q23. What happens internally when a Java class is loaded?

*(Unanswered #12 in my notes.)* Three phases:

1. **Loading** — the classloader reads the `.class` bytes (hierarchy: Bootstrap → Platform → Application; each delegates UP first — that's how core classes can't be spoofed)
2. **Linking** — *verify* (bytecode is safe), *prepare* (static fields get default values), *resolve* (symbolic references → direct)
3. **Initialization** — static initializers and `static {}` blocks run, once, thread-safely

**Trap:** initialization is lazy — a class isn't initialized until first active use (`new`, static access), which is why `static final` constants don't trigger it.

## Q24. Your application has frequent long GC pauses. How do you troubleshoot?

*(Unanswered #14 in my notes.)*

1. **Measure first**: GC logging (`-Xlog:gc*,gc+pause=info`) — how long, how often, which collector
2. **Classify**: pauses from *allocation rate* (too much garbage — profile what's being created, often it's logging/serialization in hot paths), from *heap too small* (GC runs constantly), or from a *leak* (old gen climbs and never recovers → heap dump + MAT "leak suspects")
3. **Fix the cause, then tune**: right-size heap, consider G1 region sizing, or switch to a low-pause collector (ZGC/Shenandoah) if latency is the product

**Say this out loud:** "Tuning flags before understanding the allocation pattern is guessing — the log tells you which of the three problems you have."

## Q25. Your application suddenly has thousands of threads. What could be causing it?

*(Unanswered #15 in my notes.)* Each thread costs ~1MB of stack, so thousands = memory pressure + context-switch collapse. Usual suspects:

- **`newCachedThreadPool` or an unbounded pool** — creates threads on demand, never says no
- **Thread-per-request/task code** — `new Thread(...)` inside a loop or per incoming connection
- **Blocking IO** — slow downstream holds every pool thread hostage; the pool grows trying to compensate
- **A library leaking threads** — executors created per call and never shut down

Diagnose with a thread dump: group by thread-name prefix, the guilty pool names itself.
