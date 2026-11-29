import axios from "axios";
import Router from "next/router";
import { TOKEN_HEADER, TOKEN_STORAGE_KEY } from "@/src/constants/appConstants";

export const api = axios.create();

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem(TOKEN_STORAGE_KEY);
        if (token) {
            config.headers[TOKEN_HEADER] = token;
        }
        return config;
    }
)

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        if (status === 401 || status === 403) {
            Router.replace("/auth/sign-in");
        }
        return Promise.reject(error);
    }
);
