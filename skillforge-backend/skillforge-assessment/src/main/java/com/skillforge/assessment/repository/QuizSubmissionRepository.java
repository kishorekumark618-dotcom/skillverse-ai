package com.skillforge.assessment.repository;

import com.skillforge.assessment.model.QuizSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizSubmissionRepository extends JpaRepository<QuizSubmission, Long> {
    List<QuizSubmission> findByUserIdAndQuizId(Long userId, Long quizId);
    boolean existsByUserIdAndQuizIdAndPassedTrue(Long userId, Long quizId);
}
