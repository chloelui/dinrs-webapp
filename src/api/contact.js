import { request } from "./users";

export const sendContactMessage = (values) => request("/contact", { method: "POST", headers: { "Content-Type": "application/json"}, body: JSON.stringify(values) });