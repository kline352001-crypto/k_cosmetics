const SPECIAL = /[~`!@#$%^&*()_\-={}[\]|; :<>,.?/]/;

export function validateMemberPassword(
  password: string,
  loginId: string
): string | null {
  if (password.length < 8 || password.length > 16) {
    return "비밀번호는 8~16자여야 합니다.";
  }
  if (/\s/.test(password)) {
    return "비밀번호에 공백을 사용할 수 없습니다.";
  }

  let kinds = 0;
  if (/[a-z]/.test(password)) kinds++;
  if (/[A-Z]/.test(password)) kinds++;
  if (/[0-9]/.test(password)) kinds++;
  if (SPECIAL.test(password)) kinds++;
  if (kinds < 2) {
    return "영문 대·소문자, 숫자, 특수문자 중 2가지 이상을 조합해 주세요.";
  }

  if (/(.)\1{2,}/.test(password)) {
    return "동일한 문자를 3회 이상 연속 사용할 수 없습니다.";
  }

  const lower = password.toLowerCase();
  const id = loginId.trim().toLowerCase();
  if (id && lower.includes(id)) {
    return "비밀번호에 ID를 포함할 수 없습니다.";
  }

  for (let i = 0; i < password.length - 2; i++) {
    const a = password.charCodeAt(i);
    const b = password.charCodeAt(i + 1);
    const c = password.charCodeAt(i + 2);
    if (b === a + 1 && c === b + 1) {
      return "연속된 문자/숫자 조합은 사용할 수 없습니다.";
    }
  }

  return null;
}
