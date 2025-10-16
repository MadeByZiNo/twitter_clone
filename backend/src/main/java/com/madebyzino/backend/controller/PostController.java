package com.madebyzino.backend.controller;

import com.madebyzino.backend.dto.PostListResponse;
import com.madebyzino.backend.dto.PostRequest;
import com.madebyzino.backend.dto.PostResponse;
import com.madebyzino.backend.entity.Post;
import com.madebyzino.backend.entity.User;
import com.madebyzino.backend.security.CurrentUser;
import com.madebyzino.backend.service.LikeService;
import com.madebyzino.backend.service.PostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {
    private final PostService postService;
    private final LikeService likeService;

    private static final int EXPIRATION_MINUTES = 60;

    @PostMapping
    public ResponseEntity<PostResponse> createPost(
            @CurrentUser User user,
            @Valid @RequestBody PostRequest request) {
        PostResponse response = postService.createPost(request, user);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<PostListResponse> getAllPosts(
            @CurrentUser User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<PostResponse> postPage = postService.getPosts(pageable, user);
        System.out.println(postPage.isLast());
        return ResponseEntity.ok(PostListResponse.from(postPage));
    }


    @GetMapping("/user/{userId}")
    public ResponseEntity<PostListResponse> getUserPosts(
            @CurrentUser User user,
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<PostResponse> postPage = postService.getUserPosts(user, userId, pageable);
        return ResponseEntity.ok(PostListResponse.from(postPage));
    }

    @GetMapping("/user/{userId}/count")
    public ResponseEntity<Map<String, Long>> getUserPostCount(@PathVariable Long userId) {
        long count = postService.getUserPostCount(userId);
        return ResponseEntity.ok(Map.of("count", count));
    }


    @PutMapping("/{postId}")
    public ResponseEntity<PostResponse> updatePost(
            @CurrentUser User user,
            @PathVariable Long postId,
            @Valid @RequestBody PostRequest request
    ) {
        PostResponse response = postService.updatePost(user, postId, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{postId}")
    public ResponseEntity<Void> deletePost(@CurrentUser User user, @PathVariable Long postId) {
        postService.deletePost(user, postId);
        return ResponseEntity.noContent().build();
    }


    @PostMapping("/{postId}/like")
    public ResponseEntity<?> toggleLike(@CurrentUser User user, @PathVariable Long postId) {
        boolean isLiked = likeService.toggleLike(user, postId);
        Long likeCount = likeService.getLikeCount(postId);

        return ResponseEntity.ok().body(Map.of(
                "isLiked", isLiked,
                "likeCount", likeCount
        ));
    }
}