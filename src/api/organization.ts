import axios, { endpoints } from "src/lib/axios";

import type { GetOrganizatonResponse } from "src/types/organization";


export const getOrganizations = async (): Promise<GetOrganizatonResponse> => {
  const { data } = await axios.get(endpoints.organizations.root);

  return data;
};
