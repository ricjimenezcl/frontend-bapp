export const environment = {
  production: true,
  enableSecureSessionStorage: false,
  apiUrl: 'https://backend-bapp.onrender.com/api/v1',
  wsUrl: '',
  appName: 'Bappsearch',
  version: '1.0.0',
  // Cliente web: para navegador / Render / OAuth del front.
  googleClientId: '181446851130-fc2b6ppn6qpgume9guj49kieu6ac7fet.apps.googleusercontent.com',
  // Cliente Android de Google Console (package + SHA-1). Este valor es el que usa GoogleAuth.initialize() en APK.
  googleAndroidClientId: '713984511036-s04aakme1l0norgd7g6djk08b0ur3gqo.apps.googleusercontent.com',
  googleWebClientId: '181446851130-fc2b6ppn6qpgume9guj49kieu6ac7fet.apps.googleusercontent.com',
  // Cliente iOS de Google Console (bundle id io.ionic.bappsearch). Requerido por
  // SocialLogin.initialize({ google: { iOSClientId } }) para el login nativo en iOS.
  googleIosClientId: '713984511036-127bv18q2b0kemnj20fsf4v6h741v2mm.apps.googleusercontent.com',
  facebookAppId: '864227603333716',
  facebookClientToken: '80b3f4c20e0a2dd5200a7f18ffabc16f',
  CLOUDINARY_API_KEY:'656262367399836',
  CLOUDINARY_CLOUD_NAME:'dghwotofx',
  CLOUDINARY_UPLOAD_PRESET:'ml_default',
  mapDefaultStyle: 'liberty' as 'liberty' | 'positron' | 'dark-matter',
  // API key pública de RevenueCat (Apple App Store / Google Play).
  revenueCatApiKeyIos: 'appl_UfSHBTWyETvfRsUmuxmoMnRuCrZ',
  revenueCatApiKeyAndroid: 'goog_tnBiUWUcLriLjkMMXFoBmtwUMya',
};
