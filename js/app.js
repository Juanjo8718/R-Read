
function iniciarSesion(e) {
    e.preventDefault();

    const inputRole = document.getElementById('inputRole').value;
    const inputUser = document.getElementById('inputUser').value.trim();
    const inputPass = document.getElementById('inputPass').value.trim();

    let usuarioAutenticado;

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
    sessionStorage.setItem('sesionActiva', JSON.stringify(usuarioAutenticado));
    registrarAcceso(usuarioAutenticado); 
    window.location.href = usuarioAutenticado.url;

} else {
    document.getElementById('errorMsg').classList.remove('d-none');
}
}

function cerrarSesion(){
    if(confirm('¿Estás seguro de que deseas cerrar sesión?')){
        sessionStorage.removeItem('sesionActiva');
        window.location.href='index.html';
    }
}

function saltarLoginSiAutenticado(){
    const sesion=JSON.parse(sessionStorage.getItem('sesionActiva'));

    if(sesion){
        alert(`Ya tienes una sesión iniciada como ${sesion.rol}`);
        window.location.href=sesion.url;
    }
}

function verificarAcceso(rolRequerido) {
    const sesion = JSON.parse(sessionStorage.getItem('sesionActiva'));

    if (!sesion) {
        window.location.href = 'index.html';
        return;
    }

    if (sesion.rol !== rolRequerido) {
        const paginaActual = window.location.pathname.split('/').pop();

        if (paginaActual !== sesion.url) {
            window.location.href = sesion.url;
        } else {
            console.error(`Rol requerido "${rolRequerido}" no coincide con "${sesion.rol}"`);
        }
        return;
    }

    document.getElementById('infoUsuario').textContent =
        `🤦‍♀️${sesion.user} (${sesion.rol})`;
}

function registrarAcceso(usuario) {
    let accesos = JSON.parse(sessionStorage.getItem('accesos')) || [];

    accesos.push({
        numero: accesos.length + 1,
        user: usuario.user,
        rol: usuario.rol,
        fecha: new Date().toLocaleString()
    });

    sessionStorage.setItem('accesos', JSON.stringify(accesos));
}