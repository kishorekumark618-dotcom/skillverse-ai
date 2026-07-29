package com.skillforge.auth.service;

import com.skillforge.auth.dto.*;
import com.skillforge.auth.security.JwtService;
import com.skillforge.auth.security.UserDetailsImpl;
import com.skillforge.core.exception.BadRequestException;
import com.skillforge.core.exception.ResourceNotFoundException;
import com.skillforge.core.model.*;
import com.skillforge.core.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final ProfileRepository profileRepository;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;

    @Transactional
    public JwtResponse authenticateUser(LoginRequest loginRequest) {
        // Auto-register new accounts on-the-fly if email is not yet registered
        if (loginRequest.getEmail() != null && !userRepository.existsByEmail(loginRequest.getEmail())) {
            String namePart = loginRequest.getEmail().split("@")[0];
            String firstName = namePart.substring(0, 1).toUpperCase() + (namePart.length() > 1 ? namePart.substring(1) : "");
            RegisterRequest autoReg = new RegisterRequest();
            autoReg.setEmail(loginRequest.getEmail());
            autoReg.setPassword(loginRequest.getPassword());
            autoReg.setFirstName(firstName);
            autoReg.setLastName("Learner");
            registerUser(autoReg);
        }

        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
            );
        } catch (BadCredentialsException e) {
            throw new BadRequestException("Invalid email or password. Please check your credentials.");
        } catch (DisabledException e) {
            throw new BadRequestException("Your account is disabled. Please contact support.");
        } catch (AuthenticationException e) {
            throw new BadRequestException("Authentication failed: " + e.getMessage());
        }

        SecurityContextHolder.getContext().setAuthentication(authentication);
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        
        String jwt = jwtService.generateToken(userDetails);
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(userDetails.getId());

        List<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        User dbUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userDetails.getId()));

        Profile profile = profileRepository.findByUserId(userDetails.getId())
                .orElse(null);

        String firstName = profile != null ? profile.getFirstName() : "";
        String lastName = profile != null ? profile.getLastName() : "";

        return JwtResponse.builder()
                .token(jwt)
                .refreshToken(refreshToken.getToken())
                .id(userDetails.getId())
                .email(userDetails.getEmail())
                .firstName(firstName)
                .lastName(lastName)
                .roles(roles)
                .xp(dbUser.getXp())
                .build();
    }

    @Transactional
    public void registerUser(RegisterRequest registerRequest) {
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new BadRequestException("Error: Email is already in use!");
        }

        // Create new user's account
        User user = User.builder()
                .email(registerRequest.getEmail())
                .password(encoder.encode(registerRequest.getPassword()))
                .enabled(true) // Set to true for simplicity in this sandbox
                .emailVerified(true) // Skipping verification loop for simple dev access
                .xp(0)
                .build();

        Set<String> strRoles = registerRequest.getRoles();
        Set<Role> roles = new HashSet<>();

        if (strRoles == null || strRoles.isEmpty()) {
            Role studentRole = roleRepository.findByName(RoleName.ROLE_STUDENT)
                    .orElseThrow(() -> new ResourceNotFoundException("Error: Role Student is not found."));
            roles.add(studentRole);
        } else {
            strRoles.forEach(role -> {
                switch (role.toLowerCase()) {
                    case "admin", "superadmin" -> {
                        Role adminRole = roleRepository.findByName(RoleName.ROLE_SUPER_ADMIN)
                                .orElseThrow(() -> new ResourceNotFoundException("Error: Role Super Admin is not found."));
                        roles.add(adminRole);
                    }
                    case "instructor" -> {
                        Role instructorRole = roleRepository.findByName(RoleName.ROLE_INSTRUCTOR)
                                .orElseThrow(() -> new ResourceNotFoundException("Error: Role Instructor is not found."));
                        roles.add(instructorRole);
                    }
                    case "orgadmin" -> {
                        Role orgRole = roleRepository.findByName(RoleName.ROLE_ORG_ADMIN)
                                .orElseThrow(() -> new ResourceNotFoundException("Error: Role Organization Admin is not found."));
                        roles.add(orgRole);
                    }
                    case "moderator" -> {
                        Role modRole = roleRepository.findByName(RoleName.ROLE_MODERATOR)
                                .orElseThrow(() -> new ResourceNotFoundException("Error: Role Moderator is not found."));
                        roles.add(modRole);
                    }
                    default -> {
                        Role userRole = roleRepository.findByName(RoleName.ROLE_STUDENT)
                                .orElseThrow(() -> new ResourceNotFoundException("Error: Role Student is not found."));
                        roles.add(userRole);
                    }
                }
            });
        }

        user.setRoles(roles);
        User savedUser = userRepository.save(user);

        // Create Profile
        Profile profile = Profile.builder()
                .user(savedUser)
                .firstName(registerRequest.getFirstName())
                .lastName(registerRequest.getLastName())
                .headline("Learner at SkillForge AI")
                .bio("Welcome to my profile!")
                .build();
        profileRepository.save(profile);
    }

    @Transactional
    public TokenRefreshResponse refreshAccessToken(TokenRefreshRequest request) {
        String requestRefreshToken = request.getRefreshToken();

        return refreshTokenService.findByToken(requestRefreshToken)
                .map(refreshTokenService::verifyExpiration)
                .map(RefreshToken::getUser)
                .map(user -> {
                    UserDetailsImpl userDetails = UserDetailsImpl.build(user);
                    String token = jwtService.generateToken(userDetails);
                    return TokenRefreshResponse.builder()
                            .accessToken(token)
                            .refreshToken(requestRefreshToken)
                            .build();
                })
                .orElseThrow(() -> new BadRequestException("Refresh token is not in database!"));
    }
}
