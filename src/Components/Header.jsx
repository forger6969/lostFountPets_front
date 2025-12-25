import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import CreatePostModal from './CreatePostModal';

const Header = ({ user }) => {

   const [isHover, setHover] = useState(false);
  const [postModal , setModal] = useState(false)
  const navigate = useNavigate()

  if (!user) return null;

 

  const avatarUrl = user.authProvider === 'google'
    ? user.avatar
    : `${import.meta.env.VITE_API}${user.avatar}`;

  const navLinks = [
    { name: 'Главная', path: '/home' },
    { name: 'Объявления', path: '/posts' },
    { name: 'Чаты', path: '/chats' }
  ];

  const logoutClick = ()=>{
    localStorage.clear()
    navigate(`/`)
  } 

  return (
    <header className="bg-green-50 shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        {/* Логотип */}
        <div className="text-2xl font-bold text-green-800">PetFinder</div>

        {/* Навигация + кнопка */}
        <div className="flex items-center gap-6">
          <nav className="flex space-x-6">
            {navLinks.map(link => (
              <NavLink
                key={link.name}
                to={link.path}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-md font-medium transition-colors duration-200 ${
                    isActive 
                      ? 'bg-green-200 text-green-900' 
                      : 'text-green-700 hover:bg-green-200 hover:text-green-900'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </nav>

          {/* Кнопка Создать объявление */}
          <button onClick={()=> setModal(true)} className="bg-green-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-600 transition-colors">
            Создать объявление
          </button>
        </div>

        {/* Профиль */}
        <div className="flex items-center gap-4 relative">
          <div className="text-right">
            <div className="font-semibold text-green-900">{user.name}</div>
            <div className="text-sm text-green-700">{user.phone}</div>
            <div className="text-xs text-green-600">
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </div>
          </div>

          <div className="relative">
            <img
              src={avatarUrl}
              onMouseOver={() => setHover(true)}
              onMouseOut={() => setHover(false)}
              alt="Avatar"
              className="w-12 h-12 rounded-full object-cover border-2 border-green-300 hover:scale-105 transition-transform duration-200 cursor-pointer"
            />

            {/* Выпадающее меню с анимацией */}
            <ul
              className={`absolute top-14 right-0 bg-white rounded-xl shadow-lg p-3 w-40
                          transition-all duration-300 transform origin-top-right
                          ${isHover ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible'}`}
              onMouseOver={() => setHover(true)}
              onMouseOut={() => setHover(false)}
            >
              <li className="px-3 py-2 hover:bg-green-100 rounded-md cursor-pointer transition-colors">
                Профиль
              </li>
              <li className="px-3 py-2 hover:bg-green-100 rounded-md cursor-pointer transition-colors">
                Настройки
              </li>
              <li onClick={logoutClick} className="px-3 py-2 hover:bg-green-100 rounded-md cursor-pointer transition-colors">
                Выйти
              </li>
            </ul>
          </div>
        </div>
      </div>


<CreatePostModal onClose={()=> setModal(false)} isOpen={postModal}/>
    </header>
  );
};

export default Header;
