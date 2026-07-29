package com.skillforge.ai.dto;

import jakarta.validation.constraints.NotBlank;

public class AiChatRequest {

    @NotBlank(message = "Message cannot be empty")
    private String message;

    private String lessonContext;

    public AiChatRequest() {
    }

    public AiChatRequest(String message, String lessonContext) {
        this.message = message;
        this.lessonContext = lessonContext;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getLessonContext() {
        return lessonContext;
    }

    public void setLessonContext(String lessonContext) {
        this.lessonContext = lessonContext;
    }
}
