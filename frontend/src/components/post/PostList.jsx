import PostCard from "./PostCard";

const PostList = ({ posts }) => {
  if (!posts || posts.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>아직 트윗이 없습니다. 첫 번째 트윗을 작성해 보세요!</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-200">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
};

export default PostList;