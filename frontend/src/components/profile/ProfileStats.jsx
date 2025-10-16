const ProfileStats = ({ 
    postCount, 
    followersCount, 
    followingCount, 
    onStatsClick 
}) => {
    return (
        <div className="flex justify-around py-4 border-b border-gray-200">
            <div className="flex flex-col items-center">
                <span className="font-bold text-lg">{postCount}</span>
                <span className="text-sm text-gray-500">게시물</span>
            </div>
            <div 
                className="flex flex-col items-center cursor-pointer hover:bg-gray-100 p-2 rounded-lg transition-colors"
                onClick={() => onStatsClick('followers')}
            >
                <span className="font-bold text-lg">{followersCount}</span>
                <span className="text-sm text-gray-500">팔로워</span>
            </div>
            <div 
                className="flex flex-col items-center cursor-pointer hover:bg-gray-100 p-2 rounded-lg transition-colors"
                onClick={() => onStatsClick('following')}
            >
                <span className="font-bold text-lg">{followingCount}</span>
                <span className="text-sm text-gray-500">팔로잉</span>
            </div>
        </div>
    );
};

export default ProfileStats;