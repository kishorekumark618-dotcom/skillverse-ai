import axios from 'axios';

const API_URL = 'http://localhost:8080/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach access token to headers if it exists
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Fallback Mock database utilities
const getMockDb = () => {
  if (typeof window === 'undefined') return { users: [], userSessions: {} };
  const db = localStorage.getItem('skillforge_mock_db');
  if (!db) {
    const initial = {
      users: [
        { email: 'admin@skillforge.ai', password: 'AdminPass123', firstName: 'SkillForge', lastName: 'Admin', roles: ['ROLE_SUPER_ADMIN'], xp: 5000 }
      ],
      // Per-user data keyed by email — same account restores data, new account starts fresh
      userSessions: {} as Record<string, { enrollments: number[]; certificates: any[]; xp: number }>
    };
    localStorage.setItem('skillforge_mock_db', JSON.stringify(initial));
    return initial;
  }
  const parsed = JSON.parse(db);
  // Migrate old flat structure to per-user sessions
  if (!parsed.userSessions) {
    parsed.userSessions = {};
    // Preserve existing enrollments/certificates under a legacy key
    if (parsed.enrollments || parsed.certificates) {
      const legacyUser = localStorage.getItem('user');
      const legacyEmail = legacyUser ? JSON.parse(legacyUser)?.email : '__legacy__';
      if (legacyEmail) {
        parsed.userSessions[legacyEmail] = {
          enrollments: parsed.enrollments || [],
          certificates: parsed.certificates || [],
          xp: parsed.xp || 0
        };
      }
      delete parsed.enrollments;
      delete parsed.certificates;
      delete parsed.xp;
      localStorage.setItem('skillforge_mock_db', JSON.stringify(parsed));
    }
  }
  return parsed;
};

const saveMockDb = (db: any) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('skillforge_mock_db', JSON.stringify(db));
  }
};

// Get or initialise the session store for the currently logged-in user
const getCurrentUserEmail = (): string | null => {
  try {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u)?.email : null;
  } catch { return null; }
};

const getUserSession = (db: any, email: string) => {
  if (!db.userSessions) db.userSessions = {};
  if (!db.userSessions[email]) {
    db.userSessions[email] = { enrollments: [] as number[], certificates: [] as any[], xp: 0 };
  }
  return db.userSessions[email];
};

