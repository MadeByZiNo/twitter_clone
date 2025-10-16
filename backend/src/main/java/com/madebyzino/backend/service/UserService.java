package com.madebyzino.backend.service;


import com.madebyzino.backend.dto.ImageRequest;
import com.madebyzino.backend.dto.UserResponse;
import com.madebyzino.backend.dto.UserUpdateRequest;
import com.madebyzino.backend.entity.User;
import com.madebyzino.backend.exception.ResourceNotFoundException;
import com.madebyzino.backend.exception.UserAlreadyExistsException;
import com.madebyzino.backend.repository.FollowRepository;
import com.madebyzino.backend.repository.UserRepository;
import com.madebyzino.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final FollowRepository followRepository;
    private final JwtService jwtService;

    @Transactional(readOnly = true)
    public UserResponse getUserProfile(User currentUser, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("유저를 찾을 수 없습니다: " + username));
        return mapToUserResponse(currentUser, user);
    }

    @Transactional
    public UserResponse updateProfile(User currentUser, UserUpdateRequest request) {

        boolean usernameChanged = !currentUser.getUsername().equals(request.getUsername());

        if (usernameChanged) {
            if (userRepository.existsByUsername(request.getUsername())) {
                throw new UserAlreadyExistsException("유저 이름이 이미 존재합니다. " + request.getUsername());
            }
            currentUser.setUsername(request.getUsername());
        }

        currentUser.setFullName(request.getFullName());
        currentUser.setBio(request.getBio());

        User updatedUser = userRepository.save(currentUser);

        UserResponse response = mapToUserResponse(updatedUser, updatedUser);

        if (usernameChanged) {
            String newAccessToken = jwtService.generateToken(updatedUser);
            String newRefreshToken = jwtService.generateRefreshToken(updatedUser);
            response.setAccessToken(newAccessToken);
            response.setRefreshToken(newRefreshToken);
        }

        return response;
    }


    @Transactional
    public UserResponse updateProfileImage(User currentUser, ImageRequest request) {

        if(request.getUrls().isEmpty()) {throw new ResourceNotFoundException("이미지를 찾을 수 없습니다.");}

        String url = request.getUrls().get(0);

        currentUser.setProfileImageUrl(url);

        User updatedUser = userRepository.save(currentUser);
        UserResponse response = mapToUserResponse(updatedUser, updatedUser);

        return response;
    }


    private UserResponse mapToUserResponse(User currentUser, User user) {
        boolean isFollowing = false;
        if(!currentUser.getId().equals(user.getId())) {
            isFollowing = followRepository.existsByFollowerAndFollowing(currentUser, user);
        }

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