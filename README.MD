# 🏥 Sistema de Radiografías para Clínica

Sistema completo para gestión de radiografías con almacenamiento en la nube, borrado automático a los 3 meses y 100% GRATIS.

---

## 📋 **CARACTERÍSTICAS**

✅ Subida de radiografías (JPG/PNG)  
✅ Generación automática de códigos únicos  
✅ Almacenamiento en la nube (Supabase)  
✅ Borrado automático después de 3 meses  
✅ Búsqueda y filtros  
✅ Vista de paciente (solo lectura)  
✅ Panel de administración completo  
✅ Estadísticas en tiempo real  
✅ Responsive (funciona en móvil)  

---

## 🚀 **INSTALACIÓN PASO A PASO**

### **PASO 1: Crear cuenta en Supabase (100% GRATIS)**

1. Ve a: **https://supabase.com**
2. Click en "Start your project"
3. Regístrate con Google o email
4. Click en "New Project"
5. Completa:
   - **Name**: Clinica-Radiografias
   - **Database Password**: (crea una contraseña segura y guárdala)
   - **Region**: Elige el más cercano (South America)
6. Click en "Create new project" (tarda 1-2 minutos)

---

### **PASO 2: Configurar Base de Datos**

1. En tu proyecto de Supabase, ve a **SQL Editor** (menú lateral izquierdo)
2. Click en "+ New query"
3. Copia y pega este código SQL:
```sql
-- Crear tabla de radiografías
CREATE TABLE radiografias (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  codigo TEXT UNIQUE NOT NULL,
  carnet TEXT NOT NULL,
  fecha TIMESTAMP DEFAULT NOW(),
  notas TEXT,
  imagen_url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Índices para búsquedas rápidas
CREATE INDEX idx_codigo ON radiografias(codigo);
CREATE INDEX idx_carnet ON radiografias(carnet);
CREATE INDEX idx_fecha ON radiografias(created_at);

-- Habilitar Row Level Security (seguridad)
ALTER TABLE radiografias ENABLE ROW LEVEL SECURITY;

-- Política: Permitir lectura a todos
CREATE POLICY "Permitir lectura pública" ON radiografias
FOR SELECT USING (true);

-- Política: Permitir inserción a todos
CREATE POLICY "Permitir inserción pública" ON radiografias
FOR INSERT WITH CHECK (true);

-- Política: Permitir eliminación a todos
CREATE POLICY "Permitir eliminación pública" ON radiografias
FOR DELETE USING (true);
```

4. Click en **"Run"** o presiona `Ctrl + Enter`
5. Deberías ver: "Success. No rows returned"

---

### **PASO 3: Configurar Storage para Imágenes**

1. En Supabase, ve a **Storage** (menú lateral)
2. Click en "Create a new bucket"
3. Configurar:
   - **Name**: `radiografias`
   - **Public bucket**: ✅ **Activar** (muy importante)
4. Click en "Create bucket"

---

### **PASO 4: Obtener tus Credenciales**

1. Ve a **Project Settings** (ícono de engranaje abajo en el menú)
2. Click en **API** en el menú lateral
3. Copia estos valores:
   - **Project URL** (ejemplo: `https://xxxxx.supabase.co`)
   - **anon/public key** (es una clave larga)

---

### **PASO 5: Configurar el Código**

1. Abre **`config.js`** con Visual Studio Code
2. Reemplaza con tus credenciales:
```javascript
const SUPABASE_URL = 'https://cctlvjxuonrvvoqmianh.supabase.co';  // TU URL AQUÍ
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNjdGx2anh1b25ydnZvcW1pYW5oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI2OTA3MDgsImV4cCI6MjA3ODI2NjcwOH0.OJr5Gf5lhUEQDp-1A5lnRODrmjbauSVpI25CrSOHv-4';  // TU CLAVE AQUÍ
```

3. Guarda el archivo

---

### **PASO 6: Probar Localmente**

1. Abre **Visual Studio Code**
2. Instala la extensión **"Live Server"**
3. Click derecho en `index.html`
4. Selecciona "Open with Live Server"
5. ¡Tu sistema ya debería funcionar! 🎉

---

## 🌐 **PUBLICAR EN INTERNET (GRATIS)**

### **Opción 1: Vercel (Recomendado)**

1. Ve a: **https://vercel.com**
2. Regístrate con GitHub
3. Click en "Add New Project"
4. Arrastra tu carpeta con los archivos
5. Click en "Deploy"
6. ¡Listo! Te da un link: `https://tu-clinica.vercel.app`

---

### **Opción 2: Netlify**

1. Ve a: **https://www.netlify.com**
2. Arrastra tu carpeta en la zona de "Drop"
3. ¡Publicado! Link: `https://tu-clinica.netlify.app`

---

## 👤 **USO DEL SISTEMA**

### **Para el Administrador:**

1. Click en "🔐 Administrador"
2. Contraseña: `admin123`
3. Completar datos y subir imagen
4. Se genera código automático
5. Entregar código al paciente

### **Para el Paciente:**

1. Pestaña "👤 Paciente"
2. Ingresar código recibido
3. Click "🔍 Ver Radiografía"
4. Ver y descargar imagen

---

## 🔐 **SEGURIDAD**

### **Cambiar contraseña:**

En `config.js`:
```javascript
const ADMIN_PASSWORD = 'TuContraseñaSegura123!';
```

---

## 📊 **LÍMITES GRATUITOS**

### **Supabase (Plan Gratuito):**
- ✅ 500 MB de base de datos
- ✅ 1 GB de almacenamiento de archivos
- ✅ 2 GB de ancho de banda/mes

**Aproximadamente:** 1,000-2,000 radiografías

---

## 🐛 **SOLUCIÓN DE PROBLEMAS**

### **"Sistema no configurado"**
- Verifica `SUPABASE_URL` y `SUPABASE_KEY` en `config.js`

### **Las imágenes no se suben**
- Verifica que el bucket `radiografias` es público
- Revisa la consola del navegador (F12)

### **Código no encontrado**
- Verifica que la tabla existe
- Verifica las políticas de seguridad

---

## ✅ **CHECKLIST**

- [ ] Cuenta creada en Supabase
- [ ] Base de datos configurada
- [ ] Bucket `radiografias` creado
- [ ] Credenciales copiadas
- [ ] `config.js` configurado
- [ ] Probado localmente
- [ ] Subido a internet
- [ ] ¡Funcionando! 🎉

---

## 📞 **SOPORTE**

- Documentación Supabase: https://supabase.com/docs
- Vercel Docs: https://vercel.com/docs

---

**¡Sistema listo para usar!** 🚀
```

---

## ✅ **RESUMEN - Cómo usar estos archivos:**

1. **Crea `app.js`** en VS Code:
   - Nuevo archivo (`Ctrl + N`)
   - Pega el código de arriba
   - Guarda como `app.js`

2. **Crea `README.md`** en VS Code:
   - Nuevo archivo (`Ctrl + N`)
   - Pega el contenido de arriba
   - Guarda como `README.md`

3. **Tu carpeta completa debe tener:**
```
   