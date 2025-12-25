import React, { useEffect, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import useTokenCheck from "../security/useTokenCheck";
import LiveMapBackground from "../Components/LiveMapBackground";
import { toast, ToastContainer, Bounce } from "react-toastify";
import Loader from "../Components/Loader";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoader, setLoader] = useState(false);
  const [isVerify, setVerify] = useState(false); // Показывать ли форму ввода кода
  const [verificationEmail, setVerificationEmail] = useState(""); // Email для верификации
  const [verificationCode, setVerificationCode] = useState(""); // Введённый код
  const [resendTimer, setResendTimer] = useState(0);
  const navigate = useNavigate();


  

  const notify = (text, type = "error") => {
    const toastConfig = {
      position: "top-right",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "light",
      transition: Bounce,
    };

    if (type === "success") {
      toast.success(text, toastConfig);
    } else {
      toast.error(text ? text : "Ошибка", toastConfig);
    }
  };

  const [registerForm, setRegister] = useState({
    email: "",
    name: "",
    password: "",
    phone: ""
  });

  const [loginForm, setLogin] = useState({
    email: "",
    password: ""
  });

  const handleRegisterChange = (e) => {
    setRegister({ ...registerForm, [e.target.name]: e.target.value });
  };

  const handleLoginChange = (e) => {
    setLogin({ ...loginForm, [e.target.name]: e.target.value });
  };

const handleSendCode = async (e) => {
  e.preventDefault();

  if (registerForm.email && registerForm.name && registerForm.password && registerForm.phone) {
    setLoader(true);
    try {
      const req = await axios.post(
        `${import.meta.env.VITE_API}/api/auth/register/send-code`,
        registerForm
      );
      console.log(req.data);
      setVerificationEmail(registerForm.email);
      setVerify(true);
      notify("Код отправлен на ваш email", "success");
      
      setResendTimer(60); // Запускаем таймер на 60 секунд

    } catch (err) {
      const errorMessage = err.response?.data?.error || "Ошибка отправки кода";
      console.log(errorMessage);
      notify(errorMessage);
    } finally {
      setLoader(false);
    }
  } else {
    notify(`Заполните все поля`);
  }
};

