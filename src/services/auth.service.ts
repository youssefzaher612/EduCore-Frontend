import { apiRequest, jsonBody } from "./api-client";
import type { LoginResult, Membership, Session } from "./api-types";

export const authService = {
  login(email: string, password: string, tenantId?: string) {
    return apiRequest<LoginResult>("/auth/login", {
      method: "POST", body: jsonBody({ email, password, tenantId }),
    });
  },
  session() { return apiRequest<Session>("/auth/session"); },
  logout() { return apiRequest<void>("/auth/logout", { method: "POST" }); },
  switchTenant(tenantId: string) {
    return apiRequest<LoginResult>("/auth/switch-tenant", { method: "POST", body: jsonBody({ tenantId }) });
  },
  requestPasswordReset(email: string) {
    return apiRequest<void>("/auth/forgot-password", { method: "POST", body: jsonBody({ email }) });
  },
  resetPassword(token: string, newPassword: string) {
    return apiRequest<void>("/auth/reset-password", { method: "POST", body: jsonBody({ token, newPassword }) });
  },
  acceptInvitation(token: string, fullName: string, password: string) {
    return apiRequest<void>("/auth/accept-invitation", { method: "POST", body: jsonBody({ token, fullName, password }) });
  },
  memberships() { return apiRequest<Membership[]>("/auth/memberships"); },
  invite(input: { email: string; fullName?: string; role: string; permissions?: string[] }) {
    return apiRequest<{ invitationId: string; email: string; expiresAt: string; developmentToken: string | null }>(
      "/auth/invitations", { method: "POST", body: jsonBody(input) },
    );
  },
  updateMembership(membershipId: string, input: { role?: string; permissions?: string[]; status?: string }) {
    return apiRequest<Membership>(`/auth/memberships/${membershipId}`, { method: "PATCH", body: jsonBody(input) });
  },
};
