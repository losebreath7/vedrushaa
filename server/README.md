# Content admin preview

Node 20+, no npm dependencies. Start server/content.mjs as janel, bind 127.0.0.1:8096. Configure a persistent service with ADMIN_PASSWORD from a private environment file (minimum 16 characters, chmod 600), never commit credentials. CONTENT_DIR defaults to ~/.vedrushaa-content, outside dist; back up this directory. JSON writes are atomic. Single editor recommended; no concurrent editing conflict resolution.

Nginx: in the existing preview server block add:

    location /api/ {
        client_max_body_size 75m;
        proxy_pass http://127.0.0.1:8096;
    }

Serve dist as existing document root. /admin/ is the editor. Do not send passwords over public HTTP: use HTTPS before customer login, or an SSH tunnel to Nginx (ssh -L 8080:127.0.0.1:80 ... then http://localhost:8080/admin/). Confirm correct vhost. Do not change production DNS.

Eight fixed illustrated slots, existing transitions preserved; no new teacher slots in v1. Reviews text up to 600 chars, PNG/JPEG/WebP up to 1 MB, max 50; paper scene cycles through reviews, existing paper count remains fixed. Long text + image may need visual refinement. Public API returns only visible reviews. Static site falls back to original content if API fails. Test desktop/mobile scroll stops and paper animation in real browser before merge. 
