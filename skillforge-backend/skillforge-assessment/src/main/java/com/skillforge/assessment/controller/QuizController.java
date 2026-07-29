package com.skillforge.assessment.controller;

import com.skillforge.assessment.dto.QuizSubmissionRequest;
import com.skillforge.assessment.dto.QuizSubmissionResponse;
import com.skillforge.assessment.model.Quiz;
import com.skillforge.assessment.model.QuizOption;
import com.skillforge.assessment.model.QuizQuestion;
import com.skillforge.assessment.service.QuizService;
import com.skillforge.auth.security.UserDetailsImpl;
import com.skillforge.core.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/quizzes")
@RequiredArgsConstructor
@Tag(name = "Quizzes", description = "Endpoints for loading quiz layouts and submitting graded responses")
public class QuizController {

    private final QuizService quizService;

    @GetMapping("/lessons/{lessonId}")
    @Operation(summary = "Load quiz details by lesson ID, stripping correct answer key checks to prevent client-side inspection")
    public ResponseEntity<ApiResponse<Quiz>> getQuiz(@PathVariable("lessonId") Long lessonId) {
        Quiz quiz = quizService.getQuizByLessonId(lessonId);
        
        // Secure options by mapping to a copy with correct flags removed
        Quiz securedQuiz = Quiz.builder()
                .id(quiz.getId())
                .title(quiz.getTitle())
                .lessonId(quiz.getLessonId())
                .passingScore(quiz.getPassingScore())
                .timeLimitMinutes(quiz.getTimeLimitMinutes())
                .questions(quiz.getQuestions().stream().map(q -> 
                    QuizQuestion.builder()
                        .id(q.getId())
                        .questionText(q.getQuestionText())
                        .questionType(q.getQuestionType())
                        .points(q.getPoints())
                        .sortOrder(q.getSortOrder())
                        .options(q.getOptions().stream().map(o -> 
                            QuizOption.builder()
                                .id(o.getId())
                                .optionText(o.getOptionText())
                                .correct(false) // Mute correctness key
                                .build()
                        ).collect(Collectors.toList()))
                        .build()
                ).collect(Collectors.toList()))
                .build();

        return ResponseEntity.ok(ApiResponse.success(securedQuiz, "Quiz fetched successfully"));
    }

    @PostMapping("/{quizId}/submit")
    @Operation(summary = "Submit a student answer sheet, compute score, and award XP")
    public ResponseEntity<ApiResponse<QuizSubmissionResponse>> submitQuiz(
            @PathVariable("quizId") Long quizId,
            @Valid @RequestBody QuizSubmissionRequest submissionRequest,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required to submit assessments"));
        }
        
        QuizSubmissionResponse response = quizService.submitQuiz(quizId, userDetails.getId(), submissionRequest);
        return ResponseEntity.ok(ApiResponse.success(response, "Quiz graded successfully"));
    }
}
