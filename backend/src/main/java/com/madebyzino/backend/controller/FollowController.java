package com.madebyzino.backend.controller;

import com.madebyzino.backend.dto.FollowResponse;
import com.madebyzino.backend.dto.UserResponse;
import com.madebyzino.backend.entity.User;
import com.madebyzino.backend.security.CurrentUser;
import com.madebyzino.backend.service.FollowService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class FollowController {

    private final FollowService followService;

    @GetMapping("/{username}/followers")
    public ResponseEntity<Page<UserResponse>> getFollowers(
            @CurrentUser User currentUser,
            @PathVariable String username,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        Page<UserResponse> followers = followService.getFollowers(currentUser, username, pageable);
        return ResponseEntity.ok(followers);
    }

    @GetMapping("/{username}/following")
    public ResponseEntity<Page<UserResponse>> getFollowing(
            @CurrentUser User currentUser,
            @PathVariable String username,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        Page<UserResponse> following = followService.getFollowing(currentUser, username, pageable);
        return ResponseEntity.ok(following);
    }

    @PostMapping("/{userId}/follow")
    public ResponseEntity<FollowResponse> toggleFollow(
            @CurrentUser User user,
            @PathVariable Long userId
    ) {
        FollowResponse response = followService.toggleFollow(user, userId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{userId}/follow-status")
    public ResponseEntity<FollowResponse> getFollowStatus(
            @CurrentUser User user,
            @PathVariable Long userId
    ) {
        FollowResponse response = followService.getFollowStatus(user, userId);
        return ResponseEntity.ok(response);
    }

}
