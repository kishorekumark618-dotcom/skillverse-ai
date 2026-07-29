package com.skillforge.assessment.controller;

import com.skillforge.assessment.dto.CodeExecutionRequest;
import com.skillforge.assessment.dto.CodeExecutionResponse;
import com.skillforge.assessment.service.CompilerSandboxService;
import com.skillforge.core.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/compiler")
@Tag(name = "Compiler Sandbox", description = "Endpoints for compiling and executing code inside sandboxes")
public class CompilerController {

    private final CompilerSandboxService compilerSandboxService;

    public CompilerController(CompilerSandboxService compilerSandboxService) {
        this.compilerSandboxService = compilerSandboxService;
    }

    @PostMapping("/execute")
    @Operation(summary = "Execute code inside a timed and sandboxed runner")
    public ResponseEntity<ApiResponse<CodeExecutionResponse>> executeCode(
            @Valid @RequestBody CodeExecutionRequest request
    ) {
        CodeExecutionResponse response = compilerSandboxService.executeCode(request);
        return ResponseEntity.ok(ApiResponse.success(response, "Code executed successfully"));
    }
}
