'use client';
import { useState, useEffect } from 'react';

export default function Home() {
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [isPaid, setIsPaid] = useState(false);

  // Detecta se o usuário voltou do pagamento com sucesso
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (query.get("success")) {
      setIsPaid(true);
      alert("Pagamento aprovado! Relatório completo desbloqueado.");
      window.history.replaceState({}, document.title, "/");
    }
    if (query.get("canceled")) {
      alert("Pagamento cancelado. Tente novamente quando estiver pronto!");
      window.history.replaceState({}, document.title, "/");
    }
  }, []);

  const handleAnalyze = async () => {
    if (!resumeText || !jobDescription) {
      alert("Por favor, preencha o currículo e a vaga!");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText, jobDescription }),
      });

      const data = await response.json();
      if (response.ok) {
        setResult(data);
      } else {
        alert(data.error || "Algo deu errado na análise.");
      }
    } catch (error) {
      alert("Erro ao conectar com o servidor. Verifique o terminal.");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/checkout', { method: 'POST' });
      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        alert("Erro no checkout: " + (data.error || "Tente novamente"));
      }
    } catch (error) {
      alert("Erro ao conectar com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score > 70) return 'text-emerald-400';
    if (score > 40) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getChanceColor = (chance: string) => {
    if (chance === 'alta') return 'text-emerald-400';
    if (chance === 'media') return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 p-4 sm:p-8 font-sans selection:bg-emerald-500 selection:text-black">
      <main className="max-w-4xl mx-auto space-y-12 py-8 animate-fade-in">

        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-neutral-900 border border-neutral-800 text-xs px-3 py-1 rounded-full font-mono text-neutral-400">
            <span>STATUS: <span className="text-emerald-400">MVP_V1.1</span></span>
            <span className="text-neutral-700">|</span>
            <span>ENGINE: <span className="text-emerald-400 font-bold">GROQ</span></span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Seu currículo está sendo <span className="text-red-500">rejeitado</span> e você nem sabe por quê.
          </h1>
          <p className="text-neutral-400 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            Nossa IA avançada simula o comportamento implacável de um sistema ATS e de um recrutador experiente. Em segundos, você saberá exatamente o que está errado.
          </p>
        </div>

        {!result && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 md:p-8 space-y-8 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
              <div className="flex flex-col space-y-2">
                <label className="text-sm font-bold text-neutral-300 flex items-center gap-2">📋 Texto do seu Currículo</label>
                <textarea
                  className="w-full h-72 bg-neutral-950 border border-neutral-800 rounded-xl p-4 text-sm text-neutral-300 focus:outline-none focus:border-emerald-500 transition font-mono resize-none leading-relaxed placeholder:text-neutral-700"
                  placeholder="Cole aqui todo o conteúdo em texto do seu currículo atual, sem formatação..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                />
              </div>

              <div className="flex flex-col space-y-2">
                <label className="text-sm font-bold text-neutral-300 flex items-center gap-2">🏢 Descrição da Vaga</label>
                <textarea
                  className="w-full h-72 bg-neutral-950 border border-neutral-800 rounded-xl p-4 text-sm text-neutral-300 focus:outline-none focus:border-emerald-500 transition font-mono resize-none leading-relaxed placeholder:text-neutral-700"
                  placeholder="Cole aqui os requisitos, responsabilidades e a descrição completa da vaga desejada..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </div>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-neutral-800 disabled:text-neutral-500 text-neutral-950 font-black text-lg py-5 px-6 rounded-2xl transition duration-300 shadow-[0_4px_30px_rgba(16,185,129,0.3)] hover:shadow-[0_8px_40px_rgba(16,185,129,0.5)] active:scale-[0.98]"
            >
              {loading ? "PROCESSANDO ANÁLISE ULTRA RÁPIDA..." : "ANALISAR MEU CURRÍCULO GRÁTIS"}
            </button>
          </div>
        )}

        {result && (
          <div className="space-y-10 animate-fade-in">
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
              <div className="space-y-2 text-center md:text-left">
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Diagnóstico Concluído</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Pontuação Geral do Currículo</h2>
                <p className="text-neutral-400 text-sm max-w-lg leading-relaxed">{result.resumo_geral}</p>
              </div>

              <div className="flex flex-col items-center justify-center bg-neutral-950 border border-neutral-800 rounded-full h-36 w-36 relative shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                <span className={`text-5xl font-black ${getScoreColor(result.score_final)}`}>
                  {result.score_final}
                </span>
                <span className="text-[10px] text-neutral-500 uppercase tracking-wider font-bold">Pontos de 100</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-7 shadow-lg">
                <h3 className={`text-sm font-bold uppercase tracking-wider flex items-center gap-2 ${getChanceColor(result.chance_aprovacao)}`}>
                  ⚠️ Risco de Triagem
                </h3>
                <p className="text-3xl font-black text-neutral-200 mt-2 uppercase tracking-tight">Chance {result.chance_aprovacao}</p>
              </div>

              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-7 shadow-lg">
                <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-200 flex items-center gap-2">❌ Problemas Críticos Encontrados</h3>
                <ul className="mt-3 space-y-2 text-sm text-neutral-300 leading-relaxed list-inside font-medium">
                  {result.problemas?.slice(0, 2).map((prob: string, i: number) => (
                    <li key={i} className="flex items-start gap-2"><span>•</span> <span>{prob}</span></li>
                  ))}
                  <li className={`text-emerald-500 font-bold select-none pointer-events-none ${isPaid ? 'hidden' : 'block'}`}>+ 5 erros graves ocultados...</li>
                </ul>
              </div>
            </div>

            <div className={`relative bg-neutral-900 border border-emerald-500/20 rounded-2xl p-8 md:p-10 shadow-2xl overflow-hidden mt-8 text-center space-y-6 ${isPaid ? 'hidden' : 'block'}`}>
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent pointer-events-none"></div>

              <div className="relative z-10 space-y-3">
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Quer o mapa para ser contratado?</h3>
                <p className="text-neutral-400 text-sm sm:text-base max-w-lg mx-auto">
                  Desbloqueie a análise avançada com correções linha a linha, sugestões de palavras-chave ATS e reescrita de bullet points para dobrar suas chances.
                </p>
              </div>

              <button
                onClick={handleCheckout}
                disabled={loading}
                className="relative z-10 w-full md:w-auto bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-black text-lg py-4 px-10 rounded-xl transition-all duration-300 transform hover:scale-[1.02] shadow-[0_0_40px_rgba(16,185,129,0.3)] active:scale-[0.98] flex items-center justify-center gap-2 mx-auto"
              >
                {loading ? "Processando..." : (
                  <>
                    <span>Desbloquear relatório completo</span>
                    <span className="bg-neutral-950/20 px-2 py-0.5 rounded text-sm font-bold">R$ 19,00</span>
                  </>
                )}
              </button>

              <p className="text-[10px] text-neutral-600 uppercase tracking-widest font-bold">
                Pagamento seguro via Stripe • Acesso imediato
              </p>
            </div>

            <button
              onClick={() => setResult(null)}
              className="text-sm text-neutral-500 hover:text-neutral-300 underline block mx-auto transition duration-200 ease-in-out font-medium pb-8"
            >
              Analisar outro currículo ou vaga
            </button>
          </div>
        )}
      </main>
    </div>
  );
}