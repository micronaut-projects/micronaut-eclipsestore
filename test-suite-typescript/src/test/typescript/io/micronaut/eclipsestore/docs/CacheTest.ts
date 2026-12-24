import { ApplicationContext } from "java:io.micronaut.context";
import { EmbeddedServer } from "java:io.micronaut.runtime.server";
import { MicronautTest } from "java:io.micronaut.test.extensions.junit5.annotation";
import { Assertions, Test } from "java:org.junit.jupiter.api";
import { CounterService } from "./CounterService";

@MicronautTest
export class CacheTest {

    @Test
    cacheWorksAsExpected(): void {
        const config = { storageDirectory: `build/eclipsestore-cache-${crypto.randomUUID()}` };
        const server = ApplicationContext.run(EmbeddedServer, config, "cache");
        try {
            const counter = server.getApplicationContext().getBean(CounterService);
            counter.setCount("Tim", 1337);
            Assertions.assertEquals(1337, counter.currentCount("Tim"));

            // Change the store so we check we're seeing a cached value
            counter.overwrite("Tim", -1);
            Assertions.assertEquals(1337, counter.currentCount("Tim"));
        } finally {
            server.close();
        }
    }
}
