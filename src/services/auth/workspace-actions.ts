"use server";

import { redirect } from "next/navigation";
import { WORKSPACE_AUTH, safeWorkspaceNext, type WorkspaceRole } from "@/lib/workspace-auth";
import type { ChangePasswordPayload } from "@/types/auth";
import { changeWorkspacePassword, signInWorkspace, signOutWorkspace } from "./workspace-session";

export type WorkspaceSignInState = { error: string | null };

async function signIn(role: WorkspaceRole, formData: FormData): Promise<WorkspaceSignInState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!email.trim() || !password) return { error: "Isi email dan kata sandi." };

  const result = await signInWorkspace(role, { email, password });
  if (!result.ok) return { error: result.message };

  redirect(safeWorkspaceNext(role, formData.get("next")));
}

async function signOut(role: WorkspaceRole): Promise<never> {
  await signOutWorkspace(role);
  redirect(WORKSPACE_AUTH[role].loginPath);
}

export async function signInAdminAction(_prev: WorkspaceSignInState, formData: FormData) {
  return signIn("admin", formData);
}

export async function signInPengelolaAction(_prev: WorkspaceSignInState, formData: FormData) {
  return signIn("pengelola", formData);
}

export async function changeAdminPasswordAction(payload: ChangePasswordPayload) {
  return changeWorkspacePassword("admin", payload);
}

export async function changePengelolaPasswordAction(payload: ChangePasswordPayload) {
  return changeWorkspacePassword("pengelola", payload);
}

export async function logoutAdminAction() {
  return signOut("admin");
}

export async function logoutPengelolaAction() {
  return signOut("pengelola");
}
