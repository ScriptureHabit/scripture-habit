# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Preserve WebView JavaScript bridge methods (Capacitor)
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.getcapacitor.** { *; }

# Preserve line numbers for readable Play Console / Sentry crash stack traces
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
