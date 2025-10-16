import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import useFollowStore from "../store/followStore";
import useUserStore from "../store/userStore";
import useAuthStore from "../store/authStore";
import usePostStore from "../store/postStore";
import ProfileHeader from "../components/profile/ProfileHeader";
import ProfileInfo from "../components/profile/ProfileInfo";
import ProfileStats from "../components/profile/ProfileStats";
import PostList from "../components/post/PostList";
import EditProfileModal from "../components/profile/EditProfileModal";
import Loading from "../components/common/Loading"; 

const Profile = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  
  const { followStatus, getFollowStatus, toggleFollow } = useFollowStore();
  const { userProfile, getUserProfile } = useUserStore();
  const { user: currentUser, setAuth } = useAuthStore();
  const { 
        userPosts, 
        userPostCount, 
        getUserPosts, 
        getUserPostCount,
        page,          
        loading,      
        hasMore,      
        incrementPage,
        resetProfileState
      } = usePostStore();

  const [uploading, setUploading] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const isOwnProfile = currentUser?.id === userProfile?.id;

  const observerTarget = useRef(null);
  const observerRef = useRef(null);

  const handleStatsClick = (type) => {
    if (!userProfile) return;
    navigate(`/${userProfile.username}/follow/${type}`);
  };

  const handleFollow = async () => {
    if (!userProfile) return;
    try {
      await toggleFollow(userProfile.id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleProfileImageApply = async (newProfileImageUrl) => {
    try {
      const updatedUser = {
        ...currentUser, 
        profileImageUrl: newProfileImageUrl, 
      };

      setAuth({
        user: updatedUser,
        isAuthenticated: true,
        loading: false,
        error: null,
      });

      localStorage.setItem("user", JSON.stringify(updatedUser));

      await getUserProfile(username);

    } catch (err) {
      alert("프로필 이미지 변경 후 동기화에 실패했습니다. 페이지를 새로고침 해주세요.");
    } finally {
      setUploading(false);
    }
  };

  const handleObserver = useCallback((entries) => {
    const target = entries[0];
    if (target.isIntersecting && !loading && hasMore) {
      incrementPage(); 
    }
  }, [loading, hasMore, incrementPage]);

  useEffect(() => {
    const loadUserProfile = async () => {
      if (!username) return;
      try {
        await getUserProfile(username);
      } catch (err) {
        console.error(err);
      }
    };
    loadUserProfile();
  }, [getUserProfile, username]);

  useEffect(() => {
    window.scrollTo(0, 0);
    resetProfileState(); 
    return () => resetProfileState();
  }, [resetProfileState]); 

  useEffect(() => {
    if (!userProfile) return;

    const loadInitialData = async () => {
      try {
        await getFollowStatus(userProfile.id);
        await getUserPostCount(userProfile.id);
        getUserPosts(0, userProfile.id); 
      } catch (err) {
        console.error(err);
      }
    };

    loadInitialData();
  }, [userProfile, getFollowStatus, getUserPostCount, getUserPosts]);

  useEffect(() => {
    if (userProfile && page > 0 && userPosts.length > 0) { 
      getUserPosts(page, userProfile.id);
    }
  }, [page, userProfile, getUserPosts]);

  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver(handleObserver, { threshold: 1.0 }); 

    if (observerTarget.current) observerRef.current.observe(observerTarget.current);

    return () => observerRef.current?.disconnect();
  }, [handleObserver]);

  return (
    <div className="bg-gray-50">
      <div className="bg-white min-h-screen max-w-2xl mx-auto flex flex-col">
        <ProfileHeader username={userProfile?.username} />

        <ProfileInfo
          userProfile={userProfile}
          isOwnProfile={isOwnProfile}
          uploading={uploading}
          onEditProfile={() => setShowEditModal(true)}
          onFollow={handleFollow}
          onImageChange={handleProfileImageApply}
          followStatus={followStatus}
        />

        <ProfileStats
          postCount={userPostCount}
          followersCount={followStatus?.followersCount}
          followingCount={followStatus?.followingCount}
          onStatsClick={handleStatsClick}
        />

        <div className="border-t-2 border-gray-300 p-4 grow flex flex-col justify-center">
          {userPostCount === 0 ? (
            <div className="flex justify-center">아직 게시물이 없습니다.</div>
          ) : (
            <div className="grow">
              <PostList posts={userPosts} />
              {hasMore && !loading && (
                <div ref={observerTarget} className="text-center py-4">
                  <Loading />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showEditModal && (
        <EditProfileModal
          onClose={() => {
            setShowEditModal(false);
            getUserProfile(username);
          }}
          currentProfile={userProfile}
        />
      )}
    </div>
  );
};

export default Profile;
