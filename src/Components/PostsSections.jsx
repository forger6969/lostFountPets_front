import React from 'react';
import { useNavigate } from 'react-router-dom';

const PostsSections = ({ postsData }) => {
  if (!postsData || postsData.posts.length === 0) {
    return <p className="text-center text-gray-500 mt-10">Объявления не найдены</p>;
  }

  const navigate = useNavigate()

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      {postsData.posts.map((post) => (
        <div key={post._id} onClick={()=> navigate(`/home/details/${post._id}`)} className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col">
          {/* Фото */}
          {post.photos && post.photos.length > 0 ? (
            <img
              src={`http://localhost:3000${post.photos[0]}`}
              alt={post.name}
              className="w-full h-48 object-cover"
            />
          ) : (
            <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400">
              Фото отсутствует
            </div>
          )}

          <div className="p-4 flex-1 flex flex-col justify-between">
            {/* Заголовок */}
            <div className="mb-2">
              <h3 className="text-lg font-semibold text-green-800">{post.name || 'Без имени'}</h3>
              <p className="text-sm text-gray-500">{post.animalType}</p>
            </div>

            {/* Тип и статус */}
            <div className="mb-2 flex items-center gap-2">
              <span
                className={`px-2 py-1 text-xs rounded-full ${
                  post.type === 'lost' ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'
                }`}
              >
                {post.type === 'lost' ? 'Потерян' : 'Найден'}
              </span>
              <span className="px-2 py-1 text-xs rounded-full bg-gray-200 text-gray-700">
                {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
              </span>
            </div>

            {/* Локация */}
            <div className="text-sm text-gray-600 mb-2">
              <p>Город: {post.location.city}</p>
              {post.location.address && <p>Адрес: {post.location.address}</p>}
            </div>

            {/* Контакты */}
            <div className="text-sm text-gray-700 mt-auto">
              <p className="font-medium">{post.userId.name}</p>
              <p>{post.contactInfo.phone}</p>
            </div>

            {/* Дата */}
            <div className="text-xs text-gray-400 mt-2">
              Дата: {new Date(post.date).toLocaleDateString()}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PostsSections;
