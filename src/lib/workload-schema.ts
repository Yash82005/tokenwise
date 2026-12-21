
import { z } from "zod";

export const taskTypes = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;

export const workloadSchema = z.object({
  id: z.string().min(1, "Workload ID is required"),
  name: z.string().trim().min(1, "Workload name is required").max(100),
  currentModelId: z.string().min(1, "Select a model"),
  requestsPerMonth: z.number().finite().min(0).max(1_000_000_000),
  inputTokens: z.number().finite().min(0).max(10_000_000),
  outputTokens: z.number().finite().min(0).max(10_000_000),
  task: z.enum(taskTypes),
  minimumQuality: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
  ]),
  repeatedPrefixShare: z.number().finite().min(0).max(1),
  batchEligibleShare: z.number().finite().min(0).max(1),
  easyRequestShare: z.number().finite().min(0).max(1),
  cacheHitRate: z.number().finite().min(0).max(1).optional(),
});

export type ValidatedWorkload = z.infer<typeof workloadSchema>;

export const workloadIntakeSchema = z.object({
  name: z.string().trim().min(1).max(100),
  provider: z.string().min(1),
  modelName: z.string().min(1),
  requestsPerMonth: z.number().finite().min(0),
  inputTokens: z.number().finite().min(0),
  outputTokens: z.number().finite().min(0),
  task: z.enum(taskTypes),
  minimumQuality: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
  ]),
  repeatedPrefixShare: z.number().finite().min(0).max(1),
  batchEligibleShare: z.number().finite().min(0).max(1),
  easyRequestShare: z.number().finite().min(0).max(1),
});

export type WorkloadIntake = z.infer<typeof workloadIntakeSchema>;
