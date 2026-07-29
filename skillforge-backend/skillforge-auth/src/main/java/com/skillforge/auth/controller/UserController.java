package com.skillforge.auth.controller;

import com.skillforge.auth.security.UserDetailsImpl;
import com.skillforge.core.dto.ApiResponse;
import com.skillforge.core.exception.ResourceNotFoundException;
import com.skillforge.core.model.Profile;
import com.skillforge.core.model.User;
import com.skillforge.core.repository.ProfileRepository;
import com.skillforge.core.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "Endpoints for managing user profiles and scoring systems")
public class UserController {

    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;

    @GetMapping("/profile")
    @Operation(summary = "Get current authenticated user profile specifications")
    public ResponseEntity<ApiResponse<Profile>> getProfile(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        }

        Profile profile = profileRepository.findByUserId(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Profile", "userId", userDetails.getId()));

        return ResponseEntity.ok(ApiResponse.success(profile, "Profile fetched successfully"));
    }

    @PostMapping("/add-xp")
    @Operation(summary = "Add experience points (XP) to the current user")
    @Transactional
    public ResponseEntity<ApiResponse<Integer>> addXp(
            @RequestParam("xp") int xpAmount,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        }

        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userDetails.getId()));

        user.setXp(user.getXp() + xpAmount);
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.success(user.getXp(), xpAmount + " XP added successfully. New total: " + user.getXp()));
    }
}
