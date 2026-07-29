package com.skillforge.assessment.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CodeExecutionRequest {
    
    @NotBlank(message = "Language is required")
    private String language;
    
    @NotBlank(message = "Code is required")
    private String code;
}
