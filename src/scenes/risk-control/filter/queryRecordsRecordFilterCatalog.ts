export const QUERY_RECORDS_RESULT_KEYS = ['Danger', 'Suspicious', 'Safe', 'AML Exception'] as const;

/** 列表 mock 真源见 `AML_PROVIDER_SHOWCASE`；筛选项由行数据聚合。 */
export const QUERY_RECORDS_PROVIDER_KEYS = ['Elliptic', 'Chainalysis'] as const;

export const QUERY_RECORDS_OBJECT_KEYS = ['Address', 'Transaction Hash'] as const;

export const QUERY_RECORDS_TYPE_KEYS = ['Automatic', 'Manual'] as const;
