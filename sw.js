// SERVICE WORKER: guarda archivos en caché para que la app funcione sin internet
const CACHE = 'nails-v6'; // Nombre de la caché; se sube el número cada vez que cambian los archivos para que el teléfono descargue los nuevos
const ARCHIVOS = [ // Lista de archivos que se guardan apenas se instala la app
  './', 'index.html', 'css/estilos.css', 'js/script.js', // Página principal, estilos y código JavaScript
  'manifest.json', 'img/logo.png', 'img/icon-192.png', 'img/icon-512.png' // Manifest, logo e íconos
]; // Fin de la lista de archivos

// Al instalar: guarda los archivos base
self.addEventListener('install', e => { // Se ejecuta una sola vez, cuando el navegador instala el service worker
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); // Abre la caché y guarda todos los archivos de la lista; espera a que termine
}); // Fin del evento install

// Al activar: borra cachés viejas
self.addEventListener('activate', e => { // Se ejecuta cuando esta versión del service worker pasa a estar activa
  e.waitUntil( // Espera a que termine la limpieza
    caches.keys().then(claves => // Obtiene los nombres de todas las cachés guardadas
      Promise.all(claves.filter(k => k !== CACHE).map(k => caches.delete(k))) // Borra todas las que no sean la versión actual
    ) // Fin de la consulta de nombres
  ); // Fin de la espera
}); // Fin del evento activate

// En cada pedido: primero busca en caché, si no está va a internet y lo guarda
self.addEventListener('fetch', e => { // Se ejecuta cada vez que la página pide un archivo
  if (e.request.method !== 'GET') return; // Si el pedido no es de lectura (GET), no interviene
  e.respondWith( // Define la respuesta que se le entrega a la página
    caches.match(e.request).then(guardado => // Busca el archivo pedido en la caché
      guardado || fetch(e.request).then(res => { // Si está guardado lo usa; si no, lo pide a internet
        if (res.ok || res.type === 'opaque') { // guarda respuestas correctas (no errores 404) y también las de otros sitios (íconos y tipografías), que llegan como "opaque"
          const copia = res.clone(); // Hace una copia de la respuesta, porque solo se puede leer una vez
          caches.open(CACHE).then(c => c.put(e.request, copia)); // Guarda la copia en la caché para la próxima vez
        } // Fin del control de respuestas correctas
        return res; // Entrega la respuesta original a la página
      }) // Fin del pedido a internet
    ) // Fin de la búsqueda en caché
  ); // Fin de respondWith
}); // Fin del evento fetch
