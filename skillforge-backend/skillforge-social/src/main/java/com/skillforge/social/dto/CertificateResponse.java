package com.skillforge.social.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CertificateResponse {
    private Long id;
    private String studentName;
    private Long courseId;
    private String courseTitle;
    private String uuid;
    private String fileUrl;
    private String digitalSignature;
    private LocalDateTime issuedAt;
    private String verificationUrl;
}
