package com.skillforge.social.model;

import com.skillforge.core.model.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "certificates")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Certificate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "course_id", nullable = false)
    private Long courseId;

    @Column(nullable = false, unique = true, length = 100)
    private String uuid;

    @Column(name = "file_url", nullable = false, length = 500)
    private String fileUrl;

    @Column(name = "digital_signature", length = 500)
    private String digitalSignature;

    @Column(name = "issued_at", nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime issuedAt = LocalDateTime.now();
}