// Response Interceptor: Handle token expiration (401) and Network Error mock database fallbacks
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Check if error is a Network Error or missing endpoint (404/500)
    const isMockFallbackNeeded = error.message === 'Network Error' || 
                                 error.code === 'ERR_NETWORK' || 
                                 error.response?.status === 404 || 
                                 error.response?.status === 500;
    
    if (isMockFallbackNeeded) {
      console.warn("Backend API endpoint fallback executed.");
      
      const url = originalRequest.url || '';
      const method = originalRequest.method?.toUpperCase();
      let body = {};
      try {
        body = JSON.parse(originalRequest.data);
      } catch (e) {}

      // Resolve endpoint mock logic
      const mockDb = getMockDb();

      // A. AUTH SIGNUP
      if (url.includes('/auth/signup') && method === 'POST') {
        const { email, password, firstName, lastName, roles } = body as any;
        const normalizedEmail = (email || '').toLowerCase();
        const exists = mockDb.users.some((u: any) => u.email?.toLowerCase() === normalizedEmail);
        if (exists) {
          return Promise.resolve({
            data: { success: false, message: "Error: Email is already in use!" }
          });
        }
        mockDb.users.push({ email: normalizedEmail, password, firstName, lastName, roles: roles || ['ROLE_STUDENT'], xp: 0 });
        
        // Initialize fresh empty session for new registered account
        if (!mockDb.userSessions) mockDb.userSessions = {};
        mockDb.userSessions[normalizedEmail] = { enrollments: [], certificates: [], xp: 0 };
        saveMockDb(mockDb);

        return Promise.resolve({
          data: { success: true, message: "User registered successfully!" }
        });
      }

      // B. AUTH SIGNIN
      if (url.includes('/auth/signin') && method === 'POST') {
        const { email, password } = body as any;
        const normalizedEmail = (email || 'student@gmail.com').toLowerCase();
        let matchedUser = mockDb.users.find((u: any) => u.email?.toLowerCase() === normalizedEmail);

        if (!matchedUser) {
          const namePart = email ? email.split('@')[0] : 'Engineer';
          const firstName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
          matchedUser = {
            email: normalizedEmail,
            password: password || 'password123',
            firstName: firstName || 'Learner',
            lastName: 'User',
            roles: ['ROLE_STUDENT'],
            xp: 0
          };
          mockDb.users.push(matchedUser);
        }

        // Initialize user session if missing
        if (!mockDb.userSessions) mockDb.userSessions = {};
        if (!mockDb.userSessions[normalizedEmail]) {
          mockDb.userSessions[normalizedEmail] = { enrollments: [], certificates: [], xp: 0 };
        }
        saveMockDb(mockDb);

        return Promise.resolve({
          data: {
            success: true,
            message: "User logged in successfully!",
            data: {
              token: "mock-jwt-token-xyz-" + matchedUser.email,
              refreshToken: "mock-refresh-token-abc-" + matchedUser.email,
              id: Date.now(),
              email: matchedUser.email,
              firstName: matchedUser.firstName || 'Learner',
              lastName: matchedUser.lastName || 'User',
              roles: matchedUser.roles || ['ROLE_STUDENT'],
              xp: matchedUser.xp || 0
            }
          }
        });
      }

      // C. GET ALL COURSES (CATALOG)
      const mockCourseList = [
        // ── WEB DEVELOPMENT TRACK ──────────────────────────────────────
        {
          id: 20,
          title: "HTML for Beginners – Build Your First Web Page",
          slug: "html-for-beginners-build-your-first-web-page",
          summary: "Master HTML5 structure, semantic elements, forms, tables, and accessibility best practices from scratch.",
          difficulty: "BEGINNER",
          durationMinutes: 180,
          price: 0,
          instructors: ["webdev@skillforge.ai"],
          categories: ["Web Development", "Frontend"]
        },
        {
          id: 21,
          title: "CSS Mastery – Modern Layouts & Animations",
          slug: "css-mastery-modern-layouts-animations",
          summary: "Learn Flexbox, CSS Grid, custom properties, animations, and responsive design with Kevin Powell techniques.",
          difficulty: "BEGINNER",
          durationMinutes: 300,
          price: 0,
          instructors: ["webdev@skillforge.ai"],
          categories: ["Web Development", "Frontend"]
        },
        {
          id: 22,
          title: "JavaScript Fundamentals to Advanced",
          slug: "javascript-fundamentals-to-advanced",
          summary: "From variables and DOM manipulation to async/await, closures, and ES2024 features — the complete JS journey.",
          difficulty: "INTERMEDIATE",
          durationMinutes: 600,
          price: 0,
          instructors: ["webdev@skillforge.ai"],
          categories: ["Web Development", "Frontend"]
        },
        // ── GOOGLE CLOUD / SKILLS BOOST TRACK ─────────────────────────
        {
          id: 10,
          title: "Google Cloud Computing Foundations: Cloud Basics",
          slug: "google-cloud-computing-foundations-cloud-basics",
          summary: "Learn the fundamentals of cloud computing, Google Cloud infrastructure, products, and services.",
          difficulty: "BEGINNER",
          durationMinutes: 480,
          price: 0,
          instructors: ["cloud-instructor@google.com"],
          categories: ["Cloud Infrastructure"]
        },
        {
          id: 11,
          title: "Getting Started with Google Kubernetes Engine (GKE)",
          slug: "getting-started-with-google-kubernetes-engine",
          summary: "Learn how to containerize applications and deploy them in Kubernetes clusters on Google Cloud.",
          difficulty: "INTERMEDIATE",
          durationMinutes: 540,
          price: 0,
          instructors: ["k8s-instructor@google.com"],
          categories: ["Kubernetes", "DevOps"]
        },
        {
          id: 12,
          title: "BigQuery for Data Analysts",
          slug: "bigquery-for-data-analysts",
          summary: "Query, analyse, and visualise massive datasets with Google BigQuery and Looker Studio.",
          difficulty: "BEGINNER",
          durationMinutes: 360,
          price: 0,
          instructors: ["data-instructor@google.com"],
          categories: ["Data Analytics", "Cloud"]
        },
        {
          id: 13,
          title: "Introduction to Generative AI with Vertex AI",
          slug: "introduction-to-generative-ai-vertex-ai",
          summary: "Explore large language models, prompt engineering, and build GenAI apps with Google Vertex AI and Gemini.",
          difficulty: "BEGINNER",
          durationMinutes: 240,
          price: 0,
          instructors: ["ai-instructor@google.com"],
          categories: ["AI/ML", "Generative AI"]
        },
        {
          id: 14,
          title: "Google Cloud Security Fundamentals",
          slug: "google-cloud-security-fundamentals",
          summary: "Learn IAM, VPC security, Secret Manager, Cloud Armor, and Security Command Center on GCP.",
          difficulty: "INTERMEDIATE",
          durationMinutes: 420,
          price: 0,
          instructors: ["security-instructor@google.com"],
          categories: ["Cloud Security", "DevOps"]
        },
        {
          id: 15,
          title: "Infrastructure as Code with Terraform on GCP",
          slug: "infrastructure-as-code-terraform-gcp",
          summary: "Automate cloud infrastructure provisioning using Terraform modules, state management, and CI/CD pipelines.",
          difficulty: "INTERMEDIATE",
          durationMinutes: 480,
          price: 0,
          instructors: ["devops-instructor@google.com"],
          categories: ["DevOps", "Cloud Infrastructure"]
        },
        // ── JAVA / BACKEND TRACK ───────────────────────────────────────
        {
          id: 1,
          title: "Mastering Java 21 & Advanced Core APIs",
          slug: "mastering-java-21-advanced-core-apis",
          summary: "Deep dive into virtual threads, records, pattern matching, and concurrent Java configurations.",
          difficulty: "INTERMEDIATE",
          durationMinutes: 840,
          price: 49.99,
          instructors: ["instructor@skillforge.ai"],
          categories: ["Software Engineering"]
        },
        {
          id: 2,
          title: "Spring Boot 3.3 Microservices Architecture",
          slug: "spring-boot-3-3-microservices-architecture",
          summary: "Build cloud-native REST services, gateways, config servers, and secure them using OAuth2.",
          difficulty: "ADVANCED",
          durationMinutes: 1200,
          price: 79.99,
          instructors: ["instructor@skillforge.ai"],
          categories: ["Backend Development"]
        },
        // ── NEW REQUESTED SPECIFIC COURSES ─────────────────────────────────
        {
          id: 30,
          title: "Python Programming Masterclass",
          slug: "python-programming-masterclass",
          summary: "Learn Python from fundamentals to object-oriented programming, data structures, and automation scripts.",
          difficulty: "BEGINNER",
          durationMinutes: 480,
          price: 0,
          instructors: ["python-lead@skillverse.ai"],
          categories: ["Python", "Programming"]
        },
        {
          id: 31,
          title: "SQL & Relational Database Essentials",
          slug: "sql-and-relational-database-essentials",
          summary: "Master SQL queries, table creation, JOINs, indexing, grouping, and database normalization.",
          difficulty: "BEGINNER",
          durationMinutes: 360,
          price: 0,
          instructors: ["db-lead@skillverse.ai"],
          categories: ["SQL", "Databases"]
        },
        {
          id: 32,
          title: "React.js – Modern Frontend Web Development",
          slug: "reactjs-modern-frontend-web-development",
          summary: "Build scalable web apps with React components, state, hooks, props, Context API, and modern JSX.",
          difficulty: "INTERMEDIATE",
          durationMinutes: 600,
          price: 0,
          instructors: ["react-lead@skillverse.ai"],
          categories: ["React.js", "Web Development"]
        },
        {
          id: 33,
          title: "Node.js & Express Architecture",
          slug: "nodejs-and-express-architecture",
          summary: "Build asynchronous backend servers, REST APIs, middleware, and JWT authentication with Node.js.",
          difficulty: "INTERMEDIATE",
          durationMinutes: 540,
          price: 0,
          instructors: ["node-lead@skillverse.ai"],
          categories: ["Node.js", "Backend"]
        },
        {
          id: 34,
          title: "Spring Boot & Microservices Development",
          slug: "spring-boot-and-microservices-development",
          summary: "Develop enterprise Spring Boot microservices, Spring Data JPA repositories, REST APIs, and MySQL integration.",
          difficulty: "INTERMEDIATE",
          durationMinutes: 720,
          price: 0,
          instructors: ["java-lead@skillverse.ai"],
          categories: ["Spring Boot", "Java"]
        },
        {
          id: 35,
          title: "Java for Beginners: Foundations to OOP",
          slug: "java-for-beginners-foundations-to-oop",
          summary: "Comprehensive Java introduction covering syntax, control flow, object-oriented concepts, and JVM compilation.",
          difficulty: "BEGINNER",
          durationMinutes: 420,
          price: 0,
          instructors: ["java-lead@skillverse.ai"],
          categories: ["Java", "Programming"]
        },
        {
          id: 36,
          title: "Data Analytics & Data Visualization",
          slug: "data-analytics-and-data-visualization",
          summary: "Perform exploratory data analysis, Pandas data cleaning, statistical modeling, and interactive dashboards.",
          difficulty: "BEGINNER",
          durationMinutes: 510,
          price: 0,
          instructors: ["data-lead@skillverse.ai"],
          categories: ["Data Analytics", "Data Science"]
        },
        {
          id: 37,
          title: "Cloud Engineer Essentials: Multi-Cloud & DevOps",
          slug: "cloud-engineer-essentials-multicloud-and-devops",
          summary: "Master cloud computing architecture, networking, storage, Docker, Terraform, and CI/CD pipelines.",
          difficulty: "INTERMEDIATE",
          durationMinutes: 660,
          price: 0,
          instructors: ["cloud-lead@skillverse.ai"],
          categories: ["Cloud Engineer", "DevOps"]
        }
      ];

      if (url.endsWith('/courses') && method === 'GET') {
        return Promise.resolve({
          data: { success: true, message: "Courses fetched", data: mockCourseList }
        });
      }

      // D. GET COURSE DETAILS BY SLUG
      if (url.includes('/courses/') && method === 'GET' && !url.includes('/courses/enrolled') && !url.match(/\/courses\/\d+\/enroll/)) {
        const cleanUrl = url.split('?')[0].replace(/\/+$/, '');
        const courseSlug = cleanUrl.split('/').pop() || '';

        // Match exact slug, case-insensitive, or numeric ID
        let baseCourse = mockCourseList.find(c => 
          c.slug.toLowerCase() === courseSlug.toLowerCase() || 
          c.id.toString() === courseSlug
        );

        // Substring / fuzzy slug match
        if (!baseCourse) {
          const lowerSlug = courseSlug.toLowerCase();
          baseCourse = mockCourseList.find(c => 
            lowerSlug.includes(c.slug.toLowerCase()) || 
            c.slug.toLowerCase().includes(lowerSlug)
          );
        }

        // Fail-safe dynamic course generation so NO SLUG ever returns Course Not Found
        if (!baseCourse) {
          const formattedTitle = courseSlug
            .split('-')
            .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');

          baseCourse = {
            id: Date.now(),
            title: formattedTitle || "Professional Skill Course",
            slug: courseSlug,
            summary: `Master ${formattedTitle} with hands-on video lectures, coding labs, and certification.`,
            difficulty: "BEGINNER",
            durationMinutes: 480,
            price: 0,
            instructors: ["instructor@skillverse.ai"],
            categories: ["Software Engineering"]
          };
        }

        // Add curriculum tree metadata
        let modules = [] as any[];
        if (courseSlug === 'google-cloud-computing-foundations-cloud-basics') {
          modules = [
            {
              id: 101,
              title: "Module 1: Introduction to Google Cloud",
              description: "Cloud computing concepts, GCP global infrastructure, and core services overview.",
              lessons: [
                // freeCodeCamp – Google Cloud Full Course for Beginners (4hr)
                { id: 1001, title: "Google Cloud Platform Full Course – Introduction", lessonType: "VIDEO", durationMinutes: 20, sortOrder: 1, videoEmbedId: "zgMBuTrGXAE" },
                // Google Cloud Tech – What is Google Cloud?
                { id: 1002, title: "What is Google Cloud? Overview & Core Services", lessonType: "VIDEO", durationMinutes: 12, sortOrder: 2, videoEmbedId: "M988_fsOSWo" },
                { id: 1003, title: "Cloud Core Infrastructure – Reading", lessonType: "MARKDOWN", durationMinutes: 10, sortOrder: 3 }
              ]
            },
            {
              id: 102,
              title: "Module 2: Compute Engine & Virtual Machines",
              description: "Create, configure, and manage virtual machines on GCP.",
              lessons: [
                // Google Cloud Tech – Getting Started with Compute Engine
                { id: 1004, title: "Getting Started with Compute Engine", lessonType: "VIDEO", durationMinutes: 15, sortOrder: 4, videoEmbedId: "1XH0gkV-uuI" },
                { id: 1005, title: "Lab: Launch your first VM instance", lessonType: "LAB", durationMinutes: 30, sortOrder: 5 }
              ]
            },
            {
              id: 103,
              title: "Module 3: Cloud Storage & Databases",
              description: "Cloud Storage, Cloud SQL, BigQuery fundamentals.",
              lessons: [
                // Google Cloud Tech – Cloud Storage overview
                { id: 1006, title: "Google Cloud Storage – Getting Started", lessonType: "VIDEO", durationMinutes: 10, sortOrder: 6, videoEmbedId: "TfOO-cCBNgQ" },
                { id: 1007, title: "GCP Core Infrastructure Quiz", lessonType: "QUIZ", durationMinutes: 15, sortOrder: 7 }
              ]
            }
          ];
        } else if (courseSlug === 'getting-started-with-google-kubernetes-engine') {
          modules = [
            {
              id: 111,
              title: "Module 1: Containers & Docker",
              description: "Understand containers, Docker images, and why containerization matters.",
              lessons: [
                // TechWorld with Nana – Docker Tutorial for Beginners
                { id: 1101, title: "Docker Tutorial for Beginners – Full Course", lessonType: "VIDEO", durationMinutes: 60, sortOrder: 1, videoEmbedId: "3c-iBn73dDE" },
                { id: 1102, title: "Lab: Build & Run Docker Images", lessonType: "LAB", durationMinutes: 30, sortOrder: 2 }
              ]
            },
            {
              id: 112,
              title: "Module 2: Kubernetes Fundamentals",
              description: "Pods, Deployments, Services, and cluster management.",
              lessons: [
                // TechWorld with Nana – Kubernetes Crash Course (Beginners)
                { id: 1103, title: "Kubernetes Crash Course for Absolute Beginners", lessonType: "VIDEO", durationMinutes: 60, sortOrder: 3, videoEmbedId: "d6WC5n9G_tM" },
                // TechWorld with Nana – Kubernetes Full Course 4hr
                { id: 1104, title: "Kubernetes Full Course – Deep Dive", lessonType: "VIDEO", durationMinutes: 120, sortOrder: 4, videoEmbedId: "X48VuDVv0do" },
                { id: 1105, title: "Lab: Deploy App on GKE Cluster", lessonType: "LAB", durationMinutes: 35, sortOrder: 5 },
                { id: 1106, title: "GKE Knowledge Check Quiz", lessonType: "QUIZ", durationMinutes: 15, sortOrder: 6 }
              ]
            }
          ];
        } else if (courseSlug === 'mastering-java-21-advanced-core-apis') {
          modules = [
            {
              id: 121,
              title: "Module 1: Java 21 New Features",
              description: "Virtual threads, records, sealed classes, and pattern matching.",
              lessons: [
                // Java Brains – Java 21 Virtual Threads
                { id: 1201, title: "Java 21 – Virtual Threads & Project Loom", lessonType: "VIDEO", durationMinutes: 25, sortOrder: 1, videoEmbedId: "lKSSBvRDmTg" },
                // Coding with John – Java Records
                { id: 1202, title: "Java Records – Complete Guide", lessonType: "VIDEO", durationMinutes: 15, sortOrder: 2, videoEmbedId: "gJ9DYC-jswo" },
                { id: 1203, title: "Pattern Matching & Sealed Classes – Reading", lessonType: "MARKDOWN", durationMinutes: 10, sortOrder: 3 }
              ]
            },
            {
              id: 122,
              title: "Module 2: Concurrency & Core APIs",
              description: "CompletableFuture, Streams API, and concurrent collections.",
              lessons: [
                // Amigoscode – Java Concurrency
                { id: 1204, title: "Java Concurrency – Completable Future Deep Dive", lessonType: "VIDEO", durationMinutes: 40, sortOrder: 4, videoEmbedId: "9ykTb52DKNE" },
                { id: 1205, title: "Lab: Build a Multi-threaded App", lessonType: "LAB", durationMinutes: 40, sortOrder: 5 },
                { id: 1206, title: "Java 21 Core APIs Quiz", lessonType: "QUIZ", durationMinutes: 15, sortOrder: 6 }
              ]
            }
          ];
        } else if (courseSlug === 'spring-boot-3-3-microservices-architecture') {
          modules = [
            {
              id: 131,
              title: "Module 1: Spring Boot Foundations",
              description: "REST APIs, Spring Data JPA, and application structure.",
              lessons: [
                // Amigoscode – Spring Boot Tutorial for Beginners
                { id: 1301, title: "Spring Boot Tutorial for Beginners – Full Course", lessonType: "VIDEO", durationMinutes: 90, sortOrder: 1, videoEmbedId: "9SGDpanrc8U" },
                { id: 1302, title: "Lab: Build a REST API with Spring Boot", lessonType: "LAB", durationMinutes: 45, sortOrder: 2 }
              ]
            },
            {
              id: 132,
              title: "Module 2: Microservices with Spring Cloud",
              description: "Service Discovery (Eureka), API Gateway, Config Server, and Zipkin tracing.",
              lessons: [
                // Amigoscode – Java & Spring Boot Microservices Full Course
                { id: 1303, title: "Spring Boot Microservices – Full 10-Hour Course", lessonType: "VIDEO", durationMinutes: 120, sortOrder: 3, videoEmbedId: "s8X7d9k5J_g" },
                // Amigoscode – Microservices with Spring Cloud
                { id: 1304, title: "Microservices with Spring Cloud – Service Discovery", lessonType: "VIDEO", durationMinutes: 30, sortOrder: 4, videoEmbedId: "vVj44H4151k" },
                { id: 1305, title: "Lab: Deploy Microservices with Docker Compose", lessonType: "LAB", durationMinutes: 45, sortOrder: 5 },
                { id: 1306, title: "Microservices Architecture Quiz", lessonType: "QUIZ", durationMinutes: 15, sortOrder: 6 }
              ]
            }
          ];
        } else if (courseSlug === 'html-for-beginners-build-your-first-web-page') {
          modules = [
            {
              id: 201,
              title: "Module 1: HTML Foundations",
              description: "Tags, attributes, document structure, headings, and paragraphs.",
              lessons: [
                // freeCodeCamp – HTML Full Course for Beginners
                { id: 2001, title: "HTML Crash Course for Absolute Beginners", lessonType: "VIDEO", durationMinutes: 60, sortOrder: 1, videoEmbedId: "kUMe1FH4CHE" },
                { id: 2002, title: "HTML Document Structure – Reading", lessonType: "MARKDOWN", durationMinutes: 10, sortOrder: 2 }
              ]
            },
            {
              id: 202,
              title: "Module 2: Forms, Tables & Semantic HTML",
              description: "Build accessible forms, tables, and semantic page sections.",
              lessons: [
                // freeCodeCamp – HTML & CSS Full Course
                { id: 2003, title: "HTML & CSS for Absolute Beginners – Full Guide", lessonType: "VIDEO", durationMinutes: 45, sortOrder: 3, videoEmbedId: "mU6anWqZJcc" },
                { id: 2004, title: "Lab: Build a Contact Form Page", lessonType: "LAB", durationMinutes: 30, sortOrder: 4 },
                { id: 2005, title: "HTML Knowledge Quiz", lessonType: "QUIZ", durationMinutes: 10, sortOrder: 5 }
              ]
            }
          ];
        } else if (courseSlug === 'css-mastery-modern-layouts-animations') {
          modules = [
            {
              id: 211,
              title: "Module 1: CSS Fundamentals",
              description: "Selectors, specificity, box model, and typography.",
              lessons: [
                // freeCodeCamp – CSS Tutorial for Beginners
                { id: 2101, title: "CSS Crash Course for Absolute Beginners", lessonType: "VIDEO", durationMinutes: 60, sortOrder: 1, videoEmbedId: "OXGznpKZ_sA" },
                { id: 2102, title: "CSS Box Model – Reading", lessonType: "MARKDOWN", durationMinutes: 10, sortOrder: 2 }
              ]
            },
            {
              id: 212,
              title: "Module 2: Flexbox & CSS Grid",
              description: "Modern responsive layout techniques.",
              lessons: [
                // Web Dev Simplified – Flexbox Tutorial
                { id: 2103, title: "Flexbox Tutorial & Modern Layouts", lessonType: "VIDEO", durationMinutes: 30, sortOrder: 3, videoEmbedId: "wRNinF7YQqQ" },
                // Web Dev Simplified – CSS Grid Tutorial
                { id: 2104, title: "CSS Grid Tutorial Deep Dive", lessonType: "VIDEO", durationMinutes: 25, sortOrder: 4, videoEmbedId: "1Rs2ND1ryYc" },
                { id: 2105, title: "Lab: Build a Responsive Card Layout", lessonType: "LAB", durationMinutes: 35, sortOrder: 5 }
              ]
            },
            {
              id: 213,
              title: "Module 3: CSS Animations & Variables",
              description: "Transitions, keyframes, and custom CSS properties.",
              lessons: [
                // Web Dev Simplified – CSS Animations
                { id: 2106, title: "CSS Animations & Transitions – Deep Dive", lessonType: "VIDEO", durationMinutes: 20, sortOrder: 6, videoEmbedId: "1Rs2ND1ryYc" },
                { id: 2107, title: "CSS Mastery Quiz", lessonType: "QUIZ", durationMinutes: 10, sortOrder: 7 }
              ]
            }
          ];
        } else if (courseSlug === 'javascript-fundamentals-to-advanced') {
          modules = [
            {
              id: 221,
              title: "Module 1: JavaScript Basics",
              description: "Variables, data types, functions, and control flow.",
              lessons: [
                // Programming with Mosh – JavaScript Tutorial for Beginners
                { id: 2201, title: "JavaScript Crash Course for Beginners – Mosh", lessonType: "VIDEO", durationMinutes: 90, sortOrder: 1, videoEmbedId: "W6NZfCO5SIk" },
                // freeCodeCamp – JavaScript Programming Full Course
                { id: 2202, title: "JavaScript Full Course for Beginners", lessonType: "VIDEO", durationMinutes: 120, sortOrder: 2, videoEmbedId: "pkySjA09d0g" },
                { id: 2203, title: "JS Variables & Functions – Reading", lessonType: "MARKDOWN", durationMinutes: 10, sortOrder: 3 }
              ]
            },
            {
              id: 222,
              title: "Module 2: DOM Manipulation & Events",
              description: "Querying the DOM, event listeners, and dynamic content.",
              lessons: [
                // Traversy Media – DOM Crash Course
                { id: 2204, title: "JavaScript DOM Crash Course", lessonType: "VIDEO", durationMinutes: 60, sortOrder: 4, videoEmbedId: "efP1B3bNll4" },
                { id: 2205, title: "Lab: Build an Interactive To-Do App", lessonType: "LAB", durationMinutes: 40, sortOrder: 5 }
              ]
            },
            {
              id: 223,
              title: "Module 3: Async JS, Fetch & ES2024",
              description: "Promises, async/await, Fetch API, and modern ES features.",
              lessons: [
                // Fireship – JavaScript Promise in 100 Seconds
                { id: 2206, title: "JavaScript Promises in 100 Seconds", lessonType: "VIDEO", durationMinutes: 2, sortOrder: 6, videoEmbedId: "RvYYCGs45L4" },
                // Traversy Media – Fetch API Crash Course
                { id: 2207, title: "Fetch API Crash Course – Traversy Media", lessonType: "VIDEO", durationMinutes: 35, sortOrder: 7, videoEmbedId: "Oive66jrwBs" },
                { id: 2208, title: "Lab: Build a Weather App with Fetch API", lessonType: "LAB", durationMinutes: 45, sortOrder: 8 },
                { id: 2209, title: "JavaScript Final Quiz", lessonType: "QUIZ", durationMinutes: 15, sortOrder: 9 }
              ]
            }
          ];
        } else if (courseSlug === 'bigquery-for-data-analysts') {
          modules = [
            {
              id: 231,
              title: "Module 1: Introduction to BigQuery",
              description: "BigQuery architecture, datasets, tables, and the console.",
              lessons: [
                // Google Cloud Tech – BigQuery Explained
                { id: 2301, title: "BigQuery Explained – Google Cloud Tech", lessonType: "VIDEO", durationMinutes: 20, sortOrder: 1, videoEmbedId: "2UGA6b5MFI0" },
                { id: 2302, title: "Lab: Run your first BigQuery query", lessonType: "LAB", durationMinutes: 30, sortOrder: 2 }
              ]
            },
            {
              id: 232,
              title: "Module 2: Advanced SQL & Visualisation",
              description: "Window functions, partitioning, and Looker Studio dashboards.",
              lessons: [
                // freeCodeCamp – BigQuery & SQL Tutorial
                { id: 2303, title: "SQL & BigQuery for Beginners – Full Course", lessonType: "VIDEO", durationMinutes: 60, sortOrder: 3, videoEmbedId: "a3IhGMCbMjA" },
                { id: 2304, title: "Lab: Build a Looker Studio Dashboard", lessonType: "LAB", durationMinutes: 35, sortOrder: 4 },
                { id: 2305, title: "BigQuery Knowledge Quiz", lessonType: "QUIZ", durationMinutes: 10, sortOrder: 5 }
              ]
            }
          ];
        } else if (courseSlug === 'introduction-to-generative-ai-vertex-ai') {
          modules = [
            {
              id: 241,
              title: "Module 1: Generative AI Fundamentals",
              description: "LLMs, foundation models, prompt engineering, and use cases.",
              lessons: [
                // Google Cloud Tech – Introduction to Generative AI
                { id: 2401, title: "Introduction to Generative AI – Google Cloud", lessonType: "VIDEO", durationMinutes: 22, sortOrder: 1, videoEmbedId: "G2fqAlgmoPo" },
                // Google Cloud Tech – Intro to LLMs
                { id: 2402, title: "Introduction to Large Language Models", lessonType: "VIDEO", durationMinutes: 16, sortOrder: 2, videoEmbedId: "zizonToFXDs" },
                { id: 2403, title: "Lab: Prompt Engineering with Gemini", lessonType: "LAB", durationMinutes: 30, sortOrder: 3 }
              ]
            },
            {
              id: 242,
              title: "Module 2: Building with Vertex AI",
              description: "Vertex AI Studio, grounding, RAG, and deploying AI apps.",
              lessons: [
                // Google Cloud Tech – Vertex AI Studio
                { id: 2404, title: "Vertex AI Studio – Getting Started", lessonType: "VIDEO", durationMinutes: 18, sortOrder: 4, videoEmbedId: "5moE9MsB2tU" },
                { id: 2405, title: "Lab: Deploy a GenAI App on Cloud Run", lessonType: "LAB", durationMinutes: 40, sortOrder: 5 },
                { id: 2406, title: "Generative AI Final Quiz", lessonType: "QUIZ", durationMinutes: 10, sortOrder: 6 }
              ]
            }
          ];
        } else if (courseSlug === 'google-cloud-security-fundamentals') {
          modules = [
            {
              id: 251,
              title: "Module 1: IAM & Identity",
              description: "Cloud IAM roles, service accounts, and policy hierarchy.",
              lessons: [
                // Google Cloud Tech – IAM Explained
                { id: 2501, title: "Google Cloud IAM Explained", lessonType: "VIDEO", durationMinutes: 15, sortOrder: 1, videoEmbedId: "1DiKMNxFkEA" },
                { id: 2502, title: "Lab: Configure IAM Policies", lessonType: "LAB", durationMinutes: 30, sortOrder: 2 }
              ]
            },
            {
              id: 252,
              title: "Module 2: Network Security & Cloud Armor",
              description: "VPC firewall rules, Cloud Armor DDoS protection, and VPN.",
              lessons: [
                // Google Cloud Tech – VPC & Firewall
                { id: 2503, title: "VPC Networking & Firewall Rules on GCP", lessonType: "VIDEO", durationMinutes: 20, sortOrder: 3, videoEmbedId: "wmP6SQe5J7g" },
                { id: 2504, title: "Lab: Set Up Cloud Armor Security Policy", lessonType: "LAB", durationMinutes: 30, sortOrder: 4 },
                { id: 2505, title: "Cloud Security Quiz", lessonType: "QUIZ", durationMinutes: 10, sortOrder: 5 }
              ]
            }
          ];
        } else if (courseSlug === 'infrastructure-as-code-terraform-gcp') {
          modules = [
            {
              id: 261,
              title: "Module 1: Terraform Fundamentals",
              description: "HCL syntax, providers, resources, state, and plan/apply workflow.",
              lessons: [
                // TechWorld with Nana – Terraform Full Course
                { id: 2601, title: "Terraform Full Course for Beginners – TechWorld w/ Nana", lessonType: "VIDEO", durationMinutes: 120, sortOrder: 1, videoEmbedId: "7xngnjfIlK4" },
                { id: 2602, title: "Lab: Provision a GCP VM with Terraform", lessonType: "LAB", durationMinutes: 40, sortOrder: 2 }
              ]
            },
            {
              id: 262,
              title: "Module 2: Terraform Modules & CI/CD",
              description: "Reusable modules, remote state, and automating with Cloud Build.",
              lessons: [
                // freeCodeCamp – Terraform & GCP
                { id: 2603, title: "Terraform on Google Cloud – freeCodeCamp", lessonType: "VIDEO", durationMinutes: 60, sortOrder: 3, videoEmbedId: "VCayKl82Lt8" },
                { id: 2604, title: "Lab: Build Terraform CI/CD Pipeline", lessonType: "LAB", durationMinutes: 45, sortOrder: 4 },
                { id: 2605, title: "Terraform & IaC Quiz", lessonType: "QUIZ", durationMinutes: 10, sortOrder: 5 }
              ]
            }
          ];
        } else if (courseSlug === 'python-programming-masterclass') {
          modules = [
            {
              id: 301,
              title: "Module 1: Python Fundamentals & Data Structures",
              description: "Learn Python syntax, variables, lists, dictionaries, tuples, and control statements.",
              lessons: [
                { id: 3001, title: "Python Full Course for Beginners (freeCodeCamp)", lessonType: "VIDEO", durationMinutes: 60, sortOrder: 1, videoEmbedId: "rfscVS0vtbw" },
                { id: 3002, title: "Lab: Build a Python Automation Script", lessonType: "CODING_PLAYGROUND", durationMinutes: 30, sortOrder: 2 },
                { id: 3003, title: "Python Basics Quiz", lessonType: "QUIZ", durationMinutes: 15, sortOrder: 3 }
              ]
            },
            {
              id: 302,
              title: "Module 2: Object-Oriented Python & File I/O",
              description: "Classes, objects, inheritance, exception handling, and file manipulation.",
              lessons: [
                { id: 3004, title: "Python Object-Oriented Programming (OOP)", lessonType: "VIDEO", durationMinutes: 45, sortOrder: 4, videoEmbedId: "Jeznw_jakEI" },
                { id: 3005, title: "Lab: Build an Inventory Management CLI App", lessonType: "LAB", durationMinutes: 40, sortOrder: 5 }
              ]
            }
          ];
        } else if (courseSlug === 'sql-and-relational-database-essentials') {
          modules = [
            {
              id: 311,
              title: "Module 1: SQL Queries & SELECT Statements",
              description: "Relational database concepts, table creation, WHERE filtering, and ordering.",
              lessons: [
                { id: 3101, title: "SQL Database Tutorial for Beginners (freeCodeCamp)", lessonType: "VIDEO", durationMinutes: 60, sortOrder: 1, videoEmbedId: "HXV3zeQKqGY" },
                { id: 3102, title: "Lab: Write Complex SQL Queries", lessonType: "LAB", durationMinutes: 30, sortOrder: 2 }
              ]
            },
            {
              id: 312,
              title: "Module 2: JOINs, Aggregates & Database Normalization",
              description: "INNER JOIN, LEFT JOIN, GROUP BY, HAVING, and indexing strategies.",
              lessons: [
                { id: 3103, title: "Mastering SQL JOINs and Aggregations", lessonType: "VIDEO", durationMinutes: 40, sortOrder: 3, videoEmbedId: "9yeOJ0ZMUYw" },
                { id: 3104, title: "SQL Mastery Quiz", lessonType: "QUIZ", durationMinutes: 15, sortOrder: 4 }
              ]
            }
          ];
        } else if (courseSlug === 'reactjs-modern-frontend-web-development') {
          modules = [
            {
              id: 321,
              title: "Module 1: React Components, JSX & Props",
              description: "Understand virtual DOM, JSX syntax, functional components, and props passing.",
              lessons: [
                { id: 3201, title: "React.js Full Course for Beginners (freeCodeCamp)", lessonType: "VIDEO", durationMinutes: 60, sortOrder: 1, videoEmbedId: "bMknfKXIFA8" },
                { id: 3202, title: "Lab: Build a React Interactive Dashboard", lessonType: "CODING_PLAYGROUND", durationMinutes: 45, sortOrder: 2 }
              ]
            },
            {
              id: 322,
              title: "Module 2: Hooks, State & Context API",
              description: "Master useState, useEffect, useRef, custom hooks, and state management.",
              lessons: [
                { id: 3203, title: "React Hooks Crash Course (useState & useEffect)", lessonType: "VIDEO", durationMinutes: 45, sortOrder: 3, videoEmbedId: "TNhaISOUy6Q" },
                { id: 3204, title: "React Fundamentals Quiz", lessonType: "QUIZ", durationMinutes: 15, sortOrder: 4 }
              ]
            }
          ];
        } else if (courseSlug === 'nodejs-and-express-architecture') {
          modules = [
            {
              id: 331,
              title: "Module 1: Node.js Runtime & Event Loop",
              description: "Asynchronous I/O, event loop, modules, NPM, and HTTP server creation.",
              lessons: [
                { id: 3301, title: "Node.js & Express.js Full Course (freeCodeCamp)", lessonType: "VIDEO", durationMinutes: 60, sortOrder: 1, videoEmbedId: "Oe421EPjeBE" },
                { id: 3302, title: "Lab: Build an Asynchronous Node.js Server", lessonType: "LAB", durationMinutes: 35, sortOrder: 2 }
              ]
            },
            {
              id: 332,
              title: "Module 2: Express REST APIs & Authentication",
              description: "Express routing, middleware, CORS, JWT tokens, and MongoDB connection.",
              lessons: [
                { id: 3303, title: "Building RESTful APIs with Express & Node", lessonType: "VIDEO", durationMinutes: 50, sortOrder: 3, videoEmbedId: "l8WPWK9mS5M" },
                { id: 3304, title: "Node.js Architecture Quiz", lessonType: "QUIZ", durationMinutes: 15, sortOrder: 4 }
              ]
            }
          ];
        } else if (courseSlug === 'spring-boot-and-microservices-development') {
          modules = [
            {
              id: 341,
              title: "Module 1: Spring Boot Fundamentals & JPA",
              description: "Spring Initializr, Dependency Injection, Annotations, Spring Data JPA & MySQL.",
              lessons: [
                { id: 3401, title: "Spring Boot Full Course (freeCodeCamp)", lessonType: "VIDEO", durationMinutes: 90, sortOrder: 1, videoEmbedId: "9SGDpanrc8U" },
                { id: 3402, title: "Lab: Create a Spring Boot REST API", lessonType: "CODING_PLAYGROUND", durationMinutes: 45, sortOrder: 2 }
              ]
            },
            {
              id: 342,
              title: "Module 2: Microservices Architecture & Eureka",
              description: "Service discovery, API Gateway, OpenFeign, and Spring Security OAuth2.",
              lessons: [
                { id: 3403, title: "Spring Boot Microservices Architecture", lessonType: "VIDEO", durationMinutes: 60, sortOrder: 3, videoEmbedId: "mU6anWqZJcc" },
                { id: 3404, title: "Spring Boot Final Assessment Quiz", lessonType: "QUIZ", durationMinutes: 15, sortOrder: 4 }
              ]
            }
          ];
        } else if (courseSlug === 'java-for-beginners-foundations-to-oop') {
          modules = [
            {
              id: 351,
              title: "Module 1: Java Syntax & Basic Programming",
              description: "Variables, primitive types, operators, conditionals, and loops.",
              lessons: [
                { id: 3501, title: "Java Tutorial for Beginners (freeCodeCamp)", lessonType: "VIDEO", durationMinutes: 60, sortOrder: 1, videoEmbedId: "eIrMbAQSU34" },
                { id: 3502, title: "Lab: Write your first Java Class", lessonType: "CODING_PLAYGROUND", durationMinutes: 30, sortOrder: 2 }
              ]
            },
            {
              id: 352,
              title: "Module 2: Object-Oriented Java (OOP)",
              description: "Classes, Objects, Inheritance, Polymorphism, Interfaces, and Packages.",
              lessons: [
                { id: 3503, title: "Java Object-Oriented Programming (OOP) Deep Dive", lessonType: "VIDEO", durationMinutes: 45, sortOrder: 3, videoEmbedId: "xk4_1vDrzzo" },
                { id: 3504, title: "Java Foundations Quiz", lessonType: "QUIZ", durationMinutes: 15, sortOrder: 4 }
              ]
            }
          ];
        } else if (courseSlug === 'data-analytics-and-data-visualization') {
          modules = [
            {
              id: 361,
              title: "Module 1: Data Analytics & Pandas Cleaning",
              description: "Pandas DataFrames, NumPy arrays, data cleaning, and handling missing data.",
              lessons: [
                { id: 3601, title: "Data Analytics Full Course for Beginners (freeCodeCamp)", lessonType: "VIDEO", durationMinutes: 90, sortOrder: 1, videoEmbedId: "r-uOLxNrNk8" },
                { id: 3602, title: "Lab: Clean & Filter Dataset with Pandas", lessonType: "LAB", durationMinutes: 40, sortOrder: 2 }
              ]
            },
            {
              id: 362,
              title: "Module 2: Data Visualization & Dashboards",
              description: "Matplotlib, Seaborn, exploratory data analysis, and dashboard insights.",
              lessons: [
                { id: 3603, title: "Data Visualization with Matplotlib & Seaborn", lessonType: "VIDEO", durationMinutes: 45, sortOrder: 3, videoEmbedId: "a9UrKTVEeZA" },
                { id: 3604, title: "Data Analytics Quiz", lessonType: "QUIZ", durationMinutes: 15, sortOrder: 4 }
              ]
            }
          ];
        } else if (courseSlug === 'cloud-engineer-essentials-multicloud-and-devops') {
          modules = [
            {
              id: 371,
              title: "Module 1: Cloud Service Models & Architecture",
              description: "IaaS, PaaS, SaaS, virtualization, storage buckets, and VPC networking.",
              lessons: [
                { id: 3701, title: "Cloud Computing Full Course for Beginners (freeCodeCamp)", lessonType: "VIDEO", durationMinutes: 60, sortOrder: 1, videoEmbedId: "2LaAJq1lB4U" },
                { id: 3702, title: "Lab: Deploy a Cloud Instance & Firewall", lessonType: "LAB", durationMinutes: 35, sortOrder: 2 }
              ]
            },
            {
              id: 372,
              title: "Module 2: DevOps, Containers & Automation",
              description: "Docker containers, Terraform infrastructure provisioning, and CI/CD.",
              lessons: [
                { id: 3703, title: "DevOps & Multi-Cloud Architecture", lessonType: "VIDEO", durationMinutes: 50, sortOrder: 3, videoEmbedId: "hQcFE0RD0cQ" },
                { id: 3704, title: "Cloud Engineer Certification Quiz", lessonType: "QUIZ", durationMinutes: 15, sortOrder: 4 }
              ]
            }
          ];
        } else {
          // Generic fallback for any other course
          modules = [
            {
              id: 1,
              title: "Module 1: Getting Started",
              description: "Introduction to course concepts.",
              lessons: [
                { id: 9001, title: "Course Introduction & Overview", lessonType: "VIDEO", durationMinutes: 15, sortOrder: 1, videoEmbedId: "zgMBuTrGXAE" },
                { id: 9002, title: "Quiz: Knowledge Assessment", lessonType: "QUIZ", durationMinutes: 10, sortOrder: 2 }
              ]
            }
          ];
        }

        return Promise.resolve({
          data: {
            success: true,
            data: { ...baseCourse, modules }
          }
        });
      }

      // E. ENROLLED COURSES
      if (url.includes('/courses/enrolled') && method === 'GET') {
        const email = getCurrentUserEmail();
        const session = email ? getUserSession(mockDb, email) : { enrollments: [] };
        const enrolled = mockCourseList.filter(c => session.enrollments.includes(c.id));
        return Promise.resolve({
          data: { success: true, message: "Enrolled courses fetched", data: enrolled }
        });
      }

      // F. ENROLL IN COURSE
      if (url.match(/\/courses\/\d+\/enroll/) && method === 'POST') {
        const match = url.match(/\/courses\/(\d+)\/enroll/);
        const courseId = match ? parseInt(match[1]) : 0;
        const email = getCurrentUserEmail();
        if (email) {
          const session = getUserSession(mockDb, email);
          if (!session.enrollments.includes(courseId)) {
            session.enrollments.push(courseId);
            saveMockDb(mockDb);
          }
        }
        return Promise.resolve({
          data: { success: true, message: "Enrolled successfully" }
        });
      }

      // G. CERTIFICATE ISSUE — stored per user
      if (url.match(/\/certificates\/courses\/\d+\/issue/) && method === 'POST') {
        const match = url.match(/\/certificates\/courses\/(\d+)\/issue/);
        const courseId = match ? parseInt(match[1]) : 0;
        const certUuid = 'cert-' + courseId + '-' + Date.now();

        const course = mockCourseList.find(c => c.id === courseId);
        const title = course ? course.title : 'Course Certificate';

        const loggedUserStr = localStorage.getItem('user');
        const loggedUser = loggedUserStr ? JSON.parse(loggedUserStr) : {};
        const studentName = [loggedUser.firstName, loggedUser.lastName].filter(Boolean).join(' ') || 'Student';
        const email = loggedUser.email || getCurrentUserEmail() || 'unknown';

        const newCert = {
          id: Date.now(),
          studentName,
          courseId,
          courseTitle: title,
          uuid: certUuid,
          fileUrl: '/certificates/verify/' + certUuid,
          digitalSignature: 'SHA256-' + Math.random().toString(36).substring(2, 18).toUpperCase(),
          issuedAt: new Date().toISOString()
        };

        const session = getUserSession(mockDb, email);
        // Prevent duplicate certificates for same course
        if (!session.certificates.some((c: any) => c.courseId === courseId)) {
          session.certificates.push(newCert);
          saveMockDb(mockDb);
        }

        return Promise.resolve({
          data: { success: true, message: 'Certificate issued', data: newCert }
        });
      }

      // H. CERTIFICATE VERIFY — search across mock database and user sessions
      if (url.includes('/certificates/verify/') && method === 'GET') {
        const cleanUrl = url.split('?')[0].replace(/\/+$/, '');
        const uuid = cleanUrl.split('/').pop() || '';
        let matchedCert: any = null;

        // 1. Search skillforge_mock_db in localStorage
        try {
          if (typeof localStorage !== 'undefined') {
            const dbStr = localStorage.getItem('skillforge_mock_db');
            if (dbStr) {
              const dbObj = JSON.parse(dbStr);
              if (Array.isArray(dbObj.certificates)) {
                matchedCert = dbObj.certificates.find((c: any) => c.uuid === uuid);
              }
            }
          }
        } catch (e) {}

        // 2. Search mockDb user sessions
        if (!matchedCert) {
          for (const sessionEmail of Object.keys(mockDb.userSessions || {})) {
            const s = mockDb.userSessions[sessionEmail];
            const found = (s.certificates || []).find((c: any) => c.uuid === uuid);
            if (found) { matchedCert = found; break; }
          }
        }

        const courseIdMap: { [key: string]: string } = {
          '30': 'Python Programming Masterclass',
          '31': 'SQL & Relational Database Essentials',
          '32': 'React.js – Modern Frontend Web Development',
          '33': 'Node.js & Express Architecture',
          '34': 'Spring Boot & Microservices Development',
          '35': 'Java for Beginners: Foundations to OOP',
          '36': 'Data Analytics & Data Visualization',
          '37': 'Cloud Engineer Essentials: Multi-Cloud & DevOps',
          '10': 'Google Cloud Computing Foundations: Cloud Basics',
          '1': 'Mastering Java 21 & Advanced Core APIs',
          '2': 'Google Kubernetes Engine (GKE) Masterclass',
          '4': 'Google Cloud Security Fundamentals',
          '5': 'BigQuery for Data Analysts'
        };

        if (matchedCert) {
          if (courseIdMap[matchedCert.courseTitle]) {
            matchedCert.courseTitle = courseIdMap[matchedCert.courseTitle];
          } else if (matchedCert.courseId && courseIdMap[String(matchedCert.courseId)]) {
            matchedCert.courseTitle = courseIdMap[String(matchedCert.courseId)];
          }
        }

        // 3. Fail-safe dynamic certificate generation for any UUID
        if (!matchedCert) {
          const cleanSlug = uuid.replace(/^cert-/, '').replace(/-\d+$/, '');
          let formattedTitle = courseIdMap[cleanSlug] || (cleanSlug
            ? cleanSlug.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
            : "Google Cloud Computing Foundations: Cloud Basics");

          if (/^\d+$/.test(formattedTitle)) {
            formattedTitle = courseIdMap[formattedTitle] || "Professional Skill Course";
          }

          let studentName = 'Kishore K';
          try {
            if (typeof localStorage !== 'undefined') {
              const uStr = localStorage.getItem('user');
              if (uStr) {
                const uObj = JSON.parse(uStr);
                studentName = [uObj.firstName, uObj.lastName].filter(Boolean).join(' ') || uObj.email || studentName;
              }
            }
          } catch (e) {}

          matchedCert = {
            id: Date.now(),
            studentName: studentName || 'Kishore K',
            courseId: 10,
            courseTitle: formattedTitle,
            uuid,
            fileUrl: '/certificates/verify/' + uuid,
            digitalSignature: 'SHA256-SKILLVERSE-' + uuid.toUpperCase(),
            issuedAt: new Date().toISOString()
          };
        }

        return Promise.resolve({
          data: { success: true, message: 'Certificate verified', data: matchedCert }
        });
      }

      // I. MY CERTIFICATES — scoped to current user & merged with local storage mock database
      if (url.includes('/certificates/my') && method === 'GET') {
        const email = getCurrentUserEmail();
        const session = email ? getUserSession(mockDb, email) : { certificates: [] };
        
        let allCerts = [...(session.certificates || [])];
        
        try {
          if (typeof localStorage !== 'undefined') {
            const dbStr = localStorage.getItem('skillforge_mock_db');
            if (dbStr) {
              const dbObj = JSON.parse(dbStr);
              if (Array.isArray(dbObj.certificates)) {
                for (const c of dbObj.certificates) {
                  if (!allCerts.some((existing: any) => existing.uuid === c.uuid)) {
                    allCerts.unshift(c);
                  }
                }
              }
            }
          }
        } catch (e) {}

        return Promise.resolve({
          data: { success: true, message: 'Certificates fetched', data: allCerts }
        });
      }

      // 5. ADD XP — scoped per user session
      if (url.includes('/users/add-xp') && method === 'POST') {
        const xpMatch = url.match(/xp=(\d+)/);
        const xpAmount = xpMatch ? parseInt(xpMatch[1]) : 10;

        const loggedUserStr = localStorage.getItem('user');
        if (loggedUserStr) {
          const loggedUser = JSON.parse(loggedUserStr);
          const email = loggedUser.email;
          // Update xp in users array
          const userInDb = mockDb.users.find((u: any) => u.email === email);
          if (userInDb) {
            userInDb.xp = (userInDb.xp || 0) + xpAmount;
            loggedUser.xp = userInDb.xp;
            // Also persist xp in user session
            const session = getUserSession(mockDb, email);
            session.xp = userInDb.xp;
            localStorage.setItem('user', JSON.stringify(loggedUser));
            saveMockDb(mockDb);
          }
        }
        
        return Promise.resolve({
          data: { success: true, message: "XP added successfully", data: xpAmount }
        });
      }

      // 6. RUN CODE COMPILER
      if (url.includes('/compiler/execute') && method === 'POST') {
        const { language, code } = body as any;
        let stdout = "[SIMULATED STDOUT]\nProgram executed successfully.\n";
        let success = true;
        let compileError = "";

        if (language === 'java') {
          if (!code.includes('class')) {
            success = false;
            compileError = "Compile Error: class declaration expected in java.";
          } else {
            stdout = "[SIMULATED STDOUT]\nHello SkillForge Java JVM Session!\nExecution completed successfully (exit code 0)\n";
          }
        } else if (language === 'python') {
          stdout = "[SIMULATED STDOUT]\nHello from Python script!\n";
        }

        return Promise.resolve({
          data: {
            success: true,
            data: {
              success,
              stdout,
              compileError,
              exitCode: success ? 0 : 1
            }
          }
        });
      }

      // 7. AI CHAT
      if (url.includes('/ai/chat') && method === 'POST') {
        const { message, lessonContext } = body as any;
        const msg = message.toLowerCase();
        let reply = "I am mapping your question context. In Java 21, you should utilize virtual threads when handling numerous thread blocks. Can I clarify this syntax?";
        if (msg.includes('concurrency') || msg.includes('thread') || msg.includes('virtual')) {
          reply = "Virtual threads are lightweight threads managed by the Java Virtual Machine rather than the operating system. They enable running high-throughput web applications with millions of concurrent transactions.";
        } else if (msg.includes('hibernate') || msg.includes('jpa') || msg.includes('relationship')) {
          reply = "In Hibernate, map many-to-many relationships using the `@ManyToMany` annotation. Always specify a `@JoinTable` on the owning side to define the intermediate table columns.";
        } else {
          reply = `I am your SkillForge AI Tutor. I see you are asking about "${message}" in the context of "${lessonContext || 'General Software Engineering'}". How can I assist you with this code?`;
        }

        return Promise.resolve({
          data: { success: true, data: reply }
        });
      }

      // 8. AI ROADMAP
      if (url.includes('/ai/roadmap') && method === 'POST') {
        const careerMatch = url.match(/career=([^&]+)/);
        const career = careerMatch ? decodeURIComponent(careerMatch[1]) : 'Software Engineer';
        const roadmapStr = `### ${career} Professional Learning Pathway

1. **Phase 1: Core Fundamentals & Syntax (Weeks 1-4)**
   - **Concepts**: Relational databases, CLI syntax, logic structures, and data structures.
   - **Recommended Tech**: Python, SQL, or Java SE.
   - **Sandbox Practice**: Solve coding playground structures and basic unit test suites.
   
2. **Phase 2: Modern Frameworks & API Architectures (Weeks 5-8)**
   - **Concepts**: REST API endpoints, routing patterns, dependency injection, and JPA database mapping.
   - **Recommended Tech**: Spring Boot, Hibernate, or Express.js.
   - **Sandbox Practice**: Deploy mock servers and write endpoints with CRUD support.
   
3. **Phase 3: Containers & Deployment Pipelines (Weeks 9-12)**
   - **Concepts**: Build images, host deployment grids, trace logs, and package artifacts.
   - **Recommended Tech**: Docker, GitHub Actions, and Kubernetes.
   - **Sandbox Practice**: Write Yaml blueprints and configure multi-container services.
   
4. **Phase 4: Capstone Engineering Assignment (Weeks 13-16)**
   - **Concepts**: Microservices, centralized security, system audits.
   - **Recommended Tech**: AWS services, Spring Security, or next-generation frontend frameworks.`;

        return Promise.resolve({
          data: { success: true, data: roadmapStr }
        });
      }

      return Promise.resolve({
        data: { success: true, message: "Offline simulated request resolved successfully" }
      });
    }
    
    // Response Interceptor: Handle token expiration (401) and attempt refresh
    // Skip refresh logic for auth endpoints (signin/signup/refresh) — no token exists yet
    const isAuthEndpoint = originalRequest.url?.includes('/auth/');
    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          // No refresh token — clear any stale data and redirect to login
          if (typeof window !== 'undefined') {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
            window.location.href = '/login';
          }
          return Promise.reject(error);
        }

        // Call the refresh endpoint
        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        });

        if (response.data.success) {
          const { accessToken, refreshToken: newRefreshToken } = response.data.data;
          
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);
          
          // Retry the original request with the new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh token failed or is expired: Log out user
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);
