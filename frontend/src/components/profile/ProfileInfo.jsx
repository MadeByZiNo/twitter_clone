import { useState } from "react";
import { FiCamera } from "react-icons/fi";
import Avatar from "../common/Avatar";
import ImageUploadModal from "../upload/image-upload"; 
import userService from "../../services/user";

const ProfileInfo = ({
  userProfile,
  isOwnProfile,
  uploading,
  onEditProfile,
  onFollow,
  onImageChange,
  followStatus,
}) => {

  const [showUploadModal, setShowUploadModal] = useState(false);

  const handleProfileImageClick = () => {
    if (isOwnProfile) {
      setShowUploadModal(true);
    }
  };

  const handleImageUploadSuccess = async (urls) => {
    const newImageUrl = urls[0];
    
    if (onImageChange) {
      await userService.updateProfileImage(urls);
      onImageChange(newImageUrl);
      console.log("Profile image uploaded successfully. New URL:", newImageUrl);
    }
    setShowUploadModal(false);
  };


  return (
    <div className="p-4 border-divider">
      {isOwnProfile && showUploadModal && (
        <ImageUploadModal
          type="profile" 
          onUploadSuccess={handleImageUploadSuccess}
          onClose={() => setShowUploadModal(false)}
        />
      )}
      <div className="flex items-start space-x-4">
        <div className="relative">
          <Avatar user={userProfile} size="large" />
          {isOwnProfile && (
            <button
              onClick={handleProfileImageClick}
              disabled={uploading}
              className="absolute bottom-0 right-0 btn-primary rounded-full p-2 shadow-lg disabled:opacity-50"
              aria-label="프로필 이미지 업로드"
            >
              <FiCamera size={16} />
            </button>
          )}
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-semibold">{userProfile?.username}</h2>
            {isOwnProfile ? (
              <button
                onClick={onEditProfile}
                className="px-4 py-1 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50"
              >
                프로필 수정
              </button>
            ) : (
              <button
                className={`px-4 py-1 border border-gray-300 rounded-md text-sm font-medium transition-colors duration-200 ${
                  followStatus?.isFollowing
                    ? "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    : "bg-blue-500 text-white hover:bg-blue-600"
                }`}
                onClick={onFollow}
              >
                {followStatus?.isFollowing ? "언팔로우" : "팔로우"}
              </button>
            )}
          </div>

          <p className="font-semibold text-sm">{userProfile?.fullName}</p>
          <p className="text-sm mt-1">{userProfile?.bio}</p>
        </div>
      </div>
    </div>
  );
};

export default ProfileInfo;