// Повторная отправка кода с проверкой таймера
const handleResendCode = async () => {
  if (resendTimer > 0) return; // Нельзя отправлять пока таймер не 0

  setLoader(true);
  try {
    await axios.post(`${import.meta.env.VITE_API}/api/auth/register/resend-code`, {
      email: verificationEmail,
    });
    notify("Новый код отправлен на email", "success");
    setResendTimer(60); // Снова запускаем таймер
  } catch (err) {
    const errorMessage = err.response?.data?.error || "Ошибка повторной отправки";
    notify(errorMessage);
    console.log(err);
  } finally {
    setLoader(false);
  }
};

  // Подтверждение кода
  const handleVerifyCode = async (e) => {
    e.preventDefault();

    if (verificationCode.length !== 6) {
      notify("Код должен содержать 6 цифр");
      return;
    }

    setLoader(true);

    try {
      const req = await axios.post(
        `${import.meta.env.VITE_API}/api/auth/register/verify-code`,
        {
          email: verificationEmail,
          code: verificationCode
        }
      );

      console.log(req.data);
      localStorage.setItem(`token`, req.data.token);
      notify("Регистрация успешна!", "success");
      navigate(`/home`);

    } catch (err) {
      const errorMessage = err.response?.data?.error || "Неверный код";
      console.log(errorMessage);
      notify(errorMessage);
    } finally {
      setLoader(false);
    }
  };


  // Вернуться к форме регистрации
  const handleBackToRegister = () => {
    setVerify(false);
    setVerificationCode("");
  };

  // Обработка входа
  const handleLogin = async (e) => {
    e.preventDefault();

    if (loginForm.email !== "" && loginForm.password !== "") {
      setLoader(true);

      try {
        const req = await axios.post(
          `${import.meta.env.VITE_API}/api/auth/login`,
          loginForm
        );
        
        console.log(req.data);
        localStorage.setItem(`token`, req.data.token);
        navigate(`/home`);

      } catch (err) {
        const errorMessage = err.response?.data?.error || "Ошибка входа";
        console.log(errorMessage);
        notify(errorMessage);
      } finally {
        setLoader(false);
      }

    } else {
      notify(`Заполните все поля`);
    }
  };

  const handleGoogleLogin = async (credentialResponse) => {
    try {
      setLoader(true);
      const res = await axios.post(`${import.meta.env.VITE_API}/api/auth/google`, {
        tokenId: credentialResponse.credential
      });
      
      console.log("Google login success:", res.data);
      localStorage.setItem("token", res.data.token);
      navigate('/home');

    } catch (err) {
      console.error("Google login error:", err.response?.data || err.message);
      notify(err.response?.data?.error || "Ошибка входа через Google");
    } finally {
      setLoader(false);
    }
  };

  useEffect(()=>{
const token = localStorage.getItem(`token`);

  if (token) {
    navigate(`/home`);
    
  }
  },[])

  useEffect(() => {
  let interval;
  if (resendTimer > 0) {
    interval = setInterval(() => {
      setResendTimer(prev => prev - 1);
    }, 1000);
  }
  return () => clearInterval(interval);
}, [resendTimer]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50 relative overflow-hidden">
      <LiveMapBackground />

      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition={Bounce}
      />

      <div className="relative z-10 bg-white rounded-2xl shadow-xl p-10 max-w-md w-full">
        <h1 className="text-3xl font-bold text-green-600 mb-6 text-center">
          {isLogin ? "Вход" : isVerify ? "Подтверждение Email" : "Регистрация"}
        </h1>

        {/* ФОРМА ВХОДА */}
        {isLogin && (
          <form className="flex flex-col gap-4" onSubmit={handleLogin}>
            <input
              type="email"
              name="email"
              value={loginForm.email}
              onChange={handleLoginChange}
              placeholder="Email"
              className="p-3 border rounded-lg border-green-200 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            <input
              type="password"
              name="password"
              value={loginForm.password}
              onChange={handleLoginChange}
              placeholder="Пароль"
              className="p-3 border rounded-lg border-green-200 focus:outline-none focus:ring-2 focus:ring-green-400"
            />

            <button
              type="submit"
              disabled={isLoader}
              className={`mt-4 h-12 bg-green-400 text-white font-semibold rounded-lg
                flex items-center justify-center transition
                ${isLoader ? "opacity-70 cursor-not-allowed" : "hover:bg-green-500"}
              `}
            >
              {isLoader ? <Loader size={18} /> : "Войти"}
            </button>
          </form>
        )}

        {/* ФОРМА РЕГИСТРАЦИИ */}
        {!isLogin && !isVerify && (
          <form className="flex flex-col gap-4" onSubmit={handleSendCode}>
            <input
              type="text"
              name="name"
              value={registerForm.name}
              onChange={handleRegisterChange}
              placeholder="Имя"
              className="p-3 border rounded-lg border-green-200 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            <input
              type="text"
              name="phone"
              value={registerForm.phone}
              onChange={handleRegisterChange}
              placeholder="Телефон"
              className="p-3 border rounded-lg border-green-200 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            <input
              type="email"
              name="email"
              value={registerForm.email}
              onChange={handleRegisterChange}
              placeholder="Email"
              className="p-3 border rounded-lg border-green-200 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            <input
              type="password"
              name="password"
              value={registerForm.password}
              onChange={handleRegisterChange}
              placeholder="Пароль"
              className="p-3 border rounded-lg border-green-200 focus:outline-none focus:ring-2 focus:ring-green-400"
            />

            <button
              type="submit"
              disabled={isLoader}
              className={`mt-4 h-12 bg-green-400 text-white font-semibold rounded-lg
                flex items-center justify-center transition
                ${isLoader ? "opacity-70 cursor-not-allowed" : "hover:bg-green-500"}
              `}
            >
              {isLoader ? <Loader size={18} /> : "Отправить код на email"}
            </button>
          </form>
        )}

        {/* ФОРМА ВВОДА КОДА */}
        {!isLogin && isVerify && (
          <div className="flex flex-col gap-4">
            <div className="bg-green-50 p-4 rounded-lg text-center mb-2">
              <p className="text-sm text-gray-600">Код отправлен на:</p>
              <p className="text-green-600 font-semibold">{verificationEmail}</p>
            </div>

            <form onSubmit={handleVerifyCode} className="flex flex-col gap-4">
              <input
                type="text"
                value={verificationCode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "").slice(0, 6);
                  setVerificationCode(value);
                }}
                placeholder="Введите 6-значный код"
                maxLength={6}
                className="p-3 border rounded-lg border-green-200 focus:outline-none focus:ring-2 focus:ring-green-400 text-center text-2xl tracking-widest font-semibold"
              />

              <button
                type="submit"
                disabled={isLoader || verificationCode.length !== 6}
                className={`h-12 bg-green-400 text-white font-semibold rounded-lg
                  flex items-center justify-center transition
                  ${isLoader || verificationCode.length !== 6 ? "opacity-70 cursor-not-allowed" : "hover:bg-green-500"}
                `}
              >
                {isLoader ? <Loader size={18} /> : "Подтвердить"}
              </button>
            </form>

            <div className="flex flex-col gap-2 mt-2">
             <button
  onClick={handleResendCode}
  disabled={isLoader || resendTimer > 0}
  className="text-green-600 text-sm hover:underline disabled:opacity-50"
>
  {resendTimer > 0 ? `Отправить код повторно через ${resendTimer}с` : "Отправить код повторно"}
</button>

              <button
                onClick={handleBackToRegister}
                disabled={isLoader}
                className="text-gray-600 text-sm hover:underline disabled:opacity-50"
              >
                ← Вернуться к регистрации
              </button>
            </div>
          </div>
        )}

        {/* РАЗДЕЛИТЕЛЬ И GOOGLE LOGIN (только если не форма верификации) */}
        {!isVerify && (
          <>
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-gray-300"></div>
              <span className="text-gray-500 text-sm whitespace-nowrap">или</span>
              <div className="flex-1 h-px bg-gray-300"></div>
            </div>

            <div className="w-full [&>div]:w-full [&_iframe]:w-full mt-3 py-2">
              <GoogleLogin
                onSuccess={handleGoogleLogin}
                onError={() => console.log("Google Login Failed")}
              />
            </div>
          </>
        )}

        {/* ПЕРЕКЛЮЧЕНИЕ МЕЖДУ ВХОДОМ И РЕГИСТРАЦИЕЙ (не показывать на форме верификации) */}
        {!isVerify && (
          <p className="mt-4 text-center text-gray-600">
            {isLogin ? "Нет аккаунта?" : "Уже есть аккаунт?"}{" "}
            <span
              className="text-green-600 font-semibold cursor-pointer"
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin ? "Регистрация" : "Вход"}
            </span>
          </p>
        )}
      </div>
    </div>
  );
};

export default AuthPage;