# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

# Preservar numeros de linea para stack traces (Play Console los desofusca con mapping.txt)
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# Atributos requeridos por Capacitor (plugins via anotaciones/reflexion)
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod

# Mover clases ofuscadas a un unico paquete: reduce DEX y sube el % de ofuscacion
-repackageclasses ''
-allowaccessmodification
-optimizationpasses 5
