# Despliegue — **LsNet Digital** (`lsnetdigital.com`)

Repositorio independiente sincronizado con **DonWeb / Ferozo** (hosting PHP + Apache + Cloudflare SSL).

## Estructura del Repositorio
- `_source/` — Código fuente React + Vite + TypeScript + Tailwind CSS + Supabase (bloqueado por HTTP en `.htaccess`).
- `index.html` + `assets/` — Build de producción compilado directo en la raíz para despliegue automático desde GitHub sin Node.js en el servidor.
- `.htaccess` — Enrutamiento SPA de React Router, redirección HTTPS, caché de estáticos y bloqueo de `/_source/` y `/.git/`.
- `contact.php` — Endpoint PHP liviano para formularios/contacto en Ferozo.
- `favicon.ico`, `favicon.png`, `logo.png`, `og-image.png`, `placeholder.svg`, `robots.txt` — Activos estáticos de marca y SEO.

## Flujo de Desarrollo y Despliegue
```bash
cd _source
npm install
npm run dev      # Vista previa local
npm run build    # Genera index.html y assets/ en la raíz del repositorio
```
Luego, desde la raíz de `portal/`:
```bash
git add -A
git commit -m "chore: actualizar build de producción"
git push origin main
```
DonWeb / Ferozo sincroniza automáticamente la rama `main` al hosting.
