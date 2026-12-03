import { Tag } from "antd";
import type { ReactNode } from "react";

// 单据类型
export const BillType = {
  PurchaseInbound: 1010,
  SalesReturnInbound: 1020,
  LoanReturnInbound: 1030,
  ProductionInbound: 1040,
  MiscInbound: 1090,

  SalesOutbound: 2010,
  PurchaseReturnOutbound: 2020,
  LoanOutbound: 2030,
  ProductionPicking: 2040,
  MiscOutbound: 2090,

  TransferOut: 3011,
  TransferIn: 3012,

  SalesOrder: 4010,
  PurchaseOrder: 4020,
  ProductionOrder: 4030
} as const;

// 单据类型配置
const BILL_TYPE_CONFIG: Record<
  number,
  { label: string; color: string }
> = {
  1010: { label: "采购入库", color: "green" },
  1020: { label: "销售退货", color: "green" },
  1030: { label: "还入", color: "green" },
  1040: { label: "生产入库", color: "green" },
  1090: { label: "杂收", color: "green" },

  2010: { label: "销售出库", color: "orange" },
  2020: { label: "采购退货", color: "orange" },
  2030: { label: "借出", color: "orange" },
  2040: { label: "生产领料", color: "orange" },
  2090: { label: "杂发", color: "orange" },

  3011: { label: "调出", color: "purple" },
  3012: { label: "调入", color: "purple" },

  4010: { label: "销售订单", color: "blue" },
  4020: { label: "采购订单", color: "blue" },
  4030: { label: "生产订单", color: "blue" }
};

// 获取单据类型名称
export const getBillTypeName = (
  value?: number | null
): string => {
  if (value == null) return "-";

  return BILL_TYPE_CONFIG[value]?.label ?? `未知类型 (${value})`;
};

// 渲染单据类型
export const renderBillTypeTag = (
  value?: number | null
): ReactNode => {
  if (value == null) return <Tag>-</Tag>;

  const config = BILL_TYPE_CONFIG[value];

  if (!config) {
    return <Tag color="default">未知类型 ({value})</Tag>;
  }

  return <Tag color={config.color}>{config.label}</Tag>;
};