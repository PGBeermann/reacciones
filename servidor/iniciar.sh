#!/bin/sh
# La voz se reinicia sola si falla; la aplicación sigue disponible mientras tanto.
( while true; do python /opt/voz/voz.py; echo "Reiniciando la voz"; sleep 3; done ) &
exec nginx -g 'daemon off;'
