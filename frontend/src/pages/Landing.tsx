
import React, { useState } from 'react';
import api from "../api/axios";
import { useNavigate } from 'react-router-dom';

export default function Landing(){
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function onGenerate(){
    setLoading(true);
    try {
      const res = await api.post(`${import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1'}/presentations/outline`, { prompt });
      const id = res.data.presentation._id || res.data.presentation.id || res.data.presentation._id;
      navigate(`/presentations/${id}/outline`);
    } catch (e) {
      alert('Error: ' + (e as any).message);
    } finally { setLoading(false); }
  }

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-3xl font-bold">SlideGen — AI slide outlines</h1>
      <textarea className="mt-4 p-3 border rounded w-full h-40" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Enter topic or prompt..." />
      <div className="mt-4">
        <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={onGenerate} disabled={loading}>{loading ? 'Generating...' : 'Generate Outline'}</button>
      </div>
    </div>
  );
}
