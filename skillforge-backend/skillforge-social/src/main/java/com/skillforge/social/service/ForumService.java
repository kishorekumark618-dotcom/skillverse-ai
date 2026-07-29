package com.skillforge.social.service;

import com.skillforge.core.exception.ResourceNotFoundException;
import com.skillforge.core.model.Profile;
import com.skillforge.core.model.User;
import com.skillforge.core.repository.ProfileRepository;
import com.skillforge.core.repository.UserRepository;
import com.skillforge.social.dto.PostRequest;
import com.skillforge.social.dto.PostResponse;
import com.skillforge.social.dto.ThreadRequest;
import com.skillforge.social.dto.ThreadResponse;
import com.skillforge.social.model.ForumCategory;
import com.skillforge.social.model.ForumPost;
import com.skillforge.social.model.ForumThread;
import com.skillforge.social.repository.ForumCategoryRepository;
import com.skillforge.social.repository.ForumPostRepository;
import com.skillforge.social.repository.ForumThreadRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ForumService {

    private final ForumCategoryRepository categoryRepository;
    private final ForumThreadRepository threadRepository;
    private final ForumPostRepository postRepository;
    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;

    @Transactional(readOnly = true)
    public List<ForumCategory> getAllCategories() {
        return categoryRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Page<ThreadResponse> getThreadsByCategory(Long categoryId, Pageable pageable) {
        // Verify category exists
        if (!categoryRepository.existsById(categoryId)) {
            throw new ResourceNotFoundException("ForumCategory", "id", categoryId);
        }
        return threadRepository.findByCategoryId(categoryId, pageable).map(this::mapToThreadResponse);
    }

    @Transactional(readOnly = true)
    public ThreadResponse getThreadById(Long threadId) {
        ForumThread thread = threadRepository.findById(threadId)
                .orElseThrow(() -> new ResourceNotFoundException("ForumThread", "id", threadId));
        return mapToThreadResponse(thread);
    }

    @Transactional
    public ThreadResponse createThread(Long userId, ThreadRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        ForumCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("ForumCategory", "id", request.getCategoryId()));

        ForumThread thread = ForumThread.builder()
                .category(category)
                .user(user)
                .title(request.getTitle())
                .content(request.getContent())
                .votesCount(0)
                .build();

        ForumThread saved = threadRepository.save(thread);
        return mapToThreadResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<PostResponse> getPostsByThread(Long threadId) {
        if (!threadRepository.existsById(threadId)) {
            throw new ResourceNotFoundException("ForumThread", "id", threadId);
        }
        return postRepository.findByThreadIdOrderByCreatedAtAsc(threadId).stream()
                .map(this::mapToPostResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public PostResponse createPost(Long userId, Long threadId, PostRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        ForumThread thread = threadRepository.findById(threadId)
                .orElseThrow(() -> new ResourceNotFoundException("ForumThread", "id", threadId));

        ForumPost post = ForumPost.builder()
                .thread(thread)
                .user(user)
                .content(request.getContent())
                .votesCount(0)
                .solution(false)
                .createdAt(LocalDateTime.now())
                .build();

        ForumPost saved = postRepository.save(post);
        return mapToPostResponse(saved);
    }

    @Transactional
    public void upvoteThread(Long threadId) {
        ForumThread thread = threadRepository.findById(threadId)
                .orElseThrow(() -> new ResourceNotFoundException("ForumThread", "id", threadId));
        thread.setVotesCount(thread.getVotesCount() + 1);
        threadRepository.save(thread);
    }

    @Transactional
    public void upvotePost(Long postId) {
        ForumPost post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("ForumPost", "id", postId));
        post.setVotesCount(post.getVotesCount() + 1);
        postRepository.save(post);
    }

    private ThreadResponse mapToThreadResponse(ForumThread thread) {
        Profile profile = profileRepository.findByUserId(thread.getUser().getId()).orElse(null);
        String authorName = profile != null ? (profile.getFirstName() + " " + profile.getLastName()) : thread.getUser().getEmail();

        return ThreadResponse.builder()
                .id(thread.getId())
                .title(thread.getTitle())
                .content(thread.getContent())
                .categoryId(thread.getCategory().getId())
                .categoryName(thread.getCategory().getName())
                .authorName(authorName)
                .votesCount(thread.getVotesCount())
                .repliesCount(thread.getPosts().size())
                .createdAt(thread.getCreatedAt())
                .build();
    }

    private PostResponse mapToPostResponse(ForumPost post) {
        Profile profile = profileRepository.findByUserId(post.getUser().getId()).orElse(null);
        String authorName = profile != null ? (profile.getFirstName() + " " + profile.getLastName()) : post.getUser().getEmail();

        return PostResponse.builder()
                .id(post.getId())
                .threadId(post.getThread().getId())
                .content(post.getContent())
                .authorName(authorName)
                .votesCount(post.getVotesCount())
                .solution(post.isSolution())
                .createdAt(post.getCreatedAt())
                .build();
    }
}
