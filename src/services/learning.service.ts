import { apiRequest, jsonBody, queryString } from "./api-client";
import type { AiJob, FileDownloadTicket, FileUploadTicket } from "./api-types";

export const learningService = {
  aiJobs(cursor?: string, limit = 50) { return apiRequest<{ items: AiJob[]; nextCursor: string | null }>(`/ai/jobs${queryString({ cursor, limit })}`); },
  aiJob(id: string) { return apiRequest<AiJob>(`/ai/jobs/${id}`); },
  createAiExam(input: { groupId: string; subject: string; topic: string; questionCount: number; totalMarks: number; instructions?: string }) {
    return apiRequest<AiJob>("/ai/exams", { method: "POST", body: jsonBody(input) });
  },
  reviewAiJob(id: string, input: { approve: boolean; notes?: string }) {
    return apiRequest<unknown>(`/ai/jobs/${id}/review`, { method: "POST", body: jsonBody(input) });
  },
  createUpload(input: { fileName: string; contentType: string; sizeBytes: number; groupId?: string; isVideo: boolean }) {
    return apiRequest<FileUploadTicket>("/files/uploads", { method: "POST", body: jsonBody(input) });
  },
  async uploadFile(file: File, groupId?: string, isVideo = false) {
    const ticket = await this.createUpload({ fileName: file.name, contentType: file.type || "application/octet-stream", sizeBytes: file.size, groupId, isVideo });
    const uploaded = await fetch(ticket.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type || "application/octet-stream" }, body: file });
    if (!uploaded.ok) throw new Error(`فشل رفع الملف (${uploaded.status}).`);
    await this.completeUpload(ticket.fileId);
    return ticket;
  },
  completeUpload(fileId: string) { return apiRequest<unknown>(`/files/${fileId}/complete`, { method: "POST" }); },
  downloadTicket(fileId: string) { return apiRequest<FileDownloadTicket>(`/files/${fileId}/download`); },
  notify(input: { channel: string; recipient: string; template: string; subject: string; body: string; studentId?: string }) {
    return apiRequest<{ id: string }>("/notifications", { method: "POST", body: jsonBody(input) });
  },
  communicationPreferences(studentId: string) {
    return apiRequest<{ studentId: string; channel: string; optIn: boolean; updatedAt: string }[]>(`/students/${studentId}/communication-preferences/`);
  },
  setCommunicationPreference(studentId: string, input: { channel: string; optIn: boolean }) {
    return apiRequest<unknown>(`/students/${studentId}/communication-preferences/`, { method: "PUT", body: jsonBody(input) });
  },
};
