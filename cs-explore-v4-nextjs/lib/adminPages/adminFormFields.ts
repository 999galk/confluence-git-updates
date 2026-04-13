export const reportFormFields = {
  "frustration-score": {
    "reportId": {
      "label": "reportId",
      "type": "hidden",
      "required": false
    },
    "username": {
      "label": "username",
      "type": "hidden",
      "required": false
    },
    "projectId": {
      "label": "projectId",
      "type": "select",
      "options": [
        "<%=project.id%>"
      ],
      "required": false
    },
    "reportName": {
      "label": "reportName",
      "type": "text",
      "required": false
    },
    "reportDescription": {
      "label": "reportDescription",
      "type": "textarea",
      "required": false
    },
    "emailRecipients": {
      "label": "emailRecipients",
      "type": "input",
      "required": false
    },
    "isRecurring": {
      "label": "isRecurring",
      "type": "checkbox",
      "required": false
    },
    "deviceId[]": {
      "label": "deviceId[]",
      "type": "checkbox",
      "required": false
    },
    "dateRange": {
      "label": "dateRange",
      "type": "text",
      "required": false
    },
    "startDate": {
      "label": "startDate",
      "type": "hidden",
      "required": false
    },
    "endDate": {
      "label": "endDate",
      "type": "hidden",
      "required": false
    },
    "recurring": {
      "label": "recurring",
      "type": "radio",
      "required": false
    },
    "filter[<%=index%>][operator]": {
      "label": "filter[<%=index%>][operator]",
      "type": "select",
      "options": [
        "Equals",
        "Starts With",
        "Ends With",
        "Contains"
      ],
      "required": false
    },
    "filter[<%=index%>][value]": {
      "label": "filter[<%=index%>][value]",
      "type": "text",
      "required": false
    },
    "filter[<%=index%>][or_group]": {
      "label": "filter[<%=index%>][or_group]",
      "type": "text",
      "required": false
    },
    "filter[<%=index%>][exclude]": {
      "label": "filter[<%=index%>][exclude]",
      "type": "checkbox",
      "required": false
    },
    "maxAmount": {
      "label": "maxAmount",
      "type": "text",
      "required": false
    },
    "PageScoreThreshold": {
      "label": "PageScoreThreshold",
      "type": "select",
      "options": [
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        ""
      ],
      "required": false
    },
    "SendDetailedReport": {
      "label": "SendDetailedReport",
      "type": "checkbox",
      "required": false
    },
    "showOnlyResultsWithReplay": {
      "label": "showOnlyResultsWithReplay",
      "type": "checkbox",
      "required": false
    }
  },
  "revenue-opportunity": {
    "reportId": {
      "label": "reportId",
      "type": "hidden",
      "required": false
    },
    "username": {
      "label": "username",
      "type": "hidden",
      "required": false
    },
    "dateRange": {
      "label": "dateRange",
      "type": "text",
      "required": false
    },
    "startDate": {
      "label": "startDate",
      "type": "hidden",
      "required": false
    },
    "endDate": {
      "label": "endDate",
      "type": "hidden",
      "required": false
    },
    "deviceType": {
      "label": "deviceType",
      "type": "select",
      "options": [
        "1",
        "2",
        "3"
      ],
      "required": false
    },
    "projectId": {
      "label": "projectId",
      "type": "select",
      "options": [
        "",
        "<%=project.id%>"
      ],
      "required": false
    },
    "mappingId": {
      "label": "mappingId",
      "type": "select",
      "options": [
        ""
      ],
      "required": false
    },
    "pageId": {
      "label": "pageId",
      "type": "select",
      "options": [
        ""
      ],
      "required": false
    },
    "goalId": {
      "label": "goalId",
      "type": "select",
      "options": [
        ""
      ],
      "required": false
    }
  },
  "error-reporting": {
    "reportId": {
      "label": "reportId",
      "type": "hidden",
      "required": false
    },
    "username": {
      "label": "username",
      "type": "hidden",
      "required": false
    },
    "projectId": {
      "label": "projectId",
      "type": "select",
      "options": [
        "<%=project.id%>"
      ],
      "required": false
    },
    "reportName": {
      "label": "reportName",
      "type": "text",
      "required": false
    },
    "reportDescription": {
      "label": "reportDescription",
      "type": "textarea",
      "required": false
    },
    "emailRecipients": {
      "label": "emailRecipients",
      "type": "input",
      "required": false
    },
    "dateRange": {
      "label": "dateRange",
      "type": "text",
      "required": false
    },
    "startDate": {
      "label": "startDate",
      "type": "hidden",
      "required": false
    },
    "endDate": {
      "label": "endDate",
      "type": "hidden",
      "required": false
    },
    "deviceId[]": {
      "label": "deviceId[]",
      "type": "checkbox",
      "required": false
    }
  },
  "csm-reports": {
    "reportId": {
      "label": "reportId",
      "type": "hidden",
      "required": false
    },
    "username": {
      "label": "username",
      "type": "hidden",
      "required": false
    },
    "region": {
      "label": "region",
      "type": "select",
      "options": [
        "",
        "eu-west-1",
        "us-east-1",
        "northeurope",
        "eastus2"
      ],
      "required": false
    },
    "projectId": {
      "label": "projectId",
      "type": "select",
      "options": [],
      "required": false
    },
    "queryId": {
      "label": "queryId",
      "type": "select",
      "options": [
        "",
        "<%=query.id%>"
      ],
      "required": false
    },
    "dateRange": {
      "label": "dateRange",
      "type": "text",
      "required": false
    },
    "startDate": {
      "label": "startDate",
      "type": "hidden",
      "required": false
    },
    "endDate": {
      "label": "endDate",
      "type": "hidden",
      "required": false
    }
  },
  "out-of-stock-report": {
    "reportId": {
      "label": "reportId",
      "type": "hidden",
      "required": false
    },
    "username": {
      "label": "username",
      "type": "hidden",
      "required": false
    },
    "dateRange": {
      "label": "dateRange",
      "type": "text",
      "required": false
    },
    "startTime": {
      "label": "startTime",
      "type": "hidden",
      "required": false
    },
    "endTime": {
      "label": "endTime",
      "type": "hidden",
      "required": false
    }
  },
  "page_comparator": {
    "reportId": {
      "label": "reportId",
      "type": "hidden",
      "required": false
    },
    "username": {
      "label": "username",
      "type": "hidden",
      "required": false
    },
    "projectId": {
      "label": "projectId",
      "type": "select",
      "options": [
        "",
        "<%=project.id%>"
      ],
      "required": false
    },
    "dateRange": {
      "label": "dateRange",
      "type": "text",
      "required": false
    },
    "startTime": {
      "label": "startTime",
      "type": "hidden",
      "required": false
    },
    "endTime": {
      "label": "endTime",
      "type": "hidden",
      "required": false
    }
  },
  "file-share": {
    "reportId": {
      "label": "reportId",
      "type": "hidden",
      "required": false
    },
    "username": {
      "label": "username",
      "type": "hidden",
      "required": false
    },
    "fileCategory": {
      "label": "fileCategory",
      "type": "text",
      "required": false
    },
    "fileDescription": {
      "label": "fileDescription",
      "type": "textarea",
      "required": false
    },
    "pageName": {
      "label": "pageName",
      "type": "text",
      "required": false
    },
    "urlSlug": {
      "label": "urlSlug",
      "type": "input",
      "required": false
    },
    "pdfFile": {
      "label": "pdfFile",
      "type": "file",
      "required": true
    }
  },
  "hsbc-report": {
    "method": {
      "label": "method",
      "type": "hidden",
      "required": false
    },
    "reportId": {
      "label": "reportId",
      "type": "hidden",
      "required": false
    },
    "username": {
      "label": "username",
      "type": "hidden",
      "required": false
    },
    "projectId": {
      "label": "projectId",
      "type": "select",
      "options": [
        "",
        "50640",
        "74976"
      ],
      "required": true
    },
    "projectName": {
      "label": "projectName",
      "type": "hidden",
      "required": false
    },
    "queryId": {
      "label": "queryId",
      "type": "select",
      "options": [
        "",
        "<%= query.id %>"
      ],
      "required": true
    },
    "isRecurring": {
      "label": "isRecurring",
      "type": "checkbox",
      "required": false
    },
    "dateRange": {
      "label": "dateRange",
      "type": "text",
      "required": false
    },
    "startTime": {
      "label": "startTime",
      "type": "hidden",
      "required": false
    },
    "endTime": {
      "label": "endTime",
      "type": "hidden",
      "required": false
    },
    "recurring": {
      "label": "recurring",
      "type": "radio",
      "required": false
    }
  }
};