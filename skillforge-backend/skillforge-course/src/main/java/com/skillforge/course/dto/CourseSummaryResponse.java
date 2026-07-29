package com.skillforge.course.dto;

import com.skillforge.course.model.Difficulty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseSummaryResponse {
    private Long id;
    private String title;
    private String slug;
    private String summary;
    private String thumbnailUrl;
    private Difficulty difficulty;
    private int durationMinutes;
    private BigDecimal price;
    private List<String> instructors;
    private List<String> categories;
}
