package com.ratchetkrewelabs.midasmesh;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/** Client-side Swarm Security Audit applied to downloaded model bytes before they are kept or seeded. */
public final class SwarmAudit {
    private SwarmAudit() {}

    private static final Set<String> BLOCKED = new HashSet<>(Arrays.asList(
        ".exe", ".dll", ".so", ".dylib", ".sh", ".bash", ".zsh", ".bat", ".cmd", ".ps1", ".vbs", ".msi", ".dmg", ".apk", ".ipa", ".deb", ".rpm", ".jar", ".com", ".scr"));

    private static final Pattern PICKLE_GLOBAL = Pattern.compile("c(os|posix|nt|subprocess|builtins|socket|shutil|ctypes)\n", Pattern.CASE_INSENSITIVE);
    private static final Pattern PICKLE_CALL = Pattern.compile("(os|posix|subprocess|builtins)[\\s\\S]{0,60}(system|popen|exec|eval|__import__)", Pattern.CASE_INSENSITIVE);
    private static final Pattern INJECT = Pattern.compile("(__class__|__subclasses__|__globals__|__builtins__|os\\.system|subprocess\\.|ignore\\s+(all\\s+)?(previous|prior)\\s+instructions|rm\\s+-rf\\s+\\/|curl\\s+[^\\n]*\\|\\s*(ba)?sh)", Pattern.CASE_INSENSITIVE);
    private static final Pattern LAMBDA = Pattern.compile("\"class_name\"\\s*:\\s*\"Lambda\"", Pattern.CASE_INSENSITIVE);
    private static final Pattern ONNX = Pattern.compile("(\\.\\./|\\.\\\\.|PyOp|PythonOp)", Pattern.CASE_INSENSITIVE);

    /** Returns null when the file passes, otherwise the rejection reason. */
    public static String check(String path, byte[] bytes) {
        String p = path == null ? "" : path;
        String base = p.substring(Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\')) + 1);
        if (base.isEmpty() || p.contains("..") || base.startsWith(".")) return "not allowed for security reasons: hidden file or path traversal in " + p;
        int dot = base.lastIndexOf('.');
        String ext = dot >= 0 ? base.substring(dot).toLowerCase(Locale.US) : "";
        if (BLOCKED.contains(ext)) return "not allowed for security reasons: executable/script " + ext + " blocked";
        if (bytes == null) bytes = new byte[0];
        int scan = Math.min(bytes.length, 65536);
        for (int i = 0; i + 3 < scan; i++) {
            if ((bytes[i] & 0xff) == 0x7f && bytes[i + 1] == 'E' && bytes[i + 2] == 'L' && bytes[i + 3] == 'F') return "not allowed for security reasons: embedded ELF binary detected in " + base;
        }
        if (bytes.length >= 2 && bytes[0] == 'M' && bytes[1] == 'Z') {
            String head = new String(bytes, 0, Math.min(bytes.length, 4096), StandardCharsets.ISO_8859_1);
            if (head.contains("PE\0\0")) return "not allowed for security reasons: Windows PE executable detected in " + base;
        }
        String text = new String(bytes, 0, Math.min(bytes.length, 262144), StandardCharsets.UTF_8);
        if (ext.equals(".bin") || ext.equals(".pt") || ext.equals(".pth") || ext.equals(".ckpt") || ext.equals(".pkl")) {
            boolean hasOpcode = false;
            for (byte b : bytes) if (b == 0x52 || (b & 0xff) == 0x93) { hasOpcode = true; break; }
            if (PICKLE_GLOBAL.matcher(text).find() || (hasOpcode && PICKLE_CALL.matcher(text).find())) return "not allowed for security reasons: malicious pickle opcode detected in " + base;
        }
        if (ext.equals(".gguf") || ext.equals(".json") || ext.equals(".jinja") || ext.equals(".txt") || ext.equals(".safetensors")) {
            if (INJECT.matcher(text).find()) return "not allowed for security reasons: prompt-injection or code-execution payload detected in " + base;
        }
        if ((ext.equals(".keras") || ext.equals(".h5")) && LAMBDA.matcher(text).find()) return "not allowed for security reasons: Keras Lambda code layer detected in " + base;
        if (ext.equals(".onnx") && ONNX.matcher(text).find()) return "not allowed for security reasons: unsafe ONNX custom op or path traversal in " + base;
        return null;
    }
}
