# Day 64 – Images for Addis Eats

## Upload API

Both endpoints accept `multipart/form-data` with one field named `file`.

| Method | Endpoint | Success | Access |
| --- | --- | --- | --- |
| POST | `/api/v1/restaurants/:id/image` | 200 | JWT access token |
| POST | `/api/v1/dishes/:id/image` | 200 | JWT access token |

Example request:

```bash
curl -X POST http://localhost:3000/api/v1/restaurants/1/image \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "file=@restaurant.jpg;type=image/jpeg"
```

The upload limit is 2 MB. The API accepts JPEG, PNG, and WebP. `ParseFilePipe` checks file size and the declared image MIME type; the service then checks the file's magic bytes and rejects content that does not match the declared type with HTTP 422.

## Storage and processing

- Storage root: `./uploads`
- Storage keys are generated from UUIDs, not from `originalname`.
- Sharp creates a 1200×800 WebP and a 320×240 WebP thumbnail.
- Re-encoding with Sharp does not copy the input EXIF metadata.
- The record stores `imageKey` and `thumbnailKey`.
- Replacing an image writes the new pair, persists the new keys, and then removes the previous pair.
- If persistence throws, the new pair is removed.
- `LocalStorageService.assertSafePath()` rejects traversal outside the storage root.

## Test procedure

1. Start the API: `npm run start:dev`.
2. In another terminal run: `bash test/upload-matrix.sh`.
3. The script performs nine HTTP calls and checks replacement cleanup plus the two output dimensions and thumbnail size.
4. Confirm runtime files are ignored by Git: `git check-ignore uploads/images/*`.
5. Inspect metadata: `exiftool -GPS:all -a -G1 -s uploads/images/*.webp`. No GPS tags should be returned. If `exiftool` is unavailable, inspect the output metadata with Sharp; the generated WebP variants should not contain an `exif` metadata block.

## Expected HTTP matrix

| # | Test | Expected status |
| --: | --- | --: |
| 1 | Upload without a bearer token | 401 |
| 2 | Valid JPEG restaurant upload | 200 |
| 3 | Valid PNG dish upload | 200 |
| 4 | Nonexistent restaurant ID | 404 |
| 5 | File larger than 2 MB | 413 |
| 6 | `shell.php` renamed to `.jpg` | 422 |
| 7 | PNG bytes declared as JPEG | 422 |
| 8 | Replace restaurant image with WebP | 200 |
| 9 | Multipart request without the `file` field | 400 |

The matrix additionally verifies that the old pair is removed, the new pair exists, the main image is 1200×800, and the thumbnail is 320×240 and smaller in bytes.
