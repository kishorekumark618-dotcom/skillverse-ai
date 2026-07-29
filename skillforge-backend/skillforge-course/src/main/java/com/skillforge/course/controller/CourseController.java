package com.skillforge.course.controller;

import com.skillforge.auth.security.UserDetailsImpl;
import com.skillforge.core.dto.ApiResponse;
import com.skillforge.course.dto.CourseDetailResponse;
import com.skillforge.course.dto.CourseSummaryResponse;
import com.skillforge.course.service.CourseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/courses")
@RequiredArgsConstructor
@Tag(name = "Courses", description = "Endpoints for browsing, searching, and enrolling in courses")
public class CourseController {

    private final CourseService courseService;

    @GetMapping
    @Operation(summary = "Get list of published courses with optional filtering and search query")
    public ResponseEntity<ApiResponse<Page<CourseSummaryResponse>>> getCourses(
            @RequestParam(value = "q", required = false) String query,
            @RequestParam(value = "category", required = false) String categorySlug,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<CourseSummaryResponse> courses;

        if (categorySlug != null && !categorySlug.trim().isEmpty()) {
            courses = courseService.getCoursesByCategory(categorySlug, pageable);
        } else if (query != null && !query.trim().isEmpty()) {
            courses = courseService.searchCourses(query, pageable);
        } else {
            courses = courseService.getPublishedCourses(pageable);
        }

        return ResponseEntity.ok(ApiResponse.success(courses, "Courses fetched successfully"));
    }

    @GetMapping("/{slug}")
    @Operation(summary = "Get detailed course specifications by its unique URL slug")
    public ResponseEntity<ApiResponse<CourseDetailResponse>> getCourseDetail(
            @PathVariable("slug") String slug,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        Long userId = userDetails != null ? userDetails.getId() : null;
        CourseDetailResponse course = courseService.getCourseBySlug(slug, userId);
        return ResponseEntity.ok(ApiResponse.success(course, "Course details fetched successfully"));
    }

    @PostMapping("/{courseId}/enroll")
    @Operation(summary = "Enroll current user into a course")
    public ResponseEntity<ApiResponse<Void>> enrollInCourse(
            @PathVariable("courseId") Long courseId,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required to enroll in courses"));
        }
        courseService.enrollInCourse(userDetails.getId(), courseId);
        return ResponseEntity.ok(ApiResponse.success(null, "Enrolled in course successfully"));
    }

    @GetMapping("/enrolled")
    @Operation(summary = "Get all courses current user is enrolled in")
    public ResponseEntity<ApiResponse<List<CourseSummaryResponse>>> getEnrolledCourses(
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        }
        List<CourseSummaryResponse> courses = courseService.getEnrolledCourses(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(courses, "Enrolled courses fetched successfully"));
    }
}
