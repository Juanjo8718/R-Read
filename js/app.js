function obtenerSesion() {
    try {
        return JSON.parse(sessionStorage.getItem('sesionActiva'));
    } catch (error) {
        console.error('Error al obtener la sesión:', error);
        return null;
    }
}

function iniciarSesion(e) {
    e.preventDefault();

    const inputRole = document.getElementById('inputRole')?.value;
    const inputUser = document.getElementById('inputUser')?.value.trim();
    const inputPass = document.getElementById('inputPass')?.value.trim();

    let usuarioAutenticado;

    if (!inputUser || !inputRole || !inputPass) return;

    if (inputRole === 'admin' && inputPass === '12345') {
        usuarioAutenticado = {
            user: inputUser,
            rol: 'Administrador',
            url: 'principalAdmin.html'
        };
    } else if (inputRole === 'usuario' && inputPass === '12345') {
        usuarioAutenticado = {
            user: inputUser,
            rol: 'Usuario',
            url: 'principalUsuario.html'
        };
    }

    if (usuarioAutenticado) {
        try {
            sessionStorage.setItem(
                'sesionActiva',
                JSON.stringify(usuarioAutenticado)
            );

            registrarAcceso(usuarioAutenticado);
            window.location.href = usuarioAutenticado.url;

        } catch (error) {
            console.error('Error al iniciar sesión:', error);
        }

    } else {
        document.getElementById('errorMsg')?.classList.remove('d-none');
    }
}

function cerrarSesion(e) {
    if (e) e.preventDefault();

    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
        sessionStorage.removeItem('sesionActiva');
        window.location.replace('./index.html');
    }
}

function saltarLoginSiAutenticado() {
    const sesion = obtenerSesion();

    if (sesion?.url) {
        window.location.href = sesion.url;
    }
}

function verificarAcceso(rolRequerido) {
    const sesion = obtenerSesion();

    if (!sesion) {
        window.location.href = 'index.html';
        return;
    }

    if (sesion.rol !== rolRequerido) {
        window.location.href = sesion.url || 'index.html';
        return;
    }

    const info = document.getElementById('infoUsuario');

    if (info) {
        info.textContent = `${sesion.user} (${sesion.rol})`;
    }
}

function registrarAcceso(usuario) {
    try {
        const accesos = JSON.parse(
            sessionStorage.getItem('accesos') || '[]'
        );

        accesos.push({
            numero: accesos.length + 1,
            user: usuario.user,
            rol: usuario.rol,
            fecha: new Date().toLocaleString()
        });

        sessionStorage.setItem('accesos', JSON.stringify(accesos));

    } catch (error) {
        console.error('Error al registrar acceso:', error);
    }
}

function leerLibrosNuevos() {
    try {
        return JSON.parse(localStorage.getItem('rread_libros') || '[]');
    } catch (error) {
        console.error('Error al leer libros:', error);
        return [];
    }
}

function guardarLibrosNuevos(libros) {
    try {
        localStorage.setItem('rread_libros', JSON.stringify(libros));
        return true;
    } catch (error) {
        console.error('Error al guardar libros:', error);
        return false;
    }
}

