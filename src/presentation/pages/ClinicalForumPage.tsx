import { useEffect, useState } from 'react';
import { MessageSquare, Send, Sparkles, UserCheck } from 'lucide-react';
import {
  createForumPost,
  fetchForumPosts,
  replyForumPost,
  type ForumPost,
} from '../../application/backendClient';

interface ClinicalForumPageProps {
  studentName: string;
}

export function ClinicalForumPage({ studentName }: ClinicalForumPageProps) {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [online, setOnline] = useState(true);
  const [unitFilter, setUnitFilter] = useState<number>(0);
  const [role, setRole] = useState<'estudiante' | 'docente'>('estudiante');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [unitNumber, setUnitNumber] = useState(1);
  const [replyTextByPost, setReplyTextByPost] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const res = await fetchForumPosts();
    setPosts(res.posts);
    setOnline(res.online);
  };

  useEffect(() => {
    void load();
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim() || submitting) return;
    setSubmitting(true);
    const created = await createForumPost({
      unitNumber,
      authorName: studentName || 'Estudiante UPMS',
      role,
      title: title.trim(),
      body: body.trim(),
    });
    setSubmitting(false);
    if (created) {
      setPosts((prev) => [created, ...prev]);
      setTitle('');
      setBody('');
    }
  };

  const handleReply = async (postId: string) => {
    const text = (replyTextByPost[postId] || '').trim();
    if (!text) return;
    const reply = await replyForumPost({
      postId,
      authorName: studentName || 'Estudiante UPMS',
      role,
      text,
    });
    if (reply) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, replies: [...p.replies, reply] } : p,
        ),
      );
      setReplyTextByPost((prev) => ({ ...prev, [postId]: '' }));
    }
  };

  const visiblePosts =
    unitFilter === 0 ? posts : posts.filter((p) => p.unitNumber === unitFilter);

  return (
    <main className="mx-auto min-h-screen max-w-[1440px] px-4 pt-24 pb-20 sm:px-8">
      {/* Header matching Foro de Discusión aesthetic */}
      <div className="mb-8 border-b border-white/10 pb-6">
        <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.22em] text-[#ff5a64] uppercase">
          <span className="h-2 w-2 rounded-full bg-[#ff2e3b]" />
          PARTICIPACIÓN · {online ? 'SERVIDOR UPMS EN LÍNEA' : 'SERVIDOR SIN CONEXIÓN'}
        </span>
        <h1 className="font-display mt-2 text-5xl leading-[0.92] text-white sm:text-7xl">
          FORO DE <span className="text-stroke-red">DISCUSIÓN</span>
        </h1>
        <p className="mt-4 max-w-2xl font-mono-tech text-xs leading-relaxed tracking-[0.08em] text-[#a1b2a8] uppercase">
          ESPACIO DE COMENTARIOS PARA EL ALUMNADO Y DOCENTES. PUBLICA DUDAS, REFLEXIONES Y RESPUESTAS A LAS CONSIGNAS DE LOS CASOS CLÍNICOS MED303 (AHA/ARC 2024 · ILCOR 2025 · ERC 2025).
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: New Discussion Composer */}
        <section className="upms-vip-card h-fit p-6 lg:col-span-4">
          <h2 className="font-editorial text-sm font-bold tracking-[0.16em] text-[#e2c275]">
            PUBLICAR NUEVA DUDA O ANÁLISIS
          </h2>
          <form onSubmit={handlePublish} className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="font-mono-tech text-[10px] text-[#a1b2a8] uppercase">
                  Unidad MED303
                </span>
                <select
                  value={unitNumber}
                  onChange={(e) => setUnitNumber(Number(e.target.value))}
                  className="mt-1 w-full border border-white/20 bg-[#07170e] px-2.5 py-2 text-xs text-white focus:border-[#c5a059] focus:outline-none"
                >
                  {Array.from({ length: 11 }, (_, i) => i + 1).map((u) => (
                    <option key={u} value={u}>
                      Unidad {String(u).padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-mono-tech text-[10px] text-[#a1b2a8] uppercase">
                  Perfil
                </span>
                <select
                  value={role}
                  onChange={(e) =>
                    setRole(e.target.value as 'estudiante' | 'docente')
                  }
                  className="mt-1 w-full border border-white/20 bg-[#07170e] px-2.5 py-2 text-xs text-white focus:border-[#c5a059] focus:outline-none"
                >
                  <option value="estudiante">Estudiante</option>
                  <option value="docente">Docente UPMS</option>
                </select>
              </label>
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título clínico breve (ej. Duda sobre torniquete)"
              className="w-full border border-white/20 bg-[#07170e] px-3 py-2 text-xs text-white placeholder-[#a1b2a8] focus:border-[#c5a059] focus:outline-none"
            />
            <textarea
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Escriba su reflexión clínica, duda o respuesta a la consigna..."
              className="w-full border border-white/20 bg-[#07170e] px-3 py-2 text-xs text-white placeholder-[#a1b2a8] focus:border-[#c5a059] focus:outline-none"
            />

            <button
              type="submit"
              disabled={submitting || !title.trim() || !body.trim()}
              className="btn-editorial btn-editorial-red w-full !py-2.5 !text-[11px] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" /> Publicar en el Foro
            </button>
          </form>
        </section>

        {/* Right: Threads List */}
        <section className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-tech text-[10px] tracking-[0.18em] text-[#c5a059] uppercase">
              HILOS DE DISCUSIÓN ({visiblePosts.length})
            </span>
            <select
              value={unitFilter}
              onChange={(e) => setUnitFilter(Number(e.target.value))}
              className="border border-white/20 bg-[#0d2e1c] px-3 py-1.5 font-mono-tech text-[11px] text-white focus:border-[#c5a059] focus:outline-none"
            >
              <option value={0}>Todas las unidades</option>
              {Array.from({ length: 11 }, (_, i) => i + 1).map((u) => (
                <option key={u} value={u}>
                  Unidad {String(u).padStart(2, '0')}
                </option>
              ))}
            </select>
          </div>

          {visiblePosts.length === 0 ? (
            <div className="upms-vip-card p-8 text-center">
              <MessageSquare className="mx-auto h-8 w-8 text-[#c5a059]" />
              <p className="mt-3 text-sm text-[#a1b2a8]">
                Aún no hay comentarios para esta unidad. ¡Sé el primero en publicar!
              </p>
            </div>
          ) : (
            visiblePosts.map((post) => (
              <article key={post.id} className="upms-vip-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="border border-[#c5a059]/60 bg-[#c5a059]/15 px-2 py-0.5 font-mono-tech text-[10px] text-[#e2c275]">
                      UNIDAD {String(post.unitNumber).padStart(2, '0')}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 font-mono-tech text-[10px] uppercase ${
                        post.role === 'docente'
                          ? 'bg-[#ff2e3b]/20 text-[#ff5a64]'
                          : 'bg-white/5 text-[#a1b2a8]'
                      }`}
                    >
                      {post.role === 'docente' ? (
                        <UserCheck className="h-3 w-3" />
                      ) : (
                        <Sparkles className="h-3 w-3" />
                      )}
                      {post.authorName}
                    </span>
                  </div>
                  <span className="font-mono-tech text-[10px] text-[#a1b2a8]">
                    {new Date(post.createdAtIso).toLocaleString('es-PY')}
                  </span>
                </div>

                <h3 className="font-heading mt-3 text-base font-bold text-white">
                  {post.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#d4e0d8]">
                  {post.body}
                </p>

                {post.replies.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                    {post.replies.map((rep) => (
                      <div
                        key={rep.id}
                        className="border-l-2 border-[#c5a059]/60 bg-black/30 px-3 py-2 text-xs"
                      >
                        <p className="font-mono-tech text-[10px] text-[#e2c275]">
                          {rep.authorName} ({rep.role})
                        </p>
                        <p className="mt-0.5 text-[#eef4f6]">{rep.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={replyTextByPost[post.id] || ''}
                    onChange={(e) =>
                      setReplyTextByPost((prev) => ({
                        ...prev,
                        [post.id]: e.target.value,
                      }))
                    }
                    placeholder="Responder a este hilo..."
                    className="flex-1 border border-white/15 bg-[#07170e] px-3 py-1.5 text-xs text-white placeholder-[#a1b2a8] focus:border-[#c5a059] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void handleReply(post.id)}
                    className="border border-[#c5a059]/60 bg-[#0d2e1c] px-3 py-1.5 font-mono-tech text-[10px] text-[#e2c275] uppercase hover:bg-[#c5a059] hover:text-[#07170e]"
                  >
                    Responder
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
