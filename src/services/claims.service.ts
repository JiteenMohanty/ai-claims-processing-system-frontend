import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';
import type {
  AiAnalysisResult,
  Claim,
  ClaimDetail,
  ClaimDocument,
  ClaimStatusHistory,
  CreateClaimRequest,
  UpdateClaimRequest,
  ClaimActionRequest,
  Page,
  PaginationParams,
} from '../types';

export const claimsService = {
  getAll: async (
    params?: PaginationParams & { status?: string; search?: string },
  ): Promise<Page<Claim>> => {
    const { data } = await axiosInstance.get<Page<Claim>>(ENDPOINTS.CLAIMS.BASE, { params });
    return data;
  },

  getById: async (id: string): Promise<ClaimDetail> => {
    // The backend claim endpoint returns a flat claim; compose the detail view by
    // fetching related documents and AI analysis best-effort (a freshly created
    // claim has neither yet, so 404s here are expected and swallowed).
    const { data: claim } = await axiosInstance.get<Claim>(ENDPOINTS.CLAIMS.DETAIL(id));

    const documents = await axiosInstance
      .get<ClaimDocument[]>(ENDPOINTS.DOCUMENTS.LIST_BY_CLAIM(id))
      .then((r) => r.data)
      .catch(() => [] as ClaimDocument[]);

    const aiAnalysis = await axiosInstance
      .get<AiAnalysisResult>(ENDPOINTS.AI_ANALYSIS.GET_BY_CLAIM(id))
      .then((r) => r.data)
      .catch(() => undefined);

    return { ...claim, documents, statusHistory: [], aiAnalysis };
  },

  create: async (payload: CreateClaimRequest): Promise<Claim> => {
    // The <input type="date"> control yields a date-only string (YYYY-MM-DD) but the
    // backend field is a LocalDateTime — append a midnight time component so Jackson
    // can parse it.
    const body: CreateClaimRequest = {
      ...payload,
      incidentDate:
        payload.incidentDate && !payload.incidentDate.includes('T')
          ? `${payload.incidentDate}T00:00:00`
          : payload.incidentDate,
    };
    const { data } = await axiosInstance.post<Claim>(ENDPOINTS.CLAIMS.BASE, body);
    return data;
  },

  update: async (id: string, payload: UpdateClaimRequest): Promise<Claim> => {
    const { data } = await axiosInstance.put<Claim>(ENDPOINTS.CLAIMS.DETAIL(id), payload);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await axiosInstance.delete(ENDPOINTS.CLAIMS.DETAIL(id));
  },

  approve: async (id: string, payload?: ClaimActionRequest): Promise<Claim> => {
    const { data } = await axiosInstance.post<Claim>(ENDPOINTS.CLAIMS.APPROVE(id), payload ?? {});
    return data;
  },

  reject: async (id: string, payload?: ClaimActionRequest): Promise<Claim> => {
    const { data } = await axiosInstance.post<Claim>(ENDPOINTS.CLAIMS.REJECT(id), payload ?? {});
    return data;
  },

  getStatusHistory: async (id: string): Promise<ClaimStatusHistory[]> => {
    const { data } = await axiosInstance.get<ClaimStatusHistory[]>(
      ENDPOINTS.CLAIMS.STATUS_HISTORY(id),
    );
    return data;
  },
};
