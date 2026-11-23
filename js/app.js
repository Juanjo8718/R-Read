const base = [
    { user: 'admin', pass: '12345', rol: 'Administrador', url: 'principal.html' },
    { user: 'usuario', pass: '12345', rol: 'Usuario', url: 'principal.html' },
];

function iniciarSesion(e) {
    e.preventDefault();
 
    const inputUser = document.getElementById('inputUser').value.trim();
    const inputPass = document.getElementById('inputPass').value.trim();
 
    const usuarioAutenticado = base.find(
        u => u.user === inputUser && u.pass === inputPass
    );
 
    if (usuarioAutenticado) {
        sessionStorage.setItem('sesionActiva', JSON.stringify(usuarioAutenticado));
        registrarAcceso();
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
        window.location.href = "index.html";
 
    } else if (sesion.rol !== rolRequerido) {
        window.location.href = sesion.url;
 
    } else {
        document.getElementById('infoUsuario').textContent =
            `🤦‍♀️${sesion.user} (${sesion.rol})`;
    }
}


function registrarAcceso(){
    let accesos = JSON.parse(sessionStorage.getItem('accesos')) || [];

    accesos.push('Acceso ' + (accesos.length + 1) + ': ' + new Date().toLocaleString());

    sessionStorage.setItem('accesos', JSON.stringify(accesos));
}