package com.skillforge.course.service;

import com.skillforge.core.exception.BadRequestException;
import com.skillforge.core.exception.ResourceNotFoundException;
import com.skillforge.core.model.User;
import com.skillforge.core.repository.UserRepository;
import com.skillforge.course.dto.CourseDetailResponse;
import com.skillforge.course.dto.CourseSummaryResponse;
import com.skillforge.course.dto.LessonResponse;
import com.skillforge.course.dto.ModuleResponse;
import com.skillforge.course.model.*;
import com.skillforge.course.model.Module;
import com.skillforge.course.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public Page<CourseSummaryResponse> getPublishedCourses(Pageable pageable) {
        return courseRepository.findByPublishedTrue(pageable).map(this::mapToSummary);
    }

    @Transactional(readOnly = true)
    public Page<CourseSummaryResponse> searchCourses(String query, Pageable pageable) {
        if (query == null || query.trim().isEmpty()) {
            return getPublishedCourses(pageable);
        }
        return courseRepository.searchCourses(query, pageable).map(this::mapToSummary);
    }

    @Transactional(readOnly = true)
    public Page<CourseSummaryResponse> getCoursesByCategory(String categorySlug, Pageable pageable) {
        return courseRepository.findByCategorySlug(categorySlug, pageable).map(this::mapToSummary);
    }

    @Transactional(readOnly = true)
    public CourseDetailResponse getCourseBySlug(String slug, Long currentUserId) {
        Course course = courseRepository.findBySlugAndPublishedTrue(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "slug", slug));

        boolean enrolled = false;
        if (currentUserId != null) {
            enrolled = enrollmentRepository.existsByUserIdAndCourseId(currentUserId, course.getId());
        }

        List<ModuleResponse> modules = course.getModules().stream()
                .map(this::mapToModuleResponse)
                .collect(Collectors.toList());

        List<String> requirements = Collections.emptyList(); // Placeholders or extensions if needed
        List<String> outcomes = Collections.emptyList();

        return CourseDetailResponse.builder()
                .id(course.getId())
                .title(course.getTitle())
                .slug(course.getSlug())
                .summary(course.getSummary())
                .description(course.getDescription())
                .thumbnailUrl(course.getThumbnailUrl())
                .difficulty(course.getDifficulty())
                .language(course.getLanguage())
                .durationMinutes(course.getDurationMinutes())
                .price(course.getPrice())
                .instructors(course.getInstructors().stream()
                        .map(u -> u.getEmail()) // Simple email or fetch profiles
                        .collect(Collectors.toList()))
                .categories(course.getCategories().stream()
                        .map(Category::getName)
                        .collect(Collectors.toList()))
                .requirements(requirements)
                .outcomes(outcomes)
                .modules(modules)
                .enrolled(enrolled)
                .build();
    }

    @Transactional
    public void enrollInCourse(Long userId, Long courseId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", "id", courseId));

        if (enrollmentRepository.existsByUserIdAndCourseId(userId, courseId)) {
            throw new BadRequestException("User is already enrolled in this course");
        }

        Enrollment enrollment = Enrollment.builder()
                .user(user)
                .course(course)
                .completed(false)
                .enrolledAt(LocalDateTime.now())
                .build();

        enrollmentRepository.save(enrollment);
    }

    @Transactional(readOnly = true)
    public List<CourseSummaryResponse> getEnrolledCourses(Long userId) {
        List<Enrollment> enrollments = enrollmentRepository.findByUserId(userId);
        return enrollments.stream()
                .map(Enrollment::getCourse)
                .map(this::mapToSummary)
                .collect(Collectors.toList());
    }

    private CourseSummaryResponse mapToSummary(Course course) {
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

    private ModuleResponse mapToModuleResponse(Module module) {
        List<LessonResponse> lessons = module.getLessons().stream()
                .map(this::mapToLessonResponse)
                .collect(Collectors.toList());

        return ModuleResponse.builder()
                .id(module.getId())
                .title(module.getTitle())
                .description(module.getDescription())
                .sortOrder(module.getSortOrder())
                .lessons(lessons)
                .build();
    }

    private LessonResponse mapToLessonResponse(Lesson lesson) {
        return LessonResponse.builder()
                .id(lesson.getId())
                .title(lesson.getTitle())
                .lessonType(lesson.getLessonType())
                .durationMinutes(lesson.getDurationMinutes())
                .sortOrder(lesson.getSortOrder())
                .build();
    }
}
