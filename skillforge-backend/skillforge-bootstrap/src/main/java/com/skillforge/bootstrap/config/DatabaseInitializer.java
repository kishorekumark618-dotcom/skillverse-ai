package com.skillforge.bootstrap.config;

import com.skillforge.core.model.Role;
import com.skillforge.core.model.RoleName;
import com.skillforge.core.model.User;
import com.skillforge.core.model.Profile;
import com.skillforge.core.repository.RoleRepository;
import com.skillforge.core.repository.UserRepository;
import com.skillforge.core.repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class DatabaseInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        log.info("Starting Database Initialization...");

        // 1. Seed Roles
        for (RoleName roleName : RoleName.values()) {
            if (roleRepository.findByName(roleName).isEmpty()) {
                Role role = Role.builder().name(roleName).build();
                roleRepository.save(role);
                log.info("Seeded role: {}", roleName);
            }
        }

        // 2. Seed Default Super Admin
        String adminEmail = "admin@skillforge.ai";
        if (!userRepository.existsByEmail(adminEmail)) {
            Role adminRole = roleRepository.findByName(RoleName.ROLE_SUPER_ADMIN)
                    .orElseThrow(() -> new IllegalStateException("ROLE_SUPER_ADMIN not found after seeding."));

            Set<Role> roles = new HashSet<>();
            roles.add(adminRole);

            User admin = User.builder()
                    .email(adminEmail)
                    .password(passwordEncoder.encode("AdminPass123"))
                    .enabled(true)
                    .emailVerified(true)
                    .mfaEnabled(false)
                    .xp(5000) // Give default high XP to Admin
                    .roles(roles)
                    .build();

            User savedAdmin = userRepository.save(admin);

            Profile adminProfile = Profile.builder()
                    .user(savedAdmin)
                    .firstName("SkillForge")
                    .lastName("Administrator")
                    .headline("Super Admin at SkillForge AI")
                    .bio("System admin account for managing the platform configuration.")
                    .build();
            profileRepository.save(adminProfile);

            log.info("Seeded default administrator account: email={}, password=AdminPass123", adminEmail);
        }

        // 3. Seed Demo Student User
        String studentEmail = "kishorekumark618@gmail.com";
        if (!userRepository.existsByEmail(studentEmail)) {
            Role studentRole = roleRepository.findByName(RoleName.ROLE_STUDENT)
                    .orElseThrow(() -> new IllegalStateException("ROLE_STUDENT not found after seeding."));

            Set<Role> roles = new HashSet<>();
            roles.add(studentRole);

            User student = User.builder()
                    .email(studentEmail)
                    .password(passwordEncoder.encode("password123"))
                    .enabled(true)
                    .emailVerified(true)
                    .mfaEnabled(false)
                    .xp(350)
                    .roles(roles)
                    .build();

            User savedStudent = userRepository.save(student);

            Profile studentProfile = Profile.builder()
                    .user(savedStudent)
                    .firstName("Kishore")
                    .lastName("Kumar")
                    .headline("Learner at SkillForge AI")
                    .bio("Welcome to my profile!")
                    .build();
            profileRepository.save(studentProfile);

            log.info("Seeded default student account: email={}, password=password123", studentEmail);
        }

        log.info("Database Initialization Complete.");
    }
}
