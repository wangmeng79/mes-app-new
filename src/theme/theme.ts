import { theme, type ThemeConfig } from "antd";

export const APP_THEME: ThemeConfig = {
  algorithm: theme.defaultAlgorithm,

  token: {
    // 品牌色
    colorPrimary: "#4F46E5",
    colorSuccess: "#16A34A",
    colorWarning: "#D97706",
    colorError: "#DC2626",
    colorInfo: "#4F46E5",

    // 圆角
    borderRadius: 8,
    borderRadiusLG: 12,
    borderRadiusSM: 6,

    // 控件高度
    controlHeight: 36,
    controlHeightLG: 42,
    controlHeightSM: 28,

    // 字体
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif',
    fontSize: 14,
    fontSizeHeading1: 28,
    fontSizeHeading2: 24,
    fontSizeHeading3: 20,

    // 文字
    colorText: "#111827",
    colorTextSecondary: "#6B7280",
    colorTextTertiary: "#9CA3AF",
    colorTextPlaceholder: "#9CA3AF",

    // 边框
    colorBorder: "#E5E7EB",
    colorBorderSecondary: "#F1F3F5",

    // 背景
    colorBgLayout: "#F5F7FB",
    colorBgContainer: "#FFFFFF",
    colorBgElevated: "#FFFFFF",

    // 阴影
    boxShadow: "0 1px 2px rgba(16, 24, 40, 0.04)",
    boxShadowSecondary: "0 4px 12px rgba(16, 24, 40, 0.06)"
  },

  components: {
    Layout: {
      bodyBg: "#F5F7FB",
      siderBg: "#111827",
      headerBg: "#FFFFFF"
    },

    // Menu: {
    //   itemHeight: 42,
    //   itemBorderRadius: 8,
    //   itemMarginInline: 10,
    //   itemMarginBlock: 3,

    //   itemColor: "#9CA3AF",
    //   itemHoverColor: "#FFFFFF",
    //   itemHoverBg: "#1F2937",

    //   itemSelectedColor: "#FFFFFF",
    //   itemSelectedBg: "#3730A3",

    //   subMenuItemBg: "#111827",
    //   groupTitleColor: "#6B7280"
    // },

    Card: {
      borderRadiusLG: 12,
      headerBg: "#FFFFFF"
    },

    Table: {
      headerBg: "#F9FAFB",
      headerColor: "#6B7280",
      borderColor: "#EAECF0",
      rowHoverBg: "#F9FAFB",
      cellPaddingBlock: 14,
      cellPaddingInline: 16
    },

    Button: {
      primaryShadow: "none",
      defaultShadow: "none",
      borderRadius: 8,
      controlHeight: 36
    },

    Input: {
      activeShadow: "0 0 0 2px rgba(79, 70, 229, 0.12)"
    },

    Select: {
      optionSelectedBg: "#EEF2FF"
    },

    Tabs: {
      itemSelectedColor: "#4F46E5",
      inkBarColor: "#4F46E5"
    },

    Pagination: {
      itemActiveBg: "#EEF2FF"
    }
  }
};
