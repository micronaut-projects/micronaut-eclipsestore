dependencyResolutionManagement
    .versionCatalogs
    .create("libs")
    .from(files("../gradle/libs.versions.toml"))

dependencyResolutionManagement {
    repositories {
        maven {
            name = "GoogleMavenCentralMirror"
            url = uri("https://maven-central.storage-download.googleapis.com/maven2/")
        }
        gradlePluginPortal()
    }
}
