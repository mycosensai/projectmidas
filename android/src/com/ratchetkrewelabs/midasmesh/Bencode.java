package com.ratchetkrewelabs.midasmesh;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Bencode {
    public static byte[] encode(Object obj) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        write(obj, out);
        return out.toByteArray();
    }

    @SuppressWarnings("unchecked")
    private static void write(Object obj, ByteArrayOutputStream out) {
        if (obj instanceof Number) {
            byte[] b = ("i" + ((Number) obj).longValue() + "e").getBytes(StandardCharsets.US_ASCII);
            out.write(b, 0, b.length);
        } else if (obj instanceof String) {
            byte[] s = ((String) obj).getBytes(StandardCharsets.UTF_8);
            byte[] p = (s.length + ":").getBytes(StandardCharsets.US_ASCII);
            out.write(p, 0, p.length);
            out.write(s, 0, s.length);
        } else if (obj instanceof byte[]) {
            byte[] s = (byte[]) obj;
            byte[] p = (s.length + ":").getBytes(StandardCharsets.US_ASCII);
            out.write(p, 0, p.length);
            out.write(s, 0, s.length);
        } else if (obj instanceof List) {
            out.write('l');
            for (Object item : (List<?>) obj) write(item, out);
            out.write('e');
        } else if (obj instanceof Map) {
            out.write('d');
            TreeMap<String, Object> sorted = new TreeMap<>((Map<String, Object>) obj);
            for (Map.Entry<String, Object> e : sorted.entrySet()) {
                write(e.getKey(), out);
                write(e.getValue(), out);
            }
            out.write('e');
        } else {
            throw new IllegalArgumentException("Unsupported bencode type: " + obj);
        }
    }

    public static Object decode(byte[] data) {
        int[] pos = new int[]{0};
        return parse(data, pos);
    }

    private static Object parse(byte[] d, int[] pos) {
        byte c = d[pos[0]];
        if (c == 'i') {
            pos[0]++;
            int end = pos[0];
            while (d[end] != 'e') end++;
            long v = Long.parseLong(new String(d, pos[0], end - pos[0], StandardCharsets.US_ASCII));
            pos[0] = end + 1;
            return v;
        } else if (c == 'l') {
            pos[0]++;
            List<Object> list = new ArrayList<>();
            while (d[pos[0]] != 'e') list.add(parse(d, pos));
            pos[0]++;
            return list;
        } else if (c == 'd') {
            pos[0]++;
            Map<String, Object> map = new LinkedHashMap<>();
            while (d[pos[0]] != 'e') {
                byte[] kb = parseBytes(d, pos);
                String k = new String(kb, StandardCharsets.UTF_8);
                map.put(k, parse(d, pos));
            }
            pos[0]++;
            return map;
        }
        return parseBytes(d, pos);
    }

    private static byte[] parseBytes(byte[] d, int[] pos) {
        int colon = pos[0];
        while (d[colon] != ':') colon++;
        int len = Integer.parseInt(new String(d, pos[0], colon - pos[0], StandardCharsets.US_ASCII));
        pos[0] = colon + 1;
        byte[] out = Arrays.copyOfRange(d, pos[0], pos[0] + len);
        pos[0] += len;
        return out;
    }

    public static String toHex(byte[] b) {
        StringBuilder sb = new StringBuilder(b.length * 2);
        for (byte x : b) sb.append(String.format("%02x", x & 0xff));
        return sb.toString();
    }
}
