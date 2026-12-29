import { ApplicationContext } from "java:io.micronaut.context";
import { EmbeddedServer } from "java:io.micronaut.runtime.server";
import { MicronautTest } from "java:io.micronaut.test.extensions.junit5.annotation";
import { Assertions, Test } from "java:org.junit.jupiter.api";
import { CounterService } from "./CounterService";

@MicronautTest
export class PersistentCacheTest {

    @Test
    cachePersistsOverRestarts(): void {
        const config = { storageDirectory: `build/eclipsestore-cache-${crypto.randomUUID()}` };
        // When we create the app, and use a cached method
        let server = ApplicationContext.run(EmbeddedServer, config, "cachepersist");
        try {
            const counter = server.getApplicationContext().getBean(CounterService);
            counter.setCount("Tim", 1337);
            Assertions.assertEquals(1337, counter.currentCount("Tim"));
            counter.setCount("Tim", 666);
        } finally {
            server.close();
        }

        // Then restarting the app with the same storage location, the value is still cached
        server = ApplicationContext.run(EmbeddedServer, config, "cachepersist");
        try {
            const counter = server.getApplicationContext().getBean(CounterService);
            Assertions.assertEquals(666, counter.currentCount("Tim"));
        } finally {
            server.close();
        }
    }
}
