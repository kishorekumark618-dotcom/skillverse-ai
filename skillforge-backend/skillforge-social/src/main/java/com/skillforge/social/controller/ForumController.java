package com.skillforge.social.controller;

import com.skillforge.auth.security.UserDetailsImpl;
import com.skillforge.core.dto.ApiResponse;
import com.skillforge.social.dto.PostRequest;
import com.skillforge.social.dto.PostResponse;
import com.skillforge.social.dto.ThreadRequest;
import com.skillforge.social.dto.ThreadResponse;
import com.skillforge.social.model.ForumCategory;
import com.skillforge.social.service.ForumService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/forums")
@RequiredArgsConstructor
@Tag(name = "Discussion Forums", description = "Endpoints for creating threads, listing categories, and posting comment replies")
public class ForumController {

    private final ForumService forumService;

    @GetMapping("/categories")
    @Operation(summary = "Get list of all discussion forum categories")
    public ResponseEntity<ApiResponse<List<ForumCategory>>> getCategories() {
        List<ForumCategory> categories = forumService.getAllCategories();
        return ResponseEntity.ok(ApiResponse.success(categories, "Forum categories fetched successfully"));
    }

    @GetMapping("/categories/{categoryId}/threads")
    @Operation(summary = "Get paginated threads inside a specific category")
    public ResponseEntity<ApiResponse<Page<ThreadResponse>>> getThreadsByCategory(
            @PathVariable("categoryId") Long categoryId,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "15") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ThreadResponse> threads = forumService.getThreadsByCategory(categoryId, pageable);
        return ResponseEntity.ok(ApiResponse.success(threads, "Threads fetched successfully"));
    }

    @GetMapping("/threads/{threadId}")
    @Operation(summary = "Get details of a single forum thread")
    public ResponseEntity<ApiResponse<ThreadResponse>> getThread(@PathVariable("threadId") Long threadId) {
        ThreadResponse response = forumService.getThreadById(threadId);
        return ResponseEntity.ok(ApiResponse.success(response, "Thread details fetched successfully"));
    }

    @PostMapping("/threads")
    @Operation(summary = "Create a new discussion thread topic")
    public ResponseEntity<ApiResponse<ThreadResponse>> createThread(
            @Valid @RequestBody ThreadRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        }
        ThreadResponse thread = forumService.createThread(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success(thread, "Thread created successfully"));
    }

    @PostMapping("/threads/{threadId}/upvote")
    @Operation(summary = "Upvote a specific thread topic")
    public ResponseEntity<ApiResponse<Void>> upvoteThread(@PathVariable("threadId") Long threadId) {
        forumService.upvoteThread(threadId);
        return ResponseEntity.ok(ApiResponse.success(null, "Thread upvoted successfully"));
    }

    @GetMapping("/threads/{threadId}/posts")
    @Operation(summary = "Get list of all reply posts belonging to a thread")
    public ResponseEntity<ApiResponse<List<PostResponse>>> getPosts(@PathVariable("threadId") Long threadId) {
        List<PostResponse> posts = forumService.getPostsByThread(threadId);
        return ResponseEntity.ok(ApiResponse.success(posts, "Thread replies fetched successfully"));
    }

    @PostMapping("/threads/{threadId}/posts")
    @Operation(summary = "Add a new reply post to a thread")
    public ResponseEntity<ApiResponse<PostResponse>> createPost(
            @PathVariable("threadId") Long threadId,
            @Valid @RequestBody PostRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required"));
        }
        PostResponse post = forumService.createPost(userDetails.getId(), threadId, request);
        return ResponseEntity.ok(ApiResponse.success(post, "Reply posted successfully"));
    }

    @PostMapping("/posts/{postId}/upvote")
    @Operation(summary = "Upvote a specific reply post")
    public ResponseEntity<ApiResponse<Void>> upvotePost(@PathVariable("postId") Long postId) {
        forumService.upvotePost(postId);
        return ResponseEntity.ok(ApiResponse.success(null, "Post upvoted successfully"));
    }
}
