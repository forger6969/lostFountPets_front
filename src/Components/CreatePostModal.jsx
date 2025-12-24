import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import axios from 'axios';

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

// Компонент выбора координат
const LocationSelector = ({ setCoordinates }) => {
  const [position, setPosition] = useState(null);

  useMapEvents({
    click(e) {
      setPosition(e.latlng);
      setCoordinates(e.latlng);
    },
  });

  return position === null ? null : <Marker position={position} />;
};

const CreatePostModal = ({ isOpen, onClose }) => {
  const [photoFiles, setPhotoFiles] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [type, setType] = useState('lost');
  const [coordinates, setCoordinates] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    animalType: '',
    breed: '',
    color: '',
    age: '',
    gender: 'unknown',
    description: '',
    city: '',
    address: '',
    date: '',
    contactPhone: '',
    preferredContact: 'both',
  });

  const userToken = localStorage.getItem(`token`)

  if (!isOpen) return null;

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);
    setPhotoFiles(files);
    setPhotoPreviews(files.map(file => URL.createObjectURL(file)));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!coordinates) {
      alert('Выберите локацию на карте');
      return;
    }

    const payload = new FormData();
    payload.append('type', type);
    payload.append('name', formData.name);
    payload.append('animalType', formData.animalType);
    payload.append('breed', formData.breed);
    payload.append('color', formData.color);
    payload.append('age', formData.age);
    payload.append('gender', formData.gender);
    payload.append('description', formData.description);
    payload.append('city', formData.city);
    payload.append('address', formData.address);
    payload.append('longitude', coordinates.lng);
    payload.append('latitude', coordinates.lat);
    payload.append('date', formData.date || new Date().toISOString());
    payload.append('phone', formData.contactPhone);
    payload.append('preferredContact', formData.preferredContact);

    photoFiles.forEach(file => payload.append('photos', file));

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API}/api/posts`,
        payload,
        { headers: { Authorization: `Bearer ${userToken}`, 'Content-Type': 'multipart/form-data' } }
      );
      alert('Объявление создано!');
      onClose();
    } catch (error) {
      console.error(error);
      alert('Ошибка создания объявления');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#00000059] bg-opacity-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-3xl p-6 relative overflow-auto max-h-[90vh] animate-fadeIn">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 font-bold text-lg"
        >
          ×
        </button>

        <h2 className="text-2xl font-bold text-green-800 mb-4">Создать объявление</h2>

        {/* Тип объявления */}
        <div className="mb-4 flex gap-4">
          {['lost', 'found'].map(t => (
            <label
              key={t}
              className={`px-4 py-2 rounded-md cursor-pointer ${
                type === t ? 'bg-green-200 text-green-900' : 'bg-gray-100 text-gray-700'
              }`}
            >
              <input
                type="radio"
                name="type"
                value={t}
                checked={type === t}
                onChange={() => setType(t)}
                className="hidden"
              />
              {t === 'lost' ? 'Потерян' : 'Найден'}
            </label>
          ))}
        </div>

        {/* Фото питомца */}
       <div className="mb-4">
  <label className="block text-green-700 font-medium mb-2">Фото питомца</label>
  <div
    onClick={() => document.getElementById('photoInput').click()}
    className="border-2 border-dashed border-green-300 rounded-lg p-6 text-center text-gray-400 cursor-pointer hover:border-green-500 hover:text-green-600 transition-colors"
  >
    {photoPreviews.length > 0 ? (
      <div className="flex flex-wrap gap-2 justify-center">
        {photoPreviews.map((src, idx) => (
          <img key={idx} src={src} alt="preview" className="h-24 w-24 object-cover rounded-md" />
        ))}
      </div>
    ) : (
      <p>Нажмите сюда, чтобы выбрать фото</p>
    )}
    <input
      type="file"
      accept="image/*"
      multiple
      id="photoInput"
      onChange={handlePhotoChange}
      className="hidden"
    />
  </div>
</div>


        {/* Поля */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <input name="name" placeholder="Имя питомца" value={formData.name} onChange={handleChange} className="border border-green-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-green-300" />
          <input name="animalType" placeholder="Тип животного" value={formData.animalType} onChange={handleChange} className="border border-green-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-green-300" />
          <input name="breed" placeholder="Порода" value={formData.breed} onChange={handleChange} className="border border-green-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-green-300" />
          <input name="color" placeholder="Цвет" value={formData.color} onChange={handleChange} className="border border-green-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-green-300" />
          <input name="age" placeholder="Возраст" value={formData.age} onChange={handleChange} className="border border-green-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-green-300" />
          <select name="gender" value={formData.gender} onChange={handleChange} className="border border-green-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-green-300">
            <option value="male">Мальчик</option>
            <option value="female">Девочка</option>
            <option value="unknown">Неизвестно</option>
          </select>
        </div>

        <input name="description" placeholder="Описание" value={formData.description} onChange={handleChange} className="w-full border border-green-200 rounded-lg p-2 mb-4 focus:outline-none focus:ring-2 focus:ring-green-300" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <input name="city" placeholder="Город" value={formData.city} onChange={handleChange} className="border border-green-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-green-300" />
          <input name="address" placeholder="Адрес" value={formData.address} onChange={handleChange} className="border border-green-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-green-300" />
        </div>

        <input name="date" type="date" placeholder="Дата" value={formData.date} onChange={handleChange} className="border border-green-200 rounded-lg p-2 mb-4 focus:outline-none focus:ring-2 focus:ring-green-300 w-full" />
        <input name="contactPhone" placeholder="Телефон для связи" value={formData.contactPhone} onChange={handleChange} className="border border-green-200 rounded-lg p-2 mb-4 focus:outline-none focus:ring-2 focus:ring-green-300 w-full" />

        <select name="preferredContact" value={formData.preferredContact} onChange={handleChange} className="border border-green-200 rounded-lg p-2 mb-4 focus:outline-none focus:ring-2 focus:ring-green-300 w-full">
          <option value="both">Телефон и чат</option>
          <option value="phone">Телефон</option>
          <option value="chat">Чат</option>
        </select>

        {/* Карта */}
        <div className="mb-4">
          <p className="text-green-700 font-medium mb-2">Выберите место на карте</p>
          <MapContainer center={[41.2995, 69.2401]} zoom={13} scrollWheelZoom={true} className="w-full h-64 rounded-lg">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <LocationSelector setCoordinates={setCoordinates} />
          </MapContainer>
          {coordinates && <p className="text-sm text-gray-600 mt-2">Выбрана локация: {coordinates.lat.toFixed(5)}, {coordinates.lng.toFixed(5)}</p>}
        </div>

        <div className="flex justify-end">
          <button onClick={handleSubmit} className="bg-green-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-600 transition-colors">
            Создать
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreatePostModal;
