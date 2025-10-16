package com.madebyzino.backend.service;

import com.madebyzino.backend.dto.FollowResponse;
import com.madebyzino.backend.dto.UserResponse;
import com.madebyzino.backend.entity.Follow;
import com.madebyzino.backend.entity.User;
import com.madebyzino.backend.exception.BadRequestException;
import com.madebyzino.backend.exception.ResourceNotFoundException;
import com.madebyzino.backend.repository.FollowRepository;
import com.madebyzino.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class FollowService {
    private final FollowRepository followRepository;
    private final UserRepository userRepository;

    public FollowResponse toggleFollow(User user, Long userId) {

        User targetUser = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("대상 사용자를 찾을 수 없습니다"));

        // 자기 자신 팔로우 방지
        if (user.getId().equals(targetUser.getId())) {
            throw new BadRequestException("자기 자신을 팔로우할 수 없습니다");
        }

        // 이미 팔로우했는지 확인
        boolean isFollowing  = followRepository.existsByFollowerAndFollowing(user, targetUser);

        if (isFollowing) {
            followRepository.deleteByFollowerAndFollowing(user, targetUser);
            isFollowing = false;
        } else {
            Follow follow = Follow.builder()
                    .follower(user)
                    .following(targetUser)
                    .build();
            followRepository.save(follow);
            isFollowing = true;
        }

        Long followersCount = followRepository.countByFollowing(targetUser);
        Long followingCount = followRepository.countByFollower(targetUser);

        return FollowResponse.builder()
                .isFollowing(isFollowing)
                .followersCount(followersCount)
                .followingCount(followingCount)
                .build();
    }


    @Transactional(readOnly = true)
    public FollowResponse getFollowStatus(User user, Long userId) {
        User targetUser = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        boolean isFollowing = false;
        if(!user.getId().equals(targetUser.getId())) {
            isFollowing = followRepository.existsByFollowerAndFollowing(user, targetUser);
        }

        Long followersCount = followRepository.countByFollowing(targetUser);
        Long followingCount = followRepository.countByFollower(targetUser);

        return FollowResponse.builder()
                .isFollowing(isFollowing)
                .followersCount(followersCount)
                .followingCount(followingCount)
                .build();
    }

    @Transactional(readOnly = true)
    public Page<UserResponse> getFollowers(User currentUser, String username, Pageable pageable) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("유저를 찾을 수 없습니다."));

        Page<User> followers = followRepository.findFollowersByUser(user, pageable);

        return followers.map(follower -> {
            boolean isFollowing = followRepository.existsByFollowerAndFollowing(currentUser, follower);
            return mapToUserResponse(follower, isFollowing);
        });
    }

    @Transactional(readOnly = true)
    public Page<UserResponse> getFollowing(User currentUser, String username, Pageable pageable) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("유저를 찾을 수 없습니다."));

        Page<User> following = followRepository.findFollowingByUser(user, pageable);

        return following.map(followedUser -> {
            boolean isFollowing = followRepository.existsByFollowerAndFollowing(currentUser, followedUser);
            return mapToUserResponse(followedUser, isFollowing);
        });
    }

    private UserResponse mapToUserResponse(User user, boolean isFollowing) {
        Long followersCount = followRepository.countByFollowing(user);
        Long followingCount = followRepository.countByFollower(user);

        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .profileImageUrl(user.getProfileImageUrl())
                .bio(user.getBio())
                .followersCount(followersCount)
                .followingCount(followingCount)
                .isFollowing(isFollowing)
                .build();
    }
}