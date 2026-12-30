# J.A.R.V.I.S. PWA — prototipo 0.2

Aplicación web progresiva para Android, sin APK.

## Incluye
- Interfaz azul/cian inspirada en HUD de ciencia ficción.
- Reconocimiento de voz al pulsar el botón, si el navegador lo admite.
- Respuestas habladas mediante la voz del navegador.
- Funciones locales: hora, fecha, saludos, ayuda e identidad.
- Service worker para guardar la interfaz tras la primera visita.
- Punto de conexión opcional para un backend de IA.

## Publicación
Sube estos archivos a la raíz de un repositorio GitHub y activa GitHub Pages desde Settings > Pages > Deploy from a branch > main > /(root). Abre la URL HTTPS en Chrome Android y usa el menú > Añadir a pantalla de inicio.

## IA online
app.js admite window.JARVIS_API_ENDPOINT para un backend que acepte POST JSON {"message":"..."} y responda {"reply":"..."}. No coloques claves privadas en el código público; deben permanecer en un servidor seguro.

## Límites
- El modo offline ofrece interfaz guardada y respuestas básicas; el reconocimiento de voz puede depender de servicios del navegador.
- La IA online requiere internet y un backend configurado.
- No hay escucha permanente por palabra clave; se pulsa el botón.
- No puede ejecutar acciones del sistema Android como una app nativa.
- No funciona con el teléfono apagado.
