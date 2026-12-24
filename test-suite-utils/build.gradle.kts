plugins {
    id("java-library")
    id("io.micronaut.build.internal.common")
    id("io.micronaut.internal.build.eclipsestore-base")
}

dependencies {
    implementation(platform(mnTest.boms.testcontainers))
    implementation(libs.testcontainers.postgresql)
    implementation(libs.testcontainers.minio)
    implementation(libs.managed.eclipsestore.aws.s3)
    implementation(platform(mnAws.micronaut.aws.bom))
    implementation(libs.awssdk.s3)
    implementation(libs.firestore.sdk)
    // micronaut-build adds the launcher without a version, which nothing else here supplies
    testRuntimeOnly(mnTest.junit.platform.launcher)
}

spotless {
    java {
        targetExclude("**/testutils/**")
    }
}

tasks.withType<Checkstyle> {
    enabled = false
}
