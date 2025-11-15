// Variables globales
let isAdminLoggedIn = false;
let todasLasRadiografias = [];
let radiografiaActual = null;

// ==================== FUNCIONES DE UI ====================

function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(tab).classList.add('active');
}

function showAlert(elementId, message, type) {
    const alert = document.getElementById(elementId);
    alert.className = `alert ${type} show`;
    alert.textContent = message;
    setTimeout(() => alert.classList.remove('show'), 5000);
}

function openModal(src) {
    document.getElementById('modalImg').src = src;
    document.getElementById('imageModal').classList.add('show');
}

function closeModal() {
    document.getElementById('imageModal').classList.remove('show');
}

function generarCodigo() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `RAD-${timestamp}${random}`.toUpperCase();
}

// ==================== LOGIN ADMIN ====================

function loginAdmin() {
    const password = document.getElementById('passwordAdmin').value;
    
    if (password === ADMIN_PASSWORD) {
        isAdminLoggedIn = true;
        document.getElementById('loginSection').style.display = 'none';
        document.getElementById('adminPanel').style.display = 'block';
        cargarRadiografias();
    } else {
        showAlert('adminAlert', '❌ Contraseña incorrecta', 'error');
    }
}

function logoutAdmin() {
    isAdminLoggedIn = false;
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('adminPanel').style.display = 'none';
    document.getElementById('passwordAdmin').value = '';
    todasLasRadiografias = [];
}

// ==================== VISTA PREVIA ====================

