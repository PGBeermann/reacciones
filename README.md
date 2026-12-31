# Reacciones Químicas: Estequiometría

Aplicación web progresiva (PWA) vertical 9:16 para aprender estequiometría.
**Autor:** Dr. Pedro González Beermann, Universidad Autónoma de Chiriquí, Panamá, 2026.
**Sitio:** https://reacciones.quimicaeduc.org

## Contenido
- **Tutorial**: catorce temas ilustrados y narrados, de la masa atómica al rendimiento de reacción.
- **Practicar**: 43 tipos de problemas generados al azar en siete temas y tres niveles, con diagnóstico del error y solución paso a paso.
- **Laboratorio**: mezcla moléculas, predice el reactivo limitante y mira la reacción.
- **Piensa**: quince retos de pensamiento crítico.
- **Juega**: balanceo de ecuaciones contra el reloj.

## Dónde editar
| Qué | Archivo |
|---|---|
| Textos del tutorial y lo que lee la voz (`v:`) | `js/tutorial.js` |
| Retos | `js/retos.js` |
| Problemas y sus datos | `js/problemas.js` |
| Reacciones, masas atómicas y nombres | `js/quimica.js` |
| Animaciones | `js/escena.js` |
| Pronunciación de nombres extranjeros (`NOMBRES`) | `servidor/voz.py` |

Al publicar cambios, sube el número de `VERSION` en `sw.js` para que los teléfonos los reciban.

## Despliegue
`Dockerfile` levanta nginx (puerto 80) y el servicio de voz Piper. En Dokploy: proveedor GitHub, rama `main`, compilación con Dockerfile, puerto 80.

## Licencias
Tipografía Bricolage Grotesque: SIL OFL 1.1 (`fonts/OFL.txt`). Voz es_MX-claude-high de Piper: Apache 2.0.
