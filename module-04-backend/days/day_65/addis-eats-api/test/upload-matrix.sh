#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:3000}"
WORK_DIR="$(mktemp -d)"
RESPONSE_FILE="$WORK_DIR/response.json"
mkdir -p uploads/images
PASSED=0
FAILED=0

cleanup() { rm -rf "$WORK_DIR"; }
trap cleanup EXIT

node - "$WORK_DIR" <<'NODE'
const sharp = require('sharp');
const fs = require('node:fs');
const path = require('node:path');
const dir = process.argv[2];
const svg = Buffer.from('<svg width="40" height="30"><rect width="40" height="30" fill="#805ad5"/></svg>');
(async () => {
  await sharp(svg).jpeg().toFile(path.join(dir, 'valid.jpg'));
  await sharp(svg).png().toFile(path.join(dir, 'valid.png'));
  await sharp(svg).webp().toFile(path.join(dir, 'valid.webp'));
  fs.writeFileSync(path.join(dir, 'shell.php.jpg'), '<?php echo "not an image"; ?>');
  fs.writeFileSync(path.join(dir, 'wrong-mime.png'), await sharp(svg).png().toBuffer());
  fs.writeFileSync(path.join(dir, 'too-large.jpg'), Buffer.alloc(2 * 1024 * 1024 + 1, 0x41));
})().catch((error) => { console.error(error); process.exit(1); });
NODE

EMAIL="day64-$(date +%s)-$RANDOM@example.test"
REGISTER_BODY="$(printf '{"name":"Day 64 Tester","email":"%s","password":"TestPassword123"}' "$EMAIL")"
REGISTER_RESPONSE="$(curl -fsS -X POST "$BASE_URL/api/v1/auth/register" -H 'Content-Type: application/json' -d "$REGISTER_BODY")"
TOKEN="$(node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const x=JSON.parse(s);if(!x.accessToken)process.exit(1);process.stdout.write(x.accessToken)})' <<< "$REGISTER_RESPONSE")"

check_status() {
  local number="$1" description="$2" expected="$3"
  shift 3
  local actual
  actual="$(curl -sS -o "$RESPONSE_FILE" -w '%{http_code}' "$@" || true)"
  if [[ "$actual" == "$expected" ]]; then
    printf 'PASS [%s] %s (%s)\n' "$number" "$description" "$actual"
    PASSED=$((PASSED + 1))
  else
    printf 'FAIL [%s] %s: expected %s, received %s\n' "$number" "$description" "$expected" "$actual"
    cat "$RESPONSE_FILE" 2>/dev/null || true
    printf '\n'
    FAILED=$((FAILED + 1))
  fi
}

# 1. Upload without a bearer token is rejected.
check_status 1 'unauthenticated restaurant upload' 401 \
  -X POST "$BASE_URL/api/v1/restaurants/1/image" \
  -F "file=@$WORK_DIR/valid.jpg;type=image/jpeg"

# 2. Authenticated restaurant upload succeeds.
check_status 2 'valid restaurant JPEG upload' 200 \
  -X POST "$BASE_URL/api/v1/restaurants/1/image" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@$WORK_DIR/valid.jpg;type=image/jpeg"
OLD_IMAGE_KEY="$(node -e "const x=JSON.parse(require('node:fs').readFileSync(process.argv[1],'utf8'));process.stdout.write(x.imageKey)" "$RESPONSE_FILE")"
OLD_THUMBNAIL_KEY="$(node -e "const x=JSON.parse(require('node:fs').readFileSync(process.argv[1],'utf8'));process.stdout.write(x.thumbnailKey)" "$RESPONSE_FILE")"

# 3. Authenticated dish upload succeeds.
check_status 3 'valid dish PNG upload' 200 \
  -X POST "$BASE_URL/api/v1/dishes/1/image" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@$WORK_DIR/valid.png;type=image/png"

# 4. Missing target record is rejected.
check_status 4 'unknown restaurant ID' 404 \
  -X POST "$BASE_URL/api/v1/restaurants/99999/image" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@$WORK_DIR/valid.jpg;type=image/jpeg"

