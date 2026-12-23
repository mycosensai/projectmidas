package win.projectmidas;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Instant;

/** A tiny Java 17 health/diagnostics sidecar. Binds loopback only by default. */
public final class MidasHealth {
    private static void reply(HttpExchange exchange, int status, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.getResponseHeaders().set("Cache-Control", "no-store");
        exchange.sendResponseHeaders(status, bytes.length);
        try (var out = exchange.getResponseBody()) { out.write(bytes); }
    }
    public static void main(String[] args) throws Exception {
        int port = Integer.parseInt(System.getenv().getOrDefault("MIDAS_JAVA_PORT", "8788"));
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", port), 16);
        server.createContext("/health", exchange -> {
            if (!"GET".equals(exchange.getRequestMethod())) { reply(exchange, 405, "{\"error\":\"GET required\"}"); return; }
            String payload = "{\"service\":\"midas-java-health\",\"status\":\"ok\",\"time\":\"" + Instant.now() + "\",\"scope\":\"loopback-only\"}";
            reply(exchange, 200, payload);
        });
        server.start();
        System.out.println("Midas Java health sidecar listening on 127.0.0.1:" + port);
    }
}