function inicializarBuscadores() {
    const selectoresTarjetas = '#libros .card-libro, main .card-libro';
    const formularios = [...document.querySelectorAll('form')];

    const inputs = formularios
        .map(form => ({
            form,
            input: form.querySelector('input[type="search"], input[name="buscar"]')
        }))
        .filter(item => item.input);

    if (!inputs.length) {
        console.warn('R-Read: no se encontró un campo de búsqueda.');
        return;
    }

    let terminoActual = '';

    function obtenerTarjetas() {
        return [...document.querySelectorAll(selectoresTarjetas)];
    }

    function obtenerAviso() {
        let aviso = document.getElementById('avisoBusquedaRread');

        if (!aviso) {
            aviso = document.createElement('p');
            aviso.id = 'avisoBusquedaRread';
            aviso.className = 'text-center my-3';

            const catalogo = document.querySelector('#libros');
            if (catalogo) catalogo.prepend(aviso);
        }

        return aviso;
    }

    function aplicarBusqueda(termino) {
        terminoActual = (termino || '').trim().toLocaleLowerCase('es');

        const tarjetas = obtenerTarjetas();
        let visibles = 0;

        tarjetas.forEach(card => {
            const texto = (card.textContent || '').toLocaleLowerCase('es');
            const coincide = !terminoActual || texto.includes(terminoActual);
            const elementoVisible = card.closest('.col') || card;

            elementoVisible.classList.toggle('d-none', !coincide);

            if (coincide) visibles++;
        });

        const aviso = obtenerAviso();

        if (aviso) {
            if (!tarjetas.length) {
                aviso.textContent = 'El catálogo todavía no ha cargado los libros. Intenta nuevamente en unos segundos.';
            } else if (visibles) {
                aviso.textContent = terminoActual
                    ? `Se encontraron ${visibles} libro(s).`
                    : `Se muestran ${visibles} libro(s).`;
            } else {
                aviso.textContent = 'No se encontraron libros con ese título o autor.';
            }
        }

        return visibles;
    }

    inputs.forEach(({ form, input }) => {
        if (form.dataset.busquedaInicializada === 'true') return;

        form.dataset.busquedaInicializada = 'true';

        form.addEventListener('submit', event => {
            event.preventDefault();
            aplicarBusqueda(input.value);
        });

        input.addEventListener('input', () => {
            aplicarBusqueda(input.value);
        });
    });

    const catalogo = document.querySelector('#libros');

    if (catalogo && !catalogo.dataset.observadorBusqueda) {
        catalogo.dataset.observadorBusqueda = 'true';

        const observador = new MutationObserver(() => {
            if (terminoActual) aplicarBusqueda(terminoActual);
        });

        observador.observe(catalogo, {
            childList: true,
            subtree: true
        });
    }

    const parametros = new URLSearchParams(window.location.search);
    const busquedaInicial = parametros.get('buscar');

    if (busquedaInicial) {
        inputs[0].input.value = busquedaInicial;
        aplicarBusqueda(busquedaInicial);
    }
}

function inicializarEdicionLibro() {
    const barra = document.querySelector('.botones-edicion');

    if (!barra) return;

    if (barra.dataset.edicionInicializada) return;

    barra.dataset.edicionInicializada = 'true';

    const botones = barra.querySelectorAll('button');

    const campos = [
        ...document.querySelectorAll(
            '#sinopsis, #ubicacion, #autor, #editorial, #edicion, #genero, #formato, #idioma'
        )
    ];

    const clave = 'rread_edicion_' +
        location.pathname.split('/').pop();

    const titulo = document.querySelector('.portada-libro h6');
    const portada = document.querySelector('.portada-libro img');

    const cargar = () => {
        try {
            const datos = JSON.parse(
                localStorage.getItem(clave) || 'null'
            );

            if (!datos) return;

            campos.forEach(c => {
                if (datos[c.id] !== undefined) {
                    c.value = datos[c.id];
                }
            });

            if (datos.titulo && titulo) {
                titulo.textContent = datos.titulo;
            }

            if (datos.portada && portada) {
                portada.src = datos.portada;
            }

        } catch (error) {
            console.error('Error al cargar edición:', error);
        }
    };

    cargar();

    if (botones[0]) {
        botones[0].addEventListener('click', () => {
            campos.forEach(c => c.disabled = false);
            alert('Ahora puedes editar la información del libro.');
        });
    }

    if (botones[1]) {
        botones[1].addEventListener('click', () => {
            const datos = {};

            campos.forEach(c => {
                datos[c.id] = c.value;
            });

            if (titulo) datos.titulo = titulo.textContent;

            if (portada) datos.portada = portada.getAttribute('src');

            try {
                localStorage.setItem(clave, JSON.stringify(datos));
                campos.forEach(c => c.disabled = true);
                alert('Los cambios del libro se guardaron correctamente.');

            } catch (error) {
                console.error('Error al guardar edición:', error);
                alert('No se pudieron guardar los cambios.');
            }
        });
    }
}

