package com.madebyzino.backend.service;

import com.madebyzino.backend.dto.PostRequest;
import com.madebyzino.backend.dto.PostResponse;
import com.madebyzino.backend.entity.Post;
import com.madebyzino.backend.entity.PostScope;
import com.madebyzino.backend.entity.User;
import com.madebyzino.backend.exception.ResourceNotFoundException;
import com.madebyzino.backend.exception.UnauthorizedException;
import com.madebyzino.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class PostService {
    private final PostRepository postRepository;
    private final PostQueryRepository postQueryRepository;
    private final CommentRepository commentRepository;
    private final LikeRepository likeRepository;

    public PostResponse createPost(PostRequest request, User user) {

        Post post = new Post();
        post.setContent(request.getContent());
        post.setAuthor(user);
        post.setScope(PostScope.valueOf(request.getScope()));
        List<String> urls = Arrays.stream(request.getImageUrls())
                .filter(url -> url != null && !url.trim().isEmpty())
                .collect(Collectors.toList());
        post.setImageUrls(urls);
        Post savedPost = postRepository.save(post);
        return PostResponse.from(savedPost);
    }


    @Transactional(readOnly = true)
    public Page<PostResponse> getPosts(Pageable pageable, User user) {
        Page<Post> posts = postQueryRepository.findFeedPostsForCurrentUser(user, pageable);
        return posts.map(post -> {
            PostResponse response = PostResponse.from(post);
            Long likeCount = likeRepository.countByPost(post);
            boolean isLiked = likeRepository.existsByUserAndPost(user, post);
            Long commentCount = commentRepository.countByPostId(post.getId());

            response.setLikeCount(likeCount);
            response.setLiked(isLiked);
            response.setCommentCount(commentCount);

            return response;
        });
    }

    @Transactional(readOnly = true)
    public Page<PostResponse> getUserPosts(User user, Long authorId, Pageable pageable) {
        Page<Post> posts = postQueryRepository.findUserPostsWithVisibility(authorId, user, pageable);
        return posts.map(post -> {
            PostResponse response = PostResponse.from(post);
            Long likeCount = likeRepository.countByPost(post);
            boolean isLiked = likeRepository.existsByUserAndPost(user, post);
            Long commentCount = commentRepository.countByPostId(post.getId());

            response.setLikeCount(likeCount);
            response.setLiked(isLiked);
            response.setCommentCount(commentCount);

            return response;
        });
    }

    @Transactional(readOnly = true)
    public Long getUserPostCount(Long userId) {
        return postRepository.countByUserId(userId);
    }


    public PostResponse updatePost(User user, Long postId, PostRequest request) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("게시물을 찾을 수 없습니다"));

        // 권한 확인
        if (!post.getAuthor().getUsername().equals(user.getUsername())) {
            throw new UnauthorizedException("게시물을 수정할 권한이 없습니다");
        }

        post.setContent(request.getContent());
        post.setScope(PostScope.valueOf(request.getScope()));
        List<String> urls = Arrays.stream(request.getImageUrls())
                .filter(url -> url != null && !url.trim().isEmpty())
                .collect(Collectors.toList());
        post.setImageUrls(urls);
        Post updatedPost = postRepository.save(post);

        return PostResponse.from(updatedPost);
    }

    public void deletePost(User user, Long postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("게시물을 찾을 수 없습니다"));

        if (!post.getAuthor().getUsername().equals(user.getUsername())) {
            throw new UnauthorizedException("게시물을 삭제할 권한이 없습니다");
        }

        postRepository.delete(post);
    }
}