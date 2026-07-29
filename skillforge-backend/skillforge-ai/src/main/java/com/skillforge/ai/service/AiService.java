package com.skillforge.ai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AiService {

    private static final Logger log = LoggerFactory.getLogger(AiService.class);

    @Value("${GEMINI_API_KEY:}")
    private String apiKey;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public String generateTutorResponse(String message, String lessonContext) {
        if (apiKey == null || apiKey.trim().isEmpty()) {
            log.warn("GEMINI_API_KEY environment variable is not set. Using offline AI simulation.");
            return getSimulatedTutorResponse(message, lessonContext);
        }

        String prompt = String.format(
            "You are SkillForge AI, an elite senior software architect and supportive teaching assistant. " +
            "The student is currently learning the lesson: '%s'. " +
            "Answer the student's question concisely, using Markdown for format and syntax highlighting when writing code. " +
            "Student's Question: '%s'",
            lessonContext != null ? lessonContext : "General Software Engineering",
            message
        );

        return callGemini(prompt);
    }

    public String generateCareerRoadmap(String targetCareer) {
        if (apiKey == null || apiKey.trim().isEmpty()) {
            return getSimulatedRoadmapResponse(targetCareer);
        }

        String prompt = String.format(
            "Create a detailed learning roadmap to become a '%s'. " +
            "Output your answer in a clean Markdown format containing numbered steps. " +
            "For each step, include: 1. Core Skill Name, 2. Summary of topics to cover, 3. Estimated weeks required.",
            targetCareer
        );

        return callGemini(prompt);
    }

    private String callGemini(String prompt) {
        try {
            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + apiKey;

            // Build request payload matching Gemini API structure
            Map<String, Object> textPart = new HashMap<>();
            textPart.put("text", prompt);

            Map<String, Object> partContainer = new HashMap<>();
            partContainer.put("parts", List.of(textPart));

            Map<String, Object> payload = new HashMap<>();
            payload.put("contents", List.of(partContainer));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(payload, headers);

            RestTemplate restTemplate = new RestTemplate();
            String jsonResponse = restTemplate.postForObject(url, requestEntity, String.class);

            JsonNode rootNode = objectMapper.readTree(jsonResponse);
            JsonNode textNode = rootNode.path("candidates").get(0)
                    .path("content").path("parts").get(0).path("text");

            return textNode.asText();

        } catch (IOException | RuntimeException e) {
            log.error("Error communicating with Gemini API: {}", e.getMessage());
            return "SkillForge AI is experiencing connection issues. Fallback message: " + e.getMessage();
        }
    }

    private String getSimulatedTutorResponse(String message, String lessonContext) {
        String msg = message.toLowerCase();
        
        if (msg.contains("concurrency") || msg.contains("thread")) {
            return """
                    ### Understanding Concurrency in Java 21

                    Java 21 introduces **Virtual Threads** (Project Loom). Standard Java threads are mapped directly to OS threads (Carrier Threads). Virtual Threads are cheap, in-memory wrappers scheduled on a ForkJoinPool.

                    Here is how you initialize them:
                    ```java
                    // Running a task in a virtual thread
                    Thread.startVirtualThread(() -> {
                        System.out.println("Running on a virtual thread!");
                    });
                    ```
                    *Note: To enable live AI, please add a `GEMINI_API_KEY` to your environment variables.*
                    """;
        }
        
        return "I am acting as your offline developer mentor. You asked: \"" + message + "\"\n\n" +
               "In the context of **" + (lessonContext != null ? lessonContext : "Software Engineering") + "**, " +
               "you should follow structured Clean Code guidelines. Break down large methods, write modular components, and define unit tests.\n\n" +
               "*Pro-Tip: Set the `GEMINI_API_KEY` system property to boot live responses!*";
    }

    private String getSimulatedRoadmapResponse(String targetCareer) {
        return "### " + targetCareer + " Learning Roadmap (Simulated)\n\n" +
               "1. **Core Fundamentals (Weeks 1-3)**\n" +
               "   - Learn structural coding logic, variables, loops, object-oriented concepts.\n" +
               "   - Practical sandboxes: Write simple CLI tools.\n\n" +
               "2. **Backend Framework & Services (Weeks 4-8)**\n" +
               "   - Focus on MVC layers, dependency injection, and REST controllers (e.g. Spring Boot).\n" +
               "   - Practical sandboxes: Build an API linked to a relational database.\n\n" +
               "3. **Containers & DevOps (Weeks 9-12)**\n" +
               "   - Master Dockerizing services and orchestrating with Kubernetes.\n" +
               "   - Practical sandboxes: Set up a local cluster deploying multiple services.\n\n" +
               "*To obtain a customized, dynamically generated roadmap via LLM, please register a GEMINI_API_KEY.*";
    }
}
