plugins {
    id("io.micronaut.build.internal.java-base")
    id("io.micronaut.internal.build.eclipsestore-testsuite")
    id("io.micronaut.build.internal.python")
}

dependencies {
    // The entities that EclipseStore stores, in src/test/java
    testAnnotationProcessor(platform(mn.micronaut.core.bom))
    testAnnotationProcessor(mn.micronaut.inject.java)
    testAnnotationProcessor(mnSerde.micronaut.serde.processor)

    // The Python compiler (micronaut-inject-python) takes the (jar-resolved) compile classpath as its
    // annotation processor path, so the processors are testImplementation (not testAnnotationProcessor).
    testImplementation(platform(mn.micronaut.core.bom))
    testImplementation(projects.micronautEclipsestoreProcessor)
    testImplementation(mn.micronaut.inject.python.test)
    testImplementation(mn.micronaut.context.python)
    testImplementation(mnValidation.micronaut.validation.processor)
    testImplementation(mnSerde.micronaut.serde.processor)

    testImplementation(mnValidation.micronaut.validation)
    testImplementation(mnSerde.micronaut.serde.jackson)

    testImplementation(projects.micronautEclipsestoreCache)
    testImplementation(projects.micronautEclipsestore)
    testImplementation(projects.micronautEclipsestoreRest)

    testImplementation(libs.jupiter.api)
    testImplementation(mnTest.micronaut.test.junit5)
    testRuntimeOnly(libs.junit.jupiter.engine)

    testRuntimeOnly(mnLogging.logback.classic)
    testRuntimeOnly(mn.snakeyaml)

    testImplementation(mn.micronaut.http.server.netty)
    testImplementation(mn.micronaut.http.client)
}

tasks.withType<Test>().configureEach {
    useJUnitPlatform()
    systemProperty("micronaut.python.pool.enabled", "false")
}

// The Python compiler sees only the jars of the compile classpath: add the classes compiled from src/test/java.
tasks.named<io.micronaut.build.python.PythonCompile>("compileTestPython") {
    dependsOn(tasks.named("compileTestJava"))
    classpath.from(sourceSets.test.get().java.classesDirectory)
}
