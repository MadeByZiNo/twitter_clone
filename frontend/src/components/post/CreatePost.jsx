import { FiX } from "react-icons/fi";
import Avatar from "../common/Avatar";
import usePostStore from "../../store/postStore";
import { useState } from "react";
import useAuthStore from "../../store/authStore";
import {  FiGlobe, FiUsers, FiLock, FiPlus  } from "react-icons/fi";
import ImageUploadModal from "../upload/image-upload"; 
import ImagePreview from "./ImagePreview";

const CreatePost = ({ post, onClose }) => {

  const SCOPE_OPTIONS = [
    { value: "PUBLIC", label: "전체 공개", Icon: FiGlobe, description: "모든 사용자가 볼 수 있습니다." },
    { value: "FOLLOWERS", label: "팔로워 공개", Icon: FiUsers, description: "팔로워만 볼 수 있습니다." },
    { value: "PRIVATE", label: "비공개", Icon: FiLock, description: "나만 볼 수 있습니다." },
  ];

  const { createPost, updatePost, loading, error } = usePostStore();
  const { user } = useAuthStore();

  const [content, setContent] = useState(post ? post.content : "");
  const [postScope, setPostScope] = useState(post ? post.scope : "PUBLIC");

  const [showImageModal, setShowImageModal] = useState(false); 
  const [postImageUrls, setPostImageUrls] = useState(post?.imageUrls || []); 

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim()) {
      return;
    }

    if (content.length > 280) {
      return;
    }

    try {
      const postData = {
        content: content.trim(),
        scope: postScope, 
        imageUrls: postImageUrls,
      };
      
      if (post) {
        await updatePost(post.id, postData);
      } else {
        await createPost(postData);
      }

      setContent("");
      setPostImageUrls([]); 
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  const handleImageUploadSuccess = (urls) => {
    console.log("Uploaded image URLs:", urls);
    setPostImageUrls(prevUrls => {
      const mergedUrls = [...prevUrls, ...urls];
      return mergedUrls;
    }); 

    setShowImageModal(false);
  };

  const handleRemoveAllImages = () => {
    setPostImageUrls([]);
  };
  
  const handleRemoveOneImage = (indexToRemove) => {
    setPostImageUrls(prevUrls => 
      prevUrls.filter((_, index) => index !== indexToRemove)
    );
  };

  const isContentValid = content.trim().length > 0 && content.length <= 280;
  const isModified = post 
    ? (content !== post.content || postScope !== post.scope)
    : true;
  const isSubmittable = isContentValid && isModified;

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 max-w-2xl w-full mx-auto">

      {showImageModal && (
        <ImageUploadModal
          type="post" 
          onUploadSuccess={handleImageUploadSuccess}
          onClose={() => setShowImageModal(false)}
        />
      )}

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">
          {post ? "트윗 수정하기" : "무슨 일이 일어나고 있나요?"}
        </h2>
        <button className="text-gray-500 hover:text-gray-700" onClick={onClose}>
          <FiX size={24} />
        </button>
      </div>

    
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="flex items-start space-x-3">
          <Avatar user={user} size="medium" />
          <div className="flex-1">
            <textarea
              className="w-full px-3 py-2 text-xl placeholder-gray-500 border-none resize-none focus:outline-none"
              placeholder="무슨 일이 일어나고 있나요?"
              rows="3"
              maxLength={280}
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            <div className="text-right text-sm text-gray-500 mt-1">
              <span className={content.length > 280 ? "text-red-500" : ""}>
                {content.length}/280자
              </span>
            </div>
          </div>
        </div>

        {postImageUrls.length > 0 && (
          <ImagePreview 
            urls={postImageUrls} 
            onRemoveAll={handleRemoveAllImages}
            onRemoveOne={handleRemoveOneImage}
          />
        )}

        <div className="">
          <button
            type="button"
            onClick={() => setShowImageModal(true)} 
            className={`
              flex items-center space-x-1 p-2 rounded-full text-sm font-semibold transition-colors 
              bg-blue-100 text-gray-500 hover:bg-gray-100
            `}
          >
            <FiPlus size={18} />
            <span className="hidden sm:inline">{"사진 첨부"}</span>
          </button>
        </div>

        {error && <div className="text-red-500 text-sm">{error}</div>}

        <div className="flex justify-between items-center pt-4 border-t border-gray-200">
          <div className="flex space-x-2">
            {SCOPE_OPTIONS.map(({ value, label, Icon, description }) => (
              <button
                key={value}
                type="button"
                onClick={() => setPostScope(value)}
                title={label}
                className={`
                  flex items-center space-x-1 p-2 rounded-full text-sm font-semibold transition-colors
                  ${postScope === value 
                    ? 'bg-blue-100 text-blue-600 border border-blue-300' 
                    : 'text-gray-500 hover:bg-gray-100'
                  }
                `}
              >
                <Icon size={18} />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-bold"
            disabled={loading || !isSubmittable}
          >
            {loading ? "트윗 중..." : "트윗"}
          </button>
        </div>
      </form>
    </div>
  );
};


export default CreatePost;