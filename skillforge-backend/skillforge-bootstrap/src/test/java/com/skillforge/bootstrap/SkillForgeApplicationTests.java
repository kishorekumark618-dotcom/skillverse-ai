package com.skillforge.bootstrap;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(classes = SkillForgeApplication.class)
@ActiveProfiles("test")
class SkillForgeApplicationTests {

    @Test
    void contextLoads() {
        // Verify Spring Application context starts successfully
    }
}
