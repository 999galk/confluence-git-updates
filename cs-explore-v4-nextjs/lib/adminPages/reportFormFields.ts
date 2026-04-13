export const reportFormFields = {
  "email-templates": {
    "username": {
      "label": "username",
      "type": "hidden",
      "required": false
    },
    "templateName": {
      "label": "templateName",
      "type": "text",
      "required": true
    },
    "emailSubject": {
      "label": "emailSubject",
      "type": "input",
      "required": true
    },
    "htmlBody": {
    "label": "htmlBody",
    "type": "html-editor", // <-- Custom type to trigger a rich text editor
    "required": true
  }
  }
};