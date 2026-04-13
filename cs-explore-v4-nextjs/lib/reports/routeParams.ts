export type Column = {
    columnName: string;
    columnSort: 'ASC' | 'DESC' | 'NONE';
    class: string;
    rowId: string;
  };
  
  export type RouteParams = {
    appName: string;
    appDashboardUrl: string;
    multiPageApp: boolean;
    model: string;
    selectsPayload: boolean;
    resultModel?: string;
    action: {
      dashboard: {
        pageName: string;
        actionType: string;
        actionPath?: string;
        columns: Column[];
      };
      view: {
        pageName: string;
        actionType: string;
        resultModel?: string;
      };
      new: {
        pageName: string;
        actionType: string;
      };
    };
  };
  
  export const routeParams: Record<string, RouteParams> = {
    "page-comparator": {
    appName: "Page Comparator",
    appDashboardUrl: "/page-comparator",
    multiPageApp: true,
    model: "page_comparator",
    selectsPayload: true,
    action: {
      dashboard: {
        pageName: "Active reports",
        actionType: "New report",
        actionPath: "/reports/page-comparator/edit/new",
        columns: [
          { columnName: "Project", columnSort: "DESC", class: "csm-table-column", rowId: "projectName" },
          { columnName: "Mappings", columnSort: "DESC", class: "csm-table-column", rowId: "mappingIds" },
          { columnName: "Start Date", columnSort: "ASC", class: "csm-table-column", rowId: "startTime" },
          { columnName: "End Date", columnSort: "ASC", class: "csm-table-column", rowId: "endTime" },
          { columnName: "Results", columnSort: "NONE", class: "csm-table-column", rowId: "status" },
          { columnName: "Actions", columnSort: "NONE", class: "csm-table-column", rowId: "actions" }
        ]
      },
      view: {
        pageName: "View report",
        actionType: "Download"
      },
      new: {
        pageName: "New report",
        actionType: ""
      }
    }
  },
  "csm-reports" : {
    appName: "CSM Reports",
    appDashboardUrl: "/csm-reports",
    multiPageApp: true,
    model: "da_reports",
    selectsPayload: true,
    action: {
      dashboard: {
        pageName: "Active reports",
        actionType: "New report",
        actionPath: "/reports/csm-reports/edit/new",
        columns: [
          { columnName: "Query Name", columnSort: "DESC", class: "csm-table-column", rowId: "queryName" },
          { columnName: "Project", columnSort: "NONE", class: "csm-table-column-wide header-wide-revopp", rowId: "projectName" },
          { columnName: "Start Date", columnSort: "ASC", class: "csm-table-column", rowId: "startTime" },
          { columnName: "End Date", columnSort: "ASC", class: "csm-table-column", rowId: "endTime" },
          { columnName: "Results", columnSort: "NONE", class: "csm-table-column", rowId: "status" },
          { columnName: "Actions", columnSort: "NONE", class: "csm-table-column", rowId: "actions" }
        ]
      },
      view: {
        pageName: "View report",
        actionType: "Download",
      },
      new: {
        pageName: "New report",
        actionType: ""
      }
    }
  },
  "out-of-stock-report" : {
    appName: "Out Of Stock Report",
    appDashboardUrl: "/out-of-stock-report",
    multiPageApp: true,
    model: "out_of_stock_reports",
    selectsPayload: true,
    action: {
      dashboard: {
        pageName: "Active reports",
        actionType: "New report",
        actionPath: "/reports/out-of-stock-report/edit/new",
        columns: [
          { columnName: "Query Name", columnSort: "DESC", class: "csm-table-column", rowId: "queryName" },
          { columnName: "Project", columnSort: "NONE", class: "csm-table-column-wide header-wide-revopp", rowId: "projectName" },
          { columnName: "Start Date", columnSort: "ASC", class: "csm-table-column", rowId: "startTime" },
          { columnName: "End Date", columnSort: "ASC", class: "csm-table-column", rowId: "endTime" },
          { columnName: "Results", columnSort: "NONE", class: "csm-table-column", rowId: "status" },
          { columnName: "Actions", columnSort: "NONE", class: "csm-table-column", rowId: "actions" }
        ]
      },
      view: {
        pageName: "View report",
        actionType: "Download",
      },
      new: {
        pageName: "New report",
        actionType: ""
      }
    }
  },
  "hsbc-report" : {
    appName: "HSBC Report",
    appDashboardUrl: "/hsbc-report",
    multiPageApp: true,
    model: "hsbc_reports",
    selectsPayload: true,
    action: {
      dashboard: {
        pageName: "Active reports",
        actionType: "New report",
        actionPath: "/reports/hsbc-report/edit/new",
        columns: [
          { columnName: "Query Name", columnSort: "DESC", class: "csm-table-column", rowId: "queryName" },
          { columnName: "Project", columnSort: "NONE", class: "csm-table-column-wide header-wide-revopp", rowId: "projectName" },
          { columnName: "Start Date", columnSort: "ASC", class: "csm-table-column", rowId: "startTime" },
          { columnName: "End Date", columnSort: "ASC", class: "csm-table-column", rowId: "endTime" },
          { columnName: "Results", columnSort: "NONE", class: "csm-table-column", rowId: "status" },
          { columnName: "Actions", columnSort: "NONE", class: "csm-table-column", rowId: "actions" }
        ]
      },
      view: {
        pageName: "View report",
        actionType: "Download",
      },
      new: {
        pageName: "New report",
        actionType: ""
      }
    }
  },
  "revenue-opportunity": {
    appName: "Revenue Opportunity",
    appDashboardUrl: "/revenue-opportunity",
    multiPageApp: true,
    model: "revopp_config",
    selectsPayload: false,
    resultModel: "revopp_result",
    action: {
      dashboard: {
        pageName: "Active reports",
        actionType: "New report",
        actionPath: "/reports/revenue-opportunity/edit/new",
        columns: [
          { columnName: "Project", columnSort: "NONE", class: "csm-table-column-wide", rowId: "projectName" },
          { columnName: "Settings", columnSort: "NONE", class: "csm-table-column-wide header-wide-revopp", rowId: "mappingName,pageName,goalName" },
          { columnName: "Start Date", columnSort: "ASC", class: "csm-table-column", rowId: "startDate" },
          { columnName: "End Date", columnSort: "ASC", class: "csm-table-column", rowId: "endDate" },
          { columnName: "Results", columnSort: "NONE", class: "csm-table-column", rowId: "status" },
          { columnName: "Actions", columnSort: "NONE", class: "csm-table-column", rowId: "actions" }
        ]
      },
      view: {
        pageName: "View report",
        actionType: ""
      },
      new: {
        pageName: "New report",
        actionType: ""
      }
    }
  },
  "error-reporting" : {
    appName: "Error Reporting",
    appDashboardUrl: "/error-reporting",
    multiPageApp: true,
    model: "error_reporting_config",
    selectsPayload: false,
    resultModel: "error_reporting_result",
    action: {
      dashboard: {
        pageName: "Active reports",
        actionType: "New report",
        actionPath: "/reports/error-reporting/edit/new",
        columns : [
          {columnName:"Project",columnSort:"DESC",class:"csm-table-column", rowId:"projectName"},
          {columnName:"Report Name",columnSort:"DESC",class:"csm-table-column", rowId:"reportName"},
          {columnName:"Devices",columnSort:"NONE",class:"csm-table-column", rowId:"deviceId"},
          {columnName:"Start Date",columnSort:"ASC",class:"csm-table-column", rowId:"startDate"},
          {columnName:"End Date",columnSort:"ASC",class:"csm-table-column", rowId:"endDate"},
          {columnName:"Results",columnSort:"NONE",class:"csm-table-column", rowId:"status"},
          {columnName:"Actions",columnSort:"NONE",class:"csm-table-column", rowId:"actions"}
        ]
      },
      view: {
        pageName: "View report",
        actionType: "Download",
      },
      new: {
        pageName: "New report",
        actionType: ""
      }
    }
  },
  "frustration-score" : {
    appName: "Frustration Score",
    appDashboardUrl: "/frustration-score",
    multiPageApp: true,
    model: "session_score_config",
    selectsPayload: false,
    resultModel: "session_score_result",
    action: {
      dashboard: {
        pageName: "Active reports",
        actionType: "New report",
        actionPath: "/reports/frustration-score/edit/new",
        columns : [
          {columnName:"Project",columnSort:"DESC",class:"csm-table-column", rowId:"projectName"},
          {columnName:"Report Name",columnSort:"DESC",class:"csm-table-column", rowId:"reportName"},
          {columnName:"Devices",columnSort:"NONE",class:"csm-table-column", rowId:"deviceId"},
          {columnName:"Start Date",columnSort:"ASC",class:"csm-table-column", rowId:"startDate"},
          {columnName:"End Date",columnSort:"ASC",class:"csm-table-column", rowId:"endDate"},
          {columnName:"Results",columnSort:"NONE",class:"csm-table-column", rowId:"status"},
          {columnName:"Actions",columnSort:"NONE",class:"csm-table-column", rowId:"actions"}
        ]
      },
      view: {
        pageName: "View report",
        actionType: "Download",
        resultModel: "session_score_result"
      },
      new: {
        pageName: "New report",
        actionType: ""
      }
    }
  },
  "ps-docs" : {
    appName: "PS Docs",
    appDashboardUrl: "/ps-docs",
    multiPageApp: true,
    model: "file_info",
    selectsPayload: false,
    action: {
      dashboard: {
        pageName: "All files",
        actionType: "New file",
        actionPath: "/reports/ps-docs/edit/new",
        columns : [
          {columnName:"File Category",columnSort:"DESC",class:"csm-table-column",rowId:"fileCategory"},
          {columnName:"File Description",columnSort:"DESC",class:"csm-table-column",rowId:"fileDescription"},
          {columnName:"Page Name",columnSort:"NONE",class:"csm-table-column",rowId:"pageName"},
          {columnName:"URL Slug",columnSort:"ASC",class:"csm-table-column",rowId:"urlSlug"},
          {columnName:"Results",columnSort:"NONE",class:"csm-table-column",rowId:"status"},
          {columnName:"Actions",columnSort:"NONE",class:"csm-table-column",rowId:"actions"}
        ]
      },
      view: {
        pageName: "View file",
        actionType: "Download"
      },
      new: {
        pageName: "New file",
        actionType: ""
      }
    }
  },
  "adoption-dashboard" : {
    appName: "Adoption Dashboard",
    appDashboardUrl: "/adoption-dashboard",
    multiPageApp: true,
    model: "file_info",
    selectsPayload: false,
    action: {
      dashboard: {
        pageName: "Adoption Dashboard",
        actionType: "",
        columns : [
          {columnName:"File Category",columnSort:"DESC",class:"csm-table-column",rowId:"fileCategory"},
          {columnName:"File Description",columnSort:"DESC",class:"csm-table-column",rowId:"fileDescription"},
          {columnName:"Page Name",columnSort:"NONE",class:"csm-table-column",rowId:"pageName"},
          {columnName:"URL Slug",columnSort:"ASC",class:"csm-table-column",rowId:"urlSlug"},
          {columnName:"Results",columnSort:"NONE",class:"csm-table-column",rowId:"status"},
          {columnName:"Actions",columnSort:"NONE",class:"csm-table-column",rowId:"actions"}
        ]
      },
      view: {
        pageName: "View file",
        actionType: "Download"
      },
      new: {
        pageName: "New file",
        actionType: ""
      }
    }
  },
  "custom-dashboard" : {
    appName: "Custom Dashboard",
    appDashboardUrl: "/custom-dashboard",
    multiPageApp: true,
    model: "custom_dashboards",
    selectsPayload: false,
    action: {
      dashboard: {
        pageName: "Active Dashboard",
        actionType: "",
        columns : [
          {columnName:"File Category",columnSort:"DESC",class:"csm-table-column",rowId:"fileCategory"},
          {columnName:"File Description",columnSort:"DESC",class:"csm-table-column",rowId:"fileDescription"},
          {columnName:"Page Name",columnSort:"NONE",class:"csm-table-column",rowId:"pageName"},
          {columnName:"URL Slug",columnSort:"ASC",class:"csm-table-column",rowId:"urlSlug"},
          {columnName:"Results",columnSort:"NONE",class:"csm-table-column",rowId:"status"},
          {columnName:"Actions",columnSort:"NONE",class:"csm-table-column",rowId:"actions"}
        ]
      },
      view: {
        pageName: "View file",
        actionType: "Download"
      },
      new: {
        pageName: "New file",
        actionType: ""
      }
    }
  },
  "thg-bookings" : {
    appName: "THG Bookings",
    appDashboardUrl: "/thg-bookings",
    multiPageApp: true,
    model: "thg_campaigns",
    selectsPayload: false,
    action: {
      dashboard: {
        pageName: "Active Dashboard",
        actionType: "New campaign",
        actionPath:"/reports/thg-bookings/edit/new",
        columns : [
            { columnName: "Campaign Name", columnSort: "DESC", class: "csm-table-column",rowId:"campaignName" },
            { columnName: "Start Date", columnSort: "ASC", class: "csm-table-column",rowId:"startDate" },
            { columnName: "End Date", columnSort: "ASC", class: "csm-table-column",rowId:"endDate" },
            { columnName: "Status", columnSort: "NONE", class: "csm-table-column",rowId:"status" },
            { columnName: "Website", columnSort: "NONE", class: "csm-table-column",rowId:"website" },
            { columnName: "Channels", columnSort: "NONE", class: "csm-table-column",rowId: "channel_deliverable"},
            {columnName:"Actions",columnSort:"NONE",class:"csm-table-column",rowId:"actions"}
        ]
      },
      view: {
        pageName: "View file",
        actionType: "Download"
      },
      new: {
        pageName: "New campaign",
        actionType: ""
      }
    }
  },
  "mission-request-form" : {
    appName: "Professional Services",
    appDashboardUrl: "/mission-request-form",
    multiPageApp: false,
    model: "file_info",
    selectsPayload: false,
    action: {
      dashboard: {
        pageName: "Mission Request",
        actionType: "",
        columns : []
      },
      view: {
        pageName: "",
        actionType: ""
      },
      new: {
        pageName: "",
        actionType: ""
      }
    }
  },
  "implementation-forms" : {
    appName: "Professional Services",
    appDashboardUrl: "/implementation-forms",
    multiPageApp: false,
    model: "file_info",
    selectsPayload: false,
    action: {
      dashboard: {
        pageName: "Implementation Forms",
        actionType: "",
        columns : []
      },
      view: {
        pageName: "",
        actionType: ""
      },
      new: {
        pageName: "",
        actionType: ""
      }
    }
  },
  "email-templates": {
    appName: "Email Templates",
    appDashboardUrl: "/email-templates",
    multiPageApp: true,
    model: "ses",
    selectsPayload: false,
    action: {
      dashboard: {
        pageName: "Active Templates",
        actionType: "New Template",
        actionPath: "/admin-pages/email-templates/edit/new",
        columns: [
          { columnName: "Template Name", columnSort: "DESC", class: "csm-table-column", rowId: "Name" },
          { columnName: "Region", columnSort: "DESC", class: "csm-table-column", rowId: "region" },
          { columnName: "Created", columnSort: "DESC", class: "csm-table-column", rowId: "CreatedTimestamp" },
          { columnName: "Actions", columnSort: "NONE", class: "csm-table-column", rowId: "actions" }
        ]
      },
      view: {
        pageName: "View file",
        actionType: "Download"
      },
      new: {
        pageName: "New file",
        actionType: ""
      }
    }
  },
  "kantata-missions": {
    appName: "Kantata Missions",
    appDashboardUrl: "/kantata-missions",
    multiPageApp: true,
    model: "kantata_product_missions",
    selectsPayload: false,
    action: {
      dashboard: {
        pageName: "Active Missions",
        actionType: "New Mission",
        actionPath: "/admin-pages/kantata-missions/edit/new",
        columns: [
          { columnName: "Product", columnSort: "DESC", class: "csm-table-column", rowId: "product" },
          { columnName: "Mission", columnSort: "DESC", class: "csm-table-column", rowId: "mission" },
          { columnName: "Actions", columnSort: "NONE", class: "csm-table-column", rowId: "actions" }
        ]
      },
      view: {
        pageName: "View file",
        actionType: "Download"
      },
      new: {
        pageName: "New file",
        actionType: ""
      }
    }
  },
  "kantata-missions-categories": {
    appName: "Kantata Missions Categories",
    appDashboardUrl: "/kantata-missions-categories",
    multiPageApp: true,
    model: "kantata_product_categories",
    selectsPayload: false,
    action: {
      dashboard: {
        pageName: "Active categories",
        actionType: "New category",
        actionPath: "/admin-pages/kantata-missions-categories/edit/new",
        columns: [
          { columnName: "Order", columnSort: "DESC", class: "csm-table-column", rowId: "categoryOrder" },
          { columnName: "Product", columnSort: "NONE", class: "csm-table-column", rowId: "product" },
          { columnName: "Actions", columnSort: "NONE", class: "csm-table-column", rowId: "actions" }
        ]
      },
      view: {
        pageName: "View file",
        actionType: "Download"
      },
      new: {
        pageName: "New file",
        actionType: ""
      }
    }
  },
  "activity-log": {
    appName: "Activity Log",
    appDashboardUrl: "/activity-log",
    multiPageApp: false,
    model: "activity",
    selectsPayload: false,
    action: {
      dashboard: {
        pageName: "Log Stream",
        actionType: "",
        actionPath: "",
        columns: [
          { columnName: "createdAt", columnSort: "DESC", class: "csm-table-column", rowId: "createdAt" },
          { columnName: "Interface", columnSort: "NONE", class: "csm-table-column", rowId: "interface" },
          { columnName: "Initiator", columnSort: "NONE", class: "csm-table-column", rowId: "initiator" },
          { columnName: "Message", columnSort: "NONE", class: "csm-table-column", rowId: "message" },
          { columnName: "Debug", columnSort: "NONE", class: "csm-table-column", rowId: "debugInfo" }
        ]
      },
      view: {
        pageName: "View file",
        actionType: "Download"
      },
      new: {
        pageName: "New file",
        actionType: ""
      }
    }
  }
};