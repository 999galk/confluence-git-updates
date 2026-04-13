// reportFieldConfigs.ts

export const reportFieldConfigs = {
  'error-reporting': [
    { name: 'projectId', label: 'Project Name', type: 'async-select', required: true },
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
      required: true
    },
  ],

  'frustration-score': [
    { name: 'projectId', label: 'Project Name', type: 'async-select', required: true },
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
      required: true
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
      required: true
    },
    {
      name: 'SendDetailedReport',
      label: 'Advanced (Send All Columns)',
      type: 'checkbox'
    },
    {
      name: 'showOnlyResultsWithReplay',
      label: 'Only show results with replay links',
      type: 'checkbox'
    },
    {
      name: 'isRecurring',
      label: 'Recurring Report',
      // type: 'switch',
      type: 'hidden'
    },
    {
      name: 'recurring',
      label: 'Recurring Frequency',
      // type: 'radio-group',
      type: 'hidden',
      options: [
        { label: 'Daily', value: 'daily' },
        { label: 'Weekly', value: 'weekly' }
      ],
      conditional: { field: 'isRecurring', value: true }
    },
  ],
  'thg-bookings': [
    { name: 'username', label: 'Username', type: 'hidden' },
    { name: 'campaignId', label: 'campaignId', type: 'hidden' },
    { name: 'id', label: 'id', type: 'hidden' },
    { name: 'campaignName', label: 'Campaign Name', type: 'text', required: true },
    {
      name: 'website',
      label: 'Website',
      type: 'select',
      required: true,
      options: [
        { label: 'test', value: 'test' },
        { label: 'Cult Beauty', value: 'Cult Beauty' },
        { label: 'Dermstore', value: 'Dermstore' },
        { label: 'LookFantastic', value: 'LookFantastic' },
      ],
    },
    {
      name: 'brand',
      label: 'Brand',
      type: 'select',
      required: true,
      dependsOn: 'website',
      conditional: {
        field: 'website',
        value: (v: any) => !!v
      },
      dynamic: 'brands'
    },
    {
      name: 'brandBudgetConfirm',
      label: 'Brand Budget Confirm',
      type: 'checkbox'
    },
    {
      name: 'channelDeliverables',
      label: 'Channel / Deliverables',
      type: 'channel-deliverable-group',
      required: true,
      channelOptions: [
        { label: 'campaign', value: 'campaign' },
        { label: 'tool', value: 'tool' },
        { label: 'homepage', value: 'homepage' },
      ],
      deliverableOptions: [
        { label: 'Foundation Finder Takeover', value: 'Foundation Finder Takeover' }
      ]
    },
    { name: 'retailMedia', label: 'Retail Media Contact Name', type: 'text'},
    { name: 'CTA', label: 'CTA', type: 'text' },
    { name: 'poNumber', label: 'PO Number', type: 'number'},
    { name: 'margin', label: 'Rate Cart', type: 'number'},
    { name: 'discount', label: 'Discount', type: 'number' },
    { name: 'price', label: 'Price', type: 'number' },
    { name: 'startDate', label: 'Start Date', type: 'date', required: true },
    { name: 'endDate', label: 'End Date', type: 'date', required: true },
    { name: 'objectives', label: 'Objectives', type: 'text'},
    { name: 'audiences', label: 'Audiences', type: 'text'},
    { name: 'comments', label: 'Comments', type: 'textarea' },
    { name: 'emailRecipients', label: 'Email Recipients (comma delimited)', type: 'text', required: true },
  ],
  'revenue-opportunity': [
    { name: 'username', label: 'Username', type: 'hidden' },
    { name: 'startTime', label: 'Start Date', type: 'date', required: true },
    { name: 'endTime', label: 'End Date', type: 'date', required: true },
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
    { name: 'projectId', label: 'Project Name', type: 'async-select', required: true },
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
    { name: 'urlSlug', label: 'URL Slug', type: 'text', readonly: true, required: true },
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
    { name: 'projectId', label: 'Project Name', type: 'async-select', required: true },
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
    { name: 'startTime', label: 'Start Date', type: 'date', required: true },
    { name: 'endTime', label: 'End Date', type: 'date', required: true },
  ],

  'csm-reports': [
    { name: 'username', label: 'Username', type: 'hidden' },
    { name: 'projectId', label: 'Project Name', type: 'async-select', required: true },
    { name: 'startDate', label: 'Start Date', type: 'date' },
    { name: 'endDate', label: 'End Date', type: 'date' },
    { name: 'queryId', label: 'Select Query', type: 'select', required: false, dynamic: 'queries' },
  ],

  'out-of-stock-report': [
    { name: 'username', label: 'Username', type: 'hidden' },
    { name: 'startTime', label: 'Start Date', type: 'date', required: true },
    { name: 'endTime', label: 'End Date', type: 'date', required: true },
  ],

  'hsbc-report': [
    { name: 'username', label: 'Username', type: 'hidden' },
    { name: 'projectId', label: 'Project Name', type: 'select', required: true, options: [{ label: 'Hsbc.com', value: '50640' }, { label: 'Hsbc About Us', value: '74976' }] },
    { name: 'startTime', label: 'Start Date', type: 'date', required: true },
    { name: 'endTime', label: 'End Date', type: 'date', required: true },
    { name: 'queryId', label: 'Select Query', type: 'select', required: true, dynamic: 'queries' },
  ]
};
