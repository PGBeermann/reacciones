# Voz neuronal es_MX-claude-high (Piper, licencia Apache 2.0)
FROM python:3.12-slim AS modelo
COPY servidor/bajar_voz.py /
RUN python /bajar_voz.py

FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends nginx && rm -rf /var/lib/apt/lists/* /etc/nginx/sites-enabled/default \
 && pip install --no-cache-dir piper-tts==1.9.3 lameenc==1.9.0 && mkdir -p /var/cache/nginx \
 && ln -sf /dev/stdout /var/log/nginx/access.log && ln -sf /dev/stderr /var/log/nginx/error.log
COPY --from=modelo /m /opt/voz
COPY servidor/voz.py servidor/iniciar.sh /opt/voz/
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html manifest.json sw.js /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js
COPY fonts /usr/share/nginx/html/fonts
COPY icons /usr/share/nginx/html/icons
RUN nginx -t
EXPOSE 80
CMD ["/opt/voz/iniciar.sh"]
