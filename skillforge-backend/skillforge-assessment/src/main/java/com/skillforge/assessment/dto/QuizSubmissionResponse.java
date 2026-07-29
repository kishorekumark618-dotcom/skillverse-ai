package com.skillforge.assessment.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuizSubmissionResponse {
    private Long submissionId;
    private int score;
    private boolean passed;
    private Map<Long, Boolean> questionResults; // maps question ID to whether the student got it right
    private Map<Long, Long> correctAnswers; // maps question ID to the correct option ID (for study reference)
}
