# Klaunch · Seguimiento 2026–2027

Tablero tipo Trello para dar seguimiento a las actividades Klaunch (Kruger School).
Página estática publicada con **GitHub Pages**. Los datos, los archivos de evidencia y el inicio de sesión
viven en **Firebase** (Firestore, Storage y Authentication con Google).

## Qué incluye
- Columnas por estado (Sin comenzar, En curso, Bloqueado, Completado) con tarjetas arrastrables (también en celular).
- Detalle de cada tarea: prioridad P0–P3, varios responsables, fechas, logro, producto final, notas, etiquetas,
  subtareas con responsable y fecha, evidencias (archivos o enlaces), comentarios e historial.
- Avance del tablero, tareas vencidas, búsqueda, filtros, vista de tabla.
- Exportar a CSV o JSON e importar un respaldo JSON.

## Archivos
| Archivo | Para qué |
|---|---|
| `index.html` | La aplicación completa |
| `firebase-config.js` | Datos de tu proyecto Firebase (lo completas tú) |
| `firebase-adapter.js` | Conecta la app con Firebase y muestra el inicio de sesión |
| `firestore.rules` / `storage.rules` | Quién puede leer y escribir |

## Puesta en marcha (unos 20 minutos)

### 1. Crear el proyecto Firebase
1. Entra a <https://console.firebase.google.com> y crea un proyecto (p. ej. `klaunch-seguimiento`).
2. **Authentication** › Comenzar › Método de acceso › habilita **Google**.
3. **Firestore Database** › Crear base de datos › modo producción › región `southamerica-east1` o `us-central1`.
4. **Storage** › Comenzar. Para proyectos nuevos Firebase pide activar el plan **Blaze** (pago por uso);
   el uso de un equipo pequeño suele quedar dentro de la capa gratuita. Si no quieres activarlo,
   la app funciona igual y las evidencias se agregan como enlaces (Drive, OneDrive, Canva).
5. Configuración del proyecto › Tus apps › agrega una **app web** y copia el bloque `firebaseConfig`.

### 2. Configurar el código
1. Pega esos valores en `firebase-config.js`.
2. En `firestore.rules` y `storage.rules` reemplaza `tu.correo@ejemplo.com` por los correos del equipo
   (o activa la línea del dominio institucional).
3. Copia el contenido de cada archivo de reglas en Firestore › Reglas y Storage › Reglas, y publica.

### 3. Publicar en GitHub Pages
1. En el repositorio: **Settings › Pages › Build and deployment › Deploy from a branch › `main` / `(root)`**.
2. La web queda en `https://<usuario>.github.io/<repositorio>/`.
3. En Firebase › Authentication › Configuración › **Dominios autorizados**, agrega `<usuario>.github.io`.

> GitHub Pages en repositorios privados requiere un plan de pago de GitHub. Con un repositorio público el código
> es visible, pero los datos no: están protegidos por las reglas de Firebase y el inicio de sesión.

### 4. Pasar los datos del tablero actual
1. En el tablero de Claude: **Exportar › Respaldo completo (.json)**.
2. En la nueva web, ya con sesión iniciada: **Exportar › Importar respaldo (.json)**.

Se copian tareas, subtareas, responsables, etiquetas, comentarios e historial. Los archivos subidos en la
versión de Claude no se copian: vuelve a subirlos o agrégalos como enlace.

## Probar sin Firebase
Si `firebase-config.js` está vacío, la app funciona en **modo local**: los datos se guardan solo en ese navegador.
