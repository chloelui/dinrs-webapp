import { API_URL, getAccessToken, saveSession } from "./session";

// helper that every API function uses
export async function request(path, options = {}) {
  const token = await getAccessToken();
  const headers = { ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const data = await response.json();
      if (data.error) message = data.error;
    } catch {
      // not JSON, so keep generic message
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}

const sendJson = (path, body) => request(path, {method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)});

export const signUp = (email, password) => sendJson("/auth/signup", { email, password });
export const logIn = async (email, password) =>
  saveSession(await sendJson("/auth/login", { email, password }));
export const getMe = () => request("/auth/me");

export const getAllUsers = () => request("/users");
export const getUserById = (id) => request(`/users/${id}`);
export const createUser = (formData) => request("/users", { method: "POST", body: formData });
export const updateUser = (id, formData) => request(`/users/${id}`, { method: "PUT", body: formData });
export const deleteUser = (id) => request(`/users/${id}`, { method: "DELETE" });
export const getConnections = (id) => request(`/users/${id}/connections`);
export const disconnectUser = (id, otherId) =>
  request(`/users/${id}/connections/${otherId}`, { method: "DELETE" });

export function buildUserFormData({ name, email, bio, major, graduationYear, image, halls, foods }) {
  const [firstName, ...restOfName] = name.trim().split(/\s+/);
  const formData = new FormData();
  formData.append("firstName", firstName);
  formData.append("lastName", restOfName.join(" "));
  formData.append("email", email.trim());
  formData.append("bio", bio.trim());
  formData.append("major", major.trim());
  formData.append("graduationYear", graduationYear.trim());
  formData.append("diningHalls", JSON.stringify(halls ?? []));
  formData.append("favoriteFoods", JSON.stringify(foods ?? []));
  if (image) formData.append("image", image);
  return formData;
}

export function buildUpdateFormData(changes) {
  const formData = new FormData();
  if ("name" in changes) {
    const [firstName, ...restOfName] = changes.name.trim().split(/\s+/);
    formData.append("firstName", firstName);
    formData.append("lastName", restOfName.join(" "));
  }
  for (const key of ["email", "bio", "major", "graduationYear"]) {
    if (key in changes) formData.append(key, changes[key]);
  }
  if ("halls" in changes) formData.append("diningHalls", JSON.stringify(changes.halls));
  if ("foods" in changes) formData.append("favoriteFoods", JSON.stringify(changes.foods));
  if (changes.photoFile) formData.append("image", changes.photoFile);
  else if ("photoFile" in changes) formData.append("removeImage", "true");
  return formData;
}

export function userToProfile(user) {
  return {
    id: user.id,
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    graduationYear: user.graduationYear,
    major: user.major,
    bio: user.bio,
    halls: user.diningHalls,
    foods: user.favoriteFoods,
    photoUrl: user.profilePicture ?? "",
  };
}