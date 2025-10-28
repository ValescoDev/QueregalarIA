'use client';

import { useEffect, useState } from 'react';

type FormData = {
  age: string;
  gender: string;
  interests: string;
  priceMin: string;
  priceMax: string;
};

type ApiResponse = {
  suggestions: string;
  model?: string;
  success?: boolean;
  note?: string;
};

export default function HomePage() {
  const [formData, setFormData] = useState<FormData>({
    age: '25',
    gender: 'Femenino',
    interests: 'tecnología, café y lectura',
    priceMin: '20',
    priceMax: '100'
  });
  
  const [aiResult, setAiResult] = useState<ApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [typingText, setTypingText] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (aiResult?.suggestions && !isLoading) {
      setTypingText('');
      let currentIndex = 0;
      const text = aiResult.suggestions;
      
      const typingInterval = setInterval(() => {
        if (currentIndex <= text.length) {
          setTypingText(text.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(typingInterval);
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 3000);
        }
      }, 20);

      return () => clearInterval(typingInterval);
    }
  }, [aiResult, isLoading]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setAiResult(null);
    setError('');
    setTypingText('');

    try {
      const response = await fetch('/api/generate-gift', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result: ApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(result.suggestions || 'Error al conectar con la IA');
      }

      setAiResult(result);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (aiResult?.suggestions) {
      await navigator.clipboard.writeText(aiResult.suggestions);
      alert('¡Sugerencias copiadas al portapapeles! 📋');
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex flex-col items-center justify-center p-4 relative">
      {/* Confetti effect */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                backgroundColor: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'][i % 5]
              }}
            >🎉</div>
          ))}
        </div>
      )}

      <div className="w-full max-w-2xl p-8 space-y-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20">
        {/* Header con animación */}
        <div className="text-center space-y-4">
          <div className="flex justify-center items-center space-x-3">
            <div className="text-4xl">🎁</div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              QuéRegalarIA
            </h1>
            <div className="text-4xl">✨</div>
          </div>
          <p className="text-gray-700 text-lg">
            Encuentra regalos <span className="font-semibold text-purple-600">sorprendendentes</span> con la IA más potente
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Edad */}
            <div className="space-y-2">
              <label htmlFor="age" className="flex items-center text-sm font-semibold text-gray-900">
                <span className="mr-2">🎂</span>
                Edad
              </label>
              <input 
                type="number" 
                id="age" 
                name="age" 
                min="0" 
                max="120" 
                value={formData.age} 
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50 text-gray-900 placeholder-gray-600"
                placeholder="Ej: 25"
                required
              />
            </div>

            {/* Género */}
            <div className="space-y-2">
              <label htmlFor="gender" className="flex items-center text-sm font-semibold text-gray-900">
                <span className="mr-2">👤</span>
                Género
              </label>
              <select 
                id="gender" 
                name="gender" 
                value={formData.gender} 
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50 text-gray-900"
              >
                <option>Femenino</option>
                <option>Masculino</option>
                <option>No binario</option>
                <option>Prefiero no decir</option>
              </select>
            </div>
          </div>

          {/* Intereses */}
          <div className="space-y-2">
            <label htmlFor="interests" className="flex items-center text-sm font-semibold text-gray-900">
              <span className="mr-2">🎯</span>
              Intereses y Pasiones
            </label>
            <textarea 
              id="interests" 
              name="interests" 
              rows={3} 
              value={formData.interests} 
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50 resize-none text-gray-900 placeholder-gray-600"
              placeholder="Ej: Le encanta la tecnología, hacer hiking los fines de semana, y coleccionar vinos..."
              required
            />
          </div>

          {/* Presupuesto */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-900">
              <span className="mr-2">💰</span>
              Presupuesto (USD)
            </label>
            <div className="flex space-x-4">
              <div className="flex-1">
                <input 
                  type="number" 
                  id="priceMin" 
                  name="priceMin" 
                  min="1" 
                  value={formData.priceMin} 
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50 text-gray-900 placeholder-gray-600"
                  placeholder="Mínimo"
                />
              </div>
              <div className="flex items-center text-gray-600">→</div>
              <div className="flex-1">
                <input 
                  type="number" 
                  id="priceMax" 
                  name="priceMax" 
                  min="5" 
                  value={formData.priceMax} 
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50 text-gray-900 placeholder-gray-600"
                  placeholder="Máximo"
                />
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold rounded-xl shadow-lg transform hover:scale-105 disabled:scale-100 transition-all duration-200 flex items-center justify-center space-x-3"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Buscando regalos mágicos...</span>
              </>
            ) : (
              <>
                <span>✨</span>
                <span>¡Encontrar Regalos con IA!</span>
                <span>🚀</span>
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-center animate-pulse">
            <div className="flex items-center justify-center space-x-2">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          </div>
        )}

        {aiResult && (
          <div className="mt-8 p-6 bg-gradient-to-br from-white to-blue-50 rounded-2xl border border-blue-200 shadow-lg animate-fade-in">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                🎯 Regalos Encontrados
              </h2>
              <div className="flex space-x-2">
                {aiResult.model && (
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                    {aiResult.model}
                  </span>
                )}
                <button
                  onClick={copyToClipboard}
                  className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full hover:bg-green-200 transition-colors"
                >
                  📋 Copiar
                </button>
              </div>
            </div>
            
            <div className="prose prose-lg max-w-none">
              <div className="text-gray-900 leading-relaxed whitespace-pre-line font-medium">
                {typingText || aiResult.suggestions}
                {isLoading && (
                  <span className="inline-block w-2 h-4 bg-purple-500 ml-1 animate-pulse"></span>
                )}
              </div>
            </div>

            {aiResult.note && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                💡 {aiResult.note}
              </div>
            )}

          </div>
        )}

        <div className="text-center text-gray-700 text-sm">
          <p>Derechos reservados @ValescoDev 😉</p>
        </div>
      </div>

      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-32 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-40 left-1/2 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-4000"></div>
      </div>
    </main>
  );
}