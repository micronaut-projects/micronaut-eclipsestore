# Python Docs Disabled Test Inventory

This file tracks Python docs examples of Micronaut EclipseStore that are present but disabled, or that deviate from the
Java example because the direct port currently fails compilation or at runtime (Python compiler gaps). Use it as the
bug-fixing task list for the final migration wave.

## Reconciliation

- Last generated active `@Disabled` count: 0.
- Last generated command: `rg -n "@Disabled\(" test-suite-python/src/test/python`.
- Last full-suite command: `./gradlew :test-suite-python:test -Ppython-ci`.
- Last full-suite result: build successful, 3 tests executed (3 test classes), none skipped (Micronaut core 5.4 from
  source / micronaut-build 8.4.0).

## Migration Rules

- Methods that implement a Java interface keep the Java (camelCase) name; other methods and constructor parameters are
  snake_case (`find_by_id`, `root_provider`). Model attributes whose names are JSON keys keep the Java name (`firstName`).
- The request model `CustomerSave` is a `@dataclass`. The EclipseStore root instance `Data` and its entity `Customer` are
  Java classes in `src/test/java`: the root that EclipseStore creates from a Python class hands Python a copy of its
  collections, so what is added to them is not stored. Their package is not the one of the Python modules, which would
  hide them.
- The Java `TaskExecutors.BLOCKING` / `HttpStatus.NO_CONTENT` constants are used as annotation members the same way.
- `XThreads.executeSynchronized(...)` receives a nested Python function; `Optional<Customer>` is `Customer | None`.
- Imported classes are used as runtime type arguments (`ApplicationContext.run(EmbeddedServer, ...)`, `createBean(HttpClient, url)`,
  `getBean(CounterService)`, `client.exchange(request, Customer)`); `getBean` of a Python class returns the Python object.
- `CacheTest` is a `@MicronautTest(environments=["cache"])` with the storage directory supplied through `@Property`
  instead of a manual `ApplicationContext.run(...)`; `PersistentCacheTest` has to restart the application and keeps the
  nested `ApplicationContext.run(EmbeddedServer, config, "cachepersist")` calls of the Java test (they work here).

## Active `@Disabled` Tests

None.

## Commented Unsupported Snippet Ports

None.

## Intentionally Unsupported Snippet Targets

None.
