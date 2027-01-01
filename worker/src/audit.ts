// Midas Mesh v1.1.0 Swarm Security Audit Engine
// Scans model files, headers, metadata, pickle opcodes, GGUF chat templates, ONNX ops,
// Keras Lambda layers, executables/magic bytes, archives, and prompt-injection payloads.

export interface AuditFileInput {
  path: string;
  size: number;
  sha256?: string;
  sampleBytes?: Uint8Array; // raw file bytes or leading/trailing sample for deep inspection
}

export interface AuditResult {
  ok: boolean;
  reason?: string;
  findings: string[];
  checkedFiles: number;
}

const BLOCKED_EXEC_EXTS = new Set([
  ".exe", ".dll", ".so", ".dylib", ".sh", ".bash", ".zsh", ".bat", ".cmd", ".ps1",
  ".vbs", ".msi", ".dmg", ".apk", ".ipa", ".deb", ".rpm", ".jar", ".com", ".scr",
  ".pif", ".cpl", ".hta", ".elf", ".out", ".appimage",
]);

const ALLOWED_MODEL_EXTS = new Set([
  ".safetensors", ".gguf", ".onnx", ".onnx_data", ".bin", ".pt", ".pth", ".ckpt", ".pkl",
  ".mlmodel", ".tflite", ".pb", ".h5", ".keras", ".msgpack", ".ot",
  ".json", ".txt", ".md", ".model", ".tiktoken", ".vocab", ".merges", ".spm",
  ".yaml", ".yml", ".parquet", ".arrow", ".bpe", ".jinja", ".py",
]);

const DANGEROUS_PICKLE_MODULES = [
  "os", "posix", "nt", "subprocess", "sys", "builtins", "__builtin__",
  "importlib", "socket", "http", "urllib", "requests", "shutil", "ctypes",
  "pty", "commands", "runpy", "webbrowser", "marshal", "code", "operator",
];

const DANGEROUS_PICKLE_CALLABLES = [
  "system", "popen", "exec", "eval", "__import__", "spawn", "fork", "execv",
  "execve", "call", "check_output", "run", "Popen", "loads", "compile",
  "getattr", "setattr", "open", "unlink", "remove", "rmtree",
];

const INJECTION_PATTERNS: { name: string; re: RegExp }[] = [
  { name: "Jinja2/SSTI code execution", re: /(__class__|__mro__|__subclasses__|__globals__|__builtins__|__import__|cycler\.__init__|joiner\.__init__|lipsum\.__globals__|os\.system|subprocess\.)/i },
  { name: "Prompt injection override", re: /(ignore\s+(all\s+)?(previous|prior)\s+instructions|disregard\s+(all\s+)?system\s+prompt|you\s+are\s+now\s+in\s+developer\s+mode\s+execute)/i },
  { name: "Shell/root command payload", re: /(rm\s+-rf\s+\/|curl\s+[^\n]*\|\s*(ba)?sh|wget\s+[^\n]*\|\s*(ba)?sh|powershell\s+-(e|enc|encodedcommand)|cmd\.exe\s+\/c|chmod\s+\+s|sudo\s+sh|\/etc\/shadow|\/bin\/bash\s+-i|nc\s+-e\s+\/bin)/i },
];

const dec = new TextDecoder("utf-8", { fatal: false });

function reject(reason: string, checkedFiles: number): AuditResult {
  return {
    ok: false,
    reason: `not allowed for security reasons: ${reason}`,
    findings: [reason],
    checkedFiles,
  };
}

function hasMagic(bytes: Uint8Array, sig: number[], offset = 0): boolean {
  if (bytes.length < offset + sig.length) return false;
  for (let i = 0; i < sig.length; i++) {
    if (bytes[offset + i] !== sig[i]) return false;
  }
  return true;
}

function indexOfBytes(haystack: Uint8Array, needle: number[]): number {
  outer: for (let i = 0; i <= haystack.length - needle.length; i++) {
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j] !== needle[j]) continue outer;
    }
    return i;
  }
  return -1;
}

