package com.skillforge.social.repository;

import com.skillforge.social.model.ForumThread;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ForumThreadRepository extends JpaRepository<ForumThread, Long> {
    Page<ForumThread> findByCategoryId(Long categoryId, Pageable pageable);
}
