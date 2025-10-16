package com.madebyzino.backend.repository;

import com.madebyzino.backend.entity.Follow;
import com.madebyzino.backend.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FollowRepository extends JpaRepository<Follow, Long> {

    @Query("SELECT f.follower FROM Follow f WHERE f.following = :user")
    Page<User> findFollowersByUser(@Param("user") User user, Pageable pageable);

    @Query("SELECT f.following FROM Follow f WHERE f.follower = :user")
    Page<User> findFollowingByUser(@Param("user") User user, Pageable pageable);

    boolean existsByFollowerAndFollowing(User user,User targetUser);
    void deleteByFollowerAndFollowing(User user,User targetUser);


    // 내가 팔로우 하는 사람 수 (Following)
    Long countByFollower(User targetUser);

    // 나를 팔로우 하는 사람 수 (Follow)
    Long countByFollowing(User targetUser);
}
