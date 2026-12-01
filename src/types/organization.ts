export interface Organization {
  Id: number;
  OrgCode: string;
  OrgName: string;
}

export interface GetOrganizatonResponse {
  Success: boolean;
  Message: string;
  Organizations: Organization[];
}