function inicializarAgregarLibro() {
    const guardar = [
        ...document.querySelectorAll('.botones-edicion button')
    ].find(b => /guardar libro/i.test(b.textContent));

    if (!guardar || guardar.dataset.agregarInicializado) return;

    guardar.dataset.agregarInicializado = 'true';

    const archivo = document.getElementById('archivo-portada');
    const vista = document.getElementById('vistaPortada');

    let portadaBase64 = '';

    if (archivo) {
        archivo.addEventListener('change', () => {
            const file = archivo.files?.[0];

            if (!file) return;

            if (!file.type.startsWith('image/')) {
                alert('Selecciona un archivo de imagen válido.');
                archivo.value = '';
                return;
            }

            const reader = new FileReader();

            reader.onload = () => {
                portadaBase64 = reader.result;

                if (vista) {
                    vista.src = portadaBase64;
                    vista.classList.remove('d-none');
                }
            };

            reader.onerror = () => {
                alert('No se pudo cargar la imagen.');
            };

            reader.readAsDataURL(file);
        });
    }

    guardar.addEventListener('click', () => {
        const ids = [
            'titulo', 'sinopsis', 'ubicacion', 'autor',
            'editorial', 'edicion', 'genero', 'formato', 'idioma'
        ];

        const libro = {};

        ids.forEach(id => {
            libro[id] =
                document.getElementById(id)?.value.trim() || '';
        });

        if (!libro.titulo) {
            alert('Escribe el título del libro antes de guardarlo.');
            document.getElementById('titulo')?.focus();
            return;
        }

        libro.portada = portadaBase64 || 'images/logo.png';
        libro.id = Date.now();

        const libros = leerLibrosNuevos();

        libros.push(libro);

        if (!guardarLibrosNuevos(libros)) {
            alert('No se pudo guardar el libro.');
            return;
        }

        alert('El libro se guardó correctamente.');
        window.location.href = 'principalAdmin.html';
    });
}

function mostrarLibrosNuevos() {
    const contenedor = document.querySelector('#libros .row');

    if (!contenedor) return;

    const libros = leerLibrosNuevos();

    libros.forEach(libro => {
        if (contenedor.querySelector(
            `[data-rread-id="${libro.id}"]`
        )) return;

        const col = document.createElement('div');

        col.className = 'col';
        col.dataset.rreadId = libro.id;

        const card = document.createElement('div');

        card.className = 'card-libro text-center p-3 h-100';

        const enlace = document.createElement('a');

        enlace.href =
            `detallesLibroNuevo.html?id=${encodeURIComponent(libro.id)}`;

        const img = document.createElement('img');

        img.src = libro.portada || 'images/logo.png';
        img.alt = libro.titulo;
        img.className = 'img-fluid mb-2';

        const h = document.createElement('h6');

        h.className = 'libro-titulo';
        h.textContent = libro.titulo;

        enlace.append(img, h);
        card.append(enlace);
        col.append(card);

        contenedor.append(col);
    });
}

function cargarDetalleNuevo() {
    const id = new URLSearchParams(location.search).get('id');

    const libro = leerLibrosNuevos().find(
        l => String(l.id) === String(id)
    );

    if (!libro) return;

    const titulo = document.querySelector('.portada-libro h6');

    if (titulo) {
        titulo.textContent = libro.titulo;
    }

    const img = document.querySelector('.portada-libro img');

    if (img) {
        img.src = libro.portada || 'images/logo.png';
    }

    const datos = {
        sinopsis: libro.sinopsis,
        ubicacion: libro.ubicacion,
        autor: libro.autor,
        editorial: libro.editorial,
        edicion: libro.edicion,
        genero: libro.genero,
        formato: libro.formato,
        idioma: libro.idioma
    };

    Object.entries(datos).forEach(([id, valor]) => {
        const campo = document.getElementById(id);

        if (campo) {
            campo.value = valor || '';
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const inicializadores = [
        inicializarBuscadores,
        inicializarEdicionLibro,
        inicializarAgregarLibro,
        mostrarLibrosNuevos
    ];

    inicializadores.forEach(funcion => {
        try {
            funcion();
        } catch (error) {
            console.error(`Error en ${funcion.name}:`, error);
        }
    });

    if (
        document.getElementById('titulo') &&
        new URLSearchParams(location.search).has('id')
    ) {
        try {
            cargarDetalleNuevo();
        } catch (error) {
            console.error('Error al cargar detalles:', error);
        }
    }
});
