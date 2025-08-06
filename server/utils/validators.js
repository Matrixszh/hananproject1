import validator from 'validator';

export function validateEmail(email) {
  return validator.isEmail(email);
}

export function validateUsername(username) {
  // Username should be 3-30 characters, alphanumeric with underscores and hyphens
  const usernameRegex = /^[a-zA-Z0-9_-]{3,30}$/;
  return usernameRegex.test(username);
}

export function validateName(name) {
  // Name should be 2-50 characters, letters and spaces only
  const nameRegex = /^[a-zA-Z\s]{2,50}$/;
  return nameRegex.test(name.trim());
}