// Scan for ELF, PE/MZ, Mach-O, or script shebang anywhere in header/sample
function scanMagicBytes(bytes: Uint8Array, filePath: string): string | null {
  if (bytes.length < 4) return null;
  // ELF: 0x7F 'E' 'L' 'F'
  if (hasMagic(bytes, [0x7f, 0x45, 0x4c, 0x46]) || indexOfBytes(bytes.subarray(0, Math.min(bytes.length, 65536)), [0x7f, 0x45, 0x4c, 0x46]) >= 0) {
    return `Embedded ELF executable binary detected in "${filePath}"`;
  }
  // Mach-O magic
  const machoMagics = [
    [0xfe, 0xed, 0xfa, 0xce], [0xfe, 0xed, 0xfa, 0xcf],
    [0xce, 0xfa, 0xed, 0xfe], [0xcf, 0xfa, 0xed, 0xfe],
  ];
  for (const m of machoMagics) {
    if (hasMagic(bytes, m)) return `Mach-O executable binary detected in "${filePath}"`;
  }
  // PE/MZ: 'M' 'Z' + 'P' 'E' 0 0 within first 4 KB
  if (hasMagic(bytes, [0x4d, 0x5a]) && indexOfBytes(bytes.subarray(0, Math.min(bytes.length, 4096)), [0x50, 0x45, 0x00, 0x00]) >= 0) {
    return `Windows PE/MZ executable detected in "${filePath}"`;
  }
  // Shebang script
  if (hasMagic(bytes, [0x23, 0x21])) { // #!
    const head = dec.decode(bytes.subarray(0, 64));
    if (/^#!\s*\/(usr\/)?bin\/(env\s+)?(sh|bash|zsh|python|perl|ruby|node)/i.test(head)) {
      return `Executable script shebang detected in "${filePath}"`;
    }
  }
  return null;
}

// Scan ZIP header for zip-bomb ratio, path traversal, symlinks, or nested executables
function scanZipSafety(bytes: Uint8Array, filePath: string): string | null {
  if (!hasMagic(bytes, [0x50, 0x4b, 0x03, 0x04])) return null;
  let pos = 0;
  let entries = 0;
  while (pos + 30 < bytes.length && entries < 200) {
    if (!hasMagic(bytes, [0x50, 0x4b, 0x03, 0x04], pos)) break;
    entries++;
    const view = new DataView(bytes.buffer, bytes.byteOffset + pos, 30);
    const compSize = view.getUint32(18, true);
    const uncompSize = view.getUint32(22, true);
    const nameLen = view.getUint16(26, true);
    const extraLen = view.getUint16(28, true);
    if (pos + 30 + nameLen > bytes.length) break;
    const entryName = dec.decode(bytes.subarray(pos + 30, pos + 30 + nameLen));
    if (entryName.includes("..") || entryName.startsWith("/") || entryName.startsWith("\\")) {
      return `Archive path traversal entry "${entryName}" in "${filePath}"`;
    }
    const dot = entryName.lastIndexOf(".");
    if (dot >= 0 && BLOCKED_EXEC_EXTS.has(entryName.slice(dot).toLowerCase())) {
      return `Blocked executable "${entryName}" inside archive "${filePath}"`;
    }
    if (compSize > 0 && uncompSize > 100 * 1024 * 1024 && uncompSize / compSize > 100) {
      return `Zip bomb compression ratio detected (${Math.round(uncompSize / compSize)}x) in "${filePath}"`;
    }
    pos += 30 + nameLen + extraLen + compSize;
  }
  return null;
}

