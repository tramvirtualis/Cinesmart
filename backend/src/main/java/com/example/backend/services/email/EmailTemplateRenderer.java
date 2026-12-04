package com.example.backend.services.email;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Đọc template HTML trong resources/email-templates và thay {{key}} bằng giá trị.
 * Giá trị được chèn nguyên văn — caller tự escape dữ liệu người dùng bằng {@link #escape}.
 */
@Component
public class EmailTemplateRenderer {

    private static final String TEMPLATE_DIR = "email-templates/";

    private final Map<String, String> cache = new ConcurrentHashMap<>();

    public String render(String templateName, Map<String, String> values) {
        String result = cache.computeIfAbsent(templateName, EmailTemplateRenderer::load);
        for (Map.Entry<String, String> entry : values.entrySet()) {
            result = result.replace("{{" + entry.getKey() + "}}", entry.getValue() != null ? entry.getValue() : "");
        }
        return result;
    }

    public static String escape(String text) {
        if (text == null) return "";
        return text.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }

    private static String load(String templateName) {
        try (InputStream in = new ClassPathResource(TEMPLATE_DIR + templateName).getInputStream()) {
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Không đọc được email template " + templateName, e);
        }
    }
}
