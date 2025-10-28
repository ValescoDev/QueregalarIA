import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { age, gender, interests, priceMin, priceMax } = body;

    const prompt = `Eres un experto en regalos personalizados para Amazon. Basado en:

EDAD: ${age} años
GÉNERO: ${gender}
INTERESES: ${interests}
PRESUPUESTO: ${priceMin} - ${priceMax}

Genera 3 sugerencias de regalos CREATIVOS y ACTUALES que:
- Sean productos reales disponibles en Amazon
- Estén dentro del rango de precio
- Se relacionen directamente con los intereses
- Incluyan precio aproximado

Formato:
🎁 [Producto] - [Precio]
   • [Por qué es perfecto]
   • [Categoría en Amazon]

Ejemplo:
🎁 Audífonos Sony WH-1000XM4 - $280
   • Cancelación de ruido excepcional para concentrarse
   • Electrónicos > Audífonos`;

    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ 
          role: 'user', 
          content: prompt 
        }],
        model: 'llama-3.3-70b-versatile',
        temperature: 0.8,
        max_tokens: 600,
        top_p: 0.9,
        stream: false
      })
    });

    if (!groqResponse.ok) {
      throw new Error(`Groq API error: ${groqResponse.status}`);
    }

    const data = await groqResponse.json();
    const suggestion = data.choices[0].message.content;

    return NextResponse.json({ 
      suggestions: suggestion,
      model: 'LLaMA 3.3 70B - Groq',
      success: true
    });

  } catch (error: unknown) {
    console.error('Error generating gift suggestion:', error);
    
    const mockSuggestions = `Basado en los datos proporcionados, aquí tienes 3 sugerencias:

🎁 Cafetera French Press - $25-40
   • Perfecta para amantes del café que aprecian lo artesanal
   • Hogar y Cocina > Preparación de Café

🎁 Mochila con puerto USB - $35-60  
   • Ideal para tecnología y movilidad, carga dispositivos en camino
   • Electrónicos > Accesorios

🎁 Kit de café de especialidad - $20-50
   • Diferentes granos para explorar nuevos sabores
   • Hogar y Cocina > Alimentos`;

    return NextResponse.json({ 
      suggestions: mockSuggestions,
      model: 'Mock - Modo Emergencia',
      note: 'Groq no disponible, pero aquí tienes ideas igualmente útiles!'
    });
  }
}