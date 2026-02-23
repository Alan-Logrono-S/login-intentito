const API_URL = "http://localhost:4000/api";

let globalEstudiantes = [], globalMaterias = [], globalMatriculas = [];

document.addEventListener('DOMContentLoaded', async () => {
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    if (!usuario) return window.location.href = 'index.html';
    
    document.getElementById('bienvenida-usuario').textContent = `Bienvenido: ${usuario.nombre} ${usuario.apellido}`;
    await cargarTodo();
});

async function cargarTodo() {
    await listarEstudiantes();
    await listarMaterias();
    await listarMatriculas();
}

// ==========================================
// 1. CRUD ESTUDIANTES
// ==========================================
async function listarEstudiantes() {
    globalEstudiantes = await (await fetch(`${API_URL}/estudiantes`)).json();
    
    document.getElementById('tabla-estudiantes').innerHTML = globalEstudiantes.map(est => `
        <tr>
            <td>${est.nombre} ${est.apellido}</td><td>${est.cedula}</td>
            <td>${est.fecha_nacimiento ? est.fecha_nacimiento.split('T')[0] : 'S/F'}</td>
            <td>${est.ciudad}</td><td>${est.direccion}</td><td>${est.telefono}</td><td>${est.email}</td>
            <td>
                <button class="btn-edit" onclick="cargarEstudiante('${est._id}')">Editar</button>
                <button class="btn-delete" onclick="eliminar('estudiantes', '${est._id}')">Eliminar</button>
            </td>
        </tr>`).join('');

    document.getElementById('sel-estudiante').innerHTML = '<option value="">Seleccionar Estudiante</option>' + 
        globalEstudiantes.map(e => `<option value="${e._id}">${e.nombre} ${e.apellido}</option>`).join('');
}

document.getElementById('form-estudiante').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('est-id').value;
    const body = {
        nombre: document.getElementById('est-nombre').value, apellido: document.getElementById('est-apellido').value,
        cedula: document.getElementById('est-cedula').value, fecha_nacimiento: document.getElementById('est-fecha').value,
        ciudad: document.getElementById('est-ciudad').value, direccion: document.getElementById('est-direccion').value,
        telefono: document.getElementById('est-telefono').value, email: document.getElementById('est-email').value
    };

    await fetch(`${API_URL}/estudiantes${id ? '/'+id : ''}`, {
        method: id ? 'PUT' : 'POST', 
        headers: {'Content-Type': 'application/json'}, 
        body: JSON.stringify(body)
    });
    
    e.target.reset(); document.getElementById('est-id').value = '';
    await cargarTodo()
});

function cargarEstudiante(id) {
    const e = globalEstudiantes.find(x => x._id === id);
    if (!e) return;
    document.getElementById('est-id').value = e._id; document.getElementById('est-nombre').value = e.nombre;
    document.getElementById('est-apellido').value = e.apellido; document.getElementById('est-cedula').value = e.cedula;
    document.getElementById('est-fecha').value = e.fecha_nacimiento ? e.fecha_nacimiento.split('T')[0] : '';
    document.getElementById('est-ciudad').value = e.ciudad; document.getElementById('est-direccion').value = e.direccion;
    document.getElementById('est-telefono').value = e.telefono; document.getElementById('est-email').value = e.email;
    mostrarSeccion('estudiantes'); window.scrollTo(0,0);
}

// ==========================================
// 2. CRUD MATERIAS
// ==========================================
async function listarMaterias() {
    globalMaterias = await (await fetch(`${API_URL}/materias`)).json();
    
    document.getElementById('tabla-materias').innerHTML = globalMaterias.map(mat => `
        <tr>
            <td>${mat.nombre}</td><td>${mat.codigo}</td><td>${mat.creditos}</td><td>${mat.descripcion || 'S/D'}</td>
            <td>
                <button class="btn-edit" onclick="cargarMateria('${mat._id}')">Editar</button>
                <button class="btn-delete" onclick="eliminar('materias', '${mat._id}')">Eliminar</button>
            </td>
        </tr>`).join('');

    document.getElementById('sel-materia').innerHTML = '<option value="">Seleccionar Materia</option>' + 
        globalMaterias.map(m => `<option value="${m._id}">${m.nombre}</option>`).join('');
}