function previewImagen() {
    const file = document.getElementById('imagenRadiografia').files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('previewImg').src = e.target.result;
            document.getElementById('previewContainer').style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

// ==================== SUBIR RADIOGRAFÍA ====================

async function subirRadiografia() {
    const carnet = document.getElementById('carnetPaciente').value.trim();
    const notas = document.getElementById('notasMedicas').value.trim();
    const fileInput = document.getElementById('imagenRadiografia');
    const file = fileInput.files[0];
    const btnSubir = document.getElementById('btnSubir');

    if (!carnet) {
        showAlert('adminPanelAlert', '⚠️ Ingresa el número de carnet', 'error');
        return;
    }

    if (!file) {
        showAlert('adminPanelAlert', '⚠️ Selecciona una imagen', 'error');
        return;
    }

    if (!file.type.match('image/(jpeg|png)')) {
        showAlert('adminPanelAlert', '⚠️ Solo JPG o PNG', 'error');
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        showAlert('adminPanelAlert', '⚠️ La imagen no debe superar 10MB', 'error');
        return;
    }

    try {
        btnSubir.disabled = true;
        btnSubir.textContent = '⏳ Subiendo...';

        const codigo = generarCodigo();
        const fileName = `${codigo}_${Date.now()}.${file.name.split('.').pop()}`;

        // 1. Subir imagen a Supabase Storage
        const { data: uploadData, error: uploadError } = await supabase.storage
            .from(BUCKET_NAME)
            .upload(fileName, file, {
                cacheControl: '3600',
                upsert: false
            });

        if (uploadError) throw uploadError;

        // 2. Obtener URL pública de la imagen
        const { data: urlData } = supabase.storage
            .from(BUCKET_NAME)
            .getPublicUrl(fileName);

        const imagenUrl = urlData.publicUrl;

        // 3. Guardar en base de datos
        const { data: insertData, error: insertError } = await supabase
            .from('radiografias')
            .insert([{
                codigo: codigo,
                carnet: carnet,
                notas: notas || null,
                imagen_url: imagenUrl
            }])
            .select();

        if (insertError) throw insertError;

        // Mostrar código generado
        document.getElementById('codigoTexto').textContent = codigo;
        document.getElementById('codigoGenerado').style.display = 'block';
        
        // Limpiar formulario
        document.getElementById('carnetPaciente').value = '';
        document.getElementById('notasMedicas').value = '';
        fileInput.value = '';
        document.getElementById('previewContainer').style.display = 'none';

        showAlert('adminPanelAlert', '✅ Radiografía guardada exitosamente', 'success');
        
        setTimeout(() => {
            cargarRadiografias();
            document.getElementById('codigoGenerado').style.display = 'none';
        }, 3000);

    } catch (error) {
        console.error('Error:', error);
        showAlert('adminPanelAlert', '❌ Error al guardar: ' + error.message, 'error');
    } finally {
        btnSubir.disabled = false;
        btnSubir.textContent = '💾 Guardar Radiografía';
    }
}

function copiarCodigo() {
    const codigo = document.getElementById('codigoTexto').textContent;
    navigator.clipboard.writeText(codigo).then(() => {
        showAlert('adminPanelAlert', '✅ Código copiado', 'success');
    });
}

// ==================== CARGAR RADIOGRAFÍAS (ADMIN) ====================

async function cargarRadiografias() {
    const lista = document.getElementById('radiografiasLista');
    lista.innerHTML = '<div class="loading">⏳ Cargando radiografías...</div>';

    try {
        const { data, error } = await supabase
            .from('radiografias')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        todasLasRadiografias = data || [];
        
        if (todasLasRadiografias.length === 0) {
            lista.innerHTML = '<div class="empty-state">📭 No hay radiografías guardadas</div>';
            actualizarEstadisticas(0, 0);
            return;
        }

        filtrarRadiografias();

    } catch (error) {
        console.error('Error:', error);
        lista.innerHTML = '<div class="empty-state">❌ Error al cargar</div>';
        actualizarEstadisticas(0, 0);
    }
}

// ==================== FILTRAR Y MOSTRAR ====================

function filtrarRadiografias() {
    const busqueda = document.getElementById('buscarCarnet').value.toLowerCase();
    const orden = document.getElementById('ordenarPor').value;

    let radiografiasFiltradas = todasLasRadiografias.filter(r => 
        r.carnet.toLowerCase().includes(busqueda)
    );

    radiografiasFiltradas.sort((a, b) => {
        switch(orden) {
            case 'fecha-desc':
                return new Date(b.created_at) - new Date(a.created_at);
            case 'fecha-asc':
                return new Date(a.created_at) - new Date(b.created_at);
            case 'carnet-asc':
                return a.carnet.localeCompare(b.carnet);
            default:
                return 0;
        }
    });

    mostrarRadiografias(radiografiasFiltradas);
}

function mostrarRadiografias(radiografias) {
    const lista = document.getElementById('radiografiasLista');

    if (radiografias.length === 0) {
        lista.innerHTML = '<div class="empty-state">🔍 No se encontraron resultados</div>';
        return;
    }

    const pacientesUnicos = new Set(todasLasRadiografias.map(r => r.carnet)).size;
    actualizarEstadisticas(todasLasRadiografias.length, pacientesUnicos);

    const html = radiografias.map(r => {
        const fecha = new Date(r.created_at).toLocaleDateString('es-ES');
        const notasHtml = r.notas ? 
            `<div style="background: #fffbea; padding: 8px; margin-top: 8px; border-radius: 4px; font-size: 12px; border-left: 3px solid #f59e0b;">
                📝 ${r.notas}
            </div>` : '';

        return `
            <div class="radiografia-card">
                <img src="${r.imagen_url}" alt="Radiografía" onclick="openModal('${r.imagen_url}')">
                <div class="info">📋 Carnet: ${r.carnet}</div>
                <div class="info">📅 ${fecha}</div>
                <div class="code-badge">${r.codigo}</div>
                ${notasHtml}
                <div style="margin-top: 10px; display: flex; gap: 5px; flex-wrap: wrap;">
                    <button class="btn btn-danger btn-small" onclick="eliminarRadiografia('${r.codigo}', '${r.imagen_url}')">
                        🗑️ Eliminar
                    </button>
                </div>
            </div>
        `;
    }).join('');

    lista.innerHTML = `<div class="radiografia-grid">${html}</div>`;
}

function actualizarEstadisticas(total, pacientes) {
    document.getElementById('totalRadiografias').textContent = total;
    document.getElementById('totalPacientes').textContent = pacientes;
}

// ==================== ELIMINAR RADIOGRAFÍA ====================

async function eliminarRadiografia(codigo, imagenUrl) {
    if (!confirm('¿Estás seguro de eliminar esta radiografía? Esta acción no se puede deshacer.')) {
        return;
    }

    try {
        // Extraer nombre del archivo de la URL
        const fileName = imagenUrl.split('/').pop().split('?')[0];

        // 1. Eliminar de base de datos
        const { error: dbError } = await supabase
            .from('radiografias')
            .delete()
            .eq('codigo', codigo);

        if (dbError) throw dbError;

        // 2. Eliminar imagen de Storage
        const { error: storageError } = await supabase.storage
            .from(BUCKET_NAME)
            .remove([fileName]);

        if (storageError) console.warn('Error al eliminar imagen:', storageError);

        showAlert('adminPanelAlert', '✅ Radiografía eliminada', 'success');
        cargarRadiografias();

    } catch (error) {
        console.error('Error:', error);
        showAlert('adminPanelAlert', '❌ Error al eliminar: ' + error.message, 'error');
    }
}

// ==================== VER RADIOGRAFÍA (PACIENTE) ====================

async function verRadiografia() {
    const codigo = document.getElementById('codigoPaciente').value.trim().toUpperCase();
    
    if (!codigo) {
        showAlert('pacienteAlert', '⚠️ Ingresa el código', 'error');
        return;
    }

    try {
        const { data, error } = await supabase
            .from('radiografias')
            .select('*')
            .eq('codigo', codigo)
            .single();

        if (error || !data) {
            showAlert('pacienteAlert', '❌ Código no encontrado', 'error');
            document.getElementById('imageViewer').style.display = 'none';
            return;
        }

        radiografiaActual = data;

        document.getElementById('radiografiaImg').src = data.imagen_url;
        document.getElementById('infoCarnet').textContent = data.carnet;
        document.getElementById('infoFecha').textContent = new Date(data.created_at).toLocaleDateString('es-ES');
        document.getElementById('infoCodigo').textContent = data.codigo;

        if (data.notas) {
            document.getElementById('infoNotas').textContent = data.notas;
            document.getElementById('infoNotasContainer').style.display = 'block';
        } else {
            document.getElementById('infoNotasContainer').style.display = 'none';
        }

        document.getElementById('imageViewer').style.display = 'block';
        showAlert('pacienteAlert', '✅ Radiografía encontrada', 'success');

    } catch (error) {
        console.error('Error:', error);
        showAlert('pacienteAlert', '❌ Error al buscar: ' + error.message, 'error');
        document.getElementById('imageViewer').style.display = 'none';
    }
}

function descargarRadiografia() {
    if (!radiografiaActual) return;

    const link = document.createElement('a');
    link.href = radiografiaActual.imagen_url;
    link.download = `Radiografia_${radiografiaActual.codigo}.jpg`;
    link.click();
}

// ==================== EVENT LISTENERS ====================

document.getElementById('passwordAdmin').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') loginAdmin();
});

document.getElementById('codigoPaciente').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') verRadiografia();
});

// ==================== BORRADO AUTOMÁTICO (3 MESES) ====================

// Esta función elimina radiografías más antiguas de 3 meses
async function limpiarRadiografiasAntiguas() {
    try {
        const tresMesesAtras = new Date();
        tresMesesAtras.setMonth(tresMesesAtras.getMonth() - 3);

        const { data, error } = await supabase
            .from('radiografias')
            .delete()
            .lt('created_at', tresMesesAtras.toISOString())
            .select();

        if (error) throw error;

        console.log(`✅ ${data?.length || 0} radiografías antiguas eliminadas`);
        return data;

    } catch (error) {
        console.error('Error al limpiar:', error);
    }
}

// NOTA: En producción, esta función debería ejecutarse automáticamente
// con un cron job en el servidor o con Supabase Edge Functions