package com.skillforge.assessment.service;

import com.skillforge.assessment.dto.AnswerRequest;
import com.skillforge.assessment.dto.QuizSubmissionRequest;
import com.skillforge.assessment.dto.QuizSubmissionResponse;
import com.skillforge.assessment.model.*;
import com.skillforge.assessment.repository.QuizRepository;
import com.skillforge.assessment.repository.QuizSubmissionRepository;
import com.skillforge.core.exception.ResourceNotFoundException;
import com.skillforge.core.model.User;
import com.skillforge.core.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuizSubmissionRepository quizSubmissionRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public Quiz getQuizByLessonId(Long lessonId) {
        return quizRepository.findByLessonId(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz", "lessonId", lessonId));
    }

    @Transactional
    public QuizSubmissionResponse submitQuiz(Long quizId, Long userId, QuizSubmissionRequest request) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz", "id", quizId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        int totalQuestions = quiz.getQuestions().size();
        if (totalQuestions == 0) {
            throw new IllegalStateException("Quiz does not contain any questions");
        }

        int correctCount = 0;
        int earnedXp = 0;

        Map<Long, Boolean> questionResults = new HashMap<>();
        Map<Long, Long> correctAnswers = new HashMap<>();
        
        QuizSubmission submission = QuizSubmission.builder()
                .quiz(quiz)
                .user(user)
                .submittedAt(LocalDateTime.now())
                .answers(new ArrayList<>())
                .build();

        for (QuizQuestion question : quiz.getQuestions()) {
            // Find user's answer for this question
            AnswerRequest userAnswer = request.getAnswers().stream()
                    .filter(ans -> ans.getQuestionId().equals(question.getId()))
                    .findFirst()
                    .orElse(null);

            boolean isCorrect = false;
            QuizOption selectedOption = null;

            // Map correct options for user feedback
            QuizOption correctOption = question.getOptions().stream()
                    .filter(QuizOption::isCorrect)
                    .findFirst()
                    .orElse(null);
            
            if (correctOption != null) {
                correctAnswers.put(question.getId(), correctOption.getId());
            }

            if (userAnswer != null && userAnswer.getSelectedOptionId() != null) {
                selectedOption = question.getOptions().stream()
                        .filter(opt -> opt.getId().equals(userAnswer.getSelectedOptionId()))
                        .findFirst()
                        .orElse(null);

                if (selectedOption != null && selectedOption.isCorrect()) {
                    isCorrect = true;
                    correctCount++;
                    earnedXp += question.getPoints() * 10; // 10 XP per point
                }
            }

            questionResults.put(question.getId(), isCorrect);

            QuizQuestionAnswer quizAnswer = QuizQuestionAnswer.builder()
                    .submission(submission)
                    .question(question)
                    .selectedOption(selectedOption)
                    .textAnswer(userAnswer != null ? userAnswer.getTextAnswer() : null)
                    .correct(isCorrect)
                    .build();

            submission.getAnswers().add(quizAnswer);
        }

        int scorePercent = (correctCount * 100) / totalQuestions;
        boolean passed = scorePercent >= quiz.getPassingScore();

        submission.setScore(scorePercent);
        submission.setPassed(passed);
        QuizSubmission savedSubmission = quizSubmissionRepository.save(submission);

        // Update User XP
        if (passed) {
            user.setXp(user.getXp() + earnedXp);
            userRepository.save(user);
        }

        return QuizSubmissionResponse.builder()
                .submissionId(savedSubmission.getId())
                .score(scorePercent)
                .passed(passed)
                .questionResults(questionResults)
                .correctAnswers(correctAnswers)
                .build();
    }
}
