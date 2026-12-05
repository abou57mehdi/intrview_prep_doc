# Angular

Interview Q&A with schemas — Angular fundamentals, forms, routing, auth, and the JavaScript/API questions that come with them. Answer out loud in Recall mode; the diagrams are the part to reproduce on a whiteboard.

---

# Fundamentals

## Q1. What is Angular, and how is it different from React?

Angular is a **full framework** (Google, TypeScript-first): router, forms, DI, HTTP, testing — all built in and opinionated. React is a **UI library**: you choose your own router, state management, and form solution.

| | Angular | React |
|---|---|---|
| Nature | Full framework, "batteries included" | Library + ecosystem choices |
| Language | TypeScript by default | JS or TS |
| State updates | Zone-based change detection (signals now too) | Explicit setState / hooks |
| Dependency Injection | Built-in, hierarchical | None (context/props) |
| Learning curve | Steeper, more concepts | Smaller core, more decisions |

**Say this out loud:** "With Angular I get one supported way to do routing, forms and HTTP — less decision fatigue, more conventions to learn."

## Q2. What is data binding, and what are its types?

| Type | Syntax | Direction | Example |
|---|---|---|---|
| Interpolation | `{{ value }}` | component → view | `{{ user.name }}` |
| Property binding | `[prop]="expr"` | component → view | `[disabled]="!valid"` |
| Event binding | `(event)="handler()"` | view → component | `(click)="save()"` |
| Two-way | `[(ngModel)]="field"` | both | `[(ngModel)]="email"` |

Two-way binding is sugar: property binding down + event binding up. **Trap:** overusing `[(ngModel)]` everywhere hides data flow — prefer explicit input/output between components.

## Q3. What are Observables, and why does Angular use RxJS?

An Observable is a **stream of values over time** that you subscribe to. Unlike a Promise (one value, eager, not cancellable), an Observable is lazy, can emit many values, and can be cancelled and transformed (`map`, `filter`, `debounceTime`, `switchMap`).

Angular is built on them: `HttpClient` returns Observables, router events are Observables, reactive form value changes are Observables.

**Trap:** subscribing manually and forgetting to unsubscribe → memory leaks. Prefer the `async` pipe in templates (auto-subscribes/unsubscribes) or `takeUntilDestroyed()`.

## Q4. What does the Angular CLI give you, and what does a project look like?

`ng new` scaffolds a project; `ng generate component|service|guard ...` creates boilerplate with correct naming and wiring; `ng serve` runs a dev server; `ng build` produces an optimized bundle.

Modern structure: `src/app/` with **standalone components** (no NgModule needed since v17 — a component declares its own imports), `app.routes.ts` for routing, `app.config.ts` for providers.

---

# Components, Services & DI

## Q5. What are Components, Services, and Modules?

- **Component** — a UI building block: template (HTML) + class (logic) + styles. The page is a tree of components.
- **Service** — a class for logic/state shared between components (API calls, auth, cart state). Injected where needed, **one instance** app-wide when `providedIn: 'root'`.
- **Module** — historically the organization/DI boundary (`@NgModule`); with standalone components its role shrinks to routing configs and legacy libraries.

![Component tree with the root injector holding shared services](/img/diagrams/angular-architecture.svg)

**The relationship to say:** components own *presentation*, services own *state and side effects* — the component tree renders, the injector remembers.

## Q6. What are the different types of directives?

| Type | What it does | Built-in examples |
|---|---|---|
| **Component** | A directive with a template — the base building block | every component |
| **Structural** | Changes the DOM *layout* (adds/removes elements) | `*ngIf`, `*ngFor`, `*ngSwitch` |
| **Attribute** | Changes the *appearance/behavior* of an existing element | `ngClass`, `ngStyle`, custom ones |

The `*` in `*ngIf` is syntax sugar for a `<ng-template>` — the directive controls whether that template is stamped into the DOM.

## Q7. What are Angular lifecycle hooks?

Callbacks Angular calls at defined moments of a component's life:

![Lifecycle timeline: constructor, ngOnChanges, ngOnInit, ngDoCheck, ngAfterContentInit, ngAfterViewInit, ngOnDestroy](/img/diagrams/angular-lifecycle.svg)

The ones that matter in practice:

