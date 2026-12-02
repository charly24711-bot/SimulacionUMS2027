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
    return {
      replyText: data.replyText,
      clinicalClue: data.clinicalClue || '',
      cameraPreset: 'face',
      matchedQuestionId: data.matchedQuestionId,
      usedAi: true,
    };
  } catch {
    const fallback = resolveAutonomousPatientReply(scene, question);
    return { ...fallback, usedAi: false };
  }
}

export async function synthesizeGeminiPatientVoice(
  text: string,
  sex: 'M' | 'F',
  urgent: boolean,
): Promise<string | null> {
  try {
    const resp = await fetch('/api/patient/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, sex, urgent }),
    });
    if (!resp.ok) return null;
    const blob = await resp.blob();
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}
