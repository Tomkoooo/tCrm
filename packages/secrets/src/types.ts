import type { SecretAccessAction, SecretValueFormat } from './constants';

/** What a list or detail page may see of an item: never the value. */
export type SecretItemView = {
  id: string;
  key: string;
  valueFormat?: SecretValueFormat;
  description?: string;
};

export type SecretProjectView = {
  id: string;
  name: string;
  description?: string;
  items: SecretItemView[];
  allowedRoleIds: string[];
  allowedUserIds: string[];
  readOnlyRoleIds: string[];
  readOnlyUserIds: string[];
  canWrite: boolean;
  canDelete: boolean;
  canManageAccess: boolean;
};

export type SecretAccessLogEntry = {
  id: string;
  action: SecretAccessAction;
  userName: string;
  itemKey?: string;
  at: Date;
};
