// reportFieldConfigs.ts

export const reportFieldConfigs = {
  'error-reporting': [
    { name: 'projectId', label: 'Account Name', type: 'select', required: true, dynamic: 'projects' },
    { name: 'reportName', label: 'Report Name', type: 'text', required: true },
    { name: 'reportDescription', label: 'Report Description', type: 'textarea' },
    { name: 'username', label: 'Email Recipients (comma delimited)', type: 'text', required: true },
    { name: 'startDate', label: 'Start Date', type: 'date', required: true },
    { name: 'endDate', label: 'End Date', type: 'date', required: true },
    {
      name: 'deviceId',
      label: 'Device Types',
      type: 'checkbox-group',
      options: [
        { label: 'Mobile', value: '2', icon: 'mobile' },
        { label: 'Tablet', value: '3', icon: 'tablet' },
        { label: 'Desktop', value: '1', icon: 'desktop' },
      ],
    },
  ],

  'frustration-score': [
    { name: 'projectId', label: 'Account Name', type: 'select', required: true, dynamic: 'projects' },
    { name: 'reportName', label: 'Report Name', type: 'text', required: true },
    { name: 'reportDescription', label: 'Report Description', type: 'textarea' },
    { name: 'username', label: 'Email Recipients (comma delimited)', type: 'text', required: true },
    { name: 'startDate', label: 'Start Date', type: 'date' },
    { name: 'endDate', label: 'End Date', type: 'date' },
    {
      name: 'deviceId',
      label: 'Device Types',
      type: 'checkbox-group',
      options: [
        { label: 'Mobile', value: '2', icon: 'mobile' },
        { label: 'Tablet', value: '3', icon: 'tablet' },
        { label: 'Desktop', value: '1', icon: 'desktop' },
      ],
    },
    {
      name: 'isRecurring',
      label: 'Recurring Report',
      type: 'switch',
    },
    {
      name: 'recurring',
      label: 'Recurring Frequency',
      type: 'radio-group',
      options: [
        { label: 'Daily', value: 'daily' },
        { label: 'Weekly', value: 'weekly' }
      ],
      conditional: { field: 'isRecurring', value: true }
    },
    {
      name: 'maxAmount',
      label: 'Pageviews Processed',
      type: 'number',
      min: 1,
      max: 100000,
      required: true,
    },
    {
      name: 'PageScoreThreshold',
      label: 'Minimum Score Threshold',
      type: 'select',
      options: Array.from({ length: 21 }, (_, i) => ({
        label: `${i * 5}%`,
        value: (i * 0.05).toFixed(2),
      })),
    },
    {
      name: 'SendDetailedReport',
      label: 'Advanced (Send All Columns)',
      type: 'checkbox',
    },
    {
      name: 'showOnlyResultsWithReplay',
      label: 'Only show results with replay links',
      type: 'checkbox',
    },
  ],

  'revenue-opportunity': [
    { name: 'username', label: 'Username', type: 'hidden' },
    { name: 'startTime', label: 'Start Date', type: 'date' },
    { name: 'endTime', label: 'End Date', type: 'date' },
    {
      name: 'deviceId',
      label: 'Device Type',
      type: 'select',
      required: true,
      options: [
        { label: 'Mobile', value: '2', icon: 'mobile' },
        { label: 'Tablet', value: '3', icon: 'tablet' },
        { label: 'Desktop', value: '1', icon: 'desktop' },
      ],
    },
    { name: 'projectId', label: 'Account Name', type: 'select', required: true, dynamic: 'projects' },
    {
      name: 'mappingId',
      label: 'Select Mapping',
      type: 'select',
      required: true,
      dynamic: 'mappingId',
      dependsOn: 'projectId',
      conditional: {
        field: 'projectId',
        value: (v: any) => !!v
      }
    },
    {
      name: 'pageId',
      label: 'Select Page',
      type: 'select',
      required: true,
      dynamic: 'pageId',
      dependsOn: 'mappingId',
      conditional: {
        field: 'mappingId',
        value: (v: any) => !!v
      }
    },
    {
      name: 'goalId',
      label: 'Select Goal',
      type: 'select',
      required: true,
      dynamic: 'goalId',
      dependsOn: 'projectId',
      conditional: {
        field: 'pageId',
        value: (v: any) => !!v
      }
    }
  ],

  'ps-docs': [
    { name: 'username', label: 'Username', type: 'hidden' },
    { name: 'fileCategory', label: 'File Category', type: 'text', required: true },
    { name: 'fileDescription', label: 'File Description', type: 'textarea', required: true },
    { name: 'pageName', label: 'Page Name', type: 'text', required: true },
    { name: 'urlSlug', label: 'URL Slug', type: 'text', readonly: true },
    {
      name: 'pdfFile',
      label: 'PDF file upload',
      type: 'file',
      accept: 'application/pdf',
      required: true,
    },
  ],

  'page-comparator': [
    { name: 'username', label: 'Username', type: 'hidden' },
    { name: 'projectId', label: 'Account Name', type: 'select', required: true, dynamic: 'projects' },
    {
      name: 'mappingId',
      label: 'Select Mappings',
      type: 'select-multiple',
      required: true,
      dynamic: 'mappingId',
      dependsOn: 'projectId',
      conditional: {
        field: 'projectId',
        value: (v: any) => !!v
      }
    },
    { name: 'startTime', label: 'Start Date', type: 'date' },
    { name: 'endTime', label: 'End Date', type: 'date' },
  ],

  'csm-reports': [
    { name: 'username', label: 'Username', type: 'hidden' },
    { name: 'region', label: 'Region', type: 'select', required: false, options: ['eu-west-1', 'us-east-1', 'northeurope', 'eastus2'] },
    {
      name: 'projectId',
      label: 'Account Name',
      type: 'async-select',
      dependsOn: 'region',
      conditional: {
        field: 'region',
        value: (v: any) => !!v,
      },
    },
    { name: 'queryId', label: 'Select Query', type: 'select', required: false, dynamic: 'queries' },
    { name: 'startDate', label: 'Start Date', type: 'date' },
    { name: 'endDate', label: 'End Date', type: 'date' },
  ],


  'out-of-stock-report': [
    { name: 'username', label: 'Username', type: 'hidden' },
    { name: 'startTime', label: 'Start Date', type: 'date' },
    { name: 'endTime', label: 'End Date', type: 'date' },
  ],

  'hsbc-report': [
    { name: 'username', label: 'Username', type: 'hidden' },
    { name: 'projectId', label: 'Account Name', type: 'select', required: true, options:[{label:'Hsbc.com', value:'50640'},{label:'Hsbc About Us',value:'74976'}] },
    { name: 'queryId', label: 'Select Query', type: 'select', required: true, dynamic: 'queries' },
    // { name: 'isRecurring', label: 'Recurring Report', type: 'switch' },
    // { name: 'recurring', label: 'Recurring Frequency', type: 'radio-group', options: [{ label: 'Daily', value: 'daily' }, { label: 'Weekly', value: 'weekly' }], conditional: { field: 'isRecurring', value: true } },
    { name: 'startTime', label: 'Start Date', type: 'date' },
    { name: 'endTime', label: 'End Date', type: 'date' },
  ]
};
