/**
 * 库位类型
 */
/**
 * 库位类型
 */
export const LocationType = {
  /** 正常库位 */
  Normal: 1,

  /** 待修库位 */
  PendingRepair: 2,

  /** 待退库位 */
  PendingReturn: 3
} as const;

/**
 * 库位类型
 */
export type LocationType = (typeof LocationType)[keyof typeof LocationType];

/**
 * 库位 DTO
 */
export interface ILocationItem {
  Id: number;

  OrgCode: string;

  LocationCode: string;

  LocationName: string;

  Description?: string;

  Capacity: number;

  /** 已使用容量 */
  Used: number;

  /** 可用容量 */
  Available: number;

  LocationType: LocationType;

  Priority: number;

  IsEnabled: boolean;

  IsLocked: boolean;

  /** EF6 RowVersion */
  RowVersion?: string;
}

/**
 * 分页查询库位请求
 */
export interface GetLocationsRequest {
  PageIndex: number;
  PageSize: number;

  OrgCode?: string;

  LocationCode?: string;
}

/**
 * 分页查询库位响应
 */
export interface GetLocationsResponse {
  Success: boolean;

  Message: string;

  TotalCount: number;

  TotalPages: number;

  Locations: ILocationItem[];
}

/**
 * 创建库位 DTO
 */
export interface CreateLocationDto {
  OrgCode: string;

  LocationCode: string;

  LocationName: string;

  Description?: string;

  Capacity: number;

  LocationType: LocationType;

  Priority: number;
}

/**
 * 修改库位 DTO
 */
export interface UpdateLocationDto {
  LocationName: string;

  Description?: string;

  Capacity: number;

  LocationType: LocationType;

  Priority: number;
}
