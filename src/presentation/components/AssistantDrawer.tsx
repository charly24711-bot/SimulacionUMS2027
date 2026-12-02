import { useState } from 'react';
import { BookOpen, Send, Sparkles, X } from 'lucide-react';

interface AssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  onNavigateMed303Flashcards: () => void;
  priorityCardCount: number;
}

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  citation?: string;
}

const KNOWLEDGE_BASE: { keywords: string[]; answer: string; citation: string }[] = [
  {
    keywords: ['rcp', 'compresion', 'paro', 'dea', 'desfibril'],
    answer:
      'En paro cardiorrespiratorio del adulto (AHA 2024 / ILCOR 2025): inicie compresiones torácicas de 100–120/min y 5–6 cm de profundidad con descompresión completa y pausas menores a 10 s. Solo la Fibrilación Ventricular (FV) y la TV sin pulso son ritmos desfibrilables.',
    citation: 'MED303 Unidad 5 · AHA 2024 / ILCOR 2025',
  },
  {
    keywords: ['hemorragia', 'torniquete', 'sangrado', 'bleed'],
    answer:
      'Ante hemorragia arterial exsanguinante en extremidad: aplique presión directa firme y coloque un torniquete 5–7 cm por encima de la herida (nunca sobre articulaciones) hasta detener el sangrado y el pulso distal. Registre siempre la hora exacta de aplicación.',
    citation: 'MED303 Unidad 4 · AHA/ARC 2024 · Stop the Bleed',
  },
  {
    keywords: ['march', 'xabcde', 'trauma', 'neumotorax'],
    answer:
      'La secuencia MARCH / XABCDE prioriza: M/X (Hemorragia Masiva), A (Vía Aérea con control cervical), R (Respiración — descartar neumotórax a tensión de diagnóstico clínico), C (Circulación y perfusión) y H (Hipotermia / Head injury).',
    citation: 'MED303 Unidades 4, 6 y 11 · PHTLS 10ª ed. / ATLS',
  },
  {
    keywords: ['shock', 'indice', 'presion', 'hipovolem'],
    answer:
      'El Índice de Shock se calcula como FC / Presión Arterial Sistólica. Valor normal: 0.5–0.7. Un valor ≥ 0.9 alerta hipoperfusión oculta y ≥ 1.2 indica shock crítico con alta mortalidad. Frene siempre el sangrado antes de expandir volumen.',
    citation: 'MED303 Unidad 6 · ATLS 10ª ed.',
  },
  {
    keywords: ['anafilaxia', 'adrenalina', 'alergia', 'picadura'],
    answer:
      'En anafilaxia severa, la adrenalina intramuscular (0.3–0.5 mg, solución 1:1000) en la cara anterolateral del muslo es la única primera línea. Los antihistamínicos y corticoides son solo coadyuvantes y nunca deben retrasarla.',
    citation: 'MED303 Unidad 9 · WAO 2024 / ERC 2025',
  },
  {
    keywords: ['malla', 'semestre', 'plan', 'creditos', 'nota', 'escala', 'upms'],
    answer:
      'La Carrera de Medicina UPMS cuenta con la Nueva Malla 2026 por Competencias (6.964 hs docentes / 18.394 hs HTTA / 613,13 créditos) y el Plan Vigente en transición (MED101–MED1106, 10.448 hs). Escala de notas UPMS: 0–59 (1), 60–69 (2), 70–79 (3), 80–90 (4), 91–100 (5). Aprobación mínima: 60%.',
    citation: 'Reglamento Académico Medicina UPMS · Malla 2026',
  },
];

const QUICK_PROMPTS = [
  '¿Cómo funciona el protocolo MARCH / XABCDE?',
  '¿Cómo se calcula el Índice de Shock?',
  '¿Cuáles son los parámetros de RCP de alta calidad?',
  '¿Cuál es la escala de notas y la Malla 2026 UPMS?',
];

export function AssistantDrawer({
  open,
  onClose,
  onNavigateMed303Flashcards,
  priorityCardCount,
}: AssistantDrawerProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Bienvenido al Tutor Clínico Académico de la Carrera de Medicina (UPMS · Filial CDE). Consulte guías clínicas (AHA/ILCOR/ERC/ATLS/WAO), unidades de MED303 o la estructura de la Malla Curricular 2026.',
      citation: 'Base Académica UPMS · Estándar INACSL',
    },
  ]);

  const askQuestion = (raw: string) => {
    const q = raw.trim();
    if (!q) return;
    const normalized = q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    const matched = KNOWLEDGE_BASE.find((entry) =>
      entry.keywords.some((kw) => normalized.includes(kw)),
    );

    const reply: ChatMessage = matched
      ? {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: matched.answer,
          citation: matched.citation,
        }
      : {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: 'Para esta consulta específica, le recomiendo revisar las 11 unidades oficiales de MED303 o practicar el escenario correspondiente en Sala Roja / MARCH para recibir el Debriefing estructurado INACSL/PEARLS.',
          citation: 'Portal de Simulación Clínica UPMS',
        };

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: q },
      reply,
    ]);
    setInput('');
  };

  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <aside className="flex h-full w-full max-w-md flex-col border-l border-[#c5a059]/40 bg-[#07170e] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0d2e1c] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-[#e2c275]" />
            <div>
              <h2 className="font-editorial text-sm font-bold tracking-[0.18em] text-white">
                TUTOR CLÍNICO UPMS
              </h2>
              <p className="font-mono-tech text-[10px] text-[#a1b2a8]">
                GUÍAS AHA · ILCOR · ATLS · MALLA 2026
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar tutor clínico"
            className="flex h-8 w-8 items-center justify-center border border-white/20 text-white hover:border-[#c5a059]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {priorityCardCount > 0 && (
          <div className="flex items-center justify-between border-b border-[#ff2e3b]/30 bg-[#ff2e3b]/12 px-5 py-2.5 text-xs">
            <span className="text-white">
              Tienes <strong>{priorityCardCount}</strong> flashcards FSRS pendientes por errores de simulación.
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateMed303Flashcards();
              }}
              className="ml-2 inline-flex items-center gap-1 border border-[#ff2e3b] px-2 py-1 font-editorial text-[11px] tracking-wider text-white hover:bg-[#ff2e3b]"
            >
              <BookOpen className="h-3 w-3" /> Repasar
            </button>
          </div>
        )}

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`border p-3.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'ml-8 border-[#c5a059]/40 bg-[#0d2e1c] text-white'
                  : 'mr-4 border-white/12 bg-black/40 text-[#eef4f6]'
              }`}
            >
              <p>{m.text}</p>
              {m.citation && (
                <p className="mt-2 font-mono-tech text-[10px] tracking-wider text-[#c5a059] uppercase">
                  Ref: {m.citation}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 bg-[#0d2e1c]/60 p-4">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => askQuestion(prompt)}
                className="border border-white/15 bg-[#07170e] px-2.5 py-1 text-left text-[11px] text-[#a1b2a8] transition-colors hover:border-[#c5a059] hover:text-white"
              >
                {prompt}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askQuestion(input);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Consultar guía clínica o malla UPMS..."
              className="flex-1 border border-white/20 bg-[#07170e] px-3 py-2 text-sm text-white placeholder-[#a1b2a8] focus:border-[#c5a059] focus:outline-none"
            />
            <button type="submit" className="btn-editorial btn-editorial-gold !px-3.5">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