# 5. Multer and ParseFilePipe enforce the 2 MB maximum.
check_status 5 'file larger than 2 MB' 413 \
  -X POST "$BASE_URL/api/v1/restaurants/1/image" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@$WORK_DIR/too-large.jpg;type=image/jpeg"

# 6. A PHP file renamed to .jpg cannot pass its magic-number check.
check_status 6 'shell.php renamed to .jpg' 422 \
  -X POST "$BASE_URL/api/v1/restaurants/1/image" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@$WORK_DIR/shell.php.jpg;filename=shell.php.jpg;type=image/jpeg"

# 7. Correct image bytes with a false declared MIME type are rejected.
check_status 7 'PNG bytes declared as JPEG' 422 \
  -X POST "$BASE_URL/api/v1/restaurants/1/image" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@$WORK_DIR/wrong-mime.png;type=image/jpeg"

# 8. Replacing the restaurant image succeeds.
check_status 8 'replace restaurant image with WebP' 200 \
  -X POST "$BASE_URL/api/v1/restaurants/1/image" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@$WORK_DIR/valid.webp;type=image/webp"
NEW_IMAGE_KEY="$(node -e "const x=JSON.parse(require('node:fs').readFileSync(process.argv[1],'utf8'));process.stdout.write(x.imageKey)" "$RESPONSE_FILE")"
NEW_THUMBNAIL_KEY="$(node -e "const x=JSON.parse(require('node:fs').readFileSync(process.argv[1],'utf8'));process.stdout.write(x.thumbnailKey)" "$RESPONSE_FILE")"
if [[ "$NEW_IMAGE_KEY" =~ ^images/[0-9a-f-]{36}\.webp$ && "$NEW_THUMBNAIL_KEY" =~ ^images/[0-9a-f-]{36}-thumbnail\.webp$ ]]; then
  echo 'PASS [generated names] UUID filenames do not reuse upload names'
  PASSED=$((PASSED + 1))
else
  echo 'FAIL [generated names] stored filename is not UUID-based'
  FAILED=$((FAILED + 1))
fi
if [[ -f "uploads/$OLD_IMAGE_KEY" || -f "uploads/$OLD_THUMBNAIL_KEY" ]]; then
  echo 'FAIL [replacement cleanup] previous image pair still exists'
  FAILED=$((FAILED + 1))
else
  echo 'PASS [replacement cleanup] previous image pair removed'
  PASSED=$((PASSED + 1))
fi
if [[ -f "uploads/$NEW_IMAGE_KEY" && -f "uploads/$NEW_THUMBNAIL_KEY" ]]; then
  node - "uploads/$NEW_IMAGE_KEY" "uploads/$NEW_THUMBNAIL_KEY" <<'NODE'
const sharp = require('sharp');
const fs = require('node:fs');
(async () => {
  const [main, thumbnail] = await Promise.all([
    sharp(process.argv[2]).metadata(),
    sharp(process.argv[3]).metadata(),
  ]);
  if (main.width !== 1200 || main.height !== 800 || thumbnail.width !== 320 || thumbnail.height !== 240) process.exit(1);
  if (main.format !== 'webp' || thumbnail.format !== 'webp' || main.exif || thumbnail.exif) process.exit(1);
  if (fs.statSync(process.argv[3]).size >= fs.statSync(process.argv[2]).size) process.exit(1);
})().catch(() => process.exit(1));
NODE
  if [[ $? -eq 0 ]]; then
    echo 'PASS [image variants] correct dimensions and smaller thumbnail'
    PASSED=$((PASSED + 1))
  else
    echo 'FAIL [image variants] dimensions or thumbnail size are incorrect'
    FAILED=$((FAILED + 1))
  fi
else
  echo 'FAIL [image variants] generated image pair is missing'
  FAILED=$((FAILED + 1))
fi

# 9. The endpoint requires the multipart field to be named file.
check_status 9 'missing file field' 400 \
  -X POST "$BASE_URL/api/v1/dishes/1/image" \
  -H "Authorization: Bearer $TOKEN" \
  -F "other=@$WORK_DIR/valid.jpg;type=image/jpeg"

printf '\nUpload matrix: %s passed, %s failed.\n' "$PASSED" "$FAILED"
[[ "$FAILED" -eq 0 ]]
