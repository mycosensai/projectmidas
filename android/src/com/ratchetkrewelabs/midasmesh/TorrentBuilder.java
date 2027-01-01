package com.ratchetkrewelabs.midasmesh;

import java.io.*;
import java.security.MessageDigest;
import java.util.*;

public class TorrentBuilder {
    public static class BuildResult {
        public byte[] torrentBytes;
        public String infohashV1;
        public String infohashV2;
        public String sha256;
        public long totalSize;
        public int pieceLength;
    }

    public static BuildResult buildFromFile(File file, String trackerUrl, String webSeedUrl, String license) throws Exception {
        long totalSize = file.length();
        int pieceLength = totalSize <= 4 * 1024 * 1024 ? 65536 : 262144;

        MessageDigest sha1 = MessageDigest.getInstance("SHA-1");
        MessageDigest sha256File = MessageDigest.getInstance("SHA-256");
        ByteArrayOutputStream piecesOut = new ByteArrayOutputStream();
        List<byte[]> merkleLeaves = new ArrayList<>();

        byte[] buf = new byte[pieceLength];
        try (InputStream in = new FileInputStream(file)) {
            int n;
            while ((n = readFull(in, buf)) > 0) {
                sha1.reset();
                sha1.update(buf, 0, n);
                piecesOut.write(sha1.digest());
                sha256File.update(buf, 0, n);
                for (int off = 0; off < n; off += 16384) {
                    MessageDigest blk = MessageDigest.getInstance("SHA-256");
                    blk.update(buf, off, Math.min(16384, n - off));
                    merkleLeaves.add(blk.digest());
                }
            }
        }

        byte[] rootHash = computeMerkleRoot(merkleLeaves);
        Map<String, Object> leafMeta = new LinkedHashMap<>();
        leafMeta.put("length", totalSize);
        if (totalSize > 0) leafMeta.put("pieces root", rootHash);
        Map<String, Object> fileEntry = new LinkedHashMap<>();
        fileEntry.put("", leafMeta);
        Map<String, Object> fileTree = new LinkedHashMap<>();
        fileTree.put(file.getName(), fileEntry);

        Map<String, Object> info = new LinkedHashMap<>();
        info.put("name", file.getName());
        info.put("length", totalSize);
        info.put("piece length", (long) pieceLength);
        info.put("pieces", piecesOut.toByteArray());
        info.put("meta version", 2L);
        info.put("file tree", fileTree);

        byte[] infoEncoded = Bencode.encode(info);
        MessageDigest ih1 = MessageDigest.getInstance("SHA-1");
        MessageDigest ih2 = MessageDigest.getInstance("SHA-256");

        Map<String, Object> root = new LinkedHashMap<>();
        root.put("announce", trackerUrl);
        root.put("created by", "Midas Mesh Android 1.0.0");
        root.put("creation date", System.currentTimeMillis() / 1000L);
        root.put("comment", "License: " + license);
        if (webSeedUrl != null && !webSeedUrl.isEmpty()) {
            root.put("url-list", Collections.singletonList(webSeedUrl));
        }
        root.put("info", info);

        BuildResult res = new BuildResult();
        res.torrentBytes = Bencode.encode(root);
        res.infohashV1 = Bencode.toHex(ih1.digest(infoEncoded));
        res.infohashV2 = Bencode.toHex(ih2.digest(infoEncoded));
        res.sha256 = Bencode.toHex(sha256File.digest());
        res.totalSize = totalSize;
        res.pieceLength = pieceLength;
        return res;
    }

    private static int readFull(InputStream in, byte[] buf) throws IOException {
        int off = 0;
        while (off < buf.length) {
            int r = in.read(buf, off, buf.length - off);
            if (r < 0) break;
            off += r;
        }
        return off;
    }

    private static byte[] computeMerkleRoot(List<byte[]> leaves) throws Exception {
        if (leaves.isEmpty()) return new byte[32];
        int target = 1;
        while (target < leaves.size()) target *= 2;
        byte[] zero = new byte[32];
        while (leaves.size() < target) leaves.add(zero);
        List<byte[]> level = leaves;
        MessageDigest sha = MessageDigest.getInstance("SHA-256");
        while (level.size() > 1) {
            List<byte[]> next = new ArrayList<>();
            for (int i = 0; i < level.size(); i += 2) {
                sha.reset();
                sha.update(level.get(i));
                sha.update(level.get(i + 1));
                next.add(sha.digest());
            }
            level = next;
        }
        return level.get(0);
    }
}
