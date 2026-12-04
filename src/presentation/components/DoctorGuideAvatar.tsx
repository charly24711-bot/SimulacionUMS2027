interface DoctorGuideAvatarProps {
  isSpeaking: boolean;
  className?: string;
}

/**
 * 3D Doctor Guide Avatar:
 * Renders the studio 3D doctor portrait cleanly without artificial mouth overlays,
 * switching to an optional real Flow loop video (`doctor_3d_guide.mp4`) if provided
 * and pulsing with a clinical voice halo while speaking.
 */
export function DoctorGuideAvatar({ isSpeaking, className = '' }: DoctorGuideAvatarProps) {
  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-full transition-transform duration-300 ${
        isSpeaking ? 'scale-105' : 'scale-100'
      } ${className}`}
    >
      <img
        src="/assets/images/doctor_3d_guide.jpg"
        alt="Tutor Clínico 3D UPMS"
        className={`h-full w-full object-cover object-top transition-transform duration-700 ${
          isSpeaking ? 'scale-[1.06]' : 'animate-doctor-nod'
        }`}
      />
    </div>
  );
}
