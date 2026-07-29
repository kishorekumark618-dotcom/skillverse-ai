package com.skillforge.social.controller;

import com.skillforge.auth.security.UserDetailsImpl;
import com.skillforge.core.dto.ApiResponse;
import com.skillforge.social.dto.CertificateResponse;
import com.skillforge.social.service.CertificateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/certificates")
@RequiredArgsConstructor
@Tag(name = "Certificates", description = "Endpoints for issuing and cryptographically verifying course certificates")
public class CertificateController {

    private final CertificateService certificateService;

    @PostMapping("/courses/{courseId}/issue")
    @Operation(summary = "Issue a new certificate of completion for the authenticated user")
    public ResponseEntity<ApiResponse<CertificateResponse>> issueCertificate(
            @PathVariable("courseId") Long courseId,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        }
        
        CertificateResponse certificate = certificateService.issueCertificate(userDetails.getId(), courseId);
        return ResponseEntity.ok(ApiResponse.success(certificate, "Certificate issued successfully"));
    }

    @GetMapping("/verify/{uuid}")
    @Operation(summary = "Verify a certificate validity using its unique verification UUID")
    public ResponseEntity<ApiResponse<CertificateResponse>> verifyCertificate(@PathVariable("uuid") String uuid) {
        CertificateResponse response = certificateService.getCertificateByUuid(uuid);
        return ResponseEntity.ok(ApiResponse.success(response, "Certificate verified successfully"));
    }

    @GetMapping("/my")
    @Operation(summary = "Get list of all certificates issued to the current user")
    public ResponseEntity<ApiResponse<List<CertificateResponse>>> getMyCertificates(
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        }
        
        List<CertificateResponse> certificates = certificateService.getCertificatesByUser(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(certificates, "Certificates retrieved successfully"));
    }
}
