package com.madebyzino.backend.service;


import com.madebyzino.backend.dto.CommentRequest;
import com.madebyzino.backend.dto.CommentResponse;
import com.madebyzino.backend.entity.Comment;
import com.madebyzino.backend.entity.Post;
import com.madebyzino.backend.entity.User;
import com.madebyzino.backend.exception.ResourceNotFoundException;
import com.madebyzino.backend.exception.UnauthorizedException;
import com.madebyzino.backend.repository.CommentRepository;
import com.madebyzino.backend.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class CommentService {

    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final AuthenticationService authenticationService;

    public CommentResponse createComment(User user, Long postId, CommentRequest request) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("게시글을 찾을 수 없습니다."));

        Comment comment = Comment.builder()
                .content(request.getContent())
                .post(post)
                .user(user)
                .build();

        comment = commentRepository.save(comment);
        return CommentResponse.from(comment);
    }

    @Transactional(readOnly = true)
    public Page<CommentResponse> getComments(Long postId, Pageable pageable) {
        postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("게시글을 찾을 수 없습니다."));

        Page<Comment> comments = commentRepository.findByPostId(postId, pageable);
        return comments.map(CommentResponse::from);
    }

    public void deleteComment(User user, Long commentId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("댓글을 찾을 수 없습니다"));

        // 권한 확인
        if (!comment.getUser().getUsername().equals(user.getUsername())) {
            throw new UnauthorizedException("댓글을을 삭제할 권한이 없습니다");
        }

        commentRepository.delete(comment);
    }
}