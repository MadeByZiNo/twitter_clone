import { useEffect } from "react";
import useCommentStore from "../../store/commentStore";
import CommentItem from "./CommentItem";

const CommentList = ({ postId, commentCounts, setCommentCount }) => {
  const { fetchComments, comments, error, deleteComment  } = useCommentStore();

  useEffect(() => {
    const getComments = async () => {
      try {
        await fetchComments(postId);
      } catch (err) {
        console.error(err);
      }
    };

    if (!postId) return;

    getComments();
  }, [postId]);

  const handleDeleteSuccess = async (commentId) => {
      try {
          await deleteComment(commentId); 
          setCommentCount(prevCount => prevCount - 1); 
      } catch (err) {
          console.error("Deletion failed after store update:", err);
      }
  }

  return (
    <div className="space-y-3 mt-4">
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} error={error} onDeleteComment={handleDeleteSuccess}  />
      ))}
    </div>
  );
};

export default CommentList;