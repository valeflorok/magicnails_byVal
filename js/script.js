// Espera a que todo el HTML esté cargado antes de ejecutar el código
document.addEventListener('DOMContentLoaded', () => {

  // 1. MENÚ SÁNDWICH (abre y cierra con la clase "activo")
  const menuToggle = document.querySelector('.menu-toggle'); // Busca el botón de las tres rayitas
  const nav = document.querySelector('nav'); // Busca el menú lateral
  const iconoMenu = menuToggle.querySelector('i'); // Busca el ícono dentro del botón

  function alternarMenu(abrir) { // Abre o cierra el menú según el valor recibido (true o false)
    nav.classList.toggle('activo', abrir); // Agrega o quita la clase "activo", que muestra el menú
    iconoMenu.className = abrir ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'; // Cambia el ícono: X si está abierto, rayitas si está cerrado
    menuToggle.setAttribute('aria-expanded', abrir); // Informa a lectores de pantalla si el menú está abierto
  } // Fin de alternarMenu

  menuToggle.addEventListener('click', () => alternarMenu(!nav.classList.contains('activo'))); // Al tocar el botón, invierte el estado del menú
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => alternarMenu(false))); // Al tocar una opción del menú, lo cierra

  // 2. MODO OSCURO (se guarda en localStorage para recordarlo)
  const botonTema = document.getElementById('theme-toggle'); // Busca el botón del tema
  const iconoTema = botonTema.querySelector('i'); // Busca el ícono dentro de ese botón

  function aplicarTema(oscuro) { // Aplica el modo oscuro o claro según el valor recibido
    document.body.classList.toggle('modo-oscuro', oscuro); // Agrega o quita la clase que activa los colores oscuros
    iconoTema.className = oscuro ? 'fa-solid fa-sun' : 'fa-solid fa-moon'; // Muestra sol en modo oscuro y luna en modo claro
    localStorage.setItem('tema', oscuro ? 'oscuro' : 'claro'); // Guarda la elección en el teléfono para recordarla
  } // Fin de aplicarTema

  aplicarTema(localStorage.getItem('tema') === 'oscuro'); // Al abrir la app, aplica el tema que se guardó la última vez
  botonTema.addEventListener('click', () => aplicarTema(!document.body.classList.contains('modo-oscuro'))); // Al tocar el botón, cambia de tema

  // 3. SERVICIOS (array de objetos: acá se editan textos, precios y fotos)
  const servicios = [ // Lista con los datos de cada servicio
    { nombre: 'Semipermanente', desc: 'Color y brillo duraderos para el día a día.', precio: 12000, img: 'serv-semi.jpg', icono: 'fa-hand-sparkles' }, // Datos del servicio 1
    { nombre: 'Soft Gel', desc: 'Uñas más largas y resistentes, con acabado natural.', precio: 20000, img: 'serv-softgel.jpg', icono: 'fa-wand-magic-sparkles' }, // Datos del servicio 2
    { nombre: 'Esculpidas en gel', desc: 'Largo, forma y diseño a tu gusto.', precio: 25000, img: 'serv-esculpidas.jpg', icono: 'fa-gem' }, // Datos del servicio 3
    { nombre: 'Decoración', desc: 'Dibujos, piedras y detalles para personalizar tus uñas.', precio: 5000, img: 'serv-art.jpg', icono: 'fa-palette' } // Datos del servicio 4
  ]; // Fin de la lista de servicios

  const listaServicios = document.getElementById('lista-servicios'); // Busca el contenedor donde se dibujan las tarjetas
  const selectServicio = document.getElementById('servicio'); // Busca el desplegable de servicios del formulario

  // Foto con ícono de respaldo: si la imagen no existe, se saca y queda el ícono
  // La siguiente función devuelve un bloque HTML escrito entre comillas invertidas (`): crea el contenedor, el ícono de respaldo y la imagen.
  // Si la imagen falla al cargar, onerror la elimina y se ve solo el ícono.
  const foto = (archivo, icono, alt) =>
    `<div class="foto"><i class="fa-solid ${icono}"></i><img src="img/${archivo}" alt="${alt}" loading="lazy" onerror="this.remove()"></div>`;

  // Con un solo array armamos las tarjetas Y las opciones del formulario
  servicios.forEach(s => { // Recorre cada servicio de la lista
    // Las líneas siguientes arman el HTML de una tarjeta: foto, nombre, descripción, precio con formato argentino y botón "Reservar".
    // Los ${...} se reemplazan por los datos del servicio. El += agrega la tarjeta sin borrar las anteriores.
    listaServicios.innerHTML += `
      <article class="servicio">
        ${foto(s.img, s.icono, s.nombre)}
        <div class="servicio-info">
          <h3>${s.nombre}</h3>
          <p>${s.desc}</p>
          <div class="meta">
            <span class="precio">$${s.precio.toLocaleString('es-AR')}</span>
            <a class="mini" href="#reservar" data-servicio="${s.nombre}">Reservar</a>
          </div>
        </div>
      </article>`;
    selectServicio.innerHTML += `<option value="${s.nombre}">${s.nombre}</option>`; // Agrega el servicio como opción del desplegable del formulario
  }); // Fin del recorrido

  // Al tocar "Reservar" en una tarjeta, el servicio queda elegido en el formulario
  listaServicios.addEventListener('click', e => { // Escucha los toques dentro de la lista de servicios
    const boton = e.target.closest('[data-servicio]'); // Busca si lo tocado es un botón "Reservar" (tiene data-servicio)
    if (boton) selectServicio.value = boton.dataset.servicio; // Si lo es, elige ese servicio en el formulario
  }); // Fin del listener

  // 4. TURNOS (se guardan en localStorage como texto JSON)
  const form = document.getElementById('form-turno'); // Busca el formulario de reserva
  const listaTurnos = document.getElementById('lista-turnos'); // Busca el contenedor donde se muestran los turnos
  let turnos = JSON.parse(localStorage.getItem('turnos')) || []; // Lee los turnos guardados; si no hay ninguno, empieza con lista vacía

  form.fecha.min = new Date().toLocaleDateString('en-CA'); // Pone la fecha de hoy como mínima: no se pueden elegir fechas pasadas

  // Horarios fijos: cada turno dura 2 horas
  const horarios = ['10:00', '12:00', '14:00', '16:00', '18:00']; // Lista de horarios disponibles
  const selectHora = document.getElementById('hora'); // Busca el desplegable de horarios

  // Arma el desplegable y bloquea los horarios que ya tienen turno ese día
  function actualizarHoras() { // Vuelve a dibujar las opciones de horario
    const ocupadas = turnos.filter(t => t.fecha === form.fecha.value).map(t => t.hora); // Obtiene las horas ya reservadas en la fecha elegida
    selectHora.innerHTML = '<option value="" disabled selected>Elegí un horario</option>'; // Reinicia el desplegable con una opción inicial no elegible
    horarios.forEach(h => { // Recorre cada horario posible
      const ocupado = ocupadas.includes(h); // Verifica si ese horario ya está ocupado
      // La línea siguiente agrega la opción; si está ocupada se desactiva y se le suma el texto "(ocupado)"
      selectHora.innerHTML += `<option value="${h}" ${ocupado ? 'disabled' : ''}>${h} hs${ocupado ? ' (ocupado)' : ''}</option>`;
    }); // Fin del recorrido de horarios
  } // Fin de actualizarHoras
  form.fecha.addEventListener('change', actualizarHoras); // Cuando cambia la fecha, actualiza los horarios disponibles

  function mostrarTurnos() { // Dibuja la lista de turnos en pantalla
    turnos.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)); // Ordena los turnos del más próximo al más lejano
    listaTurnos.innerHTML = turnos.length ? '' : '<p class="vacio">Todavía no tenés turnos reservados.</p>'; // Si no hay turnos muestra un mensaje; si hay, limpia la lista

    turnos.forEach((t, i) => { // Recorre cada turno (t) con su posición (i)
      // Las líneas siguientes arman la tarjeta del turno: nombre, servicio, fecha dada vuelta a día/mes/año, hora y botón de cancelar.
      // data-i guarda la posición del turno para saber cuál borrar.
      listaTurnos.innerHTML += `
        <div class="turno">
          <div>
            <strong>${t.nombre}</strong><br>${t.servicio}<br>
            <small>${t.fecha.split('-').reverse().join('/')} · ${t.hora} hs</small>
          </div>
          <button data-i="${i}" aria-label="Cancelar turno"><i class="fa-solid fa-trash"></i></button>
        </div>`;
    }); // Fin del recorrido de turnos

    localStorage.setItem('turnos', JSON.stringify(turnos)); // Guarda la lista en el teléfono convertida a texto JSON
    actualizarHoras(); // Actualiza los horarios para reflejar los turnos actuales
  } // Fin de mostrarTurnos

  // NUEVO: función de vibración (usa la API Vibration del teléfono)
  function vibrar(patron) { // Recibe un número (milisegundos) o una lista con el patrón de vibración
    if ('vibrate' in navigator) navigator.vibrate(patron); // Si el dispositivo soporta vibración, la activa; si no, no hace nada ni da error
  } // Fin de vibrar

  form.addEventListener('submit', e => { // Se ejecuta al enviar el formulario (botón "Confirmar turno")
    e.preventDefault(); // evita que la página se recargue
    // No se atiende los domingos (getDay() devuelve 0 para domingo)
    if (new Date(form.fecha.value + 'T00:00').getDay() === 0) { // Si la fecha elegida es domingo
      alert('Los domingos no atendemos. Elegí de lunes a sábado.'); // Avisa con una ventana emergente
      return; // Corta la función: no se guarda el turno
    } // Fin del control de domingos

    const nuevo = { // Crea un objeto con los datos del nuevo turno
      nombre: form.nombre.value.trim(), // Nombre escrito, sin espacios al inicio ni al final
      servicio: form.servicio.value, // Servicio elegido
      fecha: form.fecha.value, // Fecha elegida
      hora: form.hora.value // Horario elegido
    }; // Fin del objeto

    if (turnos.some(t => t.fecha === nuevo.fecha && t.hora === nuevo.hora)) { // Si ya existe un turno en esa fecha y hora
      alert('Ese horario ya está ocupado. Elegí otro.'); // Avisa con una ventana emergente
      return; // Corta la función: no se guarda el turno
    } // Fin del control de horario ocupado

    turnos.push(nuevo); // Agrega el turno nuevo a la lista
    vibrar([200, 100, 200]); // NUEVO: el teléfono vibra al confirmar (vibra 200 ms, pausa 100 ms, vibra 200 ms)
    form.reset(); // Vacía el formulario
    mostrarTurnos(); // Vuelve a dibujar la lista de turnos
    location.hash = '#turnos'; // Lleva la pantalla a la sección "Mis turnos"
  }); // Fin del listener de envío

  // Cancelar: un solo listener para todos los botones (delegación de eventos)
  listaTurnos.addEventListener('click', e => { // Escucha los toques dentro de la lista de turnos
    const boton = e.target.closest('button'); // Busca si lo tocado es un botón (el tacho)
    if (!boton) return; // Si no es un botón, no hace nada
    vibrar(100); // NUEVO: vibración corta al cancelar un turno
    turnos.splice(boton.dataset.i, 1); // Borra de la lista el turno de esa posición
    mostrarTurnos(); // Vuelve a dibujar la lista actualizada
  }); // Fin del listener de cancelar

  mostrarTurnos(); // Dibuja los turnos guardados apenas se abre la app

  // 5. PWA: registra el service worker
  if ('serviceWorker' in navigator) { // Verifica que el navegador soporte service workers
    navigator.serviceWorker.register('sw.js'); // Registra sw.js, que permite instalar la app y usarla sin conexión
  } // Fin del control de soporte
}); // Fin del código que corre al cargar la página
