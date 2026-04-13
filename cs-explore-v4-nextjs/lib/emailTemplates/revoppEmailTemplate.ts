export function getRevoppEmailHtml(payload: {
  username: string;
  projectName: string;
  projectId: number;
  startDate: string;
  endDate: string;
  deviceType: number;
  mappingId: number;
  pageId: number;
  goalId: number;
  likely_QualUsers: string;
  likely_ROI: string;
  conservative_QualUsers: string;
  conservative_ROI: string;
}) {
  const {
    username,
    projectName,
    projectId,
    startDate,
    endDate,
    deviceType,
    mappingId,
    pageId,
    goalId,
    likely_QualUsers,
    likely_ROI,
    conservative_QualUsers,
    conservative_ROI,
  } = payload;

  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <title></title>
  <style>
    body { font-family: 'Nunito Sans', Helvetica, Arial, sans-serif; background-color: #F4F4F7; color: #51545E; }
    .email-wrapper { width: 100%; background-color: #F4F4F7; }
    .email-content { width: 100%; }
    .email-masthead { padding: 25px 0; text-align: center; }
    .email-masthead_name { font-size: 16px; font-weight: bold; color: #A8AAAF; text-decoration: none; }
    .email-body_inner { width: 570px; margin: 0 auto; background-color: #FFFFFF; }
    .content-cell { padding: 35px; }
    h1 { font-size: 22px; font-weight: bold; color: #333; }
    p, td { font-size: 16px; line-height: 1.625; }
    .attributes_content { background-color: #F4F4F7; padding: 16px; }
    .body-sub { border-top: 1px solid #EAEAEC; margin-top: 25px; padding-top: 25px; }
    .email-footer { width: 570px; margin: 0 auto; text-align: center; padding: 35px; color: #6B6E76; }
  </style>
</head>
<body>
  <table class="email-wrapper">
    <tr>
      <td align="center">
        <table class="email-content">
          <tr>
            <td class="email-masthead">
              <div class="email-masthead_name">${projectName} Revenue Opportunity Report</div>
            </td>
          </tr>
          <tr>
            <td class="email-body">
              <table class="email-body_inner">
                <tr>
                  <td class="content-cell">
                    <h1>Hi ${username},</h1>
                    <p>Your RevOpp results for <strong>${projectName}</strong>:</p>
                    <p>Likely Scenario:</p>
                    <div class="attributes_content">
                      <p>${likely_QualUsers} Qualified Users saved. This equates to $${likely_ROI} in Revenue Opportunity.</p>
                    </div>
                    <p>Conservative Scenario:</p>
                    <div class="attributes_content">
                      <p>${conservative_QualUsers} Qualified Users saved. This equates to $${conservative_ROI} in Revenue Opportunity.</p>
                    </div>
                    <div class="body-sub">
                      <p><strong>Input Parameters:</strong><br>
                      Start Date: ${startDate}<br>
                      End Date: ${endDate}<br>
                      Project Id: ${projectId}<br>
                      Device Type: ${deviceType}<br>
                      Mapping Id: ${mappingId}<br>
                      Page Id: ${pageId}<br>
                      Goal Id: ${goalId}</p>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="email-footer">
              <p><a href="mailto:field.innovations@contentsquare.com">field.innovations@contentsquare.com</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
