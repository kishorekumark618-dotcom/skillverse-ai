package com.skillforge.social.service;

import com.skillforge.core.exception.BadRequestException;
import com.skillforge.core.exception.ResourceNotFoundException;
import com.skillforge.core.model.Profile;
import com.skillforge.core.model.User;
import com.skillforge.core.repository.ProfileRepository;
import com.skillforge.core.repository.UserRepository;
import com.skillforge.course.model.Course;
import com.skillforge.course.repository.CourseRepository;
import com.skillforge.course.repository.EnrollmentRepository;
import com.skillforge.social.dto.CertificateResponse;
import com.skillforge.social.model.Certificate;
import com.skillforge.social.repository.CertificateRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CertificateService {

    private final CertificateRepository certificateRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;

    @Transactional
    public CertificateResponse issueCertificate(Long userId, Long courseId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", courseId));

        // Check if user is enrolled
        if (!enrollmentRepository.existsByUserIdAndCourseId(userId, courseId)) {
            throw new BadRequestException("User must be enrolled in the course to obtain a certificate");
        }

        // Prevent issuing duplicate certificates
        if (certificateRepository.existsByUserIdAndCourseId(userId, courseId)) {
            throw new BadRequestException("Certificate already issued for this user and course");
        }

        String certificateUuid = UUID.randomUUID().toString();
        String fileUrl = "http://localhost:3000/certificates/verify/" + certificateUuid;
        
        // Generate cryptographic digital signature using SHA-256
        String rawData = userId + ":" + courseId + ":" + certificateUuid + ":" + LocalDateTime.now();
        String digitalSignature = generateSHA256Signature(rawData);

        Certificate certificate = Certificate.builder()
                .user(user)
                .courseId(courseId)
                .uuid(certificateUuid)
                .fileUrl(fileUrl)
                .digitalSignature(digitalSignature)
                .issuedAt(LocalDateTime.now())
                .build();

        Certificate saved = certificateRepository.save(certificate);
        return mapToResponse(saved, course.getTitle());
    }

    @Transactional(readOnly = true)
    public CertificateResponse getCertificateByUuid(String uuid) {
        Certificate cert = certificateRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate", "uuid", uuid));
        
        Course course = courseRepository.findById(cert.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", cert.getCourseId()));

        return mapToResponse(cert, course.getTitle());
    }

    @Transactional(readOnly = true)
    public List<CertificateResponse> getCertificatesByUser(Long userId) {
        return certificateRepository.findByUserId(userId).stream()
                .map(cert -> {
                    Course course = courseRepository.findById(cert.getCourseId()).orElse(null);
                    String title = course != null ? course.getTitle() : "Unknown Course";
                    return mapToResponse(cert, title);
                })
                .collect(Collectors.toList());
    }

    private CertificateResponse mapToResponse(Certificate cert, String courseTitle) {
        Profile profile = profileRepository.findByUserId(cert.getUser().getId()).orElse(null);
        String name = profile != null ? (profile.getFirstName() + " " + profile.getLastName()) : cert.getUser().getEmail();

        return CertificateResponse.builder()
                .id(cert.getId())
                .studentName(name)
                .courseId(cert.getCourseId())
                .courseTitle(courseTitle)
                .uuid(cert.getUuid())
                .fileUrl(cert.getFileUrl())
                .digitalSignature(cert.getDigitalSignature())
                .issuedAt(cert.getIssuedAt())
                .verificationUrl("http://localhost:3000/certificates/verify/" + cert.getUuid())
                .build();
    }

    private String generateSHA256Signature(String data) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (NoSuchAlgorithmException e) {
            log.error("Failed to generate digital signature hash: {}", e.getMessage());
            return "DEFAULT-SIG-" + UUID.randomUUID();
        }
    }
}
