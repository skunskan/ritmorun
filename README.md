# RitmoRun

Calculadora movil de ritmos, tiempos y pasos para correr. Funciona como web app instalable en iPhone desde Safari.

## Probar en local

Desde esta carpeta:

```bash
python3 -m http.server 4173
```

Abre:

```text
http://localhost:4173/index.html
```

Para verla en el iPhone, usa la IP del Mac en la misma WiFi:

```text
http://IP-DE-TU-MAC:4173/index.html
```

En Safari: compartir > Añadir a pantalla de inicio.

## Publicar como web app instalable

La app esta lista para publicar como sitio estatico.

Opciones sencillas:

1. GitHub Pages: sube estos archivos a un repositorio y activa Pages desde la rama principal.
2. Netlify: arrastra la carpeta completa a Netlify Drop.
3. Vercel: importa el repositorio y deja la configuracion por defecto.

Cuando este publicada con HTTPS, abre la URL en Safari del iPhone y pulsa compartir > Añadir a pantalla de inicio.

## Preparar app iOS nativa con Capacitor

Cuando quieras llevarla a App Store, el siguiente paso es envolver esta web con Capacitor:

```bash
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/ios
npx cap init RitmoRun com.tuempresa.ritmorun --web-dir .
npx cap add ios
npx cap open ios
```

Desde Xcode se configura el equipo de desarrollo, iconos finales, firma y envio a App Store Connect.
