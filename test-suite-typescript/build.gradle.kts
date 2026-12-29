plugins {
    id("io.micronaut.build.internal.java-base")
    id("io.micronaut.internal.build.eclipsestore-testsuite")
    id("io.micronaut.build.internal.typescript")
}

// The examples of the guide, in TypeScript.
dependencies {
    // The entities that EclipseStore stores, in src/test/java
    testAnnotationProcessor(platform(mn.micronaut.core.bom))
    testAnnotationProcessor(mn.micronaut.inject.java)
    testAnnotationProcessor(mnSerde.micronaut.serde.processor)

    // The annotation processors go on the classpath of the TypeScript compile tool
    typescriptCompiler(projects.micronautEclipsestoreProcessor)
    typescriptCompiler(mnValidation.micronaut.validation.processor)
    typescriptCompiler(mnSerde.micronaut.serde.processor)

    testImplementation(platform(mn.micronaut.core.bom))
    testImplementation("io.micronaut:micronaut-context-typescript")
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
