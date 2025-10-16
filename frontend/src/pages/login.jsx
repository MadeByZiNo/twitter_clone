import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { SiNaver } from "react-icons/si";
import useAuthStore from "../store/authStore";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

const Login = () => {
  const navigate = useNavigate();
  const { login, loading, error } = useAuthStore();

  const [formData, setFormData] = useState({
    emailOrUsername: "",
    password: "",
  });

  const isEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const loginData = isEmail(formData.emailOrUsername)
        ? { email: formData.emailOrUsername, password: formData.password }
        : { username: formData.emailOrUsername, password: formData.password };

      await login(loginData);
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

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl px-12 py-14">
          <h1 className="text-center mb-6">
            <span className="text-5xl text-brand">
              트위터
            </span>
          </h1>

          <form className="form-group" onSubmit={handleSubmit}>
            <Input
              type="text"
              name="emailOrUsername"
              placeholder="이메일 또는 사용자 이름"
              value={formData.emailOrUsername}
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

            <Button
              className="mt-4"
              type="submit"
              disabled={
                loading || !formData.emailOrUsername || !formData.password
              }
            >
              {loading ? "로그인 중..." : "로그인"}
            </Button>
          </form>

          {error && <p className="text-error">{error}</p>}

          <div className="flex items-center my-8">
            <div className="divider"></div>
            <span className="px-4 text-caption font-medium">또는</span>
            <div className="divider"></div>
          </div>

          <div className="form-group mb-8">
            <Button
              variant="secondary"
              icon={<FcGoogle className="w-6 h-6" />}
              onClick={() => handleSocialLogin("google")}
            >
              구글로 로그인
            </Button>

            <Button
              variant="secondary"
              icon={<FaGithub className="w-6 h-6" />}
              onClick={() => handleSocialLogin("github")}
            >
              깃허브로 로그인
            </Button>

            <Button
              variant="secondary"
              icon={<SiNaver className="w-6 h-6 text-green-500" />}
              onClick={() => handleSocialLogin("naver")}
            >
              네이버로 로그인
            </Button>
          </div>

          <Link
            to="/forgot-password"
            className="block text-center text-base text-gray-600 hover:text-blue-500 transition-colors mt-8"
          >
            비밀번호를 잊으셨나요?
          </Link>
        </div>

        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl px-12 py-8 text-center">
          <p className="text-gray-600">
            계정이 없으신가요?{" "}
            <Link
              to="/signup"
              className="bg-gradient-to-r from-blue-600 to-sky-600 bg-clip-text text-transparent font-semibold hover:from-blue-700 hover:to-sky-700 transition-all"
            >
              회원가입
            </Link>
          </p>
        </div>

        <div className="text-center mt-8">
          <p className="mb-5 text-white/90 font-medium">앱을 다운로드하세요.</p>
          <div className="flex justify-center space-x-4">
            <img
              src="https://help.twitter.com/content/dam/help-twitter/brand/logo.png"
              alt="Twitter 로고"
              className="social-btn"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
