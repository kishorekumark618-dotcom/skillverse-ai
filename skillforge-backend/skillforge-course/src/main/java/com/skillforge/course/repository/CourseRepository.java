package com.skillforge.course.repository;

import com.skillforge.course.model.Course;
import com.skillforge.course.model.Difficulty;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    
    Page<Course> findByPublishedTrue(Pageable pageable);
    
    Optional<Course> findBySlugAndPublishedTrue(String slug);
    
    Optional<Course> findBySlug(String slug);

    @Query("SELECT c FROM Course c JOIN c.categories cat WHERE c.published = true AND cat.slug = :categorySlug")
    Page<Course> findByCategorySlug(@Param("categorySlug") String categorySlug, Pageable pageable);

    Page<Course> findByPublishedTrueAndDifficulty(Difficulty difficulty, Pageable pageable);

    @Query("SELECT c FROM Course c WHERE c.published = true AND " +
           "(LOWER(c.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(c.description) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(c.summary) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Course> searchCourses(@Param("query") String query, Pageable pageable);
}
