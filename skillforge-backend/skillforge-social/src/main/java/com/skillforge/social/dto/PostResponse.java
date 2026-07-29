package com.skillforge.social.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PostResponse {
    private Long id;
    private Long threadId;
    private String content;
    private String authorName;
    private int votesCount;
    private boolean solution;
    private LocalDateTime createdAt;
}
