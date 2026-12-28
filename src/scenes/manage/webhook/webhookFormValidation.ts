import { webhookConfigs } from './webhookStore';

const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;
const CJK_PATTERN = /\p{Script=Han}/u;

export const WEBHOOK_CONFIG_NAME_MAX_LENGTH = 32;

/** 名称类输入（Webhook、AML 规则等）：允许空格；禁 emoji；长度在 blur 后单独校验。 */
export function webhookNameHasInvalidCharacters(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  return EMOJI_PATTERN.test(trimmed);
}

export function webhookNameLengthValid(value: string, maxLength = 20): boolean {
  const trimmed = value.trim();
  return trimmed.length >= 2 && trimmed.length <= maxLength;
}

export function webhookConfigNameLengthValid(value: string): boolean {
  return webhookNameLengthValid(value, WEBHOOK_CONFIG_NAME_MAX_LENGTH);
}

export function webhookNameIsValid(value: string, maxLength = 20): boolean {
  return !webhookNameHasInvalidCharacters(value) && webhookNameLengthValid(value, maxLength);
}

export function webhookNameIsDuplicate(value: string, excludeConfigId?: string): boolean {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return false;
  return webhookConfigs.value.some(
    (config) =>
      config.id !== excludeConfigId && config.name.trim().toLowerCase() === normalized,
  );
}

export function webhookConfigNameIsValid(value: string, excludeConfigId?: string): boolean {
  return (
    webhookNameIsValid(value, WEBHOOK_CONFIG_NAME_MAX_LENGTH)
    && !webhookNameIsDuplicate(value, excludeConfigId)
  );
}

/** 编辑页底栏：有改动即可点保存；超长等在提交时再拦并展示校验。 */
export function webhookNameAllowsEditSave(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length >= 2 && !webhookNameHasInvalidCharacters(trimmed);
}

export function endpointUrlHasInvalidCharacters(value: string): boolean {
  if (EMOJI_PATTERN.test(value)) return true;
  return CJK_PATTERN.test(value);
}

export function endpointUrlHttpsValid(value: string): boolean {
  return /^https:\/\/.+/i.test(value.trim());
}

export function endpointUrlIsValid(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (endpointUrlHasInvalidCharacters(trimmed)) return false;
  return endpointUrlHttpsValid(trimmed);
}
