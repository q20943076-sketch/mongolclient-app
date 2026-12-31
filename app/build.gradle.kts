plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.mongol.client"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.mongol.client"
        minSdk = 26
        targetSdk = 34
        versionCode = 13
        versionName = "3.5"
    }
    buildTypes {
        debug { isMinifyEnabled = false }
        release { isMinifyEnabled = false }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}