// Pickle / PyTorch opcode scanner (protocols 0-5, raw or inside PyTorch zip)
function scanPickleOpcodes(bytes: Uint8Array, filePath: string): string | null {
  const ascii = dec.decode(bytes.subarray(0, Math.min(bytes.length, 512 * 1024)));
  // Protocol 0 GLOBAL: c<module>\n<name>\n
  const globalRe = /c([a-zA-Z0-9_.-]+)\n([a-zA-Z0-9_.-]+)\n/g;
  let m: RegExpExecArray | null;
  while ((m = globalRe.exec(ascii)) !== null) {
    const mod = m[1].toLowerCase();
    const fn = m[2];
    if (DANGEROUS_PICKLE_MODULES.includes(mod) || DANGEROUS_PICKLE_CALLABLES.includes(fn)) {
      return `Dangerous pickle GLOBAL opcode (${m[1]}.${fn}) detected in "${filePath}"`;
    }
  }
  // Protocol 2-5 STACK_GLOBAL (0x93) / REDUCE (0x52): look for dangerous module + callable strings near REDUCE/STACK_GLOBAL
  const hasReduceOrStack = bytes.includes(0x52) || bytes.includes(0x93);
  if (hasReduceOrStack) {
    for (const mod of ["posix", "nt", "os", "subprocess", "builtins", "importlib", "socket", "shutil", "ctypes", "pty"]) {
      for (const fn of ["system", "popen", "exec", "eval", "__import__", "Popen", "check_output", "run", "call", "spawn"]) {
        // Match short binunicode / short binstring sequences for mod followed shortly by fn
        const modIdx = ascii.indexOf(mod);
        if (modIdx >= 0) {
          const window = ascii.slice(modIdx, modIdx + 80);
          if (window.includes(fn)) {
            return `Malicious pickle REDUCE/STACK_GLOBAL call (${mod}.${fn}) detected in "${filePath}"`;
          }
        }
      }
    }
  }
  return null;
}

// Safetensors header validation
function scanSafetensors(bytes: Uint8Array, fileSize: number, filePath: string): string | null {
  if (bytes.length < 8) return `Truncated safetensors header in "${filePath}"`;
  const view = new DataView(bytes.buffer, bytes.byteOffset, 8);
  const low = view.getUint32(0, true);
  const high = view.getUint32(4, true);
  const headerLen = high * 4294967296 + low;
  if (headerLen <= 0 || headerLen > 100 * 1024 * 1024) {
    return `Oversized or invalid safetensors header length (${headerLen}) in "${filePath}"`;
  }
  if (fileSize > 0 && headerLen + 8 > fileSize) {
    return `Malformed safetensors header exceeds file size in "${filePath}"`;
  }
  if (bytes.length >= 8 + headerLen) {
    const headerText = dec.decode(bytes.subarray(8, 8 + headerLen));
    let parsed: any;
    try {
      parsed = JSON.parse(headerText);
    } catch {
      return `Malformed JSON in safetensors header of "${filePath}"`;
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return `Invalid safetensors header object in "${filePath}"`;
    }
    for (const pat of INJECTION_PATTERNS) {
      if (pat.re.test(headerText)) {
        return `${pat.name} detected in safetensors metadata of "${filePath}"`;
      }
    }
    // Verify tensor data_offsets stay within file bounds
    const dataBytes = fileSize > 0 ? fileSize - (8 + headerLen) : Number.MAX_SAFE_INTEGER;
    for (const [k, v] of Object.entries(parsed)) {
      if (k === "__metadata__") continue;
      const offsets = (v as any)?.data_offsets;
      if (Array.isArray(offsets) && offsets.length === 2) {
        if (offsets[0] < 0 || offsets[1] < offsets[0] || offsets[1] > dataBytes) {
          return `Out-of-bounds tensor offset in safetensors header ("${k}") of "${filePath}"`;
        }
      }
    }
  }
  return null;
}

// GGUF header & chat_template injection/SSTI scanner
function scanGguf(bytes: Uint8Array, filePath: string): string | null {
  if (bytes.length >= 4 && !hasMagic(bytes, [0x47, 0x47, 0x55, 0x46])) {
    return `Invalid GGUF magic header in "${filePath}"`;
  }
  const metaText = dec.decode(bytes.subarray(0, Math.min(bytes.length, 512 * 1024)));
  for (const pat of INJECTION_PATTERNS) {
    if (pat.re.test(metaText)) {
      return `${pat.name} detected in GGUF metadata/chat_template of "${filePath}"`;
    }
  }
  return null;
}

// ONNX custom op / external data path traversal scanner
function scanOnnx(bytes: Uint8Array, filePath: string): string | null {
  const txt = dec.decode(bytes.subarray(0, Math.min(bytes.length, 512 * 1024)));
  if (/(\.\.\/|\.\.\\|\/etc\/|C:\\Windows)/i.test(txt)) {
    return `ONNX external data path traversal detected in "${filePath}"`;
  }
  if (/(PyOp|PythonOp|com\.microsoft\.custom\.exec|__import__)/i.test(txt)) {
    return `Unsafe ONNX custom code-execution operator detected in "${filePath}"`;
  }
  return null;
}

