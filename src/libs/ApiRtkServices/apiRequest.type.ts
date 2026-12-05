import type { AxiosRequestConfig } from "axios";
import { z } from "zod";

/** Error body of the API: its own envelope, or the ASP.NET validation format. */
export const ApiErrorBodySchema = z.object({
  messages: z.union([z.string(), z.array(z.string())]).nullish(),
  errors: z.partialRecord(z.string(), z.array(z.string())).nullish(),
});

/** Text field of a record. Other value types are ignored. */
const UniqueTextSchema = z.string().nullish().catch(undefined);

/** Fields that can be compared when looking for duplicates. */
export const UniqueRecordSchema = z.object({
  id: UniqueTextSchema,
  name: UniqueTextSchema,
  category_name: UniqueTextSchema,
  code: UniqueTextSchema,
  email: UniqueTextSchema,
  role: UniqueTextSchema,
  username: UniqueTextSchema,
});

export const UniqueListSchema = z.object({ data: z.array(UniqueRecordSchema) });

export type UniqueRecord = z.infer<typeof UniqueRecordSchema>;

export type UniqueField = Exclude<keyof UniqueRecord, "id">;

/** Fields that must not match another record of the list behind `url`. */
export type UniqueRule = {
  url: string;
  fields: UniqueField[];
  id?: string;
};

export type ApiRequestConfig = AxiosRequestConfig & {
  unique?: UniqueRule;
};
