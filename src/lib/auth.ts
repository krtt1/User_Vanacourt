// decodeJWT.ts
export interface DecodedToken {
  user_id: string;
  user_name?: string;
}

export const decodeJWT = (token: string): DecodedToken | null => {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;

    const decodedPayload = JSON.parse(atob(payload));
    return {
      user_id: decodedPayload.user_id || decodedPayload.id,
      user_name: decodedPayload.user_name,
    };
  } catch (err) {
    console.error("decodeJWT error:", err);
    return null;
  }
};
