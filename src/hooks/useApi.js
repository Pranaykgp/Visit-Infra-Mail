import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { auth, dashboard, tabs, contacts, ai, pipeline } from '../api/client';

// ── Auth ──
export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: auth.me,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

// ── Dashboard ──
export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboard.get,
    refetchInterval: 30000,
  });
}

// ── Tabs ──
export function useImportant() {
  return useQuery({ queryKey: ['tabs', 'important'], queryFn: tabs.important });
}

export function usePending() {
  return useQuery({ queryKey: ['tabs', 'pending'], queryFn: tabs.pending });
}

export function useFailed() {
  return useQuery({ queryKey: ['tabs', 'failed'], queryFn: tabs.failed });
}

export function useFollowUps() {
  return useQuery({ queryKey: ['tabs', 'followups'], queryFn: tabs.followups });
}

// ── Contacts ──
export function useContacts() {
  return useQuery({ queryKey: ['contacts'], queryFn: contacts.list });
}

export function useContact(email) {
  return useQuery({
    queryKey: ['contacts', email],
    queryFn: () => contacts.get(email),
    enabled: !!email,
  });
}

export function useContactTasks(email) {
  return useQuery({
    queryKey: ['contacts', email, 'tasks'],
    queryFn: () => contacts.tasks(email),
    enabled: !!email,
  });
}

export function useContactThreads(email) {
  return useQuery({
    queryKey: ['contacts', email, 'threads'],
    queryFn: () => contacts.threads(email),
    enabled: !!email,
  });
}

export function useThread(email, threadID) {
  return useQuery({
    queryKey: ['contacts', email, 'threads', threadID],
    queryFn: () => contacts.thread(email, threadID),
    enabled: !!email && !!threadID,
  });
}

// ── AI Mutations ──
export function useAnalyze(email) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => ai.analyze(email),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['contacts', email] });
    },
  });
}

export function useSuggestReply(email) {
  return useMutation({
    mutationFn: () => ai.suggestReply(email),
  });
}

export function useSendReply(email) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => ai.sendReply(email, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['contacts', email, 'threads'] });
      qc.invalidateQueries({ queryKey: ['tabs'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

// ── Pipeline ──
export function useRunPipeline() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: pipeline.run,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tabs'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['contacts'] });
    },
  });
}
