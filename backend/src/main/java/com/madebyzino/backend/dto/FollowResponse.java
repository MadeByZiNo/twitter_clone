package com.madebyzino.backend.dto;


import lombok.*;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class FollowResponse {
    private boolean isFollowing;
    private long followersCount;
    private long followingCount;

}