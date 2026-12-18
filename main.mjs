#!/usr/bin/env node
// Entry: Fastest Bulk IBAN Checksum Validator in Node.
// One candidate IBAN per input line; "<CC> VALID" or "<CC> INVALID" per line.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const VERSION = '1.1.0';
const IBAN_SHAPE = /^[A-Z]{2}\d{2}[A-Z0-9]+$/;

function countryCode(s) {
  return /^[A-Z]{2}/.test(s) ? s.slice(0, 2) : 'XX';
}

function mod97(rotated) {
  let rem = 0;
  for (const ch of rotated) {
    const v = ch >= '0' && ch <= '9' ? ch.charCodeAt(0) - 48 : ch.charCodeAt(0) - 55;
    rem = (rem * (v >= 10 ? 100 : 10) + v) % 97;
  }
  return rem;
}

function check(line) {
  const s = line.replace(/\s/g, '').toUpperCase();
  const cc = countryCode(s);
  if (cc === 'XX') return 'XX INVALID';
  if (s.length < 15 || s.length > 34 || !IBAN_SHAPE.test(s)) return cc + ' INVALID';
  const rotated = s.slice(4) + s.slice(0, 4);
  return mod97(rotated) === 1 ? cc + ' VALID' : cc + ' INVALID';
}

function validate(text) {
  return text.split('\n').filter((l) => l.trim() !== '').map(check).join('\n') + '\n';
}

function readInput() {
  const dir = '/input';
  if (existsSync(dir)) {
    const files = readdirSync(dir).filter((f) => !f.startsWith('.'));
    if (files.length) return { text: readFileSync(join(dir, files[0]), 'utf8'), name: files[0] };
  }
  return { text: readFileSync(0, 'utf8'), name: null };
}

function writeOutput(text, name) {
  if (!name) { process.stdout.write(text); return; }
  mkdirSync('/output', { recursive: true });
  writeFileSync(join('/output', name.replace(/\.in$/, '.out')), text);
}

const input = readInput();
writeOutput(validate(input.text), input.name);
