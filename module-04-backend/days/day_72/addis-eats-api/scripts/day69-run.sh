#!/usr/bin/env sh
set -eu
npm install
npm run postman:generate
npm run postman:run:local
