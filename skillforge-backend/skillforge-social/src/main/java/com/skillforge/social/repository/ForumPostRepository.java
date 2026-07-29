package com.skillforge.social.repository;

import com.skillforge.social.model.ForumPost;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ForumPostRepository extends JpaRepository<ForumPost, Long> {
    List<ForumPost> findByThreadIdOrderByCreatedAtAsc(Long threadId);
    Page<ForumPost> findByThreadId(Long threadId, Pageable pageable);
}