- **constructor** — dependency injection only, no data logic (inputs aren't set yet!)
- **ngOnInit** — runs once after inputs are set: fetch data here
- **ngOnChanges** — every time an `@Input` changes (gets the diff)
- **ngAfterViewInit** — the view exists: safe for `@ViewChild` and DOM work
- **ngOnDestroy** — cleanup: unsubscribe, clear timers

**Trap:** fetching data in the constructor (inputs not ready, hard to test) or doing DOM work in ngOnInit (view doesn't exist yet).

## Q8. What is Dependency Injection in Angular?

You **declare** what a class needs in its constructor; Angular's **injector** creates and provides it:

```ts
constructor(private cart: CartService) {}   // I declare, Angular provides
```

Key points: injectors are **hierarchical** (root injector + optional component-level ones — a service provided in a component gets a fresh instance per component); services are **singletons** by default (`providedIn: 'root'`); anything can be a token (interfaces via `InjectionToken`).

**Why it matters in interviews:** testability — in tests you inject mocks instead of the real HTTP-backed service. See the diagram in Q5: components consume, the injector remembers.

---

# Forms & Validation

## Q9. What is the difference between Template-driven and Reactive Forms?

| | Template-driven | Reactive |
|---|---|---|
| Form defined in | The template (`ngModel`) | TypeScript (`FormGroup`/`FormControl`) |
| Validation | Template directives (`required`, `minlength`) | Validator functions in code |
| Async validation | Awkward | First-class (validators return Observables) |
| Dynamic fields | Painful | Natural (`FormArray`, add/remove controls) |
| Testability | Needs DOM | Pure unit tests on the form model |
| Best for | Small, simple forms | Complex, dynamic, enterprise forms |

## Q10. A form has 30+ fields with dynamic validation — which approach?

**Reactive, without hesitation.** With 30+ fields you need: programmatic construction (`FormBuilder`), validators that change based on other fields (`setValidators` + `updateValueAndValidity`), `FormArray` for repeatable sections, and unit tests on validation logic without rendering anything. Template-driven forms put all that in the HTML and collapse under their own weight.

**Say this out loud:** "Past a handful of fields, I want the form model in TypeScript where I can compose, test, and generate it — that's the reactive approach."

## Q11. How do you handle loading states?

Per request: a flag around the call, plus an **error** state (loading without error handling is half an answer):

```ts
loading = false; error = ''; items: Item[] = [];

load() {
  this.loading = true;
  this.api.getItems().pipe(
    finalize(() => this.loading = false)     // runs on success AND error
  ).subscribe({
    next: items => this.items = items,
    error: e => this.error = 'Could not load items, retry?'
  });
}
```

Template: `*ngIf="loading"` → spinner or **skeleton**, `*ngIf="error"` → message + retry button, else the list. A cross-cutting alternative: an HTTP **interceptor** that tracks in-flight requests for a global progress bar.

## Q12. How do you implement lazy loading?

Load a feature's code only when its route is first visited — smaller initial bundle, faster first paint:

```ts
export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'admin',
    loadChildren: () => import('./admin/admin.routes').then(m => m.ADMIN_ROUTES) },
  { path: 'cart',
    loadComponent: () => import('./cart/cart.component').then(m => m.CartComponent) },
];
```

The bundler splits each lazy route into its own chunk, downloaded on demand — same idea as this app's own code-split reader.

## Q13. How do you create custom validators?

A validator is just a function: `(control) => ValidationErrors | null` — `null` means valid:

```ts
export function strongPassword(control: AbstractControl): ValidationErrors | null {
  const v = control.value ?? '';
  const ok = /[A-Z]/.test(v) && /[0-9]/.test(v) && v.length >= 8;
  return ok ? null : { strongPassword: true };   // error key, shown in template
}
// usage: new FormControl('', [Validators.required, strongPassword])
```

Template reads it: `*ngIf="pw.errors?.['strongPassword']"`.

## Q14. How do you create reusable validator functions?

Make validators **factories** — functions that take config and return a validator:

```ts
export function minAge(n: number): ValidatorFn {
  return (c: AbstractControl) =>
    new Date().getFullYear() - new Date(c.value).getFullYear() >= n
      ? null : { minAge: { required: n } };
}

// cross-field: attach to the FormGroup, compare two controls
export function fieldsMatch(a: string, b: string): ValidatorFn {
  return (group: AbstractControl) =>
    group.get(a)?.value === group.get(b)?.value ? null : { fieldsMatch: true };
}
// usage: fb.group({...}, { validators: fieldsMatch('password', 'confirm') })
```

**The pattern to name:** parameterize the rule, return the validator — one function serves every form.

---

# Routing

## Q15. How does routing work in Angular?

You map URL paths to components in a routes config; the `Router` matches the URL **top to bottom, first match wins**; the matched component renders inside `<router-outlet>`. Supports params (`/product/:id`), nested child routes, redirects, and lazy loading. See the flow in Q16's diagram.

## Q16. What are Route Guards?

Functions that decide whether navigation may proceed:

- **canActivate** — may I enter this route? (auth check)
- **canMatch** — may this route config match at all?
- **canDeactivate** — may I leave? (unsaved-changes warning)
- **resolve** — not a guard, but runs here: preload data before activation

![Routing flow: URL → match → guards → resolver → component, with redirect on guard rejection](/img/diagrams/angular-routing.svg)

```ts
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isLoggedIn() ? true : inject(Router).createUrlTree(['/login']);
};
```

**Trap:** a guard returning `false` silently blocks; return a `UrlTree` to redirect instead.

## Q17. What is the difference between `router-outlet` and `routerLink`?

- `<router-outlet>` — the **placeholder** in a template where the matched route's component gets rendered.
- `routerLink` — a **directive on links** that navigates through the Router (no page reload) and can add active styling: `<a routerLink="/cart" routerLinkActive="active">`.

One *receives* the routed component, the other *triggers* the navigation.

---

# Communication & Auth

## Q18. How do you prevent a child component from modifying data received from its parent?

- Pass data **down** via `@Input` only, and treat it as read-only — the child never reassigns or mutates it
- Communicate changes **up** via `@Output` events (`(quantityChanged)="onChange($event)"`) — the parent decides
- Use **`ChangeDetectionStrategy.OnPush`**: the child only re-renders when input *references* change, which forces immutable updates (`{...item, qty: 2}` instead of `item.qty = 2`)
- For objects, pass copies or readonly types (`readonly`, `ReadonlyArray<T>`) to make mutation a compile error

**The principle:** unidirectional data flow — data down, events up. Same rule React enforces; in Angular you enforce it yourself.

## Q19. Have you worked on login and authentication?

Frame it as the standard JWT flow (and say you've implemented it):

![Auth flow: login → JWT → stored → interceptor adds header → guard protects routes](/img/diagrams/angular-auth-flow.svg)

1. **AuthService** owns login/logout and the token
2. Server returns a **JWT** after credential check
3. Token stored (memory is safest, localStorage is pragmatic — know the XSS trade-off)
4. An **HTTP interceptor** attaches `Authorization: Bearer <token>` to every request
5. A **route guard** protects private pages; a 401 response triggers logout + redirect

## Q20. How would you integrate Google Login?

OAuth 2.0 with Google as identity provider:

1. Add Google's **Identity Services** button/library — the user signs in with Google
2. Google returns an **ID token** (a JWT signed by Google with the user's identity)
3. Send that token to **your backend**; the backend **verifies the signature** with Google's public keys, creates/finds the user, and issues **your own session/JWT**
4. From there, the app uses your normal auth flow (Q19) — Google only replaced the password check

**Trap to avoid saying:** trusting the Google token on the frontend only — verification must happen server-side, or anyone can forge it.

---

# JavaScript & API Foundations

## Q21. What is a Promise in JavaScript?

A placeholder for an async result: an object in one of three states — **pending** → **fulfilled** (value) or **rejected** (error). It settles **exactly once**.

![Promise state machine: pending resolves to fulfilled or rejected, with then/catch handlers](/img/diagrams/promise-states.svg)

Handlers (`.then`/`.catch`) run as **microtasks** — after the current synchronous code, before `setTimeout` callbacks. `async/await` is syntax over the same machinery.

## Q22. What is the difference between callbacks and Promises?

| | Callbacks | Promises |
|---|---|---|
| Shape | Function passed in, called later | Object returned now, settles later |
| Chaining | Nest inside nest → "callback hell" | Flat `.then().then()` chains |
| Errors | Every callback handles its own | One `.catch` covers the chain |
| Composition | Manual bookkeeping | `Promise.all`, `race`, `allSettled` |
| Multiple values | Can fire many times | Settles exactly once (use Observables for streams) |

## Q23. What makes an API RESTful?

- **Resources** identified by URLs (`/orders/42`), not actions (`/getOrder`)
- **HTTP verbs as semantics**: GET read, POST create, PUT/PATCH update, DELETE remove
- **Stateless**: every request carries everything needed (auth token included) — no server session memory
- **Status codes with meaning**: 200/201, 400 validation, 401/403 auth, 404, 500
- **Representations**: JSON bodies; the same resource can have multiple formats
- (Strictly: HATEOAS — responses link to related actions; rarely done fully, mention it as the "full" constraint)

## Q24. What is the difference between a normal API and a REST API?

An **API** is any interface a program exposes — a Java interface, a SOAP service, a WebSocket protocol, a library's functions. **REST** is one specific architectural *style* for APIs over HTTP, following the constraints in Q23.

**Say this out loud:** "Every REST API is an API; not every API is REST — GraphQL, gRPC and SOAP are APIs with different models: one endpoint with a query language, RPC over HTTP/2, XML contracts."
