package com.skillforge.course.dto;

import com.skillforge.course.model.LessonType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LessonResponse {
    private Long id;
    private String title;
    private LessonType lessonType;
    private int durationMinutes;
    private int sortOrder;
}
