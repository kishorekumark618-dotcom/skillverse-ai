package com.skillforge.course.controller;

import com.skillforge.core.dto.ApiResponse;
import com.skillforge.course.dto.LearningPathResponse;
import com.skillforge.course.service.LearningPathService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/paths")
@RequiredArgsConstructor
@Tag(name = "Learning Paths", description = "Endpoints for retrieving guided educational tracks")
public class LearningPathController {

    private final LearningPathService learningPathService;

    @GetMapping
    @Operation(summary = "Get list of all structured learning paths")
    public ResponseEntity<ApiResponse<List<LearningPathResponse>>> getAllPaths() {
        List<LearningPathResponse> paths = learningPathService.getAllLearningPaths();
        return ResponseEntity.ok(ApiResponse.success(paths, "Learning paths fetched successfully"));
    }

    @GetMapping("/{slug}")
    @Operation(summary = "Get a single learning path configuration by slug")
    public ResponseEntity<ApiResponse<LearningPathResponse>> getPathBySlug(@PathVariable("slug") String slug) {
        LearningPathResponse path = learningPathService.getLearningPathBySlug(slug);
        return ResponseEntity.ok(ApiResponse.success(path, "Learning path details fetched successfully"));
    }
}
