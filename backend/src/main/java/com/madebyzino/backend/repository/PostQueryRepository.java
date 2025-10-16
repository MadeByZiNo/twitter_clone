package com.madebyzino.backend.repository;

import com.madebyzino.backend.entity.*;
import com.querydsl.core.BooleanBuilder;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.jpa.JPAExpressions;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
@RequiredArgsConstructor
public class PostQueryRepository {

    private final JPAQueryFactory queryFactory;

    private final QPost post = QPost.post;
    private final QFollow follow = QFollow.follow;

    public Page<Post> findFeedPostsForCurrentUser(User currentUser, Pageable pageable) {

        BooleanExpression visibilityCondition = createFeedVisibilityCondition(currentUser.getId());

        List<Post> content = queryFactory
                .selectFrom(post)
                .where(visibilityCondition)
                .join(post.author).fetchJoin()
                .orderBy(post.createdAt.desc())
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .fetch();

        Long total = queryFactory
                .select(post.count())
                .from(post)
                .where(visibilityCondition)
                .fetchOne();

        return new PageImpl<>(content, pageable, total != null ? total : 0);
    }

    private BooleanExpression createFeedVisibilityCondition(Long currentUserId) {

        BooleanExpression isPublic = post.scope.eq(PostScope.PUBLIC);
        BooleanExpression isOwnPost = post.author.id.eq(currentUserId);

        //  scope가 FOLLOWERS 이면서, 현재 유저가 작성자를 팔로우하는 경우
        BooleanExpression isFollowingSubquery =
                JPAExpressions.selectOne()
                        .from(follow)
                        .where(follow.follower.id.eq(currentUserId)
                                .and(follow.following.id.eq(post.author.id)))
                        .exists();

        BooleanExpression isFollowersAndFollowing = post.scope.eq(PostScope.FOLLOWERS)
                .and(isFollowingSubquery);

        return isPublic
                .or(isOwnPost)
                .or(isFollowersAndFollowing);
    }

    public Page<Post> findUserPostsWithVisibility(Long authorId, User currentUser, Pageable pageable) {


        // 권한에 따른 동적 필터링 조건 추가
        BooleanExpression visibilityCondition = createVisibilityCondition(post, authorId, currentUser);

        BooleanBuilder builder = new BooleanBuilder(post.author.id.eq(authorId));
        builder.and(visibilityCondition);

        // 쿼리 실행
        List<Post> content = queryFactory
                .selectFrom(post)
                .where(builder)
                .join(post.author).fetchJoin()
                .orderBy(post.createdAt.desc())
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .fetch();

        Long total = queryFactory
                .select(post.count())
                .from(post)
                .where(builder)
                .fetchOne();

        return new PageImpl<>(content, pageable, total != null ? total : 0);
    }


    private BooleanExpression createVisibilityCondition(QPost post, Long authorId, User currentUser) {

        // 내가 게시글 작성자인 경우: 모든 scope 허용
        if (currentUser.getId().equals(authorId)) {
            return post.isNotNull();
        }

        // 다른 유저의 게시글을 조회하는 경우

        // 2-1. PUBLIC은 무조건 허용
        BooleanExpression condition = post.scope.eq(PostScope.PUBLIC);

        // 2-2. 팔로우 여부 확인 및 FOLLOWERS 글 포함 여부 결정
        QFollow follow = QFollow.follow;

        BooleanExpression isFollowingSubquery =
                JPAExpressions.selectOne()
                        .from(follow)
                        .where(follow.follower.id.eq(currentUser.getId())
                                .and(follow.following.id.eq(authorId)))
                        .exists();

        BooleanExpression followersCondition = post.scope.eq(PostScope.FOLLOWERS)
                .and(isFollowingSubquery);

        return condition.or(followersCondition);
    }
}

