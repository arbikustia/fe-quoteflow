import apiClient from "@/libs/api/ApiClient/ApiClient";
import { apiRtkClient } from "@/libs/ApiRtkServices/apiRtkClient";

import ENDPOINT from "@/constants/endpoint.constant";

import type {
  PdfCreatePayload,
  PdfListParams,
  PdfListResponse,
  PdfMutationResponse,
  PdfUpdatePayload,
} from "@/modules/master-data/master-pdf/MasterPdf.type";

const PDF_TAG = "SettingPdf";

/**
 * Load the active notes at the moment a PDF is generated, so the document never uses a cached version.
 * @returns {Promise<string | null>} - Notes HTML, or null when no notes are active
 */
export const loadActivePdfNotes = async (): Promise<string | null> => {
  const response = await apiClient.get<PdfMutationResponse>(ENDPOINT.MASTER_PDF.ACTIVE);

  return response.data.data?.keterangan || null;
};

export const masterPdfService = apiRtkClient.injectEndpoints({
  endpoints: (builder) => ({
    getPdfs: builder.query<PdfListResponse, PdfListParams>({
      query: (params) => ({
        url: ENDPOINT.MASTER_PDF.PAGED,
        method: "GET",
        params: {
          PageNumber: params.pageNumber,
          PageSize: params.pageSize,
          SearchTerm: params.searchTerm,
        },
      }),
      providesTags: [PDF_TAG],
    }),
    getPdfById: builder.query<PdfMutationResponse, string>({
      query: (id) => ({ url: `${ENDPOINT.MASTER_PDF.DETAIL}/${id}`, method: "GET" }),
      providesTags: [PDF_TAG],
    }),
    createPdf: builder.mutation<PdfMutationResponse, PdfCreatePayload>({
      query: (body) => ({ url: ENDPOINT.MASTER_PDF.CREATE, method: "POST", data: body }),
      invalidatesTags: [PDF_TAG],
    }),
    updatePdf: builder.mutation<PdfMutationResponse, PdfUpdatePayload>({
      query: ({ id, ...body }) => ({ url: `${ENDPOINT.MASTER_PDF.DETAIL}/${id}`, method: "PUT", data: body }),
      invalidatesTags: [PDF_TAG],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetPdfsQuery,
  useGetPdfByIdQuery,
  useCreatePdfMutation,
  useUpdatePdfMutation,
} = masterPdfService;
