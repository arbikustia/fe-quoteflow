import { z } from "zod";

export type MutationMessages = {
  success: string;
  failure: string;
};

/** Action meta of an RTK Query request. */
export const MutationMetaSchema = z.object({ arg: z.object({ type: z.literal("mutation"), endpointName: z.string() }) });

/** API response that reports a failure with HTTP 200. */
export const FailedResponseSchema = z.object({
  status: z.literal(false),
  messages: z.union([z.string(), z.array(z.string())]).nullish(),
});
