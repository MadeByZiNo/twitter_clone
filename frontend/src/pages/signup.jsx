import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { SiNaver } from "react-icons/si";
import useAuthStore from "../store/authStore";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

const Signup = () => {
  const navigate = useNavigate();
  const { register, loading, error } = useAuthStore();

  const [formData, setFormData] = useState({
    email: "",
    fullName: "",
    username: "",
    password: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(formData);
      navigate("/");
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSocialLogin = (provider) => {
    window.location.href = `${
      import.meta.env.VITE_API_URL
    }/oauth2/authorization/${provider}`;
  };

  const isFormValid =
    formData.email &&
    formData.fullName &&
    formData.username &&
    formData.password;

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl px-12 py-14">
          <h1 className="text-center mb-6">
            <span className="text-5xl text-brand">트위터</span>
          </h1>

          <p className="text-center text-gray-600 font-medium mb-10">
            전 세계 사람들과 소통하고 대화에 참여하세요.
          </p>

          <div className="form-group mb-8">
            <Button
              variant="secondary"
              icon={<FcGoogle className="w-6 h-6" />}
              onClick={() => handleSocialLogin("google")}
            >
              구글로 가입
            </Button>

            <Button
              variant="secondary"
              icon={<FaGithub className="w-6 h-6" />}
              onClick={() => handleSocialLogin("github")}
            >
              깃허브로 가입
            </Button>

            <Button
              variant="secondary"
              icon={<SiNaver className="w-6 h-6 text-green-500" />}
              onClick={() => handleSocialLogin("naver")}
            >
              네이버로 가입
            </Button>
          </div>

          <div className="flex items-center mb-8">
            <div className="divider"></div>
            <span className="px-4 text-caption font-medium">또는</span>
            <div className="divider"></div>
          </div>

          <form className="form-group" onSubmit={handleSubmit}>
            <Input
              type="email"
              name="email"
              placeholder="이메일"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <Input
              name="fullName"
              placeholder="이름"
              value={formData.fullName}
              onChange={handleChange}
              required
            />

            <Input
              name="username"
              placeholder="사용자 이름"
              value={formData.username}
              onChange={handleChange}
              required
            />

            <Input
              type="password"
              name="password"
              placeholder="비밀번호"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <p className="text-sm text-gray-500 text-center my-6 leading-relaxed">
              다른 사용자가 업로드한 연락처 정보가 트위터에 포함될 수 있습니다.{" "}
              <a href="#" className="btn-primary">
                자세히 보기
              </a>
            </p>

            <p className="text-sm text-gray-500 text-center my-6 leading-relaxed">
              가입함으로써 당사의{" "}
              <a className="text-blue-500 hover:text-blue-600 transition-colors">
                이용 약관
              </a>
              ,{" "}
              <a className="text-blue-500 hover:text-blue-600 transition-colors">
                개인정보 처리방침
              </a>{" "}
              및{" "}
              <a className="text-blue-500 hover:text-blue-600 transition-colors">
                쿠키 정책
              </a>
              에 동의하게 됩니다.
            </p>

            <Button type="submit" disabled={loading || !isFormValid}>
              {loading ? "가입 중..." : "가입"}
            </Button>
          </form>

          {error && <p className="text-error">{error}</p>}
        </div>

        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl px-12 py-8 text-center">
          <p className="text-gray-600">
            이미 계정이 있으신가요?{" "}
            <Link
              to="/login"
              className="bg-gradient-to-r from-blue-600 to-sky-600 bg-clip-text text-transparent font-semibold hover:from-blue-700 hover:to-sky-700 transition-all"
            >
              로그인
            </Link>
          </p>
        </div>

        <div className="text-center mt-8">
          <p className="mb-5 text-white/90 font-medium">앱을 다운로드하세요.</p>
          <div className="flex justify-center space-x-4">
            <img
              src="https://help.twitter.com/content/dam/help-twitter/brand/logo.png"
              alt="Twitter 로고"
              className="h-12 hover:scale-105 transition-transform cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
