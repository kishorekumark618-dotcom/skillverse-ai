package com.skillforge.social.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ThreadRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Content body is required")
    private String content;

    @NotNull(message = "Category ID is required")
    private Long categoryId;
}
