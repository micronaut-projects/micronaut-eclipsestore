import { CacheConfig, CachePut, Cacheable } from "java:io.micronaut.cache.annotation";
import { OneObject } from "java:io.micronaut.context.typescript";
import { Singleton } from "java:jakarta.inject";
import type { long } from "micronaut";

@OneObject
@Singleton
@CacheConfig("counter") // <1>
export class CounterService {

    private readonly counters = new Map<string, long>();

    @Cacheable // <2>
    currentCount(name: string): long | null {
        return this.counters.get(name) ?? null;
    }

    @CachePut({ parameters: ["name"] }) // <3>
    setCount(name: string, count: long): long {
        this.counters.set(name, count);
        return count;
    }

    /** For the test: changes the counter behind the cache. */
    overwrite(name: string, count: long): void {
        this.counters.set(name, count);
    }
}
