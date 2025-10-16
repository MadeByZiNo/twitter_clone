import { useEffect, useState } from "react";
import { FiX } from "react-icons/fi";
import Button from "../ui/Button";
import Input from "../ui/Input";
import userService from "../../services/user";
import useAuthStore from "../../store/authStore";
import { useNavigate } from "react-router-dom";

const EditProfileModal = ({ onClose, currentProfile }) => {
  const { user, setAuth } = useAuthStore();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    fullName: "",
    bio: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate(); 

  useEffect(() => {
    if (currentProfile) {
      setFormData({
        username: currentProfile.username || "",
        email: currentProfile.email || "",
        fullName: currentProfile.fullName || "",
        bio: currentProfile.bio || "",
      });
    }
  }, [currentProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.username.trim()) {
      setError("사용자 이름은 필수입니다.");
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(formData.username)) {
      setError("사용자 이름은 3~20자이며 문자, 숫자, 밑줄(_)만 포함할 수 있습니다.");
      return;
    }
    if (formData.fullName.length > 100) {
      setError("이름은 100자를 초과할 수 없습니다.");
      return;
    }
    if (formData.bio.length > 160) {
      setError("소개는 160자를 초과할 수 없습니다.");
      return;
    }

    const hasUsernameChanged = formData.username !== user.username;

    try {
      setLoading(true);
      const updatedProfile = await userService.updateProfile(formData);

      const updatedUser = {
        ...user,
        username: updatedProfile.username,
        email: updatedProfile.email,
        fullName: updatedProfile.fullName,
        bio: updatedProfile.bio,
      };

      setAuth({
        user: updatedUser,
        isAuthenticated: true,
        loading: false,
        error: null,
      });
 
      localStorage.setItem("user", JSON.stringify(updatedUser));

      onClose();

      const newProfilePath = `/profile/${updatedUser.username}`;

      if (hasUsernameChanged) {

        setTimeout(() => {
            navigate(newProfilePath);
        }, 200); 
      }

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "프로필 업데이트에 실패했습니다. (콘솔에서 오류 확인)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-xl font-bold">프로필 수정</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <FiX size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 form-group space-y-4">
          {error && <div className="input-error text-red-500 mb-4 p-2 border border-red-500 rounded-md bg-red-50">{error}</div>}

          <div>
            <label className="text-label block mb-1 font-medium">
              사용자 이름
            </label>
            <Input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="사용자 이름을 입력하세요"
              maxLength={20}
            />
            <p className="text-small-caption text-gray-500 text-sm mt-1">
              {formData.username.length}/20자. 문자, 숫자, '_'만 가능합니다.
            </p>
          </div>

          <div>
            <label className="text-label block mb-1 font-medium text-gray-700">
              이메일
            </label>
            <Input
              type="email"
              name="email"
              value={formData.email}
              readOnly
              disabled
              placeholder="귀하의 이메일"
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed focus:outline-none"
            />
          </div>
          
          <div>
            <label className="text-label block mb-1 font-medium">
              이름
            </label>
            <Input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="전체 이름을 입력하세요"
              maxLength={100}
            />
            <p className="text-small-caption text-gray-500 text-sm mt-1">
              {formData.fullName.length}/100자
            </p>
          </div>

          <div>
            <label className="text-label block mb-1 font-medium">
              소개 (Bio)
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="자기소개를 입력하세요"
              maxLength={160}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <p className="text-small-caption text-gray-500 text-sm mt-1">
              {formData.bio.length}/160자
            </p>
          </div>

          <div className="flex space-x-2 pt-2">
            <Button
              type="button"
              onClick={onClose}
              variant="secondary"
              className="flex-1"
            >
              취소
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "저장 중..." : "저장"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;