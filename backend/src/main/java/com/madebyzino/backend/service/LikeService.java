package com.madebyzino.backend.service;

import com.madebyzino.backend.entity.Like;
import com.madebyzino.backend.entity.Post;
import com.madebyzino.backend.entity.User;
import com.madebyzino.backend.exception.ResourceNotFoundException;
import com.madebyzino.backend.repository.LikeRepository;
import com.madebyzino.backend.repository.PostRepository;
import com.madebyzino.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class LikeService {
    private final LikeRepository likeRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;

    public boolean toggleLike(User user, Long postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("게시물을 찾을 수 없습니다"));

        // 이미 좋아요했는지 확인
        Optional<Like> existingLike = likeRepository.findByUserAndPost(user, post);

        if (existingLike.isPresent()) {
            // 좋아요 취소
            likeRepository.delete(existingLike.get());
            return false;
        } else {
            // 좋아요 추가
            Like like = new Like();
            like.setUser(user);
            like.setPost(post);
            likeRepository.save(like);
            return true;
        }
    }

    @Transactional(readOnly = true)
    public boolean isLiked(User user, Long postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("게시물을 찾을 수 없습니다"));

        return likeRepository.existsByUserAndPost(user, post);
    }

    @Transactional(readOnly = true)
    public Long getLikeCount(Long postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("게시물을 찾을 수 없습니다"));

        return likeRepository.countByPost(post);
    }
}