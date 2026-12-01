/**
 * 标签类型
 */
export const LabelType = {
  /** 外包装 */
  OuterPackaging: 0,

  /** 水洗唛 */
  WashingLabel: 1
} as const;

/**
 * 标签类型联合类型
 */
export type LabelType = (typeof LabelType)[keyof typeof LabelType];

/**
 * 标签类型配置
 */
export const LABEL_TYPE_CONFIG: Record<
  LabelType,
  {
    label: string;
    color: string;
  }
> = {
  [LabelType.OuterPackaging]: {
    label: "外包装",
    color: "blue"
  },
  [LabelType.WashingLabel]: {
    label: "水洗唛",
    color: "green"
  }
};

/**
 * 标签类型下拉选项
 */
export const LABEL_TYPE_OPTIONS = Object.entries(LABEL_TYPE_CONFIG).map(
  ([value, config]) => ({
    label: config.label,
    value: Number(value) as LabelType
  })
);

// ----------------------------------------------------------------------
// 标签 DTO
// ----------------------------------------------------------------------

/**
 * 标签 DTO
 */
export interface ILabelItem {
  Id: number;
  OrgCode: string;
  ItemCode: string;
  FileName: string;
  LabelType: LabelType;

  CreatedOn?: string;
  CreatedBy?: string;
  ModifiedOn?: string;
  ModifiedBy?: string;
}

/**
 * 分页查询标签请求
 */
export interface GetLabelsRequest {
  PageIndex: number;
  PageSize: number;
  OrgCode?: string;
  ItemCode?: string;
}

/**
 * 分页查询标签响应
 */
export interface GetLabelsResponse {
  Success: boolean;
  Message?: string;
  TotalCount: number;
  TotalPages: number;
  Labels: ILabelItem[];
}

/**
 * 创建标签 DTO
 */
export interface CreateLabelDto {
  OrgCode: string;
  ItemCode: string;
  FileName: string;
  LabelType: LabelType;
}

/**
 * 修改标签 DTO
 */
export interface UpdateLabelDto {
  OrgCode: string;
  ItemCode: string;
  FileName: string;
  LabelType: LabelType;
}