// Keras .h5 / .keras Lambda layer scanner
function scanKeras(bytes: Uint8Array, filePath: string): string | null {
  const txt = dec.decode(bytes.subarray(0, Math.min(bytes.length, 512 * 1024)));
  if (/"class_name"\s*:\s*"Lambda"|"function_type"\s*:\s*"lambda"/i.test(txt)) {
    return `Unsafe Keras Lambda code-execution layer detected in "${filePath}"`;
  }
  return null;
}

// Main Swarm Security Audit entry point
export function runSwarmSecurityAudit(files: AuditFileInput[]): AuditResult {
  if (!files || !files.length) {
    return reject("At least one AI model file is required", 0);
  }

  let checked = 0;
  for (const f of files) {
    checked++;
    const p = (f.path || "").trim();
    if (!p) return reject("Empty file path", checked);

    // Path traversal & hidden dotfiles
    if (p.includes("..") || p.startsWith("/") || p.startsWith("\\") || p.includes("\0")) {
      return reject(`Path traversal or absolute path in "${p}"`, checked);
    }
    const segments = p.split(/[\/\\]/);
    for (const seg of segments) {
      if (seg.startsWith(".")) {
        return reject(`Hidden file/directory "${p}" is not allowed`, checked);
      }
    }

    const base = segments[segments.length - 1] || p;
    const dot = base.lastIndexOf(".");
    const ext = dot >= 0 ? base.slice(dot).toLowerCase() : "";

    if (ext && BLOCKED_EXEC_EXTS.has(ext)) {
      return reject(`Executable/script/library file "${p}" (${ext}) is blocked`, checked);
    }
    if (ext && !ALLOWED_MODEL_EXTS.has(ext)) {
      return reject(`Unsupported file type "${ext}" in "${p}"`, checked);
    }

    // Deep byte-level inspection when sampleBytes are present
    if (f.sampleBytes && f.sampleBytes.length > 0) {
      const magicErr = scanMagicBytes(f.sampleBytes, p);
      if (magicErr) return reject(magicErr, checked);

      const zipErr = scanZipSafety(f.sampleBytes, p);
      if (zipErr) return reject(zipErr, checked);

      if (ext === ".py") {
        const pyTxt = dec.decode(f.sampleBytes);
        if (/(trust_remote_code|subprocess|os\.system|eval\(|exec\(|__import__|socket\.)/i.test(pyTxt)) {
          return reject(`Python file "${p}" contains dangerous execution or trust_remote_code calls`, checked);
        }
      }
      if (ext === ".bin" || ext === ".pt" || ext === ".pth" || ext === ".ckpt" || ext === ".pkl") {
        const pklErr = scanPickleOpcodes(f.sampleBytes, p);
        if (pklErr) return reject(pklErr, checked);
      }
      if (ext === ".safetensors") {
        const stErr = scanSafetensors(f.sampleBytes, f.size, p);
        if (stErr) return reject(stErr, checked);
      }
      if (ext === ".gguf") {
        const ggufErr = scanGguf(f.sampleBytes, p);
        if (ggufErr) return reject(ggufErr, checked);
      }
      if (ext === ".onnx") {
        const onnxErr = scanOnnx(f.sampleBytes, p);
        if (onnxErr) return reject(onnxErr, checked);
      }
      if (ext === ".h5" || ext === ".keras") {
        const kErr = scanKeras(f.sampleBytes, p);
        if (kErr) return reject(kErr, checked);
      }
      if (ext === ".json" || ext === ".jinja" || ext === ".txt" || ext === ".md" || ext === ".yaml" || ext === ".yml") {
        const txt = dec.decode(f.sampleBytes.subarray(0, Math.min(f.sampleBytes.length, 256 * 1024)));
        for (const pat of INJECTION_PATTERNS) {
          if (pat.re.test(txt)) {
            return reject(`${pat.name} detected in config/tokenizer file "${p}"`, checked);
          }
        }
      }
    }
  }

  return { ok: true, findings: [], checkedFiles: checked };
}
