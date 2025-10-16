import { useState, useRef, useEffect } from "react";
import Avatar from "../common/Avatar";
import { formatDistanceToNow } from "date-fns";
import {  FiTrash, FiMoreVertical } from "react-icons/fi";
import { ko } from "date-fns/locale";


const CommentItem = ({ comment, error, onDeleteComment }) => {
  
    const [showMenu, setShowMenu] = useState(false);
    const menuRef = useRef(null);
  

    const handleDelete = async () => {
      if (window.confirm("이 댓글을 정말로 삭제하시겠습니까?")) {
        try {
            await onDeleteComment(comment.id); 
        } catch (err) {
          alert("댓글 삭제에 실패했습니다. 다시 시도해 주세요.");
        } finally {
          setShowMenu(false);
        }
      }
    };

    useEffect(() => {
      const handleClickOutSide = (event) => {
        if (menuRef.current && !menuRef.current.contains(event.target)) {
          setShowMenu(false);
        }
      };
  
      if (showMenu) {
        document.addEventListener("mousedown", handleClickOutSide);
        return () => {
          document.removeEventListener("mousedown", handleClickOutSide);
        };
      }
    }, [showMenu]);

  return (
    <div className="flex space-x-3 py-2 border-b border-gray-100 last:border-b-0">
      <Avatar user={comment.user} size="small" />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-1">
              <span className="font-bold text-sm">{comment.user.fullName}</span>
              <span className="text-gray-500 text-sm">@{comment.user.username}</span>
              <span className="text-gray-500 text-sm">·</span>
              <span className="text-gray-500 text-sm">
                {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true, locale: ko })}
              </span>
              <div className="ml-auto relative" ref={menuRef}>
                <button
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  onClick={() => setShowMenu(!showMenu)}
                >
                  <FiMoreVertical size={16} />
                </button>
                {showMenu && (
                  <div className="absolute top-full right-0 mt-1 w-24 bg-white shadow-lg z-50 py-0.5 border border-gray-200 rounded-md">
                    <button
                      className="flex items-center space-x-1 px-2 py-1 hover:bg-red-50 text-red-600 w-full text-left transition-colors text-sm"
                      onClick={handleDelete}
                    >
                      <FiTrash size={14} />
                      <span>삭제</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="text-sm break-words">{comment.content}</div>
          </div>
        </div>
        {error && <div className="text-red-500 text-xs mt-1">오류: {error}</div>}
      </div>
    </div>
  );
};

export default CommentItem;