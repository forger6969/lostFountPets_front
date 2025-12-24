import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import useTokenCheck from "../security/useTokenCheck";
import LiveMapBackground from "../Components/LiveMapBackground";
import { toast, ToastContainer , Bounce } from "react-toastify";
import Loader from "../Components/Loader";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoader , setLoader] = useState(false)
  const navigate = useNavigate()

const token = localStorage.getItem(`token`)

if (token) {
    navigate(`/home`)
    return
}

const notify = (text)=>{
toast.error(text ? text :"Ошибка", {
position: "top-right",
autoClose: 5000,
hideProgressBar: false,
closeOnClick: false,
pauseOnHover: true,
draggable: true,
progress: undefined,
theme: "light",
transition: Bounce,
});
}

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

  const handleSubmit = async (e) => {
    e.preventDefault();


    try {
        if (isLogin) {


    
   if (loginForm.email !== "" && loginForm.password !== "") {
    setLoader(true)
    const req = await axios.post(`${import.meta.env.VITE_API}/api/auth/login` , loginForm)
console.log(req.data);
localStorage.setItem(`token` , req.data.token)
navigate(`/home`)

   } else {
    notify(`Заполните все поля`)
   }

    } else {
     
     if (registerForm.email !== "" && registerForm.name !== "" && registerForm.password !== "" && registerForm.phone !== "") {
    setLoader(true)

       const req = await axios.post(`${import.meta.env.VITE_API}/api/auth/register` , registerForm)
console.log(req.data);
localStorage.setItem(`token` , req.data.token)

navigate(`/home`)
     } else {
    notify(`Заполните все поля`)

     }



    }
    } catch (err) {
      const errorMessage = err.response.data.error
        console.log(errorMessage);
notify(errorMessage)

    } finally{
      setLoader(false)
    }
  };

  const handleGoogleLogin = async (credentialResponse) => {
    try {
      setLoader(true)
      const res = await axios.post(`${import.meta.env.VITE_API}/api/auth/google`, {
        tokenId: credentialResponse.credential
      });
      console.log("Google login success:", res.data);
      localStorage.setItem("token", res.data.token);
      navigate('/home')
     
    } catch (err) {
      console.error("Google login error:", err.response?.data || err.message);
      console.log(err.response.data);
      
    } finally{
      setLoader(false)
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50 relative overflow-hidden">

      <LiveMapBackground/>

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
          {isLogin ? "Вход" : "Регистрация"}
        </h1>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          {!isLogin && (
            <>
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
            </>
          )}

          <input
            type="email"
            name="email"
            value={isLogin ? loginForm.email : registerForm.email}
            onChange={isLogin ? handleLoginChange : handleRegisterChange}
            placeholder="Email"
            className="p-3 border rounded-lg border-green-200 focus:outline-none focus:ring-2 focus:ring-green-400"
          />
          <input
            type="password"
            name="password"
            value={isLogin ? loginForm.password : registerForm.password}
            onChange={isLogin ? handleLoginChange : handleRegisterChange}
            placeholder="Пароль"
            className="p-3 border rounded-lg border-green-200 focus:outline-none focus:ring-2 focus:ring-green-400"
          />

          <button
            type="submit"
            className="mt-4 bg-green-400 text-white font-semibold py-3 rounded-lg hover:bg-green-500 transition"
          >
            { isLoader? <Loader size="30%"/> : isLogin ? "Войти" : "Зарегистрироваться"}
          </button>
        </form>

      <div className="w-full [&>div]:w-full [&_iframe]:w-full mt-3 py-2">
  <GoogleLogin
    onSuccess={handleGoogleLogin}
    onError={() => console.log("Google Login Failed")}
  />
</div>


        <p className="mt-4 text-center text-gray-600">
          {isLogin ? "Нет аккаунта?" : "Уже есть аккаунт?"}{" "}
          <span
            className="text-green-600 font-semibold cursor-pointer"
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? "Регистрация" : "Вход"}
          </span>
        </p>

       
      </div>
    </div>
  );
};

export default AuthPage;
