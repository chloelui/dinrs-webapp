import { request } from "./users";

function post(path) {
    return request(path, { method: "POST" });
}

export function getRequests(meId) {
    return request(`/requests/${meId}`);
}

export function sendRequest(meId, otherId) {
    return post(`/requests/${meId}/to/${otherId}`);
}

export function cancelRequest(meId, otherId) {
    return request(`/requests/${meId}/to/${otherId}`, { method: "DELETE" });
}

export function acceptRequest(meId, otherId) {
    return post(`/requests/${meId}/from/${otherId}/accept`);
}

export function declineRequest(meId, otherId) {
    return post(`/requests/${meId}/from/${otherId}/decline`);
}