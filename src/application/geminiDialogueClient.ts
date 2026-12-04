import {
  resolveAutonomousPatientReply,
  type PatientDialogueResponse,
  type PatientSceneSpec,
} from '../domain/dialogue/patientDialogue';

export interface HistoryTurn {
  speaker: 'patient' | 'doctor';
  text: string;
}

export async function askPatientWithGemini(
  scene: PatientSceneSpec,
  question: string,
  history: HistoryTurn[],
): Promise<PatientDialogueResponse & { usedAi: boolean }> {
  // Always resolve against the local curated bank first if it has a pre-recorded voice audioUrl
  const localMatch = resolveAutonomousPatientReply(scene, question);
  if (localMatch.matchedQuestionId && localMatch.audioUrl) {
    return { ...localMatch, usedAi: false };
  }

  try {
    const resp = await fetch('/api/patient/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scene, question, history }),
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = (await resp.json()) as {
      replyText?: string;
      clinicalClue?: string;
      matchedQuestionId?: string;
    };
    if (!data.replyText) throw new Error('Empty replyText');
    const matchedOption = scene.questions.find((q) => q.id === data.matchedQuestionId);
    return {
      replyText: data.replyText,
      clinicalClue: data.clinicalClue || '',
      cameraPreset: matchedOption?.cameraPreset ?? 'face',
      matchedQuestionId: data.matchedQuestionId,
      audioUrl: matchedOption?.audioUrl,
      category: matchedOption?.category,
      usedAi: true,
    };
  } catch {
    return { ...localMatch, usedAi: false };
  }
}

export async function synthesizeGeminiPatientVoice(
  text: string,
  sex: 'M' | 'F',
  urgent: boolean,
  role: 'patient' | 'doctor' = 'patient',
): Promise<string | null> {
  try {
    const resp = await fetch('/api/patient/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, sex, urgent, role }),
    });
    if (!resp.ok) return null;
    const blob = await resp.blob();
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}
