import { useState, type FormEvent } from 'react';
import { Check, UserCheck, Volume2, X } from 'lucide-react';
import type { StudentProfile, StudentSex } from '../../application/storage';

interface StudentRegistrationModalProps {
  open: boolean;
  profile: StudentProfile;
  onSave: (profile: StudentProfile) => void;
  onClose: () => void;
}

export function StudentRegistrationModal({
  open,
  profile,
  onSave,
  onClose,
}: StudentRegistrationModalProps) {
  const [name, setName] = useState(
    profile.name === 'Estudiante de Medicina — UPMS CDE' ? '' : profile.name,
  );
  const [cedula, setCedula] = useState(profile.cedula);
  const [sex, setSex] = useState<StudentSex>(profile.sex);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim() || 'Estudiante de Medicina — UPMS CDE',
      cedula: cedula.trim(),
      sex,
      registered: true,
    });
    onClose();
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
      <div className="w-full max-w-lg border border-[#c5a059]/60 bg-[#07170e] shadow-2xl">
        <header className="flex items-center justify-between border-b border-white/12 bg-[#0d2e1c] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <UserCheck className="h-5 w-5 text-[#e2c275]" />
            <div>
              <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#e2c275] uppercase">
                Cabina de Simulación UPMS · Registro
              </p>
              <h2 className="font-heading text-base font-bold text-white">
                Identificación del Estudiante y Voz Clínica
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar registro"
            className="flex h-8 w-8 items-center justify-center border border-white/20 text-white hover:border-[#c5a059]"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <p className="text-xs leading-relaxed text-[#a1b2a8]">
            Al registrarte como <strong className="text-white">Alumno</strong> o{' '}
            <strong className="text-white">Alumna</strong>, las preguntas preestablecidas del
            Médico Tratante se doblan automáticamente con la voz correspondiente en toda la sesión.
          </p>

          <div>
            <label className="mb-2 block font-mono-tech text-[11px] tracking-[0.14em] text-[#e2c275] uppercase">
              Perfil de Voz del Médico Tratante
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSex('M')}
                className={`flex flex-col items-start gap-1 border p-3.5 text-left transition-colors ${
                  sex === 'M'
                    ? 'border-[#c5a059] bg-[#0f3822] text-white'
                    : 'border-white/15 bg-black/35 text-[#a1b2a8] hover:border-white/35 hover:text-white'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-heading text-sm font-bold">Alumno</span>
                  <Volume2
                    className={`h-4 w-4 ${sex === 'M' ? 'text-[#e2c275]' : 'text-[#a1b2a8]'}`}
                  />
                </div>
                <span className="font-mono-tech text-[11px] text-[#e2c275]">
                  Voz Masculina · Médico
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSex('F')}
                className={`flex flex-col items-start gap-1 border p-3.5 text-left transition-colors ${
                  sex === 'F'
                    ? 'border-[#c5a059] bg-[#0f3822] text-white'
                    : 'border-white/15 bg-black/35 text-[#a1b2a8] hover:border-white/35 hover:text-white'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-heading text-sm font-bold">Alumna</span>
                  <Volume2
                    className={`h-4 w-4 ${sex === 'F' ? 'text-[#e2c275]' : 'text-[#a1b2a8]'}`}
                  />
                </div>
                <span className="font-mono-tech text-[11px] text-[#e2c275]">
                  Voz Femenina · Médica
                </span>
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="upms-student-name"
                className="mb-1.5 block font-mono-tech text-[10px] tracking-[0.14em] text-[#a1b2a8] uppercase"
              >
                Nombre y Apellido
              </label>
              <input
                id="upms-student-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej.: Lucas Giménez"
                className="w-full border border-white/20 bg-black/50 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#c5a059] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="upms-student-ci"
                className="mb-1.5 block font-mono-tech text-[10px] tracking-[0.14em] text-[#a1b2a8] uppercase"
              >
                Cédula / Registro (Opcional)
              </label>
              <input
                id="upms-student-ci"
                type="text"
                value={cedula}
                onChange={(e) => setCedula(e.target.value)}
                placeholder="Ej.: 5.432.190"
                className="w-full border border-white/20 bg-black/50 px-3 py-2 font-mono-tech text-sm text-white placeholder:text-white/35 focus:border-[#c5a059] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="border border-white/20 px-3.5 py-2 font-mono-tech text-xs text-[#a1b2a8] hover:border-white/40 hover:text-white"
            >
              Cancelar
            </button>
            <button type="submit" className="btn-editorial btn-editorial-gold !py-2 !px-4 !text-xs">
              <Check className="h-4 w-4" /> Guardar Perfil
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
