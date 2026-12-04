package com.example.backend.services.email;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.util.Map;

/**
 * Tạo ảnh QR (PNG) chứa JSON compact của dữ liệu vé — cùng format với QR ở frontend.
 */
@Component
@Slf4j
public class QrCodeGenerator {

    private static final int SIZE = 400;

    private final ObjectMapper objectMapper = new ObjectMapper();

    /** Trả về PNG bytes, hoặc mảng rỗng nếu lỗi. */
    public byte[] generatePng(Map<String, Object> data) {
        try {
            String json = objectMapper.writeValueAsString(data);
            Map<EncodeHintType, Object> hints = Map.of(
                    EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.M,
                    EncodeHintType.CHARACTER_SET, "UTF-8",
                    EncodeHintType.MARGIN, 1);
            BitMatrix bitMatrix = new QRCodeWriter().encode(json, BarcodeFormat.QR_CODE, SIZE, SIZE, hints);
            ByteArrayOutputStream png = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(bitMatrix, "PNG", png);
            return png.toByteArray();
        } catch (Exception e) {
            log.error("Error generating QR code", e);
            return new byte[0];
        }
    }
}
