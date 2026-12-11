# .NET

Interview Q&A for a .NET beginner — the most-asked questions, from absolute fundamentals up. Each answer assumes you know Java/Spring already: where concepts map, the notes say so (DI, ORM, N+1, async are the same ideas in new clothes).

---

# Fundamentals

## Q1. What is .NET? And what is the difference between .NET, .NET Core, and .NET Framework?

.NET is a **platform** for building apps (web, desktop, mobile, cloud); C# is the main **language** you write in. The naming history confuses everyone:

- **.NET Framework** (2002) — Windows-only, legacy
- **.NET Core** (2016) — the rewrite: cross-platform (Windows/Linux/macOS), open source, modular
- **.NET 5+** (2020, current is .NET 8/9) — Core renamed and unified; this is what "learning .NET" means today

One sentence that scores points: ".NET Framework is the old Windows-only version; modern .NET is cross-platform, and since .NET 5 the two lines merged — I target the current LTS."

## Q2. What is the CLR? What is managed code?

The **Common Language Runtime** is .NET's virtual machine. C# compiles not to machine code but to **IL** (Intermediate Language, in the DLL); at run time the CLR's **JIT compiler** turns IL into native code for the actual platform — and provides the Garbage Collector, type safety, and exception handling for free.

![CLR pipeline: C# source → Roslyn compiler → IL in a DLL → CLR (JIT, GC) → machine code](/img/diagrams/dotnet-clr.svg)

**Managed code** = code that runs on the CLR and gets those services automatically. The interview soundbite: "Java has the JVM and bytecode; .NET has the CLR and IL — same architecture, different names."

## Q3. What is the difference between a value type and a reference type?

- **Value types** (`int`, `double`, `bool`, `struct`, `DateTime`) — the data lives **inside the variable**; assignment **copies** the value
- **Reference types** (`class`, `string`, arrays, `interface` instances) — the variable holds a **reference** (pointer) to an object on the heap; assignment **shares** the object

**Trap:** changing a copied struct doesn't affect the original; changing a shared class instance does. `string` looks like a value type (immutable, `==` compares contents) but is a reference type — a deliberate design choice.

## Q4. What is boxing and unboxing? Why avoid it?

**Boxing** is wrapping a value type in an `object` on the heap (`object o = 5;`) — allocation + copy. **Unboxing** is casting it back (`int i = (int)o;`) — copy + check. Each box is a heap allocation the GC must later collect.

Avoid it in hot paths: use generics (`List<int>` never boxes; old `ArrayList` boxed every element) and typed APIs. This question is really testing "do you understand value vs reference types".

## Q5. What is the difference between a class, a struct, and an interface?

- **class** — reference type; the default choice
- **struct** — value type; for small, immutable data (a `Money`, a `Point`); no inheritance, no parameterless constructor requirement... used for performance, sparingly
- **interface** — a contract of members with no state; a class can implement many

Rule of thumb to say: "If the object has identity and lifetime, class. If it's a small value compared by contents, struct. If it's a capability contract, interface."

## Q6. What are delegates and events?

A **delegate** is a type-safe function pointer — it declares a method signature and can hold a method (or several) matching it. `Action<T>` (returns void) and `Func<T, TResult>` cover most cases, so you rarely declare your own.

An **event** is a delegate with a publisher/subscriber contract: the class *exposes* it (`public event Action<Order> OrderPlaced;`) but only *raises* it internally; subscribers do `obj.OrderPlaced += Handler;`. It's how C# does the observer pattern without letting outsiders fire your events.

## Q7. What is LINQ?

Language Integrated Query — SQL-like queries written in C# over any `IEnumerable<T>`:

```csharp
var top = orders
    .Where(o => o.Total > 100)          // lazy: builds the query
    .OrderByDescending(o => o.Total)
    .Take(5)
    .ToList();                          // executes here
```

**The trap everyone hits — deferred execution:** `Where`/`Select`/`OrderBy` don't run until you *materialize* (`ToList`, `First`, `foreach`). Building a query without executing it looks like a bug ("my filter did nothing!").

## Q8. What is the difference between `==` and `.Equals()`?

`==` for reference types compares **references** by default (same object?); `.Equals()` compares **content** and classes can override it. `string` overloads both to compare contents. Override `Equals` (and `GetHashCode` together!) whenever your class has value semantics — the contract question is identical to Java's `equals`/`hashCode`.

---

# OOP in C#

## Q9. Explain the four pillars of OOP with C# examples.

- **Encapsulation** — hide state behind properties: `private decimal _balance; public decimal Balance => _balance;` — control access, protect invariants
- **Inheritance** — `class AdminUser : User` — reuse and "is-a"
- **Polymorphism** — override base behavior: `public virtual string Role() => "user";` then `public override string Role() => "admin";`
- **Abstraction** — `abstract class` / `interface` expose *what*, hide *how*

## Q10. Abstract class vs interface?

| | Abstract class | Interface |
|---|---|---|
| Can have state (fields, constructors) | Yes | No |
| Can provide method implementations | Yes | Yes, since C# 8 (default methods) |
| Multiple inheritance | One only | Many |
| Use when | Shared base state + partial implementation | Pure capability contract (IDisposable, IEnumerable) |

Modern C# blurred the line (interfaces can have default implementations), so the answer that matters is the intent: abstract class = "family with shared DNA", interface = "can do X".

## Q11. What is the difference between overloading and overriding?

**Overloading** — same method name, different parameters, in the same class; resolved at **compile time**. **Overriding** — a child class redefining a parent's `virtual` method; resolved at **run time** based on the actual object. "Compile-time polymorphism" vs "runtime polymorphism".

## Q12. What are generics and why do they matter?

Type parameters (`List<T>`, `Dictionary<TKey, TValue>`): one implementation that works for any type, with **compile-time type safety** and **no boxing** — the compiler generates the specialized code for you. Before generics, collections were `ArrayList` of `object`: everything boxed, and casts failed at run time. Generics moved that failure to compile time, where it's cheap to fix.

---

# Async

## Q13. What do `async` and `await` do?

`await` on a `Task` means: "this method pauses **without blocking its thread** until the task completes, then continues." The compiler rewrites the method into a state machine (try/catch/finally preserved). `async` marks such methods; an `async` method returns `Task` (or `Task<T>`), not void (except event handlers).

Key insight for interviews: **async is not about creating threads** — a network call awaits with zero threads parked; it's about not renting threads while waiting.

## Q14. What is the difference between a Task and a Thread?

A **thread** is an OS worker; a **Task** is a unit of work. Tasks run on the **thread pool**: dozens of tasks multiplex onto a handful of threads. Creating raw threads is expensive (≈1MB stack each); tasks are cheap and scheduled. You almost never create a `Thread` in modern C# — `Task.Run(() => …)` or async I/O instead.

## Q15. What happens if you block on an async method (.Result / .Wait())?

You risk a **deadlock**: calling `.Result` blocks the calling thread until the task completes, but the continuation after `await` may need that very thread (e.g. a UI or ASP.NET request context) to finish — thread waits for task, task waits for thread.

Rule: **async all the way** — async methods calling async methods; only block at the very top if you must. Use `await`, never `.Result` or `.Wait()` in app code.

## Q16. What are ValueTask and when would you use it?

`ValueTask<T>` is a struct that avoids allocating a `Task` object when the result is already available (a common case: a cache hit inside an async method). Use it for **hot paths where the method completes synchronously most of the time**, and only when you've measured — the default answer remains `Task`.

---

# ASP.NET Core

## Q17. What is the MVC pattern?

**Model** (data + business logic) / **View** (UI — razor pages or a SPA) / **Controller** (handles HTTP requests, calls the model, returns a result). In an API there's no View: controllers return data directly. The interview usually just wants the separation of responsibilities and "why": testability and independent evolution.

## Q18. What is middleware?

The request-processing **pipeline**: every HTTP request passes through a chain of middleware components — each inspects/modifies the request on the way in and the response on the way out — ending at your endpoint:

![ASP.NET Core middleware pipeline: request → exception handler → routing → auth → endpoint, response unwinds back](/img/diagrams/dotnet-middleware.svg)

**Order is everything** — the exception handler must be registered *first* or it can't catch what happens later. You build this chain in `Program.cs` with `app.Use...()`.

## Q19. What is Dependency Injection in ASP.NET Core?

Built into the framework — exactly the Spring concept: you **declare dependencies via the constructor**, the container **creates and injects** them. You register services in `Program.cs`:

```csharp
builder.Services.AddScoped<IOrderService, OrderService>();   // one per HTTP request
builder.Services.AddSingleton<ICache, MemoryCache>();        // one per app
builder.Services.AddTransient<IEmailer, SmtpEmailer>();      // new every injection
```

The three lifetimes are the answer to memorize: **Singleton** (one, app-wide — must be thread-safe), **Scoped** (one per request — e.g. your DbContext), **Transient** (new every time). If you know Spring: Singleton ≈ singleton, Scoped ≈ request scope, Transient ≈ prototype.

## Q20. What does a minimal API look like, and how does it differ from controllers?

Modern .NET lets you map an endpoint to a function in one line — no controller class needed:

```csharp
app.MapGet("/orders/{id}", (int id, IOrderService svc) =>
    svc.Get(id) is { } o ? Results.Ok(o) : Results.NotFound());
```

Controllers still win for large APIs (filters, conventions, versioning); minimal APIs are the go-to for small services and microservices. Know both exist and when each fits.

## Q21. How does configuration work in ASP.NET Core?

`appsettings.json` + `appsettings.{Environment}.json`, layered by environment (Development/Staging/Production), accessed via `IConfiguration` with `builder.Configuration["Jwt:Key"]`. **Secrets never go in the json files** — connection strings and keys live in user-secrets (dev), environment variables (containers), or a vault (prod); the code reads them all through the same `IConfiguration` abstraction.

---

# Entity Framework Core

## Q22. What is EF Core?

.NET's ORM — the Hibernate of the .NET world. You write C# classes (entities) and a `DbContext`; EF maps them to tables, tracks changes, and generates SQL. Typical flow: define model → `Add-Migration` → `Update-Database` (code-first), then `db.Orders.Where(...).ToList()` instead of raw SQL.

## Q23. What are lazy loading and eager loading in EF Core?

**Eager**: fetch related data immediately with `.Include(o => o.Items)` (a JOIN). **Lazy**: related collections load on first access via proxies — convenient but hides queries, and it causes the **N+1 problem**: 1 query for the list + 1 per row's relation. It is literally the same N+1 problem as in Java/Hibernate — same fix: `Include` (fetch join), `ThenInclude`, or projections. Many teams disable lazy loading and make every query explicit.

## Q24. Code-first vs database-first?

**Code-first**: C# classes are the source of truth; migrations generate the schema (default for new apps — matches how you version everything else in git). **Database-first**: scaffold entity classes from an existing database with `dotnet ef dbcontext scaffold` (common with legacy databases). Same EF Core runtime either way.

---

# Before the Interview

## Q25. What are the absolute fundamentals I should know cold as a junior?

The 60-second self-check list — every one is a question in this tab:

1. Value vs reference types, and boxing
2. The CLR / IL / JIT story (Q2's diagram)
3. Abstract class vs interface, overloading vs overriding
4. Delegates + events (and `Action`/`Func`)
5. LINQ — **including deferred execution**
6. `async`/`await` and why `.Result` is dangerous
7. The DI lifetimes: Singleton / Scoped / Transient
8. Middleware pipeline order
9. EF Core `Include` and the N+1 problem

**Say this out loud:** "I know the fundamentals solidly and I'm honest about what I haven't used yet — I'd rather show I understand DI, async and the ORM concepts than recite syntax."

## Q26. What are records and nullable reference types?

Modern C# quality-of-life features you should mention even as a beginner:

- **Records** (`public record Order(int Id, decimal Total)`) — immutable data types with value-based equality, `ToString`, and `with` copies, generated for you. Ideal for DTOs
- **Nullable reference types** (`string?`) — the compiler warns when you might dereference null, moving NPE-class bugs to compile time

Both signal "I learn modern C#, not just old tutorials".

## Q27. ASP.NET Core vs Spring Boot — what feels familiar?

If the interviewer knows both: nearly everything maps. `Program.cs`/`builder` ≈ Spring Boot's auto-configuration; DI container ≈ Spring's (same constructor injection); middleware pipeline ≈ servlet filters/interceptors; EF Core ≈ Hibernate (same N+1, same DbContext ≈ persistence context); `async`/`await` ≈ CompletableFuture with compiler support. The concepts transfer — only the vocabulary changes.
