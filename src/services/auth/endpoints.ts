export const AUTH_ENDPOINTS = {
  login: "/api/v1/auth/login",
  register: "/api/v1/auth/register",
  logout: "/api/v1/auth/logout",
  me: "/api/v1/users/me",
  changePassword: "/api/v1/users/me/password",
  businesses: "/api/v1/businesses",
  myBusiness: "/api/v1/businesses/me",
} as const;
