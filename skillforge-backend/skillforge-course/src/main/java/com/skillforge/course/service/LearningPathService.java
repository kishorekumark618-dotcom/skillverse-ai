package com.skillforge.course.service;

import com.skillforge.core.exception.ResourceNotFoundException;
import com.skillforge.course.dto.CourseSummaryResponse;
import com.skillforge.course.dto.LearningPathResponse;
import com.skillforge.course.model.Category;
import com.skillforge.course.model.Course;
import com.skillforge.course.model.LearningPath;
import com.skillforge.course.repository.LearningPathRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LearningPathService {

    private final LearningPathRepository learningPathRepository;

    @Transactional(readOnly = true)
    public List<LearningPathResponse> getAllLearningPaths() {
        return learningPathRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public LearningPathResponse getLearningPathBySlug(String slug) {
        LearningPath path = learningPathRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("LearningPath", "slug", slug));
        return mapToResponse(path);
    }

    private LearningPathResponse mapToResponse(LearningPath path) {
        List<CourseSummaryResponse> courses = path.getCourses().stream()
                .map(this::mapToCourseSummary)
                .collect(Collectors.toList());

        return LearningPathResponse.builder()
                .id(path.getId())
                .title(path.getTitle())
                .slug(path.getSlug())
                .description(path.getDescription())
                .thumbnailUrl(path.getThumbnailUrl())
                .courses(courses)
                .build();
    }

    private CourseSummaryResponse mapToCourseSummary(Course course) {
        return CourseSummaryResponse.builder()
                .id(course.getId())
                .title(course.getTitle())
                .slug(course.getSlug())
                .summary(course.getSummary())
                .thumbnailUrl(course.getThumbnailUrl())
                .difficulty(course.getDifficulty())
                .durationMinutes(course.getDurationMinutes())
                .price(course.getPrice())
                .instructors(course.getInstructors().stream()
                        .map(u -> u.getEmail())
                        .collect(Collectors.toList()))
                .categories(course.getCategories().stream()
                        .map(Category::getName)
                        .collect(Collectors.toList()))
                .build();
    }
}
