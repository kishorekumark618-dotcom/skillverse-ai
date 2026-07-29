package com.skillforge.ai.controller;

import com.skillforge.ai.dto.AiChatRequest;
import com.skillforge.ai.service.AiService;
import com.skillforge.core.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ai")
@Tag(name = "AI Assistance", description = "Endpoints for AI Tutor chat integration and learning roadmap generation")
public class AiController {

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/chat")
    @Operation(summary = "Ask the AI tutor a question inside a lesson context")
    public ResponseEntity<ApiResponse<String>> askTutor(@Valid @RequestBody AiChatRequest request) {
        String answer = aiService.generateTutorResponse(request.getMessage(), request.getLessonContext());
        return ResponseEntity.ok(ApiResponse.success(answer, "AI response generated successfully"));
    }

    @PostMapping("/roadmap")
    @Operation(summary = "Generate a personalized study roadmap for a target career path")
    public ResponseEntity<ApiResponse<String>> generateRoadmap(@RequestParam("career") String career) {
        String roadmap = aiService.generateCareerRoadmap(career);
        return ResponseEntity.ok(ApiResponse.success(roadmap, "Roadmap generated successfully"));
    }
}
