import { parsePhoneNumberFromString } from "libphonenumber-js/min";

/** Validate explicit international numbers without assuming a user's country. */
export function validateProfile({ displayName = "", whatsappNumber = "" }) {
  const name = displayName.trim().replace(/\s+/g, " ");
  const input = whatsappNumber.trim();
  const errors = {};
  if (
    name.length < 2 ||
    name.length > 80 ||
    /[<>\u0000-\u001f\u007f]/u.test(displayName)
  ) {
    errors.displayName = "invalidDisplayName";
  }
  const phone = input.startsWith("+")
    ? parsePhoneNumberFromString(input)
    : null;
  if (!phone?.isValid() || !/^\+[1-9]\d{7,14}$/.test(phone.number)) {
    errors.whatsappNumber = "invalidWhatsappNumber";
  }
  return {
    errors,
    valid: Object.keys(errors).length === 0,
    value: { displayName: name, whatsappNumber: phone?.number ?? input },
  };
}

const authErrorKeys = {
  "auth/sign-out-failed": "authSignOutFailed",
  "auth/session-failed": "sessionExpired",
  "auth/invalid-user-token": "sessionExpired",
  "auth/user-token-expired": "sessionExpired",
  "auth/unauthorized-continue-uri": "authUnavailable",
  "auth/popup-closed-by-user": "authCancelled",
  "auth/cancelled-popup-request": "authCancelled",
  "auth/popup-blocked": "authPopupBlocked",
  "auth/network-request-failed": "networkUnavailable",
  "auth/too-many-requests": "authRateLimited",
  "auth/user-disabled": "authAccountUnavailable",
  "auth/account-exists-with-different-credential": "authAccountConflict",
  "auth/operation-not-allowed": "authUnavailable",
  "auth/unauthorized-domain": "authUnavailable",
  "auth/invalid-api-key": "authUnavailable",
  "auth/configuration-not-found": "authUnavailable",
  "auth/web-storage-unsupported": "authStorageUnavailable",
  "permission-denied": "profileAccessUnavailable",
  unavailable: "networkUnavailable",
  "deadline-exceeded": "networkUnavailable",
};

/** Only known, catalogued messages cross the backend/UI boundary. */
export function getAuthErrorKey(error, fallback = "authFailed") {
  return authErrorKeys[error?.code] ?? fallback;
}
