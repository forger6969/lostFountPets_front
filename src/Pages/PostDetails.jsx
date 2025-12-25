import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Убираем стандартную иконку
delete L.Icon.Default.prototype._getIconUrl;

const PostDetails = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API}/api/posts/${id}`);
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

  const {
    userId,
    photos,
    type,
    status,
    animalType,
    name,
    breed,
    color,
    age,
    gender,
    description,
    date,
    location,
    contactInfo
  } = post;

  // Кастомная метка с фото
  const petIcon = L.divIcon({
    className: 'custom-pet-marker',
    html: `
      <div style="display:flex;flex-direction:column;align-items:center">
        ${
          photos && photos.length > 0
            ? `<img src="${import.meta.env.VITE_API}${photos[0]}" style="
                width:50px;
                height:50px;
                border-radius:50%;
                border:2px solid white;
                object-fit:cover;
                margin-bottom:-10px;
                box-shadow:0 0 5px rgba(0,0,0,0.5);
              "/>`
            : `<div style="
                width:50px;
                height:50px;
                background:#ccc;
                border-radius:50%;
                margin-bottom:-10px;
              "></div>`
        }
        <div style="
          width:20px;
          height:20px;
          background:${type === 'lost' ? 'red' : 'green'};
          clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
          box-shadow:0 0 3px rgba(0,0,0,0.5);
        "></div>
      </div>
    `,
    iconSize: [50, 70],
    iconAnchor: [25, 70],
    popupAnchor: [0, -75],
  });

  return (
    <div className="max-w-5xl mx-auto p-6">
      {/* Заголовок */}
      <h1 className="text-3xl font-bold text-green-800 mb-4">{name || 'Без имени'}</h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Фото */}
        <div className="lg:w-1/2 bg-gray-100 rounded-lg overflow-hidden shadow-md">
          {photos && photos.length > 0 ? (
            <img
              src={`${import.meta.env.VITE_API}${photos[0]}`}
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
            {userId?.name && <p className="text-gray-600">{userId.name}</p>}
            <p className="text-gray-600">{contactInfo?.phone}</p>
          </div>
        </div>
      </div>

      {/* Карта */}
      {location?.coordinates?.coordinates && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-green-800 mb-2">Локация</h3>
          <MapContainer
            center={[location.coordinates.coordinates[1], location.coordinates.coordinates[0]]}
            zoom={15}
            scrollWheelZoom={true}
            className="w-full h-64 rounded-lg"
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              subdomains="abcd"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
            />

            <Marker
              position={[location.coordinates.coordinates[1], location.coordinates.coordinates[0]]}
              icon={petIcon}
            >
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
