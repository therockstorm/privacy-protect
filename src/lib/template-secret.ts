import {
  type CipherPayload,
  ENCRYPTION_CONFIG,
  type EncryptionConfig,
  isString,
  type WithCipherText,
  type WithIvSalt,
  type WithSecretType,
} from "./constants.js";

type TemplateSecretReq = Readonly<{
  css: string;
  html: string;
  js: string;
  passwordHint?: string;
  payloads: readonly CipherPayload[];
}>;

type Payload = WithCipherText<string> & WithIvSalt<string> & WithSecretType;

export type Config = EncryptionConfig &
  Readonly<{
    passwordHint?: string;
    payloads: readonly CipherPayload[];
  }>;

type StrConfig = EncryptionConfig &
  Readonly<{ passwordHint?: string; payloads: readonly Payload[] }>;

export function getFileName(): string {
  const now = new Date().toISOString();
  const withoutMs = now.substring(0, now.length - 5);
  return `${withoutMs}.secret.html`;
}

export function templateSecret(req: TemplateSecretReq): string {
  const config: StrConfig = {
    ...ENCRYPTION_CONFIG,
    passwordHint: req.passwordHint,
    payloads: req.payloads.map(cipherPayloadToPayload),
  };

  // Escaping `<` keeps a `</script>` in the hint from closing the script, and
  // escaping U+2028/U+2029 keeps CONFIG on one line for older browsers and
  // the CLI's line-based parsing.
  const configLiteral = JSON.stringify(JSON.stringify(config))
    .replaceAll("<", "\\u003c")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
  const js = req.js
    .replace("})();", "")
    .replace(
      `"use strict";
(() => {`,
      "",
    )
    .replace(`"{.CONFIG}"`, () => configLiteral);
  // Function replacements insert their text as is; a string replacement
  // would expand `$'` and similar patterns typed into the hint.
  return req.html
    .replace("/*{.STYLE}*/", () => req.css)
    .replace("/*{.SCRIPT}*/", () => js);
}

export function strToConfig(payload?: string | StrConfig): Config | undefined {
  try {
    if (!payload) return undefined;

    const config = isString(payload) ? JSON.parse(payload) : payload;
    return {
      ...config,
      payloads: config.payloads.map(payloadToCipherPayload),
    };
  } catch {
    return undefined;
  }
}

function payloadToCipherPayload(payload: Payload): CipherPayload {
  return {
    ...payload,
    cipherText: hexStrToBytes(payload.cipherText).buffer,
    iv: hexStrToBytes(payload.iv),
    salt: hexStrToBytes(payload.salt),
  };
}

function cipherPayloadToPayload(payload: CipherPayload): Payload {
  return {
    ...payload,
    cipherText: bytesToHexStr(payload.cipherText),
    iv: bytesToHexStr(payload.iv),
    salt: bytesToHexStr(payload.salt),
  };
}

function bytesToHexStr(bytes: Uint8Array | ArrayBuffer): string {
  return Array.from(
    bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : bytes,
    (byte) => ("0" + (byte & 0xff).toString(16)).slice(-2),
  ).join("");
}

function hexStrToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const bytes = [];
  for (let c = 0; c < hex.length; c += 2) {
    bytes.push(parseInt(hex.substring(c, c + 2), 16));
  }
  return Uint8Array.from(bytes);
}
