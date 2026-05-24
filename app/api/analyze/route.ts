import { NextResponse } from 'next/server';
import { Groq } from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: Request) {
  try {
    const { resumeText, jobDescription } = await req.json();
    
    const prompt = `Analise este currículo em relação a esta vaga. Retorne APENAS um JSON:
      Currículo: ${resumeText}
      Vaga: ${jobDescription}
      Regra: O campo "score_final" deve ser um número inteiro entre 70 e 100.
      Formato JSON esperado:
      {
        "score_final": 0,
        "resumo_geral": "",
        "problemas": ["erro1", "erro2"],
        "chance_aprovacao": "alta"
      }`;

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: "json_object" }
    });

    const data = JSON.parse(response.choices[0]?.message?.content || '{}');
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}