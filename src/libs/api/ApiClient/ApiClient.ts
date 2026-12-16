import axios from "axios";

const apiClient = axios.create({
  baseURL: "https://be.daalushijab.bantuit.my.id",
});

type MasterActivityConfig = {
  endpoint: string;
  page: string;
};

const MASTER_ACTIVITY_CONFIG: MasterActivityConfig[] = [
  { endpoint: "/api/customer", page: "customer" },
  { endpoint: "/api/category", page: "category" },
  { endpoint: "/api/item", page: "item" },
  { endpoint: "/api/project", page: "project" },
  { endpoint: "/api/payment-method", page: "payment method" },
  { endpoint: "/api/payment-type", page: "payment type" },
  { endpoint: "/api/voucher", page: "voucher" },
  { endpoint: "/api/role", page: "role" },
  { endpoint: "/api/users", page: "user" },
  { endpoint: "/api/pic", page: "PIC" },
  { endpoint: "/api/service-type", page: "service type" },
  { endpoint: "/api/email-sender", page: "email sender" },
];

type MasterActivityBody = {
  name?: string;
  category_name?: string;
  role?: string;
  username?: string;
  email?: string;
};

/**
 * Find the activity log page of an endpoint.
 * @param {string} url - Request URL
 * @returns {MasterActivityConfig | undefined} - Matching config
 */
const getActivityConfig = (url: string): MasterActivityConfig | undefined => MASTER_ACTIVITY_CONFIG.find((config) => url.startsWith(config.endpoint));

/**
 * Read the user name from the cookie.
 * @returns {string} - User name
 */
const getActivityUserName = (): string => {
  const cookie = document.cookie.split("; ").find((value) => value.startsWith("quoteflow_username="));

  return cookie ? decodeURIComponent(cookie.split("=").slice(1).join("=")) : "string";
};

/**
 * Parse the request body.
 * @param {MasterActivityBody | string | undefined} data - Request body
 * @returns {MasterActivityBody} - Parsed body
 */
const getActivityBody = (data: MasterActivityBody | string | undefined): MasterActivityBody => {
  if (!data) {
    return {};
  }

  return typeof data === "string" ? JSON.parse(data) : data;
};

/**
 * Get the record name from the request body.
 * @param {MasterActivityBody} data - Request body
 * @returns {string} - Record name
 */
const getActivityName = (data: MasterActivityBody): string => data.name ?? data.category_name ?? data.role ?? data.username ?? data.email ?? "";

/**
 * Map the request method to an activity action.
 * @param {string} method - Request method
 * @returns {"create" | "edit" | "view"} - Activity action
 */
const getActivityAction = (method: string): "create" | "edit" | "view" => {
  if (method === "POST") {
    return "create";
  }

  return method === "PUT" || method === "PATCH" ? "edit" : "view";
};

apiClient.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("access_token");

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

apiClient.interceptors.response.use(async (response) => {
  const url = response.config.url ?? "";
  const config = getActivityConfig(url);
  const method = response.config.method?.toUpperCase();

  if (config && !url.startsWith("/api/activity-log") && method && (method === "GET" || method === "POST" || method === "PUT" || method === "PATCH")) {
    const action = getActivityAction(method);
    const name = getActivityName(getActivityBody(response.config.data));
    const description = action === "view"
      ? `melihat page ${config.page}`
      : `melakukan ${action} data ${config.page} name: ${name}`;

    try {
      await apiClient.post("/api/activity-log", {
        user_name: getActivityUserName(),
        action,
        page: config.page,
        description,
      });
    } catch (error) {
      // The record is already saved: reporting a failure would make the user save it twice.
      if (action === "view") {
        throw error;
      }
    }
  }

  return response;
});

export default apiClient;

