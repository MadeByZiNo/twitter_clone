import { FiX } from "react-icons/fi";

const ImagePreview = ({ urls, onRemoveAll, onRemoveOne }) => {
    
    if (!urls || urls.length === 0) {
        return null;
    }

    return (
        <div className="p-3 border border-gray-200 rounded-lg bg-gray-50 space-y-3">
            
            <div className={`grid gap-2 ${urls.length === 1 ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'} max-h-60 overflow-y-auto`}>
                {urls.map((url, index) => (
                    <div key={url} className="relative aspect-[4/3] overflow-hidden rounded-md shadow-sm">
                        
                        <img 
                            src={url} 
                            alt={`게시글 이미지 ${index + 1}`} 
                            className="w-full h-full object-cover"
                        />
                        
                        <button 
                            onClick={() => onRemoveOne(index)}
                            className="absolute top-1 right-1 bg-red-600 bg-opacity-80 text-white rounded-full p-1 hover:bg-red-800 transition-colors shadow-lg"
                            title="개별 이미지 제거"
                        >
                            <FiX size={14} />
                        </button>
                    </div>
                ))}
            </div>

            
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <div className="text-sm text-gray-600 font-medium">
                    총 {urls.length}개의 이미지가 첨부되었습니다.
                </div>
                <button 
                    onClick={onRemoveAll} 
                    className="text-sm text-red-500 hover:text-red-700 font-semibold transition-colors"
                >
                    모든 이미지 제거
                </button>
            </div>
        </div>
    );
};

export default ImagePreview;