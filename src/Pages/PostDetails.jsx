import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Исправляем стандартную иконку маркера для Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const PostDetails = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/posts/${id}`);
        setPost(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  if (loading) return <p className="text-center mt-10 text-gray-500">Загрузка...</p>;
  if (!post) return <p className="text-center mt-10 text-red-500">Пост не найден</p>;

  const { userId, photos, type, status, animalType, name, breed, color, age, gender, description, date, location, contactInfo } = post;

  return (
    <div className="max-w-5xl mx-auto p-6">
      {/* Заголовок */}
      <h1 className="text-3xl font-bold text-green-800 mb-4">{name || 'Без имени'}</h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Фото */}
        <div className="lg:w-1/2 bg-gray-100 rounded-lg overflow-hidden shadow-md">
          {photos && photos.length > 0 ? (
            <img
              src={`http://localhost:3000${photos[0]}`}
              alt={name}
              className="w-full h-96 object-cover"
            />
          ) : (
            <div className="w-full h-96 flex items-center justify-center text-gray-400">
              Фото отсутствует
            </div>
          )}
        </div>

        {/* Информация */}
        <div className="lg:w-1/2 flex flex-col gap-4">
          <div className="flex gap-2">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                type === 'lost' ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'
              }`}
            >
              {type === 'lost' ? 'Потерян' : 'Найден'}
            </span>
            <span className="px-3 py-1 rounded-full text-sm bg-gray-200 text-gray-700">
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
          </div>

          <p className="text-gray-600"><span className="font-medium">Тип животного:</span> {animalType}</p>
          {breed && <p className="text-gray-600"><span className="font-medium">Порода:</span> {breed}</p>}
          {color && <p className="text-gray-600"><span className="font-medium">Цвет:</span> {color}</p>}
          {age && <p className="text-gray-600"><span className="font-medium">Возраст:</span> {age}</p>}
          {gender && <p className="text-gray-600"><span className="font-medium">Пол:</span> {gender}</p>}
          {description && <p className="text-gray-600"><span className="font-medium">Описание:</span> {description}</p>}
          <p className="text-gray-600"><span className="font-medium">Дата:</span> {new Date(date).toLocaleDateString()}</p>

          {/* Контакты */}
          <div className="mt-4 p-4 bg-gray-50 rounded-lg shadow-inner">
            <h3 className="font-semibold text-gray-700 mb-2">Контактная информация</h3>
            <p className="text-gray-600">{userId.name}</p>
            <p className="text-gray-600">{contactInfo.phone}</p>
          </div>
        </div>
      </div>

      {/* Карта */}
      {location?.coordinates?.coordinates && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-green-800 mb-2">Локация</h3>
          <MapContainer
            center={[location.coordinates.coordinates[1], location.coordinates.coordinates[0]]}
            zoom={14}
            scrollWheelZoom={false}
            className="w-full h-64 rounded-lg"
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[location.coordinates.coordinates[1], location.coordinates.coordinates[0]]}>
              <Popup>
                {name || 'Питомец'} — {type === 'lost' ? 'Потерян' : 'Найден'} здесь
              </Popup>
            </Marker>
          </MapContainer>
        </div>
      )}
    </div>
  );
};

export default PostDetails;