document.getElementById('form-materia').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('mat-id').value;
    const body = {
        nombre: document.getElementById('mat-nombre').value, codigo: document.getElementById('mat-codigo').value,
        creditos: document.getElementById('mat-creditos').value, descripcion: document.getElementById('mat-desc').value
    };

    await fetch(`${API_URL}/materias${id ? '/'+id : ''}`, {
        method: id ? 'PUT' : 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)
    });
    
    e.target.reset(); document.getElementById('mat-id').value = '';
    await cargarTodo();
});

function cargarMateria(id) {
    const m = globalMaterias.find(x => x._id === id);
    if (!m) return;
    document.getElementById('mat-id').value = m._id; document.getElementById('mat-nombre').value = m.nombre;
    document.getElementById('mat-codigo').value = m.codigo; document.getElementById('mat-creditos').value = m.creditos;
    document.getElementById('mat-desc').value = m.descripcion || '';
    mostrarSeccion('materias'); window.scrollTo(0,0);
}

// ==========================================
// 3. CRUD MATRÍCULAS
// ==========================================
async function listarMatriculas() {
    globalMatriculas = await (await fetch(`${API_URL}/matriculas`)).json();
    
    document.getElementById('tabla-matriculas').innerHTML = globalMatriculas.map(mt => {
        // Validación híbrida en 1 línea usando operadores ternarios
        const est = typeof mt.id_estudiante === 'object' ? mt.id_estudiante : globalEstudiantes.find(e => e._id === mt.id_estudiante);
        const mat = typeof mt.id_materia === 'object' ? mt.id_materia : globalMaterias.find(m => m._id === mt.id_materia);

        return `<tr>
            <td>${mt.codigo}</td>
            <td>${est ? est.nombre + ' ' + est.apellido : 'No encontrado'}</td>
            <td>${mat ? mat.nombre : 'No encontrada'}</td>
            <td>${mt.descripcion || 'S/D'}</td>
            <td>
                <button class="btn-edit" onclick="cargarMatricula('${mt._id}')">Editar</button>
                <button class="btn-delete" onclick="eliminar('matriculas', '${mt._id}')">Eliminar</button>
            </td>
        </tr>`;
    }).join('');
}

document.getElementById('form-matricula').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('mt-id').value;
    const body = {
        codigo: document.getElementById('mt-codigo').value, 
        id_estudiante: document.getElementById('sel-estudiante').value,
        id_materia: document.getElementById('sel-materia').value,
         descripcion: document.getElementById('mt-desc').value
    };

    if (!body.id_estudiante || !body.id_materia) return alert("Seleccione estudiante y materia");

    await fetch(`${API_URL}/matriculas${id ? '/'+id : ''}`, {
        method: id ? 'PUT' : 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)
    });
    
    e.target.reset(); document.getElementById('mt-id').value = '';
    await cargarTodo();
});

function cargarMatricula(id) {
    const mt = globalMatriculas.find(x => x._id === id);
    if (!mt) return;
    
    document.getElementById('mt-id').value = mt._id;
    document.getElementById('mt-codigo').value = mt.codigo;
    document.getElementById('sel-estudiante').value = typeof mt.id_estudiante === 'object' ? mt.id_estudiante._id : mt.id_estudiante;
    document.getElementById('sel-materia').value = typeof mt.id_materia === 'object' ? mt.id_materia._id : mt.id_materia;
    document.getElementById('mt-desc').value = mt.descripcion || '';
    
    mostrarSeccion('matriculas'); window.scrollTo(0,0);
}

// ==========================================
// FUNCIONES DE APOYO
// ==========================================
async function eliminar(entidad, id) {
    if (confirm('¿Eliminar registro?')) {
        await fetch(`${API_URL}/${entidad}/${id}`, { method: 'DELETE' });
        await cargarTodo();
    }
}

function mostrarSeccion(id) {
    document.querySelectorAll('.modulo').forEach(m => m.style.display = 'none');
    document.getElementById(`sec-${id}`).style.display = 'block';
}

function logout() {
    localStorage.clear(); window.location.href = 'index.html';
}