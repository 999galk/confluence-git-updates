// lib/adminPages/reportFieldConfigs.ts

export const reportFieldConfigs = { 
  'email-templates': [
    { name: 'username', label: 'Username', type: 'hidden' },
    { name: 'region', label: 'Region', type: "select", options: ["us-east-1","eu-west-1",]},
    { name: 'templateName', label: 'Template Name', type: 'text', required: true },
    { name: 'emailSubject', label: 'Email Subject', type: 'text', required: true },
    { name: 'htmlBody', label: 'HTML Body', type: 'html-editor', required: true },
  ], 
  'kantata-missions': [
    { name: 'username', label: 'Username', type: 'hidden' },
    { name: 'id', label: 'id', type: 'hidden' },
    { name: 'product', label: 'Product', type: 'select', required: true, dynamic: 'productCategories' },
    { name: 'mission', label: 'Mission', type: 'text', required: true },
  ],
  'kantata-missions-categories': [
    { name: 'username', label: 'Username', type: 'hidden' },
    { name: 'id', label: 'id', type: 'hidden' },
    { name: 'product', label: 'Category Name', type: 'text', required: true },
    { name: 'missions', label: 'Mission Order', type: 'table', required: true, dynamic: 'missions' },
  ]
};
