import { useCallback, useEffect, useState } from "react";

import {
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Input,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message
} from "antd";

import type { TableColumnsType } from "antd";

import {
  BarChartOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  ReloadOutlined,
  SearchOutlined,
  TeamOutlined
} from "@ant-design/icons";

import dayjs from "dayjs";

import type { Dayjs } from "dayjs";

import { getWorksheetSummary } from "src/api/work-sheet";

import type {
  GetWorksheetSummaryRequest,
  IWorkSheetSummaryItem
} from "src/types/work-sheet";

import { getErrorMessage } from "src/lib/error";

const { RangePicker } = DatePicker;
const { Text } = Typography;

// ----------------------------------------------------------------------

type WorkSheetSummaryFilters = {
  OrgCode?: string;
  EmployeeCode?: string;
  StartDate?: string;
  EndDate?: string;
};

const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm";

const DEFAULT_PAGE_SIZE = 10;

// ----------------------------------------------------------------------

export default function WorkSheetSummary() {
  const [filters, setFilters] = useState<WorkSheetSummaryFilters>({
    OrgCode: "",
    EmployeeCode: ""
  });

  // 已提交的查询条件
  const [queryFilters, setQueryFilters] =
    useState<GetWorksheetSummaryRequest | null>(null);

  const [summaries, setSummaries] = useState<IWorkSheetSummaryItem[]>([]);

  const [loading, setLoading] = useState(false);

  const [searchKey, setSearchKey] = useState(0);

  // ----------------------------------------------------------------------
  // 查询汇总数据
  // ----------------------------------------------------------------------

  const fetchSummary = useCallback(async () => {
    if (!queryFilters) {
      setSummaries([]);
      return;
    }

    try {
      setLoading(true);

      const response = await getWorksheetSummary(queryFilters);

      if (!response.Success) {
        setSummaries([]);
        message.error("获取工时汇总失败");
        return;
      }

      setSummaries(response.WorksheetSummaries ?? []);
    } catch (error) {
      setSummaries([]);
      message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [queryFilters]);

  useEffect(() => {
    if (!queryFilters) {
      setSummaries([]);
      return;
    }

    fetchSummary();
  }, [fetchSummary, searchKey, queryFilters]);

  // ----------------------------------------------------------------------
  // 查询条件
  // ----------------------------------------------------------------------

  const handleSearch = () => {
    const orgCode = filters.OrgCode?.trim();

    if (!orgCode) {
      message.warning("请输入组织编码");
      return;
    }

    if (!filters.StartDate || !filters.EndDate) {
      message.warning("请选择开始时间和结束时间");
      return;
    }

    const startDate = dayjs(filters.StartDate);
    const endDate = dayjs(filters.EndDate);

    if (!startDate.isValid() || !endDate.isValid()) {
      message.warning("请选择有效的日期时间");
      return;
    }

    if (!endDate.isAfter(startDate)) {
      message.warning("结束时间必须晚于开始时间");
      return;
    }

    // 时间范围不能超过一个月
    if (endDate.isAfter(startDate.add(1, "month"))) {
      message.warning("查询时间范围不能超过一个月");
      return;
    }

    const request: GetWorksheetSummaryRequest = {
      OrgCode: orgCode,
      StartDate: startDate.format(DATE_TIME_FORMAT),
      EndDate: endDate.format(DATE_TIME_FORMAT)
    };

    const employeeCode = filters.EmployeeCode?.trim();

    if (employeeCode) {
      request.EmployeeCode = employeeCode;
    }

    setQueryFilters(request);
    setSearchKey((prev) => prev + 1);
  };

  // ----------------------------------------------------------------------
  // 重置
  // ----------------------------------------------------------------------

  const handleReset = () => {
    setFilters({
      OrgCode: "",
      EmployeeCode: ""
    });

    setQueryFilters(null);
    setSummaries([]);
    setSearchKey(0);
  };

  // ----------------------------------------------------------------------
  // 刷新
  // ----------------------------------------------------------------------

  const handleRefresh = () => {
    if (!queryFilters) {
      message.warning("请先填写查询条件");
      return;
    }

    setSearchKey((prev) => prev + 1);
  };

  // ----------------------------------------------------------------------
  // 日期选择
  // ----------------------------------------------------------------------

  const handleDateChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    setFilters((prev) => ({
      ...prev,
      StartDate: dates?.[0] ? dates[0].format(DATE_TIME_FORMAT) : undefined,
      EndDate: dates?.[1] ? dates[1].format(DATE_TIME_FORMAT) : undefined
    }));
  };

  const selectedDates: [Dayjs, Dayjs] | null =
    filters.StartDate && filters.EndDate
      ? [dayjs(filters.StartDate), dayjs(filters.EndDate)]
      : null;

  // ----------------------------------------------------------------------
  // 汇总统计
  // ----------------------------------------------------------------------

  const totalQuantity = summaries.reduce(
    (total, item) => total + (Number(item.Quantity) || 0),
    0
  );

  const totalWorkingHour = summaries.reduce(
    (total, item) => total + (Number(item.WorkingHour) || 0),
    0
  );

  const totalPieceRate = summaries.reduce(
    (total, item) => total + (Number(item.PieceRate) || 0),
    0
  );

  // ----------------------------------------------------------------------
  // Table Columns
  // ----------------------------------------------------------------------

  const columns: TableColumnsType<IWorkSheetSummaryItem> = [
    {
      title: "序号",
      key: "index",
      width: 70,
      align: "center",
      render: (_, __, index) => index + 1
    },
    {
      title: "员工编号",
      dataIndex: "EmployeeCode",
      key: "EmployeeCode",
      width: 140,
      align: "center"
    },
    {
      title: "员工姓名",
      dataIndex: "EmployeeName",
      key: "EmployeeName",
      width: 140,
      align: "center",
      render: (value: string) => <Text strong>{value || "-"}</Text>
    },
    {
      title: "完成数量",
      dataIndex: "Quantity",
      key: "Quantity",
      width: 120,
      align: "right",
      render: (value: number) => (
        <Text strong>{(Number(value) || 0).toLocaleString()}</Text>
      )
    },
    {
      title: "总工时",
      dataIndex: "WorkingHour",
      key: "WorkingHour",
      width: 120,
      align: "right",
      render: (value: number) => <Text>{(Number(value) || 0).toFixed(2)}</Text>
    },
    {
      title: "计件工资",
      dataIndex: "PieceRate",
      key: "PieceRate",
      width: 140,
      align: "right",
      render: (value: number) => (
        <Text strong type="success">
          {(Number(value) || 0).toFixed(2)}
        </Text>
      )
    }
  ];

  // ----------------------------------------------------------------------

  return (
    <Space orientation="vertical" size="large" style={{ width: "100%" }}>
      {/* 查询条件 */}
      <Card
        title={
          <Space>
            <SearchOutlined />
            <span>工时汇总查询</span>
          </Space>
        }
        variant="borderless"
      >
        <Row gutter={[16, 16]} align="bottom">
          <Col xs={24} sm={12} md={6} lg={5}>
            <div style={{ marginBottom: 8 }}>
              组织编码 <Text type="danger">*</Text>
            </div>

            <Input
              allowClear
              placeholder="请输入组织编码"
              value={filters.OrgCode}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  OrgCode: event.target.value
                }))
              }
              onPressEnter={handleSearch}
            />
          </Col>

          <Col xs={24} sm={12} md={6} lg={5}>
            <div style={{ marginBottom: 8 }}>员工编号</div>

            <Input
              allowClear
              placeholder="请输入员工编号"
              value={filters.EmployeeCode}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  EmployeeCode: event.target.value
                }))
              }
              onPressEnter={handleSearch}
            />
          </Col>

          <Col xs={24} md={12} lg={9}>
            <div style={{ marginBottom: 8 }}>
              统计时间 <Text type="danger">*</Text>
            </div>

            <RangePicker
              style={{ width: "100%" }}
              allowClear
              showTime={{
                format: "HH:mm",
                defaultValue: [dayjs("00:00", "HH:mm"), dayjs("23:59", "HH:mm")]
              }}
              format={DATE_TIME_FORMAT}
              placeholder={["开始时间（必填）", "结束时间（必填）"]}
              value={selectedDates}
              onChange={handleDateChange}
            />
          </Col>

          <Col xs={24} lg={5}>
            <Space wrap>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={handleSearch}
                loading={loading}
              >
                查询
              </Button>

              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>

              <Button
                icon={<ReloadOutlined />}
                onClick={handleRefresh}
                loading={loading}
              >
                刷新
              </Button>
            </Space>
          </Col>
        </Row>

        <div style={{ marginTop: 12 }}>
          <Text type="secondary">
            组织编码和统计时间为必填项，查询时间范围不能超过一个月。
          </Text>
        </div>
      </Card>

      {/* 汇总统计 */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={6}>
          <Card variant="borderless">
            <Statistic
              title="员工人数"
              value={summaries.length}
              prefix={<TeamOutlined />}
              suffix="人"
            />
          </Card>
        </Col>

        <Col xs={24} sm={6}>
          <Card variant="borderless">
            <Statistic
              title="完成数量"
              value={totalQuantity}
              prefix={<BarChartOutlined />}
              suffix="件"
            />
          </Card>
        </Col>

        <Col xs={24} sm={6}>
          <Card variant="borderless">
            <Statistic
              title="总工时"
              value={totalWorkingHour}
              precision={2}
              prefix={<ClockCircleOutlined />}
              suffix="小时"
            />
          </Card>
        </Col>

        <Col xs={24} sm={6}>
          <Card variant="borderless">
            <Statistic
              title="计件工资合计"
              value={totalPieceRate}
              precision={2}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 汇总明细 */}
      <Card
        title={
          <Space>
            <BarChartOutlined />
            <span>员工工时汇总</span>
            <Tag color="blue">{summaries.length} 条记录</Tag>
          </Space>
        }
        variant="borderless"
      >
        <Table<IWorkSheetSummaryItem>
          rowKey="EmployeeCode"
          columns={columns}
          dataSource={summaries}
          loading={loading}
          size="middle"
          scroll={{ x: 800 }}
          pagination={{
            defaultPageSize: DEFAULT_PAGE_SIZE,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条记录`,
            pageSizeOptions: [10, 20, 50, 100]
          }}
          locale={{
            emptyText: (
              <Empty
                description={
                  queryFilters ? "暂无工时汇总数据" : "请填写查询条件后查询"
                }
              />
            )
          }}
        />
      </Card>
    </Space>
  );
}
