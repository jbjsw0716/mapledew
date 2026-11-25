import { demoAccount, demoAdmin } from './demoIdentity';

export const emailExampleCode = '425716';
export const codeLifetimeMs = 5 * 60 * 1000;
export const codeCooldownMs = 30 * 1000;

// 이메일 주소의 형식과 미리 가입된 예시 계정을 확인한다.
export function emailError(address) {
  const email = address.trim().toLowerCase();
  if (!email) return '이메일을 입력해 주세요.';
  if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email) || email.split('@')[0].length > 64) {
    return '이메일 주소를 다시 확인해 주세요.';
  }
  if ([demoAccount.email, demoAdmin.email].includes(email)) return '이미 연결된 이메일이에요. 기존 계정으로 로그인해 통합 계정에서 연결하세요.';
  return '';
}

// 가입 폼에 입력한 포맷, 중복 예시와 확인 일치 여부를 검사한다.
export function nicknameError(nickname) {
  return /^[가-힣a-zA-Z0-9 _-]{2,20}$/.test(nickname.trim()) ? '' : '한글·영문·숫자·공백·밑줄·하이픈을 사용해 2~20자로 입력해 주세요.';
}

export function passwordError(password, username) {
  const length = [...password].length;
  if (length < 15 || length > 128) return '비밀번호를 15~128자로 입력해 주세요.';
  if (new Set(password.toLowerCase()).size < 5 || /password|1234567890|qwertyuiop/i.test(password) ||
    (username.trim() && password.toLowerCase().includes(username.trim().toLowerCase()))) {
    return '익숙한 연속 문자열이나 아이디가 들어간 비밀번호는 피해주세요.';
  }
  return '';
}

export function validateSignup(values, verifiedEmail) {
  const { username, nickname, email, password, confirmation, consent } = values;
  const errors = {};
  if (!/^[a-z][a-z0-9_]{3,19}$/.test(username.trim())) errors.username = '영문 소문자로 시작하는 4~20자의 영문 소문자, 숫자, 밑줄을 사용해 주세요.';
  else if ([demoAccount.username, demoAdmin.username].includes(username.trim())) errors.username = '이미 사용 중인 예시 아이디예요.';
  const invalidNickname = nicknameError(nickname);
  if (invalidNickname) errors.nickname = invalidNickname;
  const invalidEmail = emailError(email);
  if (invalidEmail) errors.email = invalidEmail;
  else if (verifiedEmail !== email.trim().toLowerCase()) errors.code = '이메일 인증을 완료해 주세요.';
  const invalidPassword = passwordError(password, username);
  if (invalidPassword) errors.password = invalidPassword;
  if (!confirmation || password !== confirmation) errors.confirmation = '비밀번호와 같은 값을 입력해 주세요.';
  if (!consent) errors.consent = '이용약관과 개인정보 안내를 확인해 주세요.';
  return errors;
}
