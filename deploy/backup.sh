#!/usr/bin/env bash
# Backup PostgreSQL + uploaded files (the `voradev_voradev_storage` volume).
#
#   ./deploy/backup.sh                                  # → /var/backups/voralabs
#   BACKUP_DIR=/mnt/backup KEEP_DAYS=30 ./deploy/backup.sh
#
# Schedule daily (see docs/panduan-instalasi-ubuntu-vps.md, section "Backup otomatis").
# Copy the files off the server too — a backup on the same disk does not survive losing the VPS.
set -euo pipefail

cd "$(dirname "$0")/.."
BACKUP_DIR="${BACKUP_DIR:-/var/backups/voralabs}"
KEEP_DAYS="${KEEP_DAYS:-14}"
STAMP="$(date -u +%Y%m%d-%H%M%S)"
STORAGE_VOLUME="${STORAGE_VOLUME:-voradev_voradev_storage}"

umask 077
mkdir -p "$BACKUP_DIR"

echo "[backup] database → db-$STAMP.sql.gz"
docker compose exec -T db pg_dump -U voradev -d voradev --no-owner | gzip > "$BACKUP_DIR/db-$STAMP.sql.gz"
gzip -t "$BACKUP_DIR/db-$STAMP.sql.gz"

echo "[backup] uploads → storage-$STAMP.tar.gz"
docker run --rm -v "$STORAGE_VOLUME":/data:ro -v "$BACKUP_DIR":/backup alpine:3 \
  tar czf "/backup/storage-$STAMP.tar.gz" -C /data .

echo "[backup] removing backups older than $KEEP_DAYS days"
find "$BACKUP_DIR" -type f \( -name 'db-*.sql.gz' -o -name 'storage-*.tar.gz' \) -mtime +"$KEEP_DAYS" -delete

echo "[backup] done:"
find "$BACKUP_DIR" -maxdepth 1 -name "*-$STAMP.*" -exec ls -lh {} +
du -sh "$BACKUP_DIR